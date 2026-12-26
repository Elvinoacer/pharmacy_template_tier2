"use client";

import {
  createContext,
  useActionState,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
} from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Lock, RefreshCw, ShieldCheck } from "lucide-react";
import type { AuthActionState } from "@/app/actions/auth";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";
import { platform } from "@/app/lib/data";
import { isSafeInternalPath } from "@/app/lib/session-claim";

const AuthStateContext = createContext<AuthActionState | null>(null);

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

type Props = {
  action: (prev: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  title: string;
  subtitle: string;
  submitLabel: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  hiddenFields?: Record<string, string>;
  showGoogleAuth?: boolean;
  initialError?: string;
  /** Optional side-panel highlight bullets for the split layout. */
  highlights?: string[];
  /** Kept for API compatibility; global background photography has been retired. */
  artworkBackdrop?: boolean;
};

function BrandCrossIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9.5" y="3.5" width="5" height="17" rx="1.8" fill="currentColor" />
      <rect x="3.5" y="9.5" width="17" height="5" rx="1.8" fill="currentColor" />
    </svg>
  );
}

export default function AuthForm({
  action,
  title,
  subtitle,
  submitLabel,
  children,
  footer,
  hiddenFields,
  showGoogleAuth,
  initialError,
  highlights = [
    "Secure session with role-aware portal access",
    "Track refills, orders, and pharmacist messages",
    "Protected in line with Kenya’s Data Protection Act, 2019",
  ],
}: Props) {
  const [state, formAction, pending] = useActionState(action, {} as AuthActionState);
  const [csrfToken, setCsrfToken] = useState("");
  const [csrfError, setCsrfError] = useState<string | null>(null);
  const [csrfRetrying, setCsrfRetrying] = useState(false);

  const loadCsrf = useCallback(async (isRetry = false) => {
    if (isRetry) setCsrfRetrying(true);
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
    } catch (e) {
      console.error("[AuthForm] CSRF bootstrap failed", e);
      setCsrfError("Could not prepare a secure session. Tap retry below to try again.");
      return false;
    } finally {
      if (isRetry) setCsrfRetrying(false);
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
      } catch (e) {
        console.error("[AuthForm] CSRF bootstrap failed", e);
        if (!cancelled) {
          setCsrfError("Could not prepare a secure session. Tap retry below to try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const canSubmit = Boolean(csrfToken) && !pending && !csrfRetrying;
  const safeNext = isSafeInternalPath(hiddenFields?.next) ? hiddenFields.next : "";
  const showCsrfRetry = Boolean(csrfError) || state?.code === "CSRF";
  const [csrfRetriedAfterError, setCsrfRetriedAfterError] = useState<AuthActionState | null>(null);
  const effectiveError =
    state?.code === "CSRF" && csrfRetriedAfterError === state
      ? csrfError
      : state?.error || initialError || csrfError;

  return (
    <GlimmerCard className="mx-auto w-full max-w-[1040px] rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-2)]">
      <div className="grid overflow-hidden rounded-[calc(var(--radius-xl)-1px)] lg:grid-cols-[5fr_7fr]">
        {/* Desktop Left Art Panel — Architectural Obsidian + Bespoke Studio Art */}
        <aside className="group relative isolate hidden min-h-[560px] flex-col justify-between overflow-hidden border-r border-[#273140] bg-[#0b0f14] p-9 text-[#f1f5f9] lg:flex">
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
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#96c6fc]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#96c6fc]/30 bg-[#161d27]/85 text-[#96c6fc] backdrop-blur-sm">
              <BrandCrossIcon size={18} />
            </span>
            <span>
              <span
                className="block text-lg font-semibold leading-none text-[#f1f5f9]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                {platform.name}
              </span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#c8d2de]">
                Kenya Pharmacy Network
              </span>
            </span>
          </Link>
        </div>

        <div className="relative z-[2] mt-auto pt-32">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#ebb387]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Account security
          </p>

          <h2
            className="mt-3 max-w-[14ch] text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-[#f1f5f9]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Safe recovery, <em className="italic text-[#96c6fc]">always</em> protected.
          </h2>

          <ul className="mt-6 border-t border-white/15">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-b border-white/10 py-3 text-sm font-medium text-[#f1f5f9]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#96c6fc]/25 bg-[#16263b]/75 text-[#96c6fc]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <footer className="mt-5 text-xs text-[#c8d2de]">
            <p className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#96c6fc]" aria-hidden="true" />
              <span>Need help?</span>
              <a href={platform.phoneHref} className="font-semibold text-[#96c6fc] hover:underline">
                {platform.phone}
              </a>
            </p>
          </footer>
        </div>
      </aside>

      {/* Right Form Panel — Solid --bg-surface */}
      <div className="flex min-w-0 flex-col justify-center bg-[var(--bg-surface)] px-4 py-5 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--brand-primary)_12%,transparent)] sm:p-8 lg:p-10">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 lg:hidden">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-[var(--text-primary)]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)]">
              <BrandCrossIcon size={16} />
            </span>
            <span
              className="text-lg font-semibold leading-none"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {platform.name}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[440px]">
          <div className="mb-6">
            <h1
              className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{subtitle}</p>
          </div>

          <form action={formAction} className="space-y-4">
            <input type="hidden" name="csrfToken" value={csrfToken} />
            {hiddenFields &&
              Object.entries(hiddenFields).map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}

            {(effectiveError) && (
              <div
                role="alert"
                className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm font-medium text-[var(--status-danger)]"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{effectiveError}</span>
                </div>
                {showCsrfRetry && (
                  <button
                    type="button"
                    disabled={csrfRetrying}
                    onClick={async () => {
                      const ok = await loadCsrf(true);
                      if (ok && state?.code === "CSRF") {
                        setCsrfRetriedAfterError(state);
                      }
                    }}
                    className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--status-danger)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] disabled:opacity-60"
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
                className="rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] px-4 py-3 text-sm font-medium text-[var(--status-success)]"
              >
                {state.success}
              </div>
            )}

            <AuthStateContext.Provider value={state}>
              {children}
            </AuthStateContext.Provider>

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex min-h-10 w-full items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11"
            >
              {pending ? "Please wait…" : !csrfToken ? "Preparing secure form…" : submitLabel}
            </button>

            {showGoogleAuth && (
              <>
                <div className="flex items-center gap-3 py-1 text-xs text-[var(--text-tertiary)]">
                  <span className="h-px flex-1 bg-[var(--border-subtle)]" aria-hidden="true" />
                  <span>or</span>
                  <span className="h-px flex-1 bg-[var(--border-subtle)]" aria-hidden="true" />
                </div>
                <a
                  href={safeNext ? `/api/auth/google?next=${encodeURIComponent(safeNext)}` : "/api/auth/google"}
                  className="flex min-h-10 w-full items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] sm:min-h-11"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 0 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continue with Google
                </a>
              </>
            )}
          </form>

          {footer && <div className="mt-5 space-y-2 text-center text-sm text-[var(--text-secondary)] sm:mt-6">{footer}</div>}
        </div>
      </div>
      </div>
    </GlimmerCard>
  );
}

export function AuthField({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  placeholder,
  value: controlledValue,
  defaultValue = "",
  onChange,
  onBlur,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}) {
  const fieldId = useId();
  const errorId = `${fieldId}-err`;
  const authState = useContext(AuthStateContext);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const isControlled = controlledValue !== undefined;
  const echoed = authState?.values?.[name as keyof NonNullable<AuthActionState["values"]>];

  const [lastAuthState, setLastAuthState] = useState(authState);
  if (authState !== lastAuthState) {
    setLastAuthState(authState);
    if (!isControlled && typeof echoed === "string") {
      setInternalValue(echoed);
    }
    if (authState?.field === name && authState?.error) {
      setInlineError(authState.error);
    }
  }

  const value = isControlled ? controlledValue : internalValue;

  const handleChange = (nextVal: string) => {
    if (!isControlled) setInternalValue(nextVal);
    onChange?.(nextVal);
    if (inlineError) {
      if (type === "email") {
        if (!validateEmailInline(nextVal)) setInlineError(null);
      } else if (nextVal.trim().length > 0) {
        setInlineError(null);
      }
    }
  };

  const handleBlur = () => {
    if (type === "email" && value.trim().length > 0) {
      setInlineError(validateEmailInline(value));
    }
    onBlur?.();
  };

  const hasError = Boolean(inlineError);

  return (
    <div className="block">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
        {label}
      </label>
      <input
        id={fieldId}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className={`min-h-11 w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-tertiary)] focus:ring-2 disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] sm:min-h-11 sm:text-sm ${
          hasError
            ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[color-mix(in_srgb,var(--status-danger)_22%,transparent)]"
            : "border-[var(--border-control)] focus:border-[var(--border-focus)] focus:ring-[color-mix(in_srgb,var(--border-focus)_22%,transparent)]"
        }`}
      />
      {hasError && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{inlineError}</span>
        </p>
      )}
    </div>
  );
}
