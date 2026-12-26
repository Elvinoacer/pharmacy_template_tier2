"use client";

import { useActionState, useEffect, useMemo, useState, type FormEvent } from "react";
import TenantLink, { useTenantSlug } from "../TenantLink";
import Link from "next/link";
import {
  bookVaccinationAction,
  type VaccinationActionState,
} from "@/app/actions/vaccination";
import { toast } from "@/app/components/Toaster";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import {
  PRE_VACCINATION_QUESTIONS,
  CONSENT_TEXT,
  evaluatePreVaccinationScreening,
  type ScreeningAnswers,
  type VaccineSeed,
} from "@/app/lib/vaccination-catalog";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  MessageCircle,
  Phone,
  ShieldAlert,
  Stethoscope,
  Syringe,
} from "lucide-react";

type VaccineOption = {
  slug: string;
  name: string;
  antigen: string;
  pharmacyAdministered: boolean;
  bookable: boolean;
  visSummary: string;
  visTitle: string | null;
  visVersion: string | null;
  contraindications: string[];
  commonSideEffects: string[];
  priceKes: number | null;
};

const fieldClass =
  "mt-1.5 min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-soft)] md:text-sm";

function stepForField(field?: string): number | null {
  if (!field) return null;
  if (field === "vaccineSlug") return 0;
  if (
    ["fullName", "phone", "email", "dateOfBirth", "gender", "preferredDate", "preferredTime", "notes"].includes(field)
  ) {
    return 1;
  }
  if (field.startsWith("q_")) return 2;
  if (["visAcknowledged", "consentType", "consenterName", "consenterRelationship", "signatureName"].includes(field)) {
    return 3;
  }
  return null;
}

export function VaccinationBookingForm({
  vaccines,
  defaultVaccine,
  defaultCampaign,
  defaultName = "",
  defaultPhone = "",
  defaultEmail = "",
  pharmacySlug: pharmacySlugProp,
  pharmacyPhone,
  pharmacyPhoneHref,
  pharmacyWhatsappHref,
}: {
  vaccines: VaccineOption[];
  defaultVaccine?: string;
  defaultCampaign?: string;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
  pharmacySlug?: string;
  pharmacyPhone?: string;
  pharmacyPhoneHref?: string;
  pharmacyWhatsappHref?: string;
}) {
  const tenantSlug = useTenantSlug();
  const pharmacySlug = pharmacySlugProp || tenantSlug || "";
  const bookable = vaccines.filter((v) => v.bookable && v.pharmacyAdministered);
  const [step, setStep] = useState(0);
  const [slug, setSlug] = useState(
    defaultVaccine && bookable.some((v) => v.slug === defaultVaccine)
      ? defaultVaccine
      : bookable[0]?.slug || "",
  );

  // All form fields controlled so server validation errors never wipe user input
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [email, setEmail] = useState(defaultEmail);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [notes, setNotes] = useState("");
  const [answers, setAnswers] = useState<ScreeningAnswers>({});
  const [visAcknowledged, setVisAcknowledged] = useState(false);
  const [consentType, setConsentType] = useState("self");
  const [consenterName, setConsenterName] = useState(defaultName);
  const [consenterRelationship, setConsenterRelationship] = useState("");
  const [signatureName, setSignatureName] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [clientError, setClientError] = useState<{ message: string; field?: string } | null>(null);

  const [state, formAction, pending] = useActionState(bookVaccinationAction, {} as VaccinationActionState);
  const [lastState, setLastState] = useState<VaccinationActionState>(state);

  // Sync echoed values and jump to offending step on server validation error
  if (state !== lastState) {
    setLastState(state);
    if (state?.error && state.code !== "CONTRAINDICATED" && state.outcome !== "contraindicated") {
      if (state.values) {
        const v = state.values;
        if (v.vaccineSlug && bookable.some((b) => b.slug === v.vaccineSlug)) {
          setSlug(v.vaccineSlug);
        }
        if (v.fullName !== undefined) setFullName(v.fullName);
        if (v.phone !== undefined) setPhone(v.phone);
        if (v.email !== undefined) setEmail(v.email);
        if (v.dateOfBirth !== undefined) setDateOfBirth(v.dateOfBirth);
        if (v.gender !== undefined) setGender(v.gender);
        if (v.preferredDate !== undefined) setPreferredDate(v.preferredDate);
        if (v.preferredTime !== undefined) setPreferredTime(v.preferredTime);
        if (v.notes !== undefined) setNotes(v.notes);
        if (v.consentType) setConsentType(v.consentType);
        if (v.consenterName !== undefined) setConsenterName(v.consenterName);
        if (v.consenterRelationship !== undefined) setConsenterRelationship(v.consenterRelationship);
        if (v.signatureName !== undefined) setSignatureName(v.signatureName);
        if (v.visAcknowledged !== undefined) setVisAcknowledged(v.visAcknowledged === "true");

        const nextAnswers: ScreeningAnswers = {};
        for (const q of PRE_VACCINATION_QUESTIONS) {
          const val = v[`q_${q.id}`];
          if (val === "yes" || val === "no" || val === "unsure") {
            nextAnswers[q.id] = val;
          }
        }
        if (Object.keys(nextAnswers).length > 0) {
          setAnswers((prev) => ({ ...prev, ...nextAnswers }));
        }
      }
      const targetStep = stepForField(state.field);
      if (targetStep !== null) {
        setStep(targetStep);
      }
    }
  }

  const normalizedPhone = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneInvalid =
    (phoneTouched || clientError?.field === "phone" || state?.field === "phone") &&
    phone.trim().length > 0 &&
    !normalizedPhone.ok;

  const selected = bookable.find((v) => v.slug === slug) || bookable[0];
  const liveEval = useMemo(() => evaluatePreVaccinationScreening(answers), [answers]);
  const answeredCount = PRE_VACCINATION_QUESTIONS.filter((q) => Boolean(answers[q.id])).length;

  useEffect(() => {
    if (state?.outcome === "contraindicated" || state?.code === "CONTRAINDICATED") {
      if (state.error) toast.error("Pharmacist review required before vaccination");
      return;
    }
    if (state?.success) toast.success(state.success);
    if (state?.error) toast.error(state.error);
  }, [state]);

  function validateStep(targetStep: number): { message: string; field?: string } | null {
    if (targetStep === 0) {
      if (!slug) return { message: "Please choose a vaccine before continuing.", field: "vaccineSlug" };
      return null;
    }
    if (targetStep === 1) {
      if (fullName.trim().length < 2) {
        return { message: "Enter your full name to continue.", field: "fullName" };
      }
      if (!phone.trim()) {
        return { message: "Enter your phone number so the pharmacy can confirm your visit.", field: "phone" };
      }
      if (!normalizeKenyaPhone(phone).ok) {
        return { message: "Enter a valid Kenyan mobile number like 0712 345 678.", field: "phone" };
      }
      return null;
    }
    if (targetStep === 2) {
      const missing = PRE_VACCINATION_QUESTIONS.find((q) => !answers[q.id]);
      if (missing) {
        return {
          message: `Please answer every screening question before continuing. Next unanswered: “${missing.prompt}”`,
          field: `q_${missing.id}`,
        };
      }
      return null;
    }
    if (targetStep === 3) {
      if (!visAcknowledged) {
        return {
          message: "Please confirm you have read and understood the vaccine information sheet.",
          field: "visAcknowledged",
        };
      }
      if (consenterName.trim().length < 2) {
        return {
          message: "Enter the name of the person giving consent.",
          field: "consenterName",
        };
      }
      if (signatureName.trim().length < 2) {
        return {
          message: "Type your full name as an electronic signature to submit.",
          field: "signatureName",
        };
      }
      return null;
    }
    return null;
  }

  function handleContinue() {
    const issue = validateStep(step);
    if (issue) {
      setClientError(issue);
      if (issue.field === "phone") setPhoneTouched(true);
      return;
    }
    setClientError(null);
    setStep((s) => Math.min(3, s + 1));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    for (let s = 0; s <= 3; s += 1) {
      const issue = validateStep(s);
      if (issue) {
        e.preventDefault();
        setStep(s);
        setClientError(issue);
        if (issue.field === "phone") setPhoneTouched(true);
        return;
      }
    }
    setClientError(null);
  }

  if (bookable.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--elev-1)] sm:p-8">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          Online booking is not open for pharmacy-administered vaccines right now.
        </p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Call us or request preventive counselling and referral.
        </p>
        <TenantLink href="/preventive" className="btn-primary mt-5 inline-flex min-h-12 px-5 text-sm">
          Preventive services
        </TenantLink>
      </div>
    );
  }

  // Clinical caution card for contraindicated outcomes (NEVER show green CheckCircle2)
  if (state?.outcome === "contraindicated" || state?.code === "CONTRAINDICATED") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-6 shadow-[var(--elev-1)] sm:p-8"
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-[var(--status-danger)]">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--status-danger)]">
          Clinical safety caution · Not booked for vaccination
        </p>
        <h2
          className="mt-1.5 text-2xl font-semibold text-[var(--text-primary)]"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          Pharmacist review required before booking
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
          {state.error ||
            "Based on your screening answers, we cannot proceed with this vaccination online. A pharmacist or clinician must review your history first."}
        </p>
        {state.appointmentId && (
          <p className="clinical-num mt-3 text-xs font-semibold text-[var(--text-secondary)]">
            Review reference: {state.appointmentId.slice(0, 8).toUpperCase()}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {pharmacyPhoneHref ? (
            <a href={pharmacyPhoneHref} className="btn-primary min-h-11 px-5 text-sm">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call pharmacist{pharmacyPhone ? ` (${pharmacyPhone})` : ""}
            </a>
          ) : (
            <TenantLink href="/contact" className="btn-primary min-h-11 px-5 text-sm">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Contact pharmacist
            </TenantLink>
          )}
          {pharmacyWhatsappHref && (
            <a
              href={pharmacyWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost min-h-11 px-5 text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp pharmacist
            </a>
          )}
          <TenantLink href="/vaccinations" className="btn-ghost min-h-11 px-5 text-sm">
            Back to vaccines
          </TenantLink>
        </div>
      </div>
    );
  }

  if (state?.success || state?.appointmentId) {
    const isDefer = state.outcome === "defer";
    const isRefer = state.outcome === "refer";
    const isCaution = isDefer || isRefer;

    return (
      <div
        role="status"
        className={`rounded-2xl border bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8 ${
          isCaution ? "border-[var(--status-warning)]" : "border-[var(--status-success)]"
        }`}
      >
        <span
          className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
            isCaution
              ? "bg-[var(--status-warning-soft)] text-[var(--status-warning)]"
              : "bg-[var(--status-success-soft)] text-[var(--status-success)]"
          }`}
        >
          {isDefer ? (
            <Clock className="h-7 w-7" aria-hidden="true" />
          ) : isRefer ? (
            <Stethoscope className="h-7 w-7" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          )}
        </span>
        <h2
          className="mt-4 text-2xl font-semibold text-[var(--text-primary)]"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          {isDefer
            ? "Waiting period recommended"
            : isRefer
              ? "Sent for pharmacist review"
              : "Booking request received"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {state.success || state.error}
        </p>
        {state.outcome && (
          <p
            className={`mt-3 text-xs font-semibold uppercase tracking-wider ${
              isCaution ? "text-[var(--status-warning)]" : "text-[var(--status-success)]"
            }`}
          >
            Screening outcome: {state.outcome}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {isCaution && pharmacyWhatsappHref && (
            <a
              href={pharmacyWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary min-h-11 px-5 text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp pharmacist
            </a>
          )}
          <TenantLink href="/vaccinations" className={`${isCaution && pharmacyWhatsappHref ? "btn-ghost" : "btn-primary"} min-h-11 px-5 text-sm`}>
            Back to vaccines
          </TenantLink>
          <Link href="/portal/vaccinations" className="btn-ghost min-h-11 px-5 text-sm">
            View my immunisation record
          </Link>
        </div>
      </div>
    );
  }

  const steps = ["Vaccine", "Your details", "Screening", "Consent"];
  const activeErrorMessage = clientError?.message || state?.error;

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-8"
    >
      <input type="hidden" name="pharmacySlug" value={pharmacySlug} />
      <input type="hidden" name="vaccineSlug" value={slug} />
      <input type="hidden" name="campaignSlug" value={defaultCampaign || ""} />

      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)] sm:hidden">
          Step {step + 1} of {steps.length}: {steps[step]}
        </p>
        <ol className="flex flex-wrap gap-2" aria-label="Booking progress">
          {steps.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}>
              <button
                type="button"
                onClick={() => {
                  if (i <= step) {
                    setClientError(null);
                    setStep(i);
                  }
                }}
                disabled={i > step}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  i === step
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                    : i < step
                      ? "cursor-pointer border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)]"
                      : "cursor-default border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {i + 1}. {label}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {activeErrorMessage && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
          <span>{activeErrorMessage}</span>
        </div>
      )}

      {/* Step 0: Vaccine */}
      <div className={step === 0 ? "" : "hidden"} aria-hidden={step !== 0}>
        <div className="space-y-3">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Which vaccine do you need?</p>
          <div className="grid gap-2.5">
            {bookable.map((v) => (
              <label
                key={v.slug}
                className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  slug === v.slug
                    ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-control)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]"
                }`}
              >
                <input
                  type="radio"
                  name="vaccineChoice"
                  className="mt-1 h-4 w-4 accent-[var(--brand-primary)]"
                  checked={slug === v.slug}
                  onChange={() => {
                    setSlug(v.slug);
                    if (clientError?.field === "vaccineSlug") setClientError(null);
                  }}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">{v.name}</span>
                  <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">{v.antigen}</span>
                  {v.priceKes != null && v.priceKes > 0 && (
                    <span className="clinical-num mt-1 inline-block text-xs font-bold text-[var(--brand-primary)]">
                      KES {v.priceKes.toLocaleString("en-KE")}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Step 1: Patient details */}
      <div className={step === 1 ? "grid gap-4 sm:grid-cols-2" : "hidden"} aria-hidden={step !== 1}>
        <ControlledField
          label="Full name"
          name="fullName"
          value={fullName}
          onChange={(val) => {
            setFullName(val);
            if (!consenterName || consenterName === fullName) setConsenterName(val);
            if (clientError?.field === "fullName") setClientError(null);
          }}
          autoComplete="name"
          required
          invalid={clientError?.field === "fullName" || state?.field === "fullName"}
        />
        <div className="block text-sm">
          <label htmlFor="vax-phone" className="font-semibold text-[var(--text-primary)]">
            Phone *
          </label>
          <input
            id="vax-phone"
            type="tel"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (clientError?.field === "phone") setClientError(null);
            }}
            onBlur={() => setPhoneTouched(true)}
            placeholder="07XX XXX XXX"
            aria-required="true"
            aria-invalid={phoneInvalid ? "true" : undefined}
            aria-describedby={phoneInvalid ? "vax-phone-error" : "vax-phone-hint"}
            className={`${fieldClass} ${phoneInvalid ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[var(--status-danger-soft)]" : ""}`}
          />
          {phoneInvalid ? (
            <p id="vax-phone-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Use a Kenyan mobile number like 0712 345 678.
            </p>
          ) : normalizedPhone.ok ? (
            <p id="vax-phone-hint" className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]">
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Will use <span className="clinical-num font-semibold">{normalizedPhone.display}</span> ({normalizedPhone.e164}).
            </p>
          ) : (
            <p id="vax-phone-hint" className="mt-1.5 text-xs text-[var(--text-tertiary)]">
              Used for pharmacist confirmation &amp; appointment SMS only.
            </p>
          )}
        </div>
        <ControlledField
          label="Email (optional)"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
        />
        <ControlledField
          label="Date of birth (optional)"
          name="dateOfBirth"
          type="date"
          value={dateOfBirth}
          onChange={setDateOfBirth}
        />
        <label className="block text-sm">
          <span className="font-semibold text-[var(--text-primary)]">Gender (optional)</span>
          <select
            name="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className={fieldClass}
          >
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </label>
        <ControlledField
          label="Preferred date (optional)"
          name="preferredDate"
          type="date"
          value={preferredDate}
          onChange={setPreferredDate}
        />
        <ControlledField
          label="Preferred time (optional)"
          name="preferredTime"
          value={preferredTime}
          onChange={setPreferredTime}
          placeholder="e.g. 10:30"
        />
        <label className="block text-sm sm:col-span-2">
          <span className="font-semibold text-[var(--text-primary)]">Notes for the pharmacist (optional)</span>
          <textarea
            name="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={fieldClass}
            placeholder="Travel dates, pregnancy, medicines, previous records…"
          />
        </label>
      </div>

      {/* Step 2: Screening questionnaire */}
      <div className={step === 2 ? "space-y-4" : "hidden"} aria-hidden={step !== 2}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-[var(--text-secondary)]">
            Answer honestly. This is a safety screen, not a diagnosis. A pharmacist reviews every questionnaire.
          </p>
          <span className="clinical-num shrink-0 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
            {answeredCount} / {PRE_VACCINATION_QUESTIONS.length} answered
          </span>
        </div>
        {PRE_VACCINATION_QUESTIONS.map((q) => {
          const isMissingHighlighted =
            clientError?.field === `q_${q.id}` || state?.field === `q_${q.id}`;
          return (
            <fieldset
              key={q.id}
              className={`rounded-xl border p-4 ${
                isMissingHighlighted
                  ? "border-[var(--status-danger)] bg-[var(--status-danger-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
              }`}
            >
              <legend className="text-sm font-semibold text-[var(--text-primary)]">{q.prompt}</legend>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{q.help}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["no", "yes", "unsure"] as const).map((val) => (
                  <label
                    key={val}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition ${
                      answers[q.id] === val
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      value={val}
                      className="h-4 w-4 accent-[var(--brand-primary)]"
                      checked={answers[q.id] === val}
                      onChange={() => {
                        setAnswers((a) => ({ ...a, [q.id]: val }));
                        if (clientError?.field === `q_${q.id}`) setClientError(null);
                      }}
                    />
                    {val === "no" ? "No" : val === "yes" ? "Yes" : "Not sure"}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
        {answeredCount === PRE_VACCINATION_QUESTIONS.length && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
              liveEval.outcome === "eligible"
                ? "border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--text-primary)]"
                : liveEval.outcome === "defer" || liveEval.outcome === "refer"
                  ? "border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--text-primary)]"
                  : "border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]"
            }`}
          >
            {liveEval.outcome === "eligible" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
            ) : liveEval.outcome === "contraindicated" ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">
                {liveEval.outcome === "contraindicated"
                  ? "Pharmacist review required before booking"
                  : liveEval.outcome === "defer"
                    ? "Waiting period may be recommended"
                    : liveEval.outcome === "refer"
                      ? "Pharmacist review needed"
                      : "Eligible for pharmacist-reviewed booking"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{liveEval.reason}</p>
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Consent */}
      <div className={step === 3 ? "space-y-4" : "hidden"} aria-hidden={step !== 3}>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <FileText className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            {selected.visTitle || "Vaccine information"}
            {selected.visVersion ? ` · ${selected.visVersion}` : ""}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{selected.visSummary}</p>
          {selected.commonSideEffects.length > 0 && (
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Common reactions: {selected.commonSideEffects.join(", ")}.
            </p>
          )}
          {selected.contraindications.length > 0 && (
            <p className="mt-2 text-xs font-medium text-[var(--status-danger)]">
              Do not proceed if: {selected.contraindications.join("; ")}.
            </p>
          )}
        </div>
        <label
          className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--text-primary)] ${
            clientError?.field === "visAcknowledged" || state?.field === "visAcknowledged"
              ? "border-[var(--status-danger)]"
              : "border-[var(--border-control)]"
          }`}
        >
          <input
            type="checkbox"
            name="visAcknowledged"
            value="true"
            checked={visAcknowledged}
            onChange={(e) => {
              setVisAcknowledged(e.target.checked);
              if (clientError?.field === "visAcknowledged") setClientError(null);
            }}
            aria-required="true"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand-primary)]"
          />
          <span>I have read and understood the vaccine information for {selected.name}.</span>
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[var(--text-primary)]">Who is consenting?</span>
          <select
            name="consentType"
            value={consentType}
            onChange={(e) => setConsentType(e.target.value)}
            className={fieldClass}
          >
            <option value="self">I am the patient</option>
            <option value="parent_guardian">Parent / legal guardian</option>
            <option value="caregiver">Authorised caregiver</option>
          </select>
        </label>
        <ControlledField
          label="Consenter name"
          name="consenterName"
          value={consenterName}
          onChange={(val) => {
            setConsenterName(val);
            if (clientError?.field === "consenterName") setClientError(null);
          }}
          required
          invalid={clientError?.field === "consenterName" || state?.field === "consenterName"}
        />
        <ControlledField
          label="Relationship (if not self, optional)"
          name="consenterRelationship"
          value={consenterRelationship}
          onChange={setConsenterRelationship}
          placeholder="e.g. mother, father, caregiver"
        />
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Consent statement</p>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">{CONSENT_TEXT}</p>
        </div>
        <ControlledField
          label="Type your full name as a signature"
          name="signatureName"
          value={signatureName}
          onChange={(val) => {
            setSignatureName(val);
            if (clientError?.field === "signatureName") setClientError(null);
          }}
          required
          invalid={clientError?.field === "signatureName" || state?.field === "signatureName"}
        />
        <p className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
          You can withdraw consent before the dose is given. After administration, the clinical record is retained as required by local rules.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setClientError(null);
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0 || pending}
          className="inline-flex min-h-10 w-auto items-center gap-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-subtle)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11 sm:px-4"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={handleContinue}
            className="btn-primary min-h-10 px-5 text-sm sm:min-h-11 sm:px-6"
          >
            Continue <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="btn-primary min-h-10 px-5 text-sm sm:min-h-11 sm:px-6"
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Syringe className="h-4 w-4" aria-hidden="true" />
            )}
            {pending ? "Submitting…" : "Submit booking & consent"}
          </button>
        )}
      </div>
    </form>
  );
}

function ControlledField({
  label,
  name,
  type = "text",
  inputMode,
  autoComplete,
  value,
  onChange,
  required,
  invalid,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  inputMode?: "tel" | "email" | "numeric" | "text";
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="font-semibold text-[var(--text-primary)]">
        {label}
        {required ? " *" : ""}
      </span>
      <input
        type={type}
        name={name}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-required={required ? "true" : undefined}
        aria-invalid={invalid ? "true" : undefined}
        placeholder={placeholder}
        className={`${fieldClass} ${invalid ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[var(--status-danger-soft)]" : ""}`}
      />
    </label>
  );
}

export type { VaccineSeed };

