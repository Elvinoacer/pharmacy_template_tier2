"use server";
import { ensureVerificationInvoice } from "@/app/lib/platform/pharmacy-enrolment";

import { revalidatePath } from "next/cache";
import { prismaUnscoped } from "@/app/lib/db";
import {
  AuthError,
  createEmailVerification,
  createSession,
  getSessionUser,
  hashPassword,
} from "@/app/lib/auth";
import { publicErrorMessage } from "@/app/lib/public-error";
import { validatePassword } from "@/app/lib/password";
import { isValidPharmacySlug, slugifyPharmacyName } from "@/app/lib/slug";
import { getRequestMeta } from "@/app/lib/request-meta";
import { checkRateLimitAsync } from "@/app/lib/rate-limit";
import { buildOnboardingRateLimitKeys } from "@/app/lib/onboarding-rate-limit";
import { emailVerificationBody, sendDelivery } from "@/app/lib/services/delivery";
import { loadOwnerSubmissionReadiness } from "@/app/lib/services/pharmacy-verification";
import { submitApplicationForReview } from "@/app/lib/services/pharmacy-application-submission";
import { normalizeKenyaPhone } from "@/app/lib/phone";

export type OnboardState = {
  error?: string;
  success?: string;
  pharmacyId?: string;
  slug?: string;
  code?: "EMAIL_EXISTS" | "RATE_LIMIT" | "VALIDATION";
  field?:
    | "name"
    | "slug"
    | "legalName"
    | "licenseNumber"
    | "city"
    | "county"
    | "phone"
    | "whatsapp"
    | "location"
    | "general"
    | "email"
    | "fullName"
    | "password";
  values?: Record<string, string>;
};

const KENYA_LANDLINE_RE = /^(?:0|\+?254)?([2456]\d{7,8})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePharmacyPhone(raw: string, { allowLandline }: { allowLandline: boolean }): string | null {
  const mobile = normalizeKenyaPhone(raw);
  if (mobile.ok) return mobile.e164;
  if (allowLandline) {
    const compact = raw.replace(/[\s().-]+/g, "");
    const match = KENYA_LANDLINE_RE.exec(compact);
    if (match) return `+254${match[1]}`;
  }
  return null;
}

async function requireOwnerSession() {
  const user = await getSessionUser();
  if (!user) throw new AuthError("Sign in first", 401);
  return user;
}

function validateSlug(slug: string) {
  if (!isValidPharmacySlug(slug)) return "Use 2–48 characters: lowercase letters, numbers, and hyphens.";
  if (["admin", "portal", "platform", "login", "api", "onboard", "p"].includes(slug)) {
    return "That public URL is reserved. Pick another.";
  }
  return null;
}

export async function createPharmacyDraftAction(_prev: OnboardState, formData: FormData): Promise<OnboardState> {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("fullName") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const legalName = String(formData.get("legalName") || "").trim();
  let slug = String(formData.get("slug") || "").trim().toLowerCase();
  const values: Record<string, string> = {
    fullName,
    email,
    name,
    legalName,
    slug,
  };

  try {
    let user = await getSessionUser();

    // Do not consume an onboarding attempt for basic client-correctable validation
    // failures. Rate limiting is for valid creation attempts, not form typos.
    if (!user) {
      if (!fullName) {
        return { error: "Enter your full name.", field: "fullName", code: "VALIDATION", values };
      }
      if (!email || !EMAIL_RE.test(email)) {
        return { error: "Enter a valid work email address.", field: "email", code: "VALIDATION", values };
      }
      if (!password) {
        return { error: "Create a password for your owner account.", field: "password", code: "VALIDATION", values };
      }
      const passwordError = validatePassword(password);
      if (passwordError) {
        return { error: passwordError, field: "password", code: "VALIDATION", values };
      }
    }

    if (!name) return { error: "Enter the pharmacy trading name.", field: "name", code: "VALIDATION", values };
    if (!slug) slug = slugifyPharmacyName(name);
    values.slug = slug;
    const slugError = validateSlug(slug);
    if (slugError) return { error: slugError, field: "slug", code: "VALIDATION", values };

    const meta = await getRequestMeta();
    const { principalKey, ipKey } = buildOnboardingRateLimitKeys({
      userId: user?.id,
      email: user?.email || email,
      ip: meta.ip,
    });

    // A person/account gets a reasonable retry budget. The IP bucket is only a
    // broad anti-abuse ceiling so shared Wi-Fi and carrier-grade NAT do not
    // cause legitimate pharmacies to block one another.
    const [principalLimit, ipLimit] = await Promise.all([
      principalKey
        ? checkRateLimitAsync(principalKey, {
            limit: 8,
            windowMs: 15 * 60 * 1000,
            // Onboarding already depends on the DB. If the distributed limiter
            // store has a transient issue, fall back to process memory rather
            // than showing a false "too many attempts" error.
            failClosed: false,
          })
        : Promise.resolve(null),
      ipKey && ipKey !== principalKey
        ? checkRateLimitAsync(ipKey, {
            limit: 60,
            windowMs: 15 * 60 * 1000,
            failClosed: false,
          })
        : Promise.resolve(null),
    ]);

    if (principalLimit?.degraded || ipLimit?.degraded) {
      console.warn("[onboard] distributed rate limiter degraded; using process-local fallback");
    }

    const retryAfterSeconds = Math.max(
      principalLimit && !principalLimit.allowed ? principalLimit.retryAfterSeconds : 0,
      ipLimit && !ipLimit.allowed ? ipLimit.retryAfterSeconds : 0,
    );
    if (retryAfterSeconds > 0) {
      return {
        error: `Too many pharmacy registration attempts. Please try again in ${retryAfterSeconds}s.`,
        field: "general",
        code: "RATE_LIMIT",
        values,
      };
    }

    if (!user) {
      const existing = await prismaUnscoped.user.findUnique({ where: { email } });
      if (existing) {
        return {
          error: "That email already has an Afyvia account. Sign in to resume your application.",
          field: "email",
          code: "EMAIL_EXISTS",
          values,
        };
      }

      const passwordHash = await hashPassword(password);
      const created = await prismaUnscoped.user.create({
        data: {
          email,
          passwordHash,
          role: "manager",
          emailVerified: false,
          profile: { create: { fullName, phone: null } },
        },
      });
      await createSession(created.id, { ip: meta.ip, userAgent: meta.userAgent });

      try {
        const verificationToken = await createEmailVerification(created.id);
        const delivery = await sendDelivery({
          channel: "email",
          purpose: "transactional",
          recipient: { email: created.email },
          subject: "Verify your email for pharmacy onboarding",
          body: emailVerificationBody(verificationToken),
        }, { platformSender: true });
        if (delivery.status === "failed") {
          console.error("[onboard] verification email failed", delivery.error);
        }
      } catch (emailError) {
        console.error("[onboard] verification email setup failed", emailError);
      }

      user = await getSessionUser();
    } else {
      const dbUser = await prismaUnscoped.user.findUnique({
        where: { id: user.id },
        select: { emailVerified: true },
      });
      if (!dbUser?.emailVerified) {
        try {
          const verificationToken = await createEmailVerification(user.id);
          const delivery = await sendDelivery({
            channel: "email",
            purpose: "transactional",
            recipient: { email: user.email },
            subject: "Verify your email for pharmacy onboarding",
            body: emailVerificationBody(verificationToken),
          }, { platformSender: true });
          if (delivery.status === "failed") {
            console.error("[onboard] verification email failed", delivery.error);
          }
        } catch (emailError) {
          console.error("[onboard] verification email setup failed", emailError);
        }
      }
    }
    if (!user) return { error: "We couldn't finish signing you in. Please sign in again and continue.", field: "general" };

    const taken = await prismaUnscoped.pharmacy.findUnique({ where: { slug } });
    if (taken) {
      return {
        error: "That public URL is already taken. Try a different URL.",
        field: "slug",
        code: "VALIDATION",
        values,
      };
    }

    const pharmacy = await prismaUnscoped.pharmacy.create({
      data: {
        slug,
        name,
        legalName: legalName || name,
        licenseNumber: null,
        tagline: null,
        phone: null,
        email: user.email,
        city: null,
        county: null,
        status: "draft",
        listed: false,
        ownerUserId: user.id,
      },
    });

    await prismaUnscoped.pharmacyMembership.create({
      data: { pharmacyId: pharmacy.id, userId: user.id, role: "owner", status: "active", acceptedAt: new Date() },
    });

    await prismaUnscoped.pharmacySettings.create({
      data: { pharmacyId: pharmacy.id, displayName: name, phone: null, email: user.email, city: null, state: null },
    });

    await prismaUnscoped.pharmacyIntegration.create({ data: { pharmacyId: pharmacy.id } });

    await prismaUnscoped.pharmacyOnboardingEvent.create({
      data: {
        pharmacyId: pharmacy.id,
        actorId: user.id,
        type: "draft_created",
        message: "Pharmacy draft created; verification required before premises setup and submission",
      },
    });

    revalidatePath("/onboard");
    revalidatePath("/onboard/verification");
    return { success: "Pharmacy profile created. Continue with verification details.", pharmacyId: pharmacy.id, slug: pharmacy.slug };
  } catch (err) {
    console.error("[onboard] create draft", err);
    return {
      error: publicErrorMessage(
        err,
        "We couldn't create the pharmacy profile right now. Your details were not submitted. Please try again.",
      ),
      field: "general",
      values,
    };
  }
}

export async function updatePharmacyDraftAction(_prev: OnboardState, formData: FormData): Promise<OnboardState> {
  const rawCity = formData.get("city");
  const rawCounty = formData.get("county");
  const rawCountry = formData.get("country");
  const rawLat = formData.get("latitude");
  const rawLng = formData.get("longitude");
  const rawPhone = String(formData.get("phone") || "").trim();
  const rawWhatsapp = String(formData.get("whatsapp") || "").trim();
  const rawPublicEmail = String(formData.get("publicEmail") || "").trim();
  const rawTagline = String(formData.get("tagline") || "").trim();
  const rawDescription = String(formData.get("description") || "").trim();
  const values: Record<string, string> = {
    name: String(formData.get("name") || "").trim(),
    legalName: String(formData.get("legalName") || "").trim(),
    slug: String(formData.get("slug") || "").trim().toLowerCase(),
    city: rawCity !== null ? String(rawCity).trim() : "",
    county: rawCounty !== null ? String(rawCounty).trim() : "",
    phone: rawPhone,
    whatsapp: rawWhatsapp,
    publicEmail: rawPublicEmail,
    tagline: rawTagline,
    description: rawDescription,
  };

  try {
    const user = await requireOwnerSession();
    const pharmacyId = String(formData.get("pharmacyId") || "");
    const pharmacy = await prismaUnscoped.pharmacy.findUnique({ where: { id: pharmacyId } });
    if (!pharmacy) return { error: "We couldn't find this pharmacy application. Refresh the page and try again.", field: "general", values };
    if (pharmacy.ownerUserId !== user.id && !user.platformAdmin) return { error: "You do not have permission to edit this application.", field: "general", values };
    if (!["draft", "needs_info"].includes(pharmacy.status)) return { error: "This application can no longer be edited.", field: "general", values };

    const name = values.name || pharmacy.name;
    const legalName = values.legalName || pharmacy.legalName || name;
    const slug = values.slug || pharmacy.slug;
    const licenseNumber = String(formData.get("licenseNumber") || pharmacy.licenseNumber || "").trim();
    const ppbPremisesNumber = String(formData.get("ppbPremisesNumber") || formData.get("licenseNumber") || pharmacy.ppbPremisesNumber || "").trim();

    if (!name) return { error: "Enter the pharmacy trading name.", field: "name", code: "VALIDATION", values };
    const slugError = validateSlug(slug);
    if (slugError) return { error: slugError, field: "slug", code: "VALIDATION", values };

    if (slug !== pharmacy.slug) {
      const taken = await prismaUnscoped.pharmacy.findUnique({ where: { slug } });
      if (taken && taken.id !== pharmacy.id) return { error: "That public URL is already taken. Try a different URL.", field: "slug", code: "VALIDATION", values };
    }

    const city = rawCity !== null ? String(rawCity).trim() || null : pharmacy.city;
    const county = rawCounty !== null ? String(rawCounty).trim() || null : pharmacy.county;
    const country = rawCountry !== null ? String(rawCountry).trim() || "Kenya" : (pharmacy.country || "Kenya");
    const latitude =
      rawLat !== null && String(rawLat).trim() !== "" && !Number.isNaN(Number(rawLat))
        ? Number(rawLat)
        : pharmacy.latitude;
    const longitude =
      rawLng !== null && String(rawLng).trim() !== "" && !Number.isNaN(Number(rawLng))
        ? Number(rawLng)
        : pharmacy.longitude;

    if (!city) {
      return {
        error: "Select a Kenyan hub or enter your pharmacy town before continuing.",
        field: "city",
        code: "VALIDATION",
        values,
      };
    }

    let normalizedPhone: string | null = null;
    if (rawPhone) {
      normalizedPhone = normalizePharmacyPhone(rawPhone, { allowLandline: true });
      if (!normalizedPhone) {
        return {
          error: "Enter a valid Kenyan phone number (e.g. 0712 345 678, 0110 123 456, or 020 123 4567).",
          field: "phone",
          code: "VALIDATION",
          values,
        };
      }
    } else if (!pharmacy.phone) {
      return {
        error: "Enter a patient telephone number so customers can reach your pharmacy.",
        field: "phone",
        code: "VALIDATION",
        values,
      };
    } else {
      normalizedPhone = pharmacy.phone;
    }

    let normalizedWhatsapp: string | null = null;
    if (rawWhatsapp) {
      normalizedWhatsapp = normalizePharmacyPhone(rawWhatsapp, { allowLandline: false });
      if (!normalizedWhatsapp) {
        return {
          error: "Enter a valid Kenyan WhatsApp mobile number (e.g. 0712 345 678 or 0110 123 456).",
          field: "whatsapp",
          code: "VALIDATION",
          values,
        };
      }
    }

    const useSameWhatsapp = formData.get("whatsappSameAsPhone") === "on" || formData.get("whatsappSameAsPhone") === "true";
    if (!normalizedWhatsapp && useSameWhatsapp && normalizedPhone) {
      const mobileCheck = normalizeKenyaPhone(normalizedPhone);
      if (mobileCheck.ok) {
        normalizedWhatsapp = mobileCheck.e164;
      }
    }

    if (rawPublicEmail && !EMAIL_RE.test(rawPublicEmail)) {
      return {
        error: "Enter a valid public email address or leave it blank.",
        field: "email",
        code: "VALIDATION",
        values,
      };
    }

    const data = {
      slug,
      name,
      legalName,
      tagline: rawTagline || null,
      description: rawDescription || null,
      licenseNumber: licenseNumber || null,
      ppbPremisesNumber: ppbPremisesNumber || null,
      phone: normalizedPhone,
      whatsapp: normalizedWhatsapp,
      email: rawPublicEmail || pharmacy.email,
      city,
      county,
      country,
      latitude,
      longitude,
    };

    await prismaUnscoped.$transaction([
      prismaUnscoped.pharmacy.update({ where: { id: pharmacyId }, data }),
      prismaUnscoped.pharmacyOnboardingEvent.create({ data: { pharmacyId, actorId: user.id, type: "verification_input_changed", message: "Premises contact details updated; reviewer checks must be refreshed" } }),
    ]);
    await prismaUnscoped.pharmacySettings.updateMany({
      where: { pharmacyId },
      data: {
        displayName: data.name,
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        city: data.city,
        state: data.county,
        country: data.country,
      },
    });
    revalidatePath("/onboard");
    revalidatePath("/onboard/verification");
    return { success: "Saved.", pharmacyId, slug: data.slug };
  } catch (err) {
    console.error("[onboard] update draft", err);
    return {
      error: publicErrorMessage(
        err,
        "We couldn't save these pharmacy details right now. Your previous information is unchanged. Please try again.",
      ),
      field: "general",
      values,
    };
  }
}

export async function submitPharmacyApplicationAction(_prev: OnboardState, formData: FormData): Promise<OnboardState> {
  try {
    const user = await requireOwnerSession();
    const pharmacyId = String(formData.get("pharmacyId") || "");
    const pharmacy = await prismaUnscoped.pharmacy.findUnique({ where: { id: pharmacyId } });
    if (!pharmacy) return { error: "We couldn't find this pharmacy application. Refresh the page and try again.", field: "general" };
    if (pharmacy.ownerUserId !== user.id && !user.platformAdmin) return { error: "You do not have permission to submit this application.", field: "general" };
    if (!["draft", "needs_info"].includes(pharmacy.status)) {
      return { error: "This application has already been submitted or reviewed.", field: "general" };
    }

    const [kypInvoice, bundleInvoice, grant] = await Promise.all([
      prismaUnscoped.invoice.findFirst({
        where: { pharmacyId, number: `KYP-${pharmacyId}` },
        select: { id: true, status: true },
      }),
      prismaUnscoped.invoice.findFirst({
        where: { pharmacyId, number: `BUNDLE-${pharmacyId}` },
        select: { id: true, status: true },
      }),
      prismaUnscoped.pharmacyPromotionGrant.findUnique({
        where: { pharmacyId },
        select: { verification: true, verificationDiscountKes: true },
      }),
    ]);

    const isPaid =
      kypInvoice?.status === "paid" ||
      bundleInvoice?.status === "paid" ||
      Boolean(
        grant && (Number(grant.verificationDiscountKes) >= 100 || (Number(grant.verificationDiscountKes) === 0 && grant.verification)),
      );

    if (!isPaid) {
      const invoice = await ensureVerificationInvoice(pharmacyId);
      if (invoice.status !== "paid") {
        return {
          error: "Verification payment is required before submitting your application. Any allocated promotion or waiver applies automatically.",
          field: "general",
        };
      }
    }
    const readiness = await loadOwnerSubmissionReadiness(pharmacyId);
    if (!readiness.ready) {
      return {
        error: `Complete pharmacy verification before submitting: ${readiness.missing.join("; ")}.`,
        field: "general",
      };
    }

    await submitApplicationForReview({
      pharmacyId,
      actorId: user.id,
      expectedStatus: pharmacy.status as "draft" | "needs_info",
      kind: pharmacy.status === "needs_info" ? "resubmitted" : "submitted",
      meta: { latitude: pharmacy.latitude, longitude: pharmacy.longitude, verificationInformationComplete: true, verificationDossierComplete: true, regulatoryEvidenceMayBeIncomplete: true },
    });

    revalidatePath("/onboard");
    revalidatePath("/onboard/verification");
    revalidatePath("/platform");
    revalidatePath("/platform/applications");
    return { success: "Submitted for independent verification review.", pharmacyId, slug: pharmacy.slug };
  } catch (err) {
    console.error("[onboard] submit application", err);
    return {
      error: publicErrorMessage(
        err,
        "We couldn't submit the pharmacy application right now. Nothing was lost; please try again.",
      ),
      field: "general",
    };
  }
}

export async function changeOwnerEmailAction(
  _prev: OnboardState,
  formData: FormData,
): Promise<OnboardState> {
  const newEmail = String(formData.get("newEmail") || "").toLowerCase().trim();
  const values: Record<string, string> = { newEmail };
  try {
    const user = await requireOwnerSession();
    if (!newEmail || !EMAIL_RE.test(newEmail)) {
      return { error: "Enter a valid email address.", field: "email", code: "VALIDATION", values };
    }

    const current = await prismaUnscoped.user.findUnique({
      where: { id: user.id },
      select: { email: true, emailVerified: true },
    });
    if (!current) return { error: "Account not found.", field: "general", values };
    if (current.emailVerified) {
      return { error: "Your email address is already verified.", field: "general", values };
    }
    if (current.email.toLowerCase() === newEmail) {
      return { error: "That is already your current email address.", field: "email", code: "VALIDATION", values };
    }

    const taken = await prismaUnscoped.user.findUnique({ where: { email: newEmail } });
    if (taken && taken.id !== user.id) {
      return { error: "That email address is already registered to another account.", field: "email", code: "EMAIL_EXISTS", values };
    }

    await prismaUnscoped.user.update({
      where: { id: user.id },
      data: { email: newEmail, emailVerified: false },
    });

    await prismaUnscoped.pharmacy.updateMany({
      where: { ownerUserId: user.id, email: current.email, status: { in: ["draft", "needs_info"] } },
      data: { email: newEmail },
    });

    try {
      const verificationToken = await createEmailVerification(user.id);
      const delivery = await sendDelivery({
        channel: "email",
        purpose: "transactional",
        recipient: { email: newEmail },
        subject: "Verify your new email for pharmacy onboarding",
        body: emailVerificationBody(verificationToken),
      }, { platformSender: true });
      if (delivery.status === "failed") {
        return { error: delivery.error || "We couldn't send the verification email right now. Please try again shortly.", field: "email", values };
      }
    } catch (e) {
      console.error("[onboard] send new verification email error", e);
      return { error: "We couldn't send the verification email right now. Please try again shortly.", field: "email", values };
    }

    revalidatePath("/onboard");
    return { success: `Email updated. We sent a new verification link to ${newEmail}.` };
  } catch (err) {
    console.error("[onboard] change owner email error", err);
    return {
      error: publicErrorMessage(err, "We couldn't update your email right now. Please try again."),
      field: "general",
      values,
    };
  }
}

export async function resubmitPharmacyApplicationAction(
  _prev: OnboardState,
  formData: FormData,
): Promise<OnboardState> {
  try {
    const user = await requireOwnerSession();
    const pharmacyId = String(formData.get("pharmacyId") || "").trim();
    const pharmacy = await prismaUnscoped.pharmacy.findUnique({ where: { id: pharmacyId } });
    if (!pharmacy) return { error: "Pharmacy application not found.", field: "general" };
    if (pharmacy.ownerUserId !== user.id && !user.platformAdmin) {
      return { error: "You do not have permission to resubmit this application.", field: "general" };
    }
    if (pharmacy.status !== "needs_info") {
      return { error: "This application is not currently awaiting corrections.", field: "general" };
    }

    const readiness = await loadOwnerSubmissionReadiness(pharmacyId);
    if (!readiness.ready) {
      return {
        error: `Please complete the requested information first: ${readiness.missing.join("; ")}.`,
        field: "general",
      };
    }

    await submitApplicationForReview({
      pharmacyId,
      actorId: user.id,
      expectedStatus: "needs_info",
      kind: "resubmitted",
    });

    revalidatePath("/onboard");
    revalidatePath("/platform");
    revalidatePath("/platform/applications");
    return { success: "Resubmitted successfully for review.", pharmacyId, slug: pharmacy.slug };
  } catch (err) {
    console.error("[onboard] resubmit", err);
    return {
      error: publicErrorMessage(err, "We couldn't resubmit your application. Please try again."),
      field: "general",
    };
  }
}
