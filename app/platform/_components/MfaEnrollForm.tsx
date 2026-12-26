"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmMfaAction, verifyStepUpAction, type MfaState } from "@/app/actions/mfa";
import LocalQrCode from "@/app/platform/_components/LocalQrCode";

export default function MfaEnrollForm({
  startAction,
  enabled = false,
  verified = false,
  continueHref = "/platform",
  continueLabel = "Continue to platform overview",
}: {
  startAction: () => Promise<MfaState>;
  enabled?: boolean;
  verified?: boolean;
  continueHref?: string;
  continueLabel?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<MfaState>({});
  const [pending, setPending] = useState(false);
  const [savedCodes, setSavedCodes] = useState(false);
  const [complete, setComplete] = useState(false);

  async function run(action: () => Promise<MfaState>, finishing = false) {
    setPending(true);
    try {
      const result = await action();
      setState((previous) => ({ ...previous, error: undefined, success: undefined, ...result }));
      if (finishing && result.success) {
        setComplete(true);
        router.refresh();
      }
    } catch {
      setState((previous) => ({
        ...previous,
        error: "Could not complete this step. Please try again.",
      }));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4 max-w-2xl space-y-4 text-sm">
      <p className="leading-6 text-[var(--text-secondary)]">
        {enabled
          ? verified
            ? "Two-step verification is enabled. Enter a fresh code before a sensitive action."
            : "Enter the code from your authenticator to finish signing in on this device."
          : "Protect your admin account in three steps. You’ll need an authenticator app on your phone."}
      </p>

      {!enabled && !state.secret && !complete ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(startAction)}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand-primary)] px-4 py-2 font-semibold text-[var(--brand-on-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-11 sm:w-auto"
        >
          {pending ? "Preparing QR code…" : "Set up authenticator"}
        </button>
      ) : null}

      {!complete && (enabled || state.secret) ? (
        <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
          {!enabled ? (
            <>
              <section>
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">Step 1</p>
                <h3 className="mt-1 font-semibold text-[var(--text-primary)]">Scan the QR code</h3>
                <p className="mt-1 leading-6 text-[var(--text-secondary)]">
                  Open your authenticator app, choose add account, then scan this code. The QR is generated locally in your browser; the setup secret is not sent to a QR service.
                </p>

                {state.otpauth ? (
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="w-fit rounded-2xl border border-[var(--border-subtle)] bg-white p-2 shadow-[var(--elev-1)]">
                      <LocalQrCode value={state.otpauth} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="text-xs leading-5 text-[var(--text-secondary)]">
                        Google Authenticator, Microsoft Authenticator, 1Password and other TOTP apps can scan this code.
                      </p>
                      <a
                        className="inline-flex min-h-11 items-center rounded-lg text-xs font-semibold text-[var(--brand-primary)] underline-offset-4 [@media(hover:hover)]:hover:underline"
                        href={state.otpauth}
                      >
                        Open in authenticator on this device
                      </a>
                    </div>
                  </div>
                ) : null}

                <details className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <summary className="min-h-11 cursor-pointer py-2 font-semibold text-[var(--text-primary)]">
                    Can’t scan the QR code?
                  </summary>
                  <p className="mt-2 leading-6 text-[var(--text-secondary)]">
                    Choose “Enter a setup key” in your authenticator, select time-based codes, then enter this key manually.
                  </p>
                  <code className="mt-3 block select-all break-all rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 font-mono text-sm font-semibold tracking-wider text-[var(--text-primary)] sm:text-base">
                    {state.secret}
                  </code>
                </details>
              </section>

              <section className="border-t border-[var(--border-subtle)] pt-5">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">Step 2</p>
                <h3 className="mt-1 font-semibold text-[var(--text-primary)]">Save your recovery codes</h3>
                <p className="mt-1 leading-6 text-[var(--text-secondary)]">
                  Keep these somewhere private. Each code works once if you lose access to your phone.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-xs text-[var(--text-primary)] sm:grid-cols-2 sm:text-sm">
                  {state.recoveryCodes?.map((code) => (
                    <span key={code} className="break-all rounded-lg bg-[var(--bg-surface-subtle)] px-2.5 py-1.5 tabular-nums">
                      {code}
                    </span>
                  ))}
                </div>
                <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-1 text-sm font-medium text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={savedCodes}
                    onChange={(event) => setSavedCodes(event.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  I saved my recovery codes
                </label>
              </section>
            </>
          ) : null}

          <form
            className={`${!enabled ? "border-t border-[var(--border-subtle)] pt-5" : ""} space-y-3`}
            action={(formData) =>
              run(() => (enabled ? verifyStepUpAction({}, formData) : confirmMfaAction({}, formData)), true)
            }
          >
            <div>
              {!enabled ? (
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-primary)]">Step 3</p>
              ) : null}
              <label htmlFor="mfa-code" className="mt-1 block font-semibold text-[var(--text-primary)]">
                {enabled ? "Authenticator or recovery code" : "Enter the six-digit code"}
              </label>
            </div>
            <input
              id="mfa-code"
              name="code"
              autoComplete="one-time-code"
              inputMode={enabled ? "text" : "numeric"}
              required
              pattern={enabled ? "[0-9a-fA-F ]{6,12}" : "[0-9 ]{6,8}"}
              maxLength={12}
              placeholder={enabled ? "Code from your app" : "123456"}
              className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-base font-mono text-[var(--text-primary)] tabular-nums outline-none transition placeholder:text-[var(--text-tertiary)] focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20 sm:min-h-11 sm:max-w-xs"
            />
            <button
              disabled={pending || (!enabled && !savedCodes)}
              className="block min-h-12 w-full rounded-xl bg-[var(--brand-primary)] px-4 py-2 font-semibold text-[var(--brand-on-primary)] transition [@media(hover:hover)]:hover:bg-[var(--brand-primary-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-11 sm:w-auto"
            >
              {pending ? "Checking code…" : enabled ? "Verify and continue" : "Enable two-step verification"}
            </button>
          </form>
        </div>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-[var(--status-danger)]/30 bg-[var(--status-danger-soft)] p-3 text-[var(--status-danger)]"
        >
          {state.error}
        </p>
      ) : null}

      {complete ? (
        <div
          role="status"
          className="space-y-3 rounded-xl border border-[var(--status-success)]/30 bg-[var(--status-success-soft)] p-4 text-[var(--status-success)]"
        >
          <p>{state.success}</p>
          <Link
            href={continueHref}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand-primary)] px-4 font-semibold text-[var(--brand-on-primary)] sm:min-h-11 sm:w-auto"
          >
            {continueLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
