"use client";

import { useActionState, useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Edit2,
  Loader2,
  Mail,
  RefreshCw,
  Send,
} from "lucide-react";
import { changeOwnerEmailAction, type OnboardState } from "@/app/actions/onboard";
import { resendOwnerVerificationEmailAction, type VerificationActionState } from "@/app/actions/pharmacy-verification";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

const RESEND_COOLDOWN_SECONDS = 60;
const POLL_DELAYS_MS = [2500, 4000, 7000, 12000];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cooldownStorageKey(email: string) {
  return `afyvia-verify-cooldown:${email.toLowerCase()}`;
}

function readRemainingCooldown(email: string): number {
  if (typeof window === "undefined" || !email) return 0;
  try {
    const raw = window.sessionStorage.getItem(cooldownStorageKey(email));
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until)) return 0;
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

function writeCooldown(email: string, seconds: number) {
  if (typeof window === "undefined" || !email) return;
  try {
    window.sessionStorage.setItem(
      cooldownStorageKey(email),
      String(Date.now() + seconds * 1000),
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function EmailVerificationStep({
  snapshot,
}: {
  snapshot: PharmacyOnboardingSnapshot;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const ownerEmail = snapshot.user?.email || "";
  const [verifiedSuccess, setVerifiedSuccess] = useState(Boolean(snapshot.user?.emailVerified));
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailBlurError, setEmailBlurError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [manualFeedback, setManualFeedback] = useState<{ kind: "info" | "error"; text: string } | null>(null);

  const [resendState, resendAction, resendPending] = useActionState(
    resendOwnerVerificationEmailAction,
    {} as VerificationActionState,
  );
  const [changeState, changeAction, changePending] = useActionState(
    changeOwnerEmailAction,
    {} as OnboardState,
  );

  // Restore persisted cooldown from sessionStorage on mount / email change
  useEffect(() => {
    const remaining = readRemainingCooldown(ownerEmail);
    if (remaining > 0) {
      setCooldown(remaining);
    } else if (ownerEmail) {
      writeCooldown(ownerEmail, RESEND_COOLDOWN_SECONDS);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    }
  }, [ownerEmail]);

  // Cooldown countdown ticker
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  // Reset and persist cooldown on resend success
  useEffect(() => {
    if (resendState.success) {
      writeCooldown(ownerEmail, RESEND_COOLDOWN_SECONDS);
      const id = requestAnimationFrame(() => {
        setCooldown(RESEND_COOLDOWN_SECONDS);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [resendState.success, ownerEmail]);

  // Keep typed email on change error; reset form on success
  useEffect(() => {
    if (changeState.values?.newEmail) {
      setNewEmail(changeState.values.newEmail);
    }
    if (changeState.success) {
      const id = requestAnimationFrame(() => {
        setShowChangeEmail(false);
        setNewEmail("");
        setEmailBlurError(null);
        writeCooldown(ownerEmail, RESEND_COOLDOWN_SECONDS);
        setCooldown(RESEND_COOLDOWN_SECONDS);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [changeState, ownerEmail]);

  const checkVerification = useCallback(async (manual = false) => {
    if (!manual && document.visibilityState !== "visible") return false;
    try {
      setChecking(true);
      if (manual) setManualFeedback(null);
      const res = await fetch("/api/onboard/email-status", { cache: "no-store" });
      if (!res.ok) {
        if (manual) {
          setManualFeedback({
            kind: "error",
            text: "We couldn't check verification status right now. Please try again in a moment.",
          });
        }
        return false;
      }
      const data = await res.json().catch(() => null);
      if (data?.verified) {
        setVerifiedSuccess(true);
        setManualFeedback(null);
        startTransition(() => {
          router.refresh();
        });
        return true;
      }
      if (manual) {
        setManualFeedback({
          kind: "info",
          text: "Not verified yet. Open the link in your inbox (or spam folder), then try again.",
        });
      }
      return false;
    } catch {
      if (manual) {
        setManualFeedback({
          kind: "error",
          text: "Connection hiccup while checking your email. Please try again.",
        });
      }
      return false;
    } finally {
      setChecking(false);
    }
  }, [router]);

  // Visibility-aware backoff polling (2.5s -> 4s -> 7s -> 12s, resets on focus)
  useEffect(() => {
    if (verifiedSuccess) return;

    let active = true;
    let attempt = 0;
    let timerId: number | null = null;

    const scheduleNext = () => {
      if (!active) return;
      const delay = POLL_DELAYS_MS[Math.min(attempt, POLL_DELAYS_MS.length - 1)];
      timerId = window.setTimeout(async () => {
        if (!active) return;
        const done = await checkVerification(false);
        if (!done && active) {
          attempt += 1;
          scheduleNext();
        }
      }, delay);
    };

    const onFocusOrVisibility = () => {
      if (!active || document.visibilityState !== "visible") return;
      attempt = 0;
      if (timerId != null) window.clearTimeout(timerId);
      void checkVerification(false).then((done) => {
        if (!done && active) scheduleNext();
      });
    };

    scheduleNext();
    window.addEventListener("focus", onFocusOrVisibility);
    document.addEventListener("visibilitychange", onFocusOrVisibility);

    return () => {
      active = false;
      if (timerId != null) window.clearTimeout(timerId);
      window.removeEventListener("focus", onFocusOrVisibility);
      document.removeEventListener("visibilitychange", onFocusOrVisibility);
    };
  }, [verifiedSuccess, checkVerification]);

  const handleManualCheck = () => {
    void checkVerification(true);
  };

  return (
    <div className={`${styles.form} ${polish.wizardShell}`}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 1 of 5 · Verify Owner Email</span>
        <span className={polish.securePill}>
          <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Security Check
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Check your inbox</h2>
        <p>
          We sent a verification button to <strong>{ownerEmail}</strong>. It can open in this tab, a new tab, another browser, or another device.
        </p>
      </header>

      {verifiedSuccess ? (
        <div
          role="status"
          className="rounded-2xl border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-5 text-center"
        >
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-success)] text-[var(--brand-on-primary)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-[var(--status-success)]">
            Email verified
          </h3>
          <p className="mt-1 text-xs text-[var(--status-success)]">
            Advancing your application to premises and contact details…
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="btn-primary inline-flex items-center justify-center gap-2 px-6"
            >
              Continue to pharmacy details <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className={polish.contentStack}>
          <section className={`${polish.waitingPanel} rounded-2xl border p-5`}>
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Clock3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className={`${polish.waitingTitle} text-sm font-bold`}>
                  Waiting for verification
                </h3>
                <p className={`${polish.waitingCopy} mt-1 text-xs leading-relaxed`}>
                  Open the verification email sent to <strong className={polish.emailAddress}>{ownerEmail}</strong> and tap “Verify email address”. Verification is tied to your account, not this tab. This page checks automatically and advances when you return.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleManualCheck}
                    disabled={checking}
                    className={`${polish.manualCheck} inline-flex items-center gap-1.5 text-xs font-semibold hover:underline`}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} aria-hidden="true" />
                    {checking ? "Checking…" : "I've verified my email"}
                  </button>
                </div>
                {manualFeedback ? (
                  <p
                    role={manualFeedback.kind === "error" ? "alert" : "status"}
                    className={`mt-2 text-xs font-medium ${
                      manualFeedback.kind === "error"
                        ? "text-[var(--status-danger)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {manualFeedback.text}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          {resendState.error ? (
            <p className={`${styles.alert} ${styles.alertError}`} role="alert">
              {resendState.error}
            </p>
          ) : null}
          {resendState.success ? (
            <p
              role="status"
              className="rounded-xl border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-3 text-xs font-semibold text-[var(--status-success)]"
            >
              {resendState.success}
            </p>
          ) : null}
          {changeState.error ? (
            <p className={`${styles.alert} ${styles.alertError}`} role="alert">
              {changeState.error}
            </p>
          ) : null}
          {changeState.success ? (
            <p
              role="status"
              className="rounded-xl border border-[color-mix(in_srgb,var(--status-success)_35%,transparent)] bg-[var(--status-success-soft)] p-3 text-xs font-semibold text-[var(--status-success)]"
            >
              {changeState.success}
            </p>
          ) : null}

          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
            <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
              Didn’t receive the email? Check your spam or junk folder, or use the options below:
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <form action={resendAction}>
                <button
                  type="submit"
                  disabled={cooldown > 0 || resendPending}
                  className="btn-ghost inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-control)] px-3.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resendPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend verification email"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => setShowChangeEmail((open) => !open)}
                className="btn-ghost inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-control)] px-3.5 text-xs font-semibold"
              >
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                {showChangeEmail ? "Cancel change" : "Change email address"}
              </button>
            </div>

            {showChangeEmail ? (
              <form action={changeAction} className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                <label htmlFor="onboard-change-email" className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                  New work email address
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="onboard-change-email"
                    type="email"
                    name="newEmail"
                    value={newEmail}
                    onChange={(e) => {
                      const next = e.target.value;
                      setNewEmail(next);
                      if (emailBlurError && (!next.trim() || EMAIL_RE.test(next.trim()))) {
                        setEmailBlurError(null);
                      }
                    }}
                    onBlur={() => {
                      const trimmed = newEmail.trim();
                      if (trimmed && !EMAIL_RE.test(trimmed)) {
                        setEmailBlurError("Enter a valid email address.");
                      }
                    }}
                    required
                    aria-invalid={Boolean(emailBlurError || changeState.field === "email")}
                    placeholder="new-email@pharmacy.co.ke"
                    className="input-admin min-h-12 flex-1 text-base sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={changePending || !newEmail.trim()}
                    className="btn-primary min-h-12 shrink-0 px-4 text-xs font-semibold"
                  >
                    {changePending ? "Updating…" : "Update & send link"}
                  </button>
                </div>
                {emailBlurError ? (
                  <p className={`${styles.fieldError} mt-1.5`} role="alert">
                    {emailBlurError}
                  </p>
                ) : null}
              </form>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
