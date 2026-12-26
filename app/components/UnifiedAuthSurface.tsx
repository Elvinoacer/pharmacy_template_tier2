"use client";

import { useActionState, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import type { AuthActionState } from "@/app/actions/auth";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";
import { platform } from "@/app/lib/data";
import { evaluatePassword } from "@/app/lib/password";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { isSafeInternalPath } from "@/app/lib/session-claim";
import styles from "./UnifiedAuthSurface.module.css";

export type AuthMode = "login" | "register";

type Props = {
  initialMode?: AuthMode;
  next?: string;
  initialEmail?: string;
  initialError?: string;
  verified?: boolean;
  loginAction: (prev: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  registerAction: (prev: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  showDemoCredentials?: boolean;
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

function getAuthContextLabel(safeNext: string, mode: AuthMode): string | null {
  if (!safeNext) return null;
  const pathname = safeNext.split(/[?#]/)[0] || "";
  const verb = mode === "register" ? "Create an account" : "Sign in";
  if (pathname.startsWith("/onboard")) return `${verb} to continue pharmacy onboarding`;
  if (pathname.startsWith("/prescription")) return `${verb} to continue your prescription`;
  if (pathname.startsWith("/refill")) return `${verb} to continue your refill request`;
  if (pathname.startsWith("/order")) return `${verb} to continue checkout`;
  if (pathname.startsWith("/vaccinations") || pathname.startsWith("/services")) {
    return `${verb} to continue your booking`;
  }
  if (pathname.startsWith("/admin")) return `${verb} to open your pharmacy workspace`;
  if (pathname.startsWith("/platform")) return `${verb} to open platform admin`;
  if (pathname.startsWith("/caregiver")) return `${verb} to open your caregiver portal`;
  if (pathname.startsWith("/portal")) return `${verb} to open your patient portal`;
  return `${verb} to continue where you left off`;
}

function BrandCrossIcon({ size = 20 }: { size?: number }) {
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
  );
}

const LOGIN_BENEFITS = [
  {
    title: "PPB-licensed Kenyan pharmacies",
    icon: ShieldCheck,
  },
  {
    title: "One account for every role",
    icon: Building2,
  },
  {
    title: "Encrypted health privacy",
    icon: Lock,
  },
];

const REGISTER_BENEFITS = [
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
];

export default function UnifiedAuthSurface({
  initialMode = "login",
  next = "",
  initialEmail = "",
  initialError = "",
  verified = false,
  loginAction,
  registerAction,
  showDemoCredentials = false,
}: Props) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const safeNext = isSafeInternalPath(next) ? next : "";

  const tabLoginId = useId();
  const tabRegisterId = useId();
  const panelLoginId = useId();
  const panelRegisterId = useId();

  const [csrfToken, setCsrfToken] = useState("");
  const [csrfError, setCsrfError] = useState<string | null>(null);
  const [csrfRetrying, setCsrfRetrying] = useState(false);
  const [retriedLoginState, setRetriedLoginState] = useState<AuthActionState | null>(null);
  const [retriedRegisterState, setRetriedRegisterState] = useState<AuthActionState | null>(null);

  const [email, setEmail] = useState(initialEmail.trim());
  const [loginEmailError, setLoginEmailError] = useState<string | null>(null);
  const [registerEmailError, setRegisterEmailError] = useState<string | null>(null);

  // Sign in state
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginState, runLoginAction, loginPending] = useActionState(
    loginAction,
    {} as AuthActionState,
  );

  // Create account state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirm, setRegisterConfirm] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [registerState, runRegisterAction, registerPending] = useActionState(
    registerAction,
    {} as AuthActionState,
  );

  // Keep non-secret fields synced with echoed server-action values
  const [lastLoginState, setLastLoginState] = useState(loginState);
  if (loginState !== lastLoginState) {
    setLastLoginState(loginState);
    if (loginState?.values?.email !== undefined) setEmail(loginState.values.email);
  }
  const [lastRegisterState, setLastRegisterState] = useState(registerState);
  if (registerState !== lastRegisterState) {
    setLastRegisterState(registerState);
    if (registerState?.values) {
      if (registerState.values.firstName !== undefined) setFirstName(registerState.values.firstName);
      if (registerState.values.lastName !== undefined) setLastName(registerState.values.lastName);
      if (registerState.values.email !== undefined) setEmail(registerState.values.email);
      if (registerState.values.phone !== undefined) setPhone(registerState.values.phone);
    }
  }

  const [showDemoDrawer, setShowDemoDrawer] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const loginPasswordRef = useRef<HTMLInputElement | null>(null);

  const phoneNormalized = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const phoneError =
    phoneTouched && phone.trim().length > 0 && !phoneNormalized.ok
      ? "Enter a valid Kenyan mobile number like 0712 345 678."
      : null;

  const pwCheck = useMemo(() => evaluatePassword(registerPassword), [registerPassword]);
  const confirmMismatch =
    registerConfirm.length > 0 && registerPassword.length > 0 && registerPassword !== registerConfirm;
  const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
  const filledSegments = registerPassword ? Math.max(1, Math.round(pwCheck.score * 5)) : 0;
  const canSubmitRegister =
    Boolean(csrfToken) && !registerPending && !csrfRetrying && agreed && pwCheck.ok && !confirmMismatch;
  const canSubmitLogin = Boolean(csrfToken) && !loginPending && !csrfRetrying;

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
      console.error("[UnifiedAuthSurface] CSRF bootstrap failed", error);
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
        console.error("[UnifiedAuthSurface] CSRF bootstrap failed", error);
        if (!cancelled) {
          setCsrfError("Could not prepare a secure session. Tap retry below to try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.includes("/register")) setMode("register");
      else if (path.includes("/login")) setMode("login");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const switchMode = useCallback(
    (newMode: AuthMode, overrideEmail?: string) => {
      if (overrideEmail !== undefined) setEmail(overrideEmail);
      if (newMode === mode) return;
      setMode(newMode);
      if (typeof document !== "undefined") {
        document.title =
          newMode === "register"
            ? `Create account | ${platform.name}`
            : `Sign in | ${platform.name}`;
      }
      const params = new URLSearchParams();
      if (safeNext) params.set("next", safeNext);
      const emailToKeep = (overrideEmail ?? email).trim();
      if (emailToKeep && newMode === "login" && overrideEmail !== undefined) {
        params.set("email", emailToKeep);
      }
      const qs = params.toString();
      const basePath = newMode === "register" ? "/register" : "/login";
      const targetPath = qs ? `${basePath}?${qs}` : basePath;
      if (typeof window !== "undefined") {
        window.history.replaceState({ mode: newMode }, "", targetPath);
      }
    },
    [email, mode, safeNext],
  );

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      switchMode(mode === "login" ? "register" : "login");
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      switchMode(mode === "register" ? "login" : "register");
    } else if (e.key === "Home") {
      e.preventDefault();
      switchMode("login");
    } else if (e.key === "End") {
      e.preventDefault();
      switchMode("register");
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    const diffX = touch.clientX - touchStartX.current;
    const diffY = touch.clientY - touchStartY.current;
    if (Math.abs(diffX) > 64 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
      if (diffX < 0 && mode === "login") switchMode("register");
      else if (diffX > 0 && mode === "register") switchMode("login");
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setLoginPassword("Password123!");
    setShowDemoDrawer(false);
  };

  const benefits = mode === "login" ? LOGIN_BENEFITS : REGISTER_BENEFITS;
  const googleAuthHref = safeNext
    ? `/api/auth/google?next=${encodeURIComponent(safeNext)}`
    : "/api/auth/google";
  const forgotPasswordHref = useMemo(() => {
    const params = new URLSearchParams();
    if (safeNext) params.set("next", safeNext);
    if (email.trim()) params.set("email", email.trim());
    const qs = params.toString();
    return qs ? `/forgot-password?${qs}` : "/forgot-password";
  }, [email, safeNext]);
  const contextLabel = getAuthContextLabel(safeNext, mode);
  const activeError =
    mode === "login"
      ? loginState?.code === "CSRF" && retriedLoginState === loginState
        ? null
        : loginState?.error || initialError
      : registerState?.code === "CSRF" && retriedRegisterState === registerState
        ? null
        : registerState?.error;
  const showActiveCsrfRetry =
    Boolean(csrfError) ||
    (mode === "login" && loginState?.code === "CSRF" && retriedLoginState !== loginState) ||
    (mode === "register" && registerState?.code === "CSRF" && retriedRegisterState !== registerState);

  return (
    <div className={styles.authRoot}>
      <AtmosphericCanvas variant="subtle" />
      <GlimmerCard className={styles.mainContainer}>
        <main className={styles.contentGrid}>
          {/* Desktop Left Panel: Architectural Obsidian art panel with bespoke studio artwork */}
          <aside className={styles.storyColumn} aria-label={`${platform.name} trust and benefits`}>
            <div className={styles.storyArtLayer} aria-hidden="true">
              <img
                src="/images/studio/auth-obsidian-art.webp"
                alt=""
                className={styles.storyArtImage}
              />
            </div>
            <AtmosphericCanvas variant="vault" twinkle className={styles.storyAtmoLayer} />
            <div className={styles.storyScrim} aria-hidden="true" />

            <div className={styles.storyTopContent}>
              <Link href="/" className={styles.brandLink}>
                <span className={styles.brandMark}>
                  <BrandCrossIcon size={20} />
                </span>
                <span>
                  <span className={styles.brandName}>{platform.name}</span>
                  <span className={styles.brandTagline}>Kenya Pharmacy Network</span>
                </span>
              </Link>
            </div>

            <div className={styles.storyBottomContent}>
              <p className={styles.trustEyebrow}>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                PPB-licensed network
              </p>

              <div className={styles.storyHeroBlock}>
                <h2 className={styles.storyTitle}>
                  {mode === "login" ? (
                    <>
                      Care, <em>ready</em> when you return.
                    </>
                  ) : (
                    <>
                      Prescriptions and refills, made <em>calm.</em>
                    </>
                  )}
                </h2>
              </div>

              <ul className={styles.featureList}>
                {benefits.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className={styles.featureRow}>
                      <span className={styles.featureIconWrap}>
                        <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span className={styles.featureTitle}>{item.title}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <footer className={styles.trustFooter}>
              <div className={styles.trustFooterRow}>
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#96c6fc]" aria-hidden="true" />
                <span>Encrypted under Kenya Data Protection Act, 2019</span>
              </div>
              <p>
                Need help?{" "}
                <a href={platform.phoneHref} className={styles.trustFooterLink}>
                  {platform.phone}
                </a>
                {" · "}
                <a href={`mailto:${platform.email}`} className={styles.trustFooterLink}>
                  {platform.email}
                </a>
              </p>
            </footer>
          </aside>

          {/* Right Form Column: Solid --bg-surface */}
          <section className={styles.authColumn}>
            {/* Compact Mobile Header (<1024px) */}
            <header className={styles.mobileHeader}>
              <Link href="/" className={styles.mobileBrandLink}>
                <span className={styles.mobileBrandMark}>
                  <BrandCrossIcon size={18} />
                </span>
                <span className={styles.mobileBrandName}>{platform.name}</span>
              </Link>
              <Link href="/" className={styles.mobileBackLink}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </Link>
            </header>

            <div
              className={styles.authCard}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {/* Segmented Mode Switcher */}
              <div className={styles.segmentedWrapper}>
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  onKeyDown={handleTabKeyDown}
                  className={styles.segmentedControl}
                >
                  <div
                    className={styles.segmentedIndicator}
                    style={{
                      transform: mode === "login" ? "translateX(0%)" : "translateX(100%)",
                    }}
                    aria-hidden="true"
                  />
                  <button
                    role="tab"
                    id={tabLoginId}
                    aria-selected={mode === "login"}
                    aria-controls={panelLoginId}
                    tabIndex={mode === "login" ? 0 : -1}
                    onClick={() => switchMode("login")}
                    className={`${styles.segmentButton} ${mode === "login" ? styles.segmentActive : ""}`}
                    type="button"
                  >
                    <LogIn className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Sign in</span>
                  </button>
                  <button
                    role="tab"
                    id={tabRegisterId}
                    aria-selected={mode === "register"}
                    aria-controls={panelRegisterId}
                    tabIndex={mode === "register" ? 0 : -1}
                    onClick={() => switchMode("register")}
                    className={`${styles.segmentButton} ${mode === "register" ? styles.segmentActive : ""}`}
                    type="button"
                  >
                    <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Create account</span>
                  </button>
                </div>
              </div>

              {/* Return-path context chip */}
              {contextLabel && (
                <p
                  className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--brand-primary)_22%,transparent)] bg-[var(--brand-soft)] px-3 py-1 text-xs font-medium text-[var(--brand-primary)]"
                  role="status"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{contextLabel}</span>
                </p>
              )}

              {/* Alerts */}
              {verified && mode === "login" && (
                <div role="status" className={`${styles.alertBase} ${styles.alertSuccess}`}>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Email verified successfully.</p>
                    <p className="mt-0.5 text-xs">Sign in below to continue to your workspace.</p>
                  </div>
                </div>
              )}

              {(csrfError || activeError) && (
                <div role="alert" className={`${styles.alertBase} ${styles.alertError} flex-col items-stretch gap-2`}>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{activeError || csrfError}</span>
                  </div>
                  {mode === "register" && registerState?.code === "EMAIL_EXISTS" && (
                    <button
                      type="button"
                      onClick={() => {
                        const prefill = (registerState?.values?.email || email).trim();
                        switchMode("login", prefill);
                        requestAnimationFrame(() => loginPasswordRef.current?.focus());
                      }}
                      className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                    >
                      <span>Sign in with this email</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {showActiveCsrfRetry && (
                    <button
                      type="button"
                      disabled={csrfRetrying}
                      onClick={async () => {
                        const ok = await loadCsrf();
                        if (ok) {
                          if (mode === "login" && loginState?.code === "CSRF") {
                            setRetriedLoginState(loginState);
                          }
                          if (mode === "register" && registerState?.code === "CSRF") {
                            setRetriedRegisterState(registerState);
                          }
                        }
                      }}
                      className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--status-danger)] transition-colors hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${csrfRetrying ? "animate-spin" : ""}`} aria-hidden="true" />
                      <span>{csrfRetrying ? "Retrying security check…" : "Retry security check"}</span>
                    </button>
                  )}
                </div>
              )}

              {mode === "login" && loginState?.success && (
                <div role="status" className={`${styles.alertBase} ${styles.alertSuccess}`}>
                  <span>{loginState.success}</span>
                </div>
              )}

              {mode === "register" && registerState?.success && (
                <div role="status" className={`${styles.alertBase} ${styles.alertSuccess}`}>
                  <span>{registerState.success}</span>
                </div>
              )}

              {/* Sign In Panel */}
              {mode === "login" ? (
                <div
                  id={panelLoginId}
                  role="tabpanel"
                  aria-labelledby={tabLoginId}
                  className={styles.panelAnimated}
                >
                  <div className="mb-4 sm:mb-5">
                    <h1 className={styles.formHeading}>Welcome back</h1>
                    <p className={styles.formSubheading}>
                      Sign in to manage prescriptions, refills, and pharmacy services.
                    </p>
                  </div>

                  <form action={runLoginAction} className="flex flex-col gap-3 sm:gap-4">
                    <input type="hidden" name="csrfToken" value={csrfToken} />
                    <input type="hidden" name="next" value={safeNext} />

                    <div className={styles.fieldGroup}>
                      <label htmlFor="login-email" className={styles.fieldLabel}>
                        Email address
                      </label>
                      <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEmail(val);
                            if (loginEmailError && !validateEmailInline(val)) {
                              setLoginEmailError(null);
                            }
                          }}
                          onBlur={() => {
                            if (email.trim().length > 0) {
                              setLoginEmailError(validateEmailInline(email));
                            }
                          }}
                          placeholder="you@example.com"
                          required
                          autoComplete="email"
                          inputMode="email"
                          aria-invalid={Boolean(loginEmailError) || undefined}
                          aria-describedby={loginEmailError ? "login-email-err" : undefined}
                          className={`${styles.textInput} ${loginEmailError ? styles.textInputInvalid : ""}`}
                        />
                      </div>
                      {loginEmailError && (
                        <p
                          id="login-email-err"
                          role="alert"
                          className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{loginEmailError}</span>
                        </p>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="login-password" className={styles.fieldLabel}>
                          Password
                        </label>
                        <Link
                          href={forgotPasswordHref}
                          className="inline-flex min-h-11 items-center rounded-sm text-xs font-semibold text-[var(--brand-primary)] underline-offset-2 hover:text-[var(--brand-primary-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          ref={loginPasswordRef}
                          id="login-password"
                          name="password"
                          type={showLoginPassword ? "text" : "password"}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Your password"
                          required
                          autoComplete="current-password"
                          className={`${styles.textInput} ${styles.passwordInput}`}
                        />
                        <button
                          type="button"
                          aria-label={showLoginPassword ? "Hide password" : "Show password"}
                          aria-pressed={showLoginPassword}
                          onClick={() => setShowLoginPassword((v) => !v)}
                          className={styles.eyeButton}
                        >
                          {showLoginPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!canSubmitLogin}
                      className={styles.submitButton}
                    >
                      <span>
                        {loginPending
                          ? "Signing in…"
                          : !csrfToken
                            ? "Preparing secure form…"
                            : "Sign in"}
                      </span>
                      {!loginPending && csrfToken ? (
                        <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      ) : null}
                    </button>

                    <div className={styles.dividerRow}>
                      <span className={styles.dividerLine} aria-hidden="true" />
                      <span>or</span>
                      <span className={styles.dividerLine} aria-hidden="true" />
                    </div>

                    <a href={googleAuthHref} className={styles.socialButton}>
                      <GoogleMark />
                      <span>Continue with Google</span>
                    </a>

                    <p className="pt-1 text-center text-sm text-[var(--text-secondary)]">
                      Don’t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("register")}
                        className={styles.inlineActionLink}
                      >
                        Create one
                      </button>
                    </p>

                    {showDemoCredentials && (
                      <div className="mt-1 border-t border-[var(--border-subtle)] pt-3">
                        <button
                          type="button"
                          onClick={() => setShowDemoDrawer((prev) => !prev)}
                          className="flex min-h-11 w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <span>Demo accounts</span>
                          <span className="text-[var(--brand-primary)]">
                            {showDemoDrawer ? "Hide" : "Show"}
                          </span>
                        </button>
                        {showDemoDrawer && (
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <button
                              type="button"
                              onClick={() => fillDemoAccount("jane@example.com")}
                              className="min-h-11 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                            >
                              Patient
                            </button>
                            <button
                              type="button"
                              onClick={() => fillDemoAccount("manager@afyviapharmacy.com")}
                              className="min-h-11 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                            >
                              Manager
                            </button>
                            <button
                              type="button"
                              onClick={() => fillDemoAccount("platform@afyvia.health")}
                              className="min-h-11 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                            >
                              Super Admin
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </form>
                </div>
              ) : (
                /* Create Account Panel */
                <div
                  id={panelRegisterId}
                  role="tabpanel"
                  aria-labelledby={tabRegisterId}
                  className={styles.panelAnimated}
                >
                  <div className="mb-4 sm:mb-5">
                    <h1 className={styles.formHeading}>Create your account</h1>
                    <p className={styles.formSubheading}>
                      Join {platform.name} to track prescriptions and order from verified pharmacies.
                    </p>
                  </div>

                  <form action={runRegisterAction} className="flex flex-col gap-3 sm:gap-4">
                    <input type="hidden" name="csrfToken" value={csrfToken} />
                    <input type="hidden" name="next" value={safeNext} />
                    <input type="hidden" name="fullName" value={fullName} />
                    <input type="hidden" name="dateOfBirth" value="" />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                      <div className={styles.fieldGroup}>
                        <label htmlFor="reg-first-name" className={styles.fieldLabel}>
                          First name
                        </label>
                        <div className={styles.inputWrapper}>
                          <span className={styles.inputIcon}>
                            <User className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <input
                            id="reg-first-name"
                            name="firstName"
                            type="text"
                            placeholder="Jane"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                            autoComplete="given-name"
                            className={styles.textInput}
                          />
                        </div>
                      </div>
                      <div className={styles.fieldGroup}>
                        <label htmlFor="reg-last-name" className={styles.fieldLabel}>
                          Last name
                        </label>
                        <div className={styles.inputWrapper}>
                          <span className={styles.inputIcon}>
                            <User className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <input
                            id="reg-last-name"
                            name="lastName"
                            type="text"
                            placeholder="Mwangi"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                            autoComplete="family-name"
                            className={styles.textInput}
                          />
                        </div>
                      </div>
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="reg-email" className={styles.fieldLabel}>
                        Email address
                      </label>
                      <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          id="reg-email"
                          name="email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEmail(val);
                            if (registerEmailError && !validateEmailInline(val)) {
                              setRegisterEmailError(null);
                            }
                          }}
                          onBlur={() => {
                            if (email.trim().length > 0) {
                              setRegisterEmailError(validateEmailInline(email));
                            }
                          }}
                          required
                          autoComplete="email"
                          inputMode="email"
                          aria-invalid={Boolean(registerEmailError) || undefined}
                          aria-describedby={registerEmailError ? "reg-email-err" : undefined}
                          className={`${styles.textInput} ${registerEmailError ? styles.textInputInvalid : ""}`}
                        />
                      </div>
                      {registerEmailError && (
                        <p
                          id="reg-email-err"
                          role="alert"
                          className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{registerEmailError}</span>
                        </p>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="reg-phone" className={styles.fieldLabel}>
                        Phone number{" "}
                        <span className="font-normal text-[var(--text-tertiary)]">(optional)</span>
                      </label>
                      <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>
                          <Phone className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          id="reg-phone"
                          name="phone"
                          type="tel"
                          placeholder="0712 345 678"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          onBlur={() => setPhoneTouched(true)}
                          autoComplete="tel"
                          inputMode="tel"
                          aria-invalid={Boolean(phoneError) || undefined}
                          aria-describedby="reg-phone-hint"
                          className={`${styles.textInput} ${phoneError ? styles.textInputInvalid : ""}`}
                        />
                      </div>
                      {phoneNormalized.ok ? (
                        <p
                          id="reg-phone-hint"
                          className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]"
                          aria-live="polite"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Will save as {phoneNormalized.e164}</span>
                        </p>
                      ) : phoneError ? (
                        <p
                          id="reg-phone-hint"
                          role="alert"
                          className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{phoneError}</span>
                        </p>
                      ) : (
                        <p id="reg-phone-hint" className="mt-1 text-xs text-[var(--text-tertiary)]">
                          For refill updates and order confirmations only.
                        </p>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="reg-password" className={styles.fieldLabel}>
                        Password
                      </label>
                      <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          id="reg-password"
                          name="password"
                          type={showRegisterPassword ? "text" : "password"}
                          placeholder="Create a strong password"
                          value={registerPassword}
                          onChange={(e) => setRegisterPassword(e.target.value)}
                          autoComplete="new-password"
                          className={`${styles.textInput} ${styles.passwordInput}`}
                        />
                        <button
                          type="button"
                          aria-label={showRegisterPassword ? "Hide password" : "Show password"}
                          aria-pressed={showRegisterPassword}
                          onClick={() => setShowRegisterPassword((v) => !v)}
                          className={styles.eyeButton}
                        >
                          {showRegisterPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5" aria-live="polite">
                        {Array.from({ length: 5 }, (_, index) => (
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
                          {registerPassword.length === 0
                            ? "Strength"
                            : pwCheck.score < 0.4
                              ? "Weak"
                              : pwCheck.score < 0.8
                                ? "Fair"
                                : pwCheck.score < 1
                                  ? "Good"
                                  : "Strong"}
                        </span>
                      </div>

                      <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-secondary)]">
                        {[
                          {
                            id: "length",
                            label: "At least 8 characters",
                            met: registerPassword.length >= 8,
                          },
                          {
                            id: "number",
                            label: "Include a number",
                            met: /\d/.test(registerPassword),
                          },
                          {
                            id: "uppercase",
                            label: "Include an uppercase letter",
                            met: /[A-Z]/.test(registerPassword),
                          },
                        ].map((rule) => (
                          <li key={rule.id} className="flex items-center gap-2">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                rule.met
                                  ? "border-[var(--status-success)] bg-[var(--status-success)] text-[var(--brand-on-primary)]"
                                  : "border-[var(--border-control)] bg-[var(--bg-surface)]"
                              }`}
                            >
                              {rule.met ? <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" /> : null}
                            </span>
                            <span className={rule.met ? "text-[var(--text-primary)] font-medium" : ""}>
                              {rule.label}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="reg-confirm" className={styles.fieldLabel}>
                        Confirm password
                      </label>
                      <div className={styles.inputWrapper}>
                        <span
                          className={`${styles.inputIcon} ${confirmMismatch ? "text-[var(--status-danger)]" : ""}`}
                        >
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <input
                          id="reg-confirm"
                          name="confirm"
                          type={showRegisterConfirm ? "text" : "password"}
                          placeholder="Re-enter your password"
                          value={registerConfirm}
                          onChange={(e) => setRegisterConfirm(e.target.value)}
                          autoComplete="new-password"
                          aria-invalid={confirmMismatch}
                          className={`${styles.textInput} ${styles.passwordInput} ${
                            confirmMismatch ? styles.textInputInvalid : ""
                          }`}
                        />
                        <button
                          type="button"
                          aria-label={showRegisterConfirm ? "Hide password" : "Show password"}
                          aria-pressed={showRegisterConfirm}
                          onClick={() => setShowRegisterConfirm((v) => !v)}
                          className={styles.eyeButton}
                        >
                          {showRegisterConfirm ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {confirmMismatch && (
                        <p className="text-xs font-medium text-[var(--status-danger)]" role="alert">
                          Passwords do not match.
                        </p>
                      )}
                    </div>

                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className={styles.checkboxInput}
                      />
                      <span>
                        I agree to the{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[var(--brand-primary)] underline-offset-2 hover:underline"
                        >
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/privacy"
                          className="font-semibold text-[var(--brand-primary)] underline-offset-2 hover:underline"
                        >
                          Privacy Policy
                        </Link>
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={!canSubmitRegister}
                      className={styles.submitButton}
                    >
                      <span>
                        {registerPending
                          ? "Creating account…"
                          : !csrfToken
                            ? "Preparing secure form…"
                            : "Create account"}
                      </span>
                      {!registerPending && csrfToken ? (
                        <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      ) : null}
                    </button>

                    <div className={styles.dividerRow}>
                      <span className={styles.dividerLine} aria-hidden="true" />
                      <span>or</span>
                      <span className={styles.dividerLine} aria-hidden="true" />
                    </div>

                    <a href={googleAuthHref} className={styles.socialButton}>
                      <GoogleMark />
                      <span>Continue with Google</span>
                    </a>

                    <p className="pt-1 text-center text-sm text-[var(--text-secondary)]">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className={styles.inlineActionLink}
                      >
                        Sign in
                      </button>
                    </p>
                  </form>
                </div>
              )}

              {/* Mobile Compliance Bar */}
              <div className={styles.mobileTrustBar}>
                <span className={styles.mobileTrustItem}>
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                  PPB-licensed network
                </span>
                <span className={styles.mobileTrustItem}>
                  <Lock className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                  KDPA 2019 compliant
                </span>
              </div>
            </div>
          </section>
        </main>
      </GlimmerCard>
    </div>
  );
}
