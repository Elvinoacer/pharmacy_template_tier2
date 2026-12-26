"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import TenantLink, { useTenantSlug } from "../TenantLink";
import Link from "next/link";
import {
  bookVaccinationAction,
  type VaccinationActionState,
} from "@/app/actions/vaccination";
import { toast } from "@/app/components/Toaster";
import {
  PRE_VACCINATION_QUESTIONS,
  CONSENT_TEXT,
  evaluatePreVaccinationScreening,
  type ScreeningAnswers,
  type VaccineSeed,
} from "@/app/lib/vaccination-catalog";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  ShieldAlert,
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

export function VaccinationBookingForm({
  vaccines,
  defaultVaccine,
  defaultCampaign,
  defaultName = "",
  defaultPhone = "",
  defaultEmail = "",
  pharmacySlug: pharmacySlugProp,
}: {
  vaccines: VaccineOption[];
  defaultVaccine?: string;
  defaultCampaign?: string;
  defaultName?: string;
  defaultPhone?: string;
  defaultEmail?: string;
  pharmacySlug?: string;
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
  const [answers, setAnswers] = useState<ScreeningAnswers>({});
  const [state, formAction, pending] = useActionState(bookVaccinationAction, {} as VaccinationActionState);

  const selected = bookable.find((v) => v.slug === slug) || bookable[0];
  const liveEval = useMemo(() => evaluatePreVaccinationScreening(answers), [answers]);

  useEffect(() => {
    if (state?.success) toast.success(state.success);
    if (state?.error) toast.error(state.error);
  }, [state]);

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

  if (state?.success || state?.appointmentId) {
    return (
      <div className="rounded-2xl border border-[var(--status-success)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2
          className="mt-4 text-2xl font-semibold text-[var(--text-primary)]"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          Request received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {state.success || state.error}
        </p>
        {state.outcome && (
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
            Screening outcome: {state.outcome}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <TenantLink href="/vaccinations" className="btn-primary min-h-12 px-5 text-sm">
            Back to vaccines
          </TenantLink>
          <Link href="/portal/vaccinations" className="btn-ghost min-h-12 px-5 text-sm">
            View my immunisation record
          </Link>
        </div>
      </div>
    );
  }

  const steps = ["Vaccine", "Your details", "Screening", "Consent"];

  return (
    <form
      action={formAction}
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
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                i === step
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                  : i < step
                    ? "border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>
      </div>

      {state?.error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          {state.error}
        </div>
      )}

      <div className={step === 0 ? "" : "hidden"}>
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
                  onChange={() => setSlug(v.slug)}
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

      <div className={step === 1 ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
        <Field label="Full name" name="fullName" defaultValue={defaultName} autoComplete="name" required />
        <Field label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={defaultPhone} required />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" defaultValue={defaultEmail} />
        <Field label="Date of birth" name="dateOfBirth" type="date" />
        <label className="block text-sm">
          <span className="font-semibold text-[var(--text-primary)]">Gender (optional)</span>
          <select name="gender" className={fieldClass}>
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </label>
        <Field label="Preferred date" name="preferredDate" type="date" />
        <Field label="Preferred time" name="preferredTime" placeholder="e.g. 10:30" />
        <label className="block text-sm sm:col-span-2">
          <span className="font-semibold text-[var(--text-primary)]">Notes for the pharmacist</span>
          <textarea
            name="notes"
            rows={3}
            className={fieldClass}
            placeholder="Travel dates, pregnancy, medicines, previous records…"
          />
        </label>
      </div>

      <div className={step === 2 ? "space-y-4" : "hidden"}>
        <p className="text-sm text-[var(--text-secondary)]">
          Answer honestly. This is a safety screen, not a diagnosis. A pharmacist still reviews every questionnaire.
        </p>
        {PRE_VACCINATION_QUESTIONS.map((q) => (
          <fieldset key={q.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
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
                    required
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                    checked={answers[q.id] === val}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: val }))}
                  />
                  {val === "no" ? "No" : val === "yes" ? "Yes" : "Not sure"}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-4 text-sm ${
            liveEval.outcome === "eligible"
              ? "border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--text-primary)]"
              : liveEval.outcome === "defer"
                ? "border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--text-primary)]"
                : "border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]"
          }`}
        >
          <p className="font-semibold">Provisional screening: {liveEval.outcome}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{liveEval.reason}</p>
        </div>
      </div>

      <div className={step === 3 ? "space-y-4" : "hidden"}>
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
        <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--text-primary)]">
          <input
            type="checkbox"
            name="visAcknowledged"
            value="true"
            required
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand-primary)]"
          />
          <span>I have read and understood the vaccine information for {selected.name}.</span>
        </label>
        <label className="block text-sm">
          <span className="font-semibold text-[var(--text-primary)]">Who is consenting?</span>
          <select name="consentType" defaultValue="self" className={fieldClass}>
            <option value="self">I am the patient</option>
            <option value="parent_guardian">Parent / legal guardian</option>
            <option value="caregiver">Authorised caregiver</option>
          </select>
        </label>
        <Field label="Consenter name" name="consenterName" defaultValue={defaultName} required />
        <Field
          label="Relationship (if not self)"
          name="consenterRelationship"
          placeholder="e.g. mother, father, caregiver"
        />
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">Consent statement</p>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">{CONSENT_TEXT}</p>
        </div>
        <Field label="Type your full name as a signature" name="signatureName" required />
        <p className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
          You can withdraw consent before the dose is given. After administration, the clinical record is retained as required by local rules.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || pending}
          className="inline-flex min-h-10 w-auto items-center gap-1 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-subtle)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11 sm:px-4"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(3, s + 1))}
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
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Syringe className="h-4 w-4" aria-hidden="true" />}
            {pending ? "Submitting…" : "Submit booking & consent"}
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  inputMode,
  autoComplete,
  defaultValue,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  inputMode?: "tel" | "email" | "numeric" | "text";
  autoComplete?: string;
  defaultValue?: string;
  required?: boolean;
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
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className={fieldClass}
      />
    </label>
  );
}

export type { VaccineSeed };
