"use client";

import { useActionState, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, CheckCircle2, Clock3, LogIn, UserRound } from "lucide-react";
import { createPharmacyDraftAction, type OnboardState } from "@/app/actions/onboard";
import { slugifyPharmacyName } from "@/app/lib/slug";
import PasswordField from "@/app/components/PasswordField";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUFFIX_CHIPS = ["Pharmacy", "Chemist", "Healthcare", "Pharmaceuticals", "Clinic Chemist"];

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

export function AccountStep({
  snapshot,
  initialName,
}: {
  snapshot: PharmacyOnboardingSnapshot;
  initialName?: string;
}) {
  const router = useRouter();
  const user = snapshot.user;
  const existingPharmacy = snapshot.pharmacy;
  const prefillName = existingPharmacy?.name || initialName?.trim() || "";

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [name, setName] = useState(prefillName);
  const [slug, setSlug] = useState(
    existingPharmacy?.slug || (prefillName ? slugifyPharmacyName(prefillName) : ""),
  );
  const [legalName, setLegalName] = useState(existingPharmacy?.legalName || "");
  const [customizingSlug, setCustomizingSlug] = useState(false);
  const [emailBlurError, setEmailBlurError] = useState<string | null>(null);
  const [clearedFields, setClearedFields] = useState<Set<string>>(() => new Set());

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);

  const [state, formAction, pending] = useActionState(createPharmacyDraftAction, {} as OnboardState);
  const liveSlug = useMemo(() => slug || slugifyPharmacyName(name), [slug, name]);

  // Sync echoed non-secret values from server action errors without wiping typed input
  useEffect(() => {
    setClearedFields(new Set());
    if (state.values) {
      if (typeof state.values.fullName === "string" && state.values.fullName) {
        setFullName(state.values.fullName);
      }
      if (typeof state.values.email === "string" && state.values.email) {
        setEmail(state.values.email);
      }
      if (typeof state.values.name === "string" && state.values.name) {
        setName(state.values.name);
      }
      if (typeof state.values.slug === "string" && state.values.slug) {
        setSlug(state.values.slug);
      }
      if (typeof state.values.legalName === "string") {
        setLegalName(state.values.legalName);
      }
    }
    if (state.field === "slug") {
      setCustomizingSlug(true);
    }
    if (state.field === "fullName") fullNameRef.current?.focus();
    else if (state.field === "email") emailRef.current?.focus();
    else if (state.field === "name") nameRef.current?.focus();
    else if (state.field === "slug") slugRef.current?.focus();
  }, [state]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("afyvia-onboard-sync", {
          detail: {
            name: name || undefined,
            slug: liveSlug || undefined,
          },
        }),
      );
    }
  }, [name, liveSlug]);

  useEffect(() => {
    if (state.pharmacyId || state.success) {
      router.refresh();
    }
  }, [state.pharmacyId, state.success, router]);

  function clearFieldError(field: string) {
    setClearedFields((prev) => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  }

  function handleSuffixClick(suffix: string) {
    clearFieldError("name");
    if (!name.trim()) {
      setName(suffix);
      if (!existingPharmacy) setSlug(slugifyPharmacyName(suffix));
    } else if (!name.toLowerCase().includes(suffix.toLowerCase())) {
      const newName = `${name.trim()} ${suffix}`;
      setName(newName);
      if (!existingPharmacy) setSlug(slugifyPharmacyName(newName));
    }
  }

  const fullNameError =
    state.field === "fullName" && !clearedFields.has("fullName") ? state.error : undefined;
  const emailServerError =
    state.field === "email" && !clearedFields.has("email") ? state.error : undefined;
  const emailError = emailServerError || emailBlurError || undefined;
  const passwordError =
    state.field === "password" && !clearedFields.has("password") ? state.error : undefined;
  const nameError =
    state.field === "name" && !clearedFields.has("name") ? state.error : undefined;
  const slugError =
    state.field === "slug" && !clearedFields.has("slug") ? state.error : undefined;
  const isEmailExists = state.code === "EMAIL_EXISTS";

  return (
    <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={pending}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 1 of 5 · Account &amp; Pharmacy</span>
        {existingPharmacy ? (
          <span className={polish.savedPill}>
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Draft started
          </span>
        ) : (
          <span className={polish.savedPill}>
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> About 4 minutes to submit
          </span>
        )}
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Create your pharmacy account</h2>
        <p>
          Register your owner login and enter the trading name patients know you by. Your listing stays private until review approval.
        </p>
      </header>

      {isEmailExists ? (
        <div
          className="mb-4 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--brand-primary)_30%,transparent)] bg-[var(--brand-soft)] p-4 text-sm text-[var(--text-primary)]"
          role="alert"
        >
          <p className="font-semibold">
            {email ? `${email} already has an Afyvia account.` : "This email already has an Afyvia account."}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Sign in to pick up right where you left off without starting over.
          </p>
          <Link
            href="/login?next=/onboard"
            className="btn-primary mt-3 inline-flex min-h-10 items-center gap-2 px-4 text-xs font-semibold"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in to resume
          </Link>
        </div>
      ) : state.error && state.field === "general" ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {state.error}
        </p>
      ) : state.error ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          Please check the highlighted field below.
        </p>
      ) : null}

      <form action={formAction}>
        <div className={polish.contentStack}>
          {!user ? (
            <section className={polish.panel}>
              <PanelHeader
                icon={<UserRound className="h-5 w-5" aria-hidden="true" />}
                title="1. Owner account credentials"
                copy="Secure administrator access for managing your pharmacy inventory and orders."
              />
              <div className={polish.fieldsGrid}>
                <Field
                  label="Your full name (required)"
                  error={fullNameError}
                  errorId="onboard-fullname-error"
                >
                  <input
                    ref={fullNameRef}
                    name="fullName"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError("fullName");
                    }}
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    aria-invalid={Boolean(fullNameError)}
                    aria-describedby={fullNameError ? "onboard-fullname-error" : undefined}
                    className="input-admin"
                    placeholder="e.g. Dr. Jane Mwangi"
                  />
                </Field>
                <Field
                  label="Work email (required)"
                  hint="Used for verification and ownership recovery."
                  error={emailError}
                  errorId="onboard-email-error"
                >
                  <input
                    ref={emailRef}
                    name="email"
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEmail(next);
                      clearFieldError("email");
                      if (emailBlurError && (!next.trim() || EMAIL_RE.test(next.trim()))) {
                        setEmailBlurError(null);
                      }
                    }}
                    onBlur={() => {
                      const trimmed = email.trim();
                      if (trimmed && !EMAIL_RE.test(trimmed)) {
                        setEmailBlurError("Enter a valid email address (for example owner@pharmacy.co.ke).");
                      } else {
                        setEmailBlurError(null);
                      }
                    }}
                    autoComplete="email"
                    enterKeyHint="next"
                    required
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "onboard-email-error" : undefined}
                    className="input-admin"
                    placeholder="owner@yourpharmacy.co.ke"
                  />
                </Field>
              </div>
              <div className={`mt-3 ${polish.formField}`}>
                <PasswordField
                  label="Password"
                  name="password"
                  autoComplete="new-password"
                  showRequirements
                  onValueChange={() => clearFieldError("password")}
                  required
                />
                {passwordError ? (
                  <p className={`${styles.fieldError} mt-1.5`} role="alert">
                    {passwordError}
                  </p>
                ) : null}
              </div>
            </section>
          ) : (
            <section className={polish.panel}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <PanelHeader
                  icon={<UserRound className="h-5 w-5" aria-hidden="true" />}
                  title="Signed in as owner"
                  copy={user.email}
                />
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--brand-soft-strong)] bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Signed in
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Creating this pharmacy under <strong>{user.fullName || user.email}</strong>.
              </p>
            </section>
          )}

          <section className={polish.panel}>
            <PanelHeader
              icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
              title="2. Pharmacy storefront name"
              copy="The public name patients and doctors will recognise on Afyvia."
            />

            <Field
              label="Pharmacy trading name (required)"
              hint="Tap a quick suffix below or type your full storefront name."
              error={nameError}
              errorId="onboard-name-error"
            >
              <input
                ref={nameRef}
                name="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError("name");
                  if (!existingPharmacy) setSlug(slugifyPharmacyName(e.target.value));
                }}
                className="input-admin text-base font-semibold"
                placeholder="e.g. Coast Care Pharmacy"
                autoComplete="organization"
                enterKeyHint="done"
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? "onboard-name-error" : undefined}
              />
            </Field>

            <div className="mt-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Quick add suffix:</span>
              <div className={polish.chipGroup}>
                {SUFFIX_CHIPS.map((suffix) => (
                  <button
                    key={suffix}
                    type="button"
                    onClick={() => handleSuffixClick(suffix)}
                    className={polish.chipBtn}
                  >
                    + {suffix}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--status-success)]" aria-hidden="true" />
                <span className="font-mono text-xs text-[var(--text-secondary)]">/p/</span>
                <span className="truncate font-mono text-xs font-bold text-[var(--brand-primary)]">
                  {slug || liveSlug || "your-pharmacy"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingSlug((open) => !open)}
                className={polish.prefillBtn}
              >
                {customizingSlug ? "Hide custom URL" : "Customize URL"}
              </button>
            </div>

            {customizingSlug ? (
              <div className="mt-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
                <Field
                  label="Custom public URL handle"
                  hint="Lowercase letters, numbers, and hyphens only."
                  error={slugError}
                  errorId="onboard-slug-error"
                >
                  <div className={styles.slug}>
                    <span>/p/</span>
                    <input
                      ref={slugRef}
                      name="slug"
                      value={slug || liveSlug}
                      onChange={(e) => {
                        setSlug(e.target.value.toLowerCase());
                        clearFieldError("slug");
                      }}
                      className="input-admin font-mono text-sm"
                      aria-invalid={Boolean(slugError)}
                      aria-describedby={slugError ? "onboard-slug-error" : undefined}
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </div>
                </Field>
              </div>
            ) : (
              <input type="hidden" name="slug" value={slug || liveSlug} />
            )}

            <details className={`${styles.optional} ${polish.optionalPanel} mt-4`}>
              <summary>
                Different registered business name? <span>Optional</span>
              </summary>
              <div className={polish.optionalBody}>
                <Field
                  label="Registered legal business name (optional)"
                  hint="Appears on official BRS documents or tax invoices."
                >
                  <input
                    name="legalName"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    className="input-admin"
                    autoComplete="organization"
                    placeholder="e.g. Coast Care Pharmaceuticals Ltd"
                  />
                </Field>
              </div>
            </details>
          </section>
        </div>

        <div className={`${styles.actions} ${polish.actionsBar} mt-5`}>
          <button
            className={`btn-primary justify-center ${polish.primaryAction}`}
            type="submit"
            disabled={pending}
          >
            {pending ? "Creating pharmacy draft…" : "Create pharmacy & continue"}
            {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>

        {!user ? (
          <p className={styles.signIn}>
            Already started? <Link href="/login?next=/onboard">Sign in to resume</Link>
          </p>
        ) : null}
      </form>
    </div>
  );
}
