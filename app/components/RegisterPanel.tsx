"use client";

import { useActionState, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import type { AuthActionState } from "@/app/actions/auth";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";
import { platform } from "@/app/lib/data";
import { evaluatePassword, PASSWORD_RULES } from "@/app/lib/password";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { isSafeInternalPath } from "@/app/lib/session-claim";

type Props = {
  next?: string;
  initialEmail?: string;
  action: (prev: AuthActionState, formData: FormData) => Promise<AuthActionState>;
};

function validateEmailInline(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Enter your email address.";
  if (!value.includes("@")) return "Add the @ symbol, e.g. name@example.com.";
  const [local, domain] = value.split("@");
  if (!local) return "Add the part before @, e.g. name@example.com.";
  if (!domain || !domain.includes(".") || domain.endsWith(".")) {
    return "Add a valid domain after @, e.g. name@example.com.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address, such as name@example.com.";
  }
  return null;
}

function BrandCrossMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9.5" y="3.5" width="5" height="17" rx="1.8" fill="currentColor" />
      <rect x="3.5" y="9.5" width="17" height="5" rx="1.8" fill="currentColor" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 0 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function RegisterPanel({ action, next, initialEmail = "" }: Props) {
  const [state, formAction, pending] = useActionState(action, {} as AuthActionState);
  const [csrfToken, setCsrfToken] = useState("");
  const [csrfError, setCsrfError] = useState<string | null>(null);
  const [csrfRetrying, setCsrfRetrying] = useState(false);
  const [csrfRetriedState, setCsrfRetriedState] = useState<AuthActionState | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Sync echoed non-secret values when server action returns an error
  const [lastSyncedState, setLastSyncedState] = useState(state);
  if (state !== lastSyncedState) {
    setLastSyncedState(state);
    if (state?.values) {
      if (state.values.firstName !== undefined) setFirstName(state.values.firstName);
      if (state.values.lastName !== undefined) setLastName(state.values.lastName);
      if (state.values.email !== undefined) setEmail(state.values.email);
      if (state.values.phone !== undefined) setPhone(state.values.phone);
    }
  }

  const safeNext = isSafeInternalPath(next) ? next : "";
  const phoneNormalized = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneError =
    phoneTouched && phone.trim().length > 0 && !phoneNormalized.ok
      ? "Enter a valid Kenyan mobile number like 0712 345 678."
      : null;

  const pwCheck = useMemo(() => evaluatePassword(password), [password]);
  const confirmMismatch = confirm.length > 0 && password.length > 0 && password !== confirm;
  const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
  const filledSegments = password ? Math.max(1, Math.round(pwCheck.score * 6)) : 0;
  const canSubmit = Boolean(csrfToken) && !pending && !csrfRetrying && agreed && pwCheck.ok && !confirmMismatch;

  const loadCsrf = useCallback(async () => {
    setCsrfRetrying(true);
    try {
      const res = await fetch("/api/csrf", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`CSRF endpoint returned ${res.status}`);
      const data = (await res.json()) as { token?: string };
      if (!data.token) throw new Error("CSRF token missing from response");
      setCsrfToken(data.token);
      setCsrfError(null);
      return true;
    } catch (error) {
      console.error("[RegisterPanel] CSRF bootstrap failed", error);
      setCsrfError("Could not prepare a secure session. Tap retry below to try again.");
      return false;
    } finally {
      setCsrfRetrying(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/csrf", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`CSRF endpoint returned ${res.status}`);
        const data = (await res.json()) as { token?: string };
        if (!data.token) throw new Error("CSRF token missing from response");
        if (!cancelled) {
          setCsrfToken(data.token);
          setCsrfError(null);
        }
      } catch (error) {
        console.error("[RegisterPanel] CSRF bootstrap failed", error);
        if (!cancelled) setCsrfError("Could not prepare a secure session. Tap retry below to try again.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signInWithEmailHref = useMemo(() => {
    const params = new URLSearchParams();
    const targetEmail = (state?.values?.email || email).trim();
    if (targetEmail) params.set("email", targetEmail);
    if (safeNext) params.set("next", safeNext);
    const qs = params.toString();
    return qs ? `/login?${qs}` : "/login";
  }, [email, safeNext, state?.values?.email]);

  const showCsrfRetry = Boolean(csrfError) || state?.code === "CSRF";
  const effectiveError =
    state?.code === "CSRF" && csrfRetriedState === state
      ? csrfError
      : state?.error || csrfError;

  return (
    <main className="relative isolate flex min-h-[100dvh] w-full items-center justify-center overflow-x-clip bg-[var(--bg-canvas)] px-3 py-4 text-[var(--text-primary)] sm:px-6 sm:py-8">
      <AtmosphericCanvas variant="subtle" />
      <GlimmerCard className="mx-auto w-full max-w-[1080px] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-2)]">
        <div className="grid overflow-hidden rounded-[calc(var(--radius-xl)-1px)] lg:grid-cols-[5fr_7fr]">
        <aside className="group relative isolate hidden min-h-[620px] flex-col justify-between overflow-hidden border-r border-[#273140] bg-[#0b0f14] p-9 text-[#f1f5f9] lg:flex">
          <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
            <img
              src="/images/studio/auth-obsidian-art.webp"
              alt=""
              className="h-full w-full object-cover object-center opacity-75 transition-transform duration-700 ease-out motion-safe:lg:group-hover:scale-[1.022]"
            />
          </div>
          <AtmosphericCanvas variant="vault" twinkle className="z-0 opacity-90" />
          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,15,20,0.9) 0%, rgba(11,15,20,0.38) 38%, rgba(11,15,20,0.45) 62%, rgba(11,15,20,0.95) 100%)",
            }}
          />

          <div className="relative z-[2]">
            <Link href="/" className="inline-flex min-h-11 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#96c6fc]/30 bg-[#161d27]/85 text-[#96c6fc] backdrop-blur-sm">
                <BrandCrossMark size={18} />
              </span>
              <span>
                <span
                  className="block text-lg font-semibold leading-none text-[#f1f5f9]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {platform.name}
                </span>
                <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#c8d2de]">
                  Kenya Pharmacy Network
                </span>
              </span>
            </Link>
          </div>

          <div className="relative z-[2] mt-auto pt-36">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#ebb387]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              PPB-licensed network
            </p>
            <h2
              className="mt-3 max-w-[14ch] text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-[#f1f5f9]"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Prescriptions and refills, made <em className="italic text-[#96c6fc]">calm.</em>
            </h2>

            <ul className="mt-6 border-t border-white/15">
              {[
                {
                  title: "Compare real local stock",
                  icon: ShieldCheck,
                },
                {
                  title: "Refills and family reminders",
                  icon: User,
                },
                {
                  title: "Private by default",
                  icon: Lock,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.title}
                    className="flex items-center gap-3 border-b border-white/10 py-3 text-sm font-medium text-[#f1f5f9]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#96c6fc]/25 bg-[#16263b]/75 text-[#96c6fc]">
                      <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span>{item.title}</span>
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 flex items-center gap-2 text-xs text-[#c8d2de]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#96c6fc]" aria-hidden="true" />
              <span>Encrypted under Kenya Data Protection Act, 2019</span>
            </p>
          </div>
        </aside>

        <section className="bg-[var(--bg-surface)] px-4 py-5 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--brand-primary)_12%,transparent)] sm:p-8 lg:p-10">
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 lg:hidden">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-[var(--text-primary)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)]">
                <BrandCrossMark size={16} />
              </span>
              <span className="text-lg font-semibold" style={{ fontFamily: "var(--font-display), serif" }}>
                {platform.name}
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[var(--text-secondary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[440px]">
            <h1
              className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), serif" }}
            >
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Join {platform.name} to track prescriptions and order from verified pharmacies.
            </p>

            {effectiveError && (
              <div
                role="alert"
                className="mt-4 flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[var(--status-danger)]"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{effectiveError}</span>
                </div>
                {state?.code === "EMAIL_EXISTS" && (
                  <Link
                    href={signInWithEmailHref}
                    className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                  >
                    Sign in with this email
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
                {showCsrfRetry && (
                  <button
                    type="button"
                    disabled={csrfRetrying}
                    onClick={async () => {
                      const ok = await loadCsrf();
                      if (ok && state?.code === "CSRF") {
                        setCsrfRetriedState(state);
                      }
                    }}
                    className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--status-danger)] transition-colors hover:bg-[var(--bg-surface-subtle)] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${csrfRetrying ? "animate-spin" : ""}`} aria-hidden="true" />
                    {csrfRetrying ? "Retrying security check…" : "Retry security check"}
                  </button>
                )}
              </div>
            )}
            {state?.success && (
              <div
                role="status"
                className="mt-4 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] px-4 py-3 text-sm text-[var(--status-success)]"
              >
                {state.success}
              </div>
            )}

            <form action={formAction} className="mt-4 flex flex-col gap-3 sm:mt-5 sm:gap-4">
              <input type="hidden" name="next" value={safeNext} />
              <input type="hidden" name="csrfToken" value={csrfToken} />
              <input type="hidden" name="fullName" value={fullName} />
              <input type="hidden" name="dateOfBirth" value="" />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <FieldLabel label="First name">
                  <TextField icon={<User />} name="firstName" placeholder="Jane" value={firstName} onChange={setFirstName} required autoComplete="given-name" />
                </FieldLabel>
                <FieldLabel label="Last name">
                  <TextField icon={<User />} name="lastName" placeholder="Mwangi" value={lastName} onChange={setLastName} required autoComplete="family-name" />
                </FieldLabel>
              </div>

              <FieldLabel label="Email address">
                <TextField
                  icon={<Mail />}
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  value={email}
                  invalid={Boolean(emailError)}
                  onChange={(val) => {
                    setEmail(val);
                    if (emailError && !validateEmailInline(val)) setEmailError(null);
                  }}
                  onBlur={() => {
                    if (email.trim().length > 0) setEmailError(validateEmailInline(email));
                  }}
                />
                {emailError && (
                  <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{emailError}</span>
                  </p>
                )}
              </FieldLabel>

              <FieldLabel label="Phone number (optional)">
                <TextField
                  icon={<Phone />}
                  name="phone"
                  type="tel"
                  placeholder="0712 345 678"
                  autoComplete="tel"
                  value={phone}
                  invalid={Boolean(phoneError)}
                  onChange={setPhone}
                  onBlur={() => setPhoneTouched(true)}
                />
                {phoneNormalized.ok ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]" aria-live="polite">
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Will save as {phoneNormalized.e164}</span>
                  </p>
                ) : phoneError ? (
                  <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{phoneError}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                    For refill updates and order confirmations only.
                  </p>
                )}
              </FieldLabel>

              <FieldLabel label="Password">
                <RegisterPasswordField
                  name="password"
                  placeholder="Create a strong password"
                  value={password}
                  visible={showPw}
                  onChange={setPassword}
                  onToggle={() => setShowPw((v) => !v)}
                  autoComplete="new-password"
                />
                <div className="mt-2 flex items-center gap-1.5">
                  {Array.from({ length: 6 }, (_, index) => (
                    <span
                      key={index}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        index < filledSegments
                          ? pwCheck.score < 0.4
                            ? "bg-[var(--status-danger)]"
                            : pwCheck.score < 0.8
                              ? "bg-[var(--status-warning)]"
                              : "bg-[var(--status-success)]"
                          : "bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]"
                      }`}
                    />
                  ))}
                  <span className="ml-2 shrink-0 text-xs font-semibold text-[var(--text-secondary)]">
                    {password.length === 0 ? "Strength" : pwCheck.score < 0.4 ? "Weak" : pwCheck.score < 0.8 ? "Fair" : pwCheck.score < 1 ? "Good" : "Strong"}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                  {PASSWORD_RULES.slice(0, 3).map((rule) => {
                    const met = rule.test(password);
                    return (
                      <li key={rule.id} className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            met
                              ? "border-[var(--status-success)] bg-[var(--status-success)] text-[var(--brand-on-primary)]"
                              : "border-[var(--border-control)] bg-[var(--bg-surface)]"
                          }`}
                        >
                          {met ? <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" /> : null}
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </FieldLabel>

              <FieldLabel label="Confirm password">
                <RegisterPasswordField
                  name="confirm"
                  placeholder="Re-enter your password"
                  value={confirm}
                  visible={showConfirmPw}
                  onChange={setConfirm}
                  onToggle={() => setShowConfirmPw((v) => !v)}
                  autoComplete="new-password"
                  mismatch={confirmMismatch}
                />
                {confirmMismatch && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--status-danger)]">
                    Passwords do not match.
                  </p>
                )}
              </FieldLabel>

              <label className="flex min-h-11 items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand-primary)]"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" className="font-semibold text-[var(--brand-primary)] hover:underline">Terms of Service</Link>
                  {" "}and{" "}
                  <Link href="/privacy" className="font-semibold text-[var(--brand-primary)] hover:underline">Privacy Policy</Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={!canSubmit}
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11"
              >
                <span>{pending ? "Creating account…" : !csrfToken ? "Preparing secure form…" : "Create account"}</span>
                {!pending && csrfToken ? <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" /> : null}
              </button>

              <div className="flex items-center gap-3 py-1 text-xs text-[var(--text-tertiary)]">
                <span className="h-px flex-1 bg-[var(--border-subtle)]" aria-hidden="true" />
                <span>or</span>
                <span className="h-px flex-1 bg-[var(--border-subtle)]" aria-hidden="true" />
              </div>

              <a
                href={safeNext ? `/api/auth/google?next=${encodeURIComponent(safeNext)}` : "/api/auth/google"}
                className="flex min-h-10 w-full items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] sm:min-h-11"
              >
                <GoogleMark />
                Continue with Google
              </a>

              <p className="pt-1 text-center text-sm text-[var(--text-secondary)]">
                Already have an account?{" "}
                <Link
                  href={signInWithEmailHref}
                  className="inline-flex min-h-11 items-center font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </section>
        </div>
      </GlimmerCard>
    </main>
  );
}

function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">{label}</span>
      {children}
    </label>
  );
}

function TextField({
  icon,
  name,
  type = "text",
  placeholder,
  required,
  autoComplete,
  value,
  invalid,
  onChange,
  onBlur,
}: {
  icon: ReactNode;
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
  autoComplete?: string;
  value?: string;
  invalid?: boolean;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] [&_svg]:h-4 [&_svg]:w-4">
        {icon}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange?.(event.target.value)}
        onBlur={onBlur}
        className={`min-h-11 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-4 pl-10 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] transition-colors focus:ring-2 sm:text-sm ${
          invalid
            ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[color-mix(in_srgb,var(--status-danger)_22%,transparent)]"
            : "border-[var(--border-control)] focus:border-[var(--border-focus)] focus:ring-[color-mix(in_srgb,var(--border-focus)_22%,transparent)]"
        }`}
      />
    </div>
  );
}

function RegisterPasswordField({
  name,
  placeholder,
  value,
  visible,
  onChange,
  onToggle,
  autoComplete,
  mismatch,
}: {
  name: string;
  placeholder: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
  autoComplete?: string;
  mismatch?: boolean;
}) {
  return (
    <div className="relative">
      <span
        className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${
          mismatch ? "text-[var(--status-danger)]" : "text-[var(--text-tertiary)]"
        }`}
      >
        <Lock className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <input
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        aria-invalid={mismatch || undefined}
        className={`min-h-11 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-10 pr-14 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)] transition-colors focus:ring-2 sm:text-sm ${
          mismatch
            ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[color-mix(in_srgb,var(--status-danger)_22%,transparent)]"
            : "border-[var(--border-control)] focus:border-[var(--border-focus)] focus:ring-[color-mix(in_srgb,var(--border-focus)_22%,transparent)]"
        }`}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={onToggle}
        className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
