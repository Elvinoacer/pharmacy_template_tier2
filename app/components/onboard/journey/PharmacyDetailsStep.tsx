"use client";

import { useActionState, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";
import { updatePharmacyDraftAction, type OnboardState } from "@/app/actions/onboard";
import PharmacyLocationCapture from "@/app/components/location/PharmacyLocationCapture";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

const KENYA_HUBS = [
  { city: "Nairobi", county: "Nairobi", lat: -1.286389, lng: 36.817223 },
  { city: "Mombasa", county: "Mombasa", lat: -4.043477, lng: 39.668206 },
  { city: "Kisumu", county: "Kisumu", lat: -0.091702, lng: 34.767956 },
  { city: "Nakuru", county: "Nakuru", lat: -0.303099, lng: 36.080025 },
  { city: "Eldoret", county: "Uasin Gishu", lat: 0.514277, lng: 35.26978 },
  { city: "Kilifi", county: "Kilifi", lat: -3.6305, lng: 39.8499 },
  { city: "Kiambu", county: "Kiambu", lat: -1.171389, lng: 36.835556 },
  { city: "Machakos", county: "Machakos", lat: -1.517684, lng: 37.263415 },
];

const TAGLINE_CHIPS = [
  "Care Close to Home",
  "24/7 Community Chemist",
  "Trusted Family Health",
  "Affordable Genuine Medicine",
];

const KENYA_LANDLINE_RE = /^(?:0|\+?254)?([2456]\d{7,8})$/;

function getPhoneHint(raw: string, allowLandline: boolean): { valid: boolean; text: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const mobile = normalizeKenyaPhone(trimmed);
  if (mobile.ok) {
    return { valid: true, text: `Will save as ${mobile.e164}` };
  }
  if (allowLandline) {
    const compact = trimmed.replace(/[\s().-]+/g, "");
    const match = KENYA_LANDLINE_RE.exec(compact);
    if (match) {
      return { valid: true, text: `Landline accepted (+254${match[1]})` };
    }
  }
  return {
    valid: false,
    text: allowLandline
      ? "Enter a Kenyan number such as 0712 345 678, 0110 123 456, or 020 123 4567."
      : "Enter a Kenyan mobile number such as 0712 345 678 or 0110 123 456.",
  };
}

function Field({
  label,
  hint,
  error,
  errorId,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  errorId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`${styles.field} ${polish.formField} ${className || ""}`}>
      <span className={`${styles.fieldLabel} ${polish.fieldLabel}`}>{label}</span>
      {children}
      {hint ? <span className={`${styles.fieldHint} ${polish.fieldHint}`}>{hint}</span> : null}
      {error ? (
        <span id={errorId} className={styles.fieldError} role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function PanelHeader({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return (
    <div className={polish.panelHeader}>
      <span className={polish.panelHeaderIcon}>{icon}</span>
      <div className={polish.panelHeaderText}>
        <strong>{title}</strong>
        <span>{copy}</span>
      </div>
    </div>
  );
}

export function PharmacyDetailsStep({
  snapshot,
  isReviewEdit = false,
}: {
  snapshot: PharmacyOnboardingSnapshot;
  isReviewEdit?: boolean;
}) {
  const router = useRouter();
  const pharmacy = snapshot.pharmacy;
  const user = snapshot.user;

  const initialPhone = pharmacy?.phone || "";
  const initialWhatsapp = pharmacy?.whatsapp || "";
  const defaultSameWhatsapp = !initialWhatsapp || (Boolean(initialPhone) && initialWhatsapp === initialPhone);

  const [phone, setPhone] = useState(initialPhone);
  const [sameWhatsapp, setSameWhatsapp] = useState(defaultSameWhatsapp);
  const [whatsapp, setWhatsapp] = useState(defaultSameWhatsapp ? initialPhone : initialWhatsapp);
  const [publicEmail, setPublicEmail] = useState(pharmacy?.email || user?.email || "");
  const [tagline, setTagline] = useState(pharmacy?.tagline || "");
  const [description, setDescription] = useState(pharmacy?.description || "");
  const [latitude, setLatitude] = useState<number | null>(pharmacy?.latitude ?? null);
  const [longitude, setLongitude] = useState<number | null>(pharmacy?.longitude ?? null);
  const [city, setCity] = useState(pharmacy?.city || "");
  const [county, setCounty] = useState(pharmacy?.county || "");
  const [showManualLocation, setShowManualLocation] = useState(
    Boolean(pharmacy?.city && !KENYA_HUBS.some((h) => h.city.toLowerCase() === pharmacy.city?.toLowerCase())),
  );
  const [phoneBlurred, setPhoneBlurred] = useState(false);
  const [whatsappBlurred, setWhatsappBlurred] = useState(false);
  const [clearedFields, setClearedFields] = useState<Set<string>>(() => new Set());

  const [state, formAction, pending] = useActionState(updatePharmacyDraftAction, {} as OnboardState);
  const hasSavedRef = useRef(false);

  const effectiveWhatsapp = sameWhatsapp ? phone : whatsapp;
  const locationReady = Boolean(city.trim() && latitude != null && longitude != null);
  const phoneHint = useMemo(() => getPhoneHint(phone, true), [phone]);
  const whatsappHint = useMemo(
    () => (sameWhatsapp ? null : getPhoneHint(whatsapp, false)),
    [sameWhatsapp, whatsapp],
  );
  const phoneReady = Boolean(phone.trim()) && Boolean(phoneHint?.valid);
  const hasOptionalBioValues = Boolean(tagline.trim() || description.trim());

  // Sync non-secret echoed values on server error
  useEffect(() => {
    setClearedFields(new Set());
    if (state.values) {
      if (typeof state.values.phone === "string") setPhone(state.values.phone);
      if (typeof state.values.whatsapp === "string") setWhatsapp(state.values.whatsapp);
      if (typeof state.values.city === "string") setCity(state.values.city);
      if (typeof state.values.county === "string") setCounty(state.values.county);
      if (typeof state.values.publicEmail === "string") setPublicEmail(state.values.publicEmail);
      if (typeof state.values.tagline === "string") setTagline(state.values.tagline);
      if (typeof state.values.description === "string") setDescription(state.values.description);
    }
    if (state.field === "city" || state.field === "county") {
      setShowManualLocation(true);
    }
    if (state.field === "whatsapp") {
      setSameWhatsapp(false);
    }
  }, [state]);

  useEffect(() => {
    if (typeof window !== "undefined" && city) {
      window.dispatchEvent(
        new CustomEvent("afyvia-onboard-sync", {
          detail: { city },
        }),
      );
    }
  }, [city]);

  useEffect(() => {
    if (state.success && !hasSavedRef.current) {
      hasSavedRef.current = true;
      if (isReviewEdit) {
        router.push(`/onboard?stage=review&pharmacyId=${pharmacy?.id}`);
      } else {
        router.refresh();
      }
    }
  }, [state.success, isReviewEdit, router, pharmacy?.id]);

  if (!pharmacy) return null;

  function clearFieldError(field: string) {
    setClearedFields((prev) => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  }

  function handleHubSelect(hub: (typeof KENYA_HUBS)[number]) {
    setCity(hub.city);
    setCounty(hub.county);
    setLatitude(hub.lat);
    setLongitude(hub.lng);
    clearFieldError("city");
    clearFieldError("location");
  }

  const cityError = state.field === "city" && !clearedFields.has("city") ? state.error : undefined;
  const phoneServerError =
    state.field === "phone" && !clearedFields.has("phone") ? state.error : undefined;
  const phoneInlineError =
    phoneBlurred && phone.trim() && phoneHint && !phoneHint.valid ? phoneHint.text : undefined;
  const phoneError = phoneServerError || phoneInlineError;
  const whatsappServerError =
    state.field === "whatsapp" && !clearedFields.has("whatsapp") ? state.error : undefined;
  const whatsappInlineError =
    !sameWhatsapp && whatsappBlurred && whatsapp.trim() && whatsappHint && !whatsappHint.valid
      ? whatsappHint.text
      : undefined;
  const whatsappError = whatsappServerError || whatsappInlineError;
  const emailServerError =
    state.field === "email" && !clearedFields.has("email") ? state.error : undefined;

  const readyCount = (locationReady ? 1 : 0) + (phoneReady ? 1 : 0);

  return (
    <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={pending}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 2 of 5 · Premises &amp; Contact</span>
        <span className={readyCount === 2 ? polish.savedPill : polish.securePill}>
          {readyCount === 2 ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" /> Ready to continue
            </>
          ) : (
            <>
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {readyCount} of 2 required ready
            </>
          )}
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Help patients and regulators find you</h2>
        <p>
          Pin your physical premises and add a patient phone number. Optional storefront copy can be edited anytime later.
        </p>
      </header>

      {state.error ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {state.error}
        </p>
      ) : null}

      <form action={formAction}>
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />
        <input type="hidden" name="name" value={pharmacy.name} />
        <input type="hidden" name="slug" value={pharmacy.slug} />
        <input type="hidden" name="legalName" value={pharmacy.legalName || ""} />
        <input type="hidden" name="city" value={city} />
        <input type="hidden" name="county" value={county} />
        <input type="hidden" name="country" value={pharmacy.country || "Kenya"} />
        <input type="hidden" name="latitude" value={latitude ?? ""} />
        <input type="hidden" name="longitude" value={longitude ?? ""} />
        <input type="hidden" name="phone" value={phone} />
        <input type="hidden" name="whatsapp" value={effectiveWhatsapp} />
        <input type="hidden" name="whatsappSameAsPhone" value={sameWhatsapp ? "on" : "off"} />
        <input type="hidden" name="publicEmail" value={publicEmail} />
        <input type="hidden" name="tagline" value={tagline} />
        <input type="hidden" name="description" value={description} />

        <div className={polish.contentStack}>
          {/* 1. Premises location (Required) */}
          <section className={polish.panel}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <PanelHeader
                icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
                title="1. Premises location (required)"
                copy="Use GPS / phone handoff for the best accuracy, or tap a nearby hub below."
              />
              {locationReady ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {city}
                  {county ? `, ${county}` : ""}
                </span>
              ) : null}
            </div>

            <PharmacyLocationCapture
              key={pharmacy.id}
              pharmacyId={pharmacy.id}
              initialLatitude={latitude}
              initialLongitude={longitude}
              initialCity={city}
              initialCounty={county}
              initialCountry={pharmacy.country || "Kenya"}
              onLocationChange={(loc) => {
                setLatitude(loc.latitude);
                setLongitude(loc.longitude);
                if (loc.city !== undefined) setCity(loc.city || "");
                if (loc.county !== undefined) setCounty(loc.county || "");
                if (loc.city) clearFieldError("city");
              }}
            />

            <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Quick pick a Kenya hub
                </span>
                <button
                  type="button"
                  onClick={() => setShowManualLocation((open) => !open)}
                  className={polish.prefillBtn}
                >
                  {showManualLocation ? "Hide manual town" : "Other town / edit"}
                </button>
              </div>
              <div className={polish.chipGroup}>
                {KENYA_HUBS.map((hub) => (
                  <button
                    key={hub.city}
                    type="button"
                    onClick={() => handleHubSelect(hub)}
                    className={`${polish.chipBtn} ${
                      city.toLowerCase() === hub.city.toLowerCase() ? polish.chipBtnActive : ""
                    }`}
                  >
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {hub.city}
                  </button>
                ))}
              </div>

              {showManualLocation ? (
                <div className="mt-3 grid gap-3 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-2">
                  <Field
                    label="City / town name"
                    hint="Type your premises town or municipality."
                    error={cityError}
                    errorId="onboard-city-error"
                  >
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        clearFieldError("city");
                      }}
                      aria-invalid={Boolean(cityError)}
                      aria-describedby={cityError ? "onboard-city-error" : undefined}
                      className="input-admin text-sm font-medium"
                      placeholder="e.g. Thika, Naivasha, Nyeri"
                    />
                  </Field>
                  <Field label="County" hint="e.g. Kiambu, Nakuru, Machakos.">
                    <input
                      type="text"
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      className="input-admin text-sm font-medium"
                      placeholder="e.g. Kiambu"
                    />
                  </Field>
                </div>
              ) : null}
            </div>
          </section>

          {/* 2. Patient contact lines (Required phone, optional WhatsApp) */}
          <section className={polish.panel}>
            <PanelHeader
              icon={<Phone className="h-5 w-5" aria-hidden="true" />}
              title="2. Patient contact lines"
              copy="Shown on your public storefront so patients can call or message about prescriptions."
            />

            <Field
              label="Public telephone line (required)"
              hint={
                phoneHint?.valid
                  ? phoneHint.text
                  : "Accepts 07XX, 01XX, 7XX, 2547XX, +2547XX, or Kenyan landlines."
              }
              error={phoneError}
              errorId="onboard-phone-error"
            >
              <input
                name="phoneInput"
                type="tel"
                inputMode="tel"
                enterKeyHint="next"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearFieldError("phone");
                }}
                onBlur={() => setPhoneBlurred(true)}
                required
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError ? "onboard-phone-error" : undefined}
                className="input-admin text-base"
                autoComplete="tel"
                placeholder="0712 345 678"
              />
            </Field>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm font-medium text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={sameWhatsapp}
                onChange={(e) => {
                  setSameWhatsapp(e.target.checked);
                  clearFieldError("whatsapp");
                }}
                className="h-4 w-4 rounded border-[var(--border-control)] accent-[var(--brand-primary)]"
              />
              <MessageCircle className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Use same number for WhatsApp</span>
            </label>

            {!sameWhatsapp ? (
              <div className="mt-3">
                <Field
                  label="WhatsApp business line (optional)"
                  hint={
                    whatsappHint?.valid
                      ? whatsappHint.text
                      : "Enables 1-tap WhatsApp consultations from your storefront."
                  }
                  error={whatsappError}
                  errorId="onboard-whatsapp-error"
                >
                  <input
                    name="whatsappInput"
                    type="tel"
                    inputMode="tel"
                    enterKeyHint="done"
                    value={whatsapp}
                    onChange={(e) => {
                      setWhatsapp(e.target.value);
                      clearFieldError("whatsapp");
                    }}
                    onBlur={() => setWhatsappBlurred(true)}
                    aria-invalid={Boolean(whatsappError)}
                    aria-describedby={whatsappError ? "onboard-whatsapp-error" : undefined}
                    className="input-admin text-base"
                    autoComplete="tel"
                    placeholder="0712 345 678"
                  />
                </Field>
              </div>
            ) : null}
          </section>

          {/* 3. Optional storefront bio (Collapsed non-blocking disclosure) */}
          <details
            className={`${styles.optional} ${polish.optionalPanel}`}
            open={hasOptionalBioValues || Boolean(emailServerError)}
          >
            <summary>
              <span className="inline-flex items-center gap-2 !ml-0 !text-sm !font-semibold !text-[var(--text-primary)]">
                <Store className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                Add tagline, public email &amp; bio
              </span>
              <span>Optional</span>
            </summary>
            <div className={polish.optionalBody}>
              <p className="text-xs text-[var(--text-secondary)]">
                You can skip these for now and update them anytime after approval.
              </p>

              <Field
                label="Public pharmacy email (optional)"
                hint="Shown on your profile for general patient inquiries."
                error={emailServerError}
                errorId="onboard-public-email-error"
              >
                <input
                  name="publicEmailInput"
                  type="email"
                  inputMode="email"
                  value={publicEmail}
                  onChange={(e) => {
                    setPublicEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  aria-invalid={Boolean(emailServerError)}
                  aria-describedby={emailServerError ? "onboard-public-email-error" : undefined}
                  className="input-admin"
                  autoComplete="email"
                  placeholder="hello@yourpharmacy.co.ke"
                />
              </Field>

              <div>
                <Field
                  label="Storefront tagline (optional)"
                  hint="Tap a suggestion below or write your own."
                >
                  <input
                    name="taglineInput"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="input-admin"
                    placeholder="e.g. Care close to home"
                  />
                </Field>
                <div className={polish.chipGroup}>
                  {TAGLINE_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setTagline(chip)}
                      className={`${polish.chipBtn} ${tagline === chip ? polish.chipBtnActive : ""}`}
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              <Field
                label="Short description (optional)"
                hint="Briefly introduce your pharmacy and the community you serve."
              >
                <textarea
                  name="descriptionInput"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-admin"
                  placeholder="Tell patients about prescription dispensing, counselling, or specialty care."
                />
              </Field>
            </div>
          </details>
        </div>

        <div className={`${styles.actions} ${polish.actionsBar} mt-5`}>
          {isReviewEdit ? (
            <button
              type="button"
              onClick={() => router.push(`/onboard?stage=review&pharmacyId=${pharmacy.id}`)}
              className={`btn-ghost justify-center ${polish.secondaryAction}`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Cancel
            </button>
          ) : null}

          <button
            className={`btn-primary justify-center ${polish.primaryAction}`}
            type="submit"
            disabled={pending || !locationReady || !phone.trim()}
          >
            {pending
              ? "Saving details…"
              : isReviewEdit
                ? "Save & return to review"
                : "Save & continue to verification"}
            {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
      </form>
    </div>
  );
}
