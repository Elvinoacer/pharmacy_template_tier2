"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/app/components/Toaster";
import { normalizeKenyaPhone } from "@/app/lib/phone";
import { publicApiErrorMessage, publicErrorMessage } from "@/app/lib/public-error";
import {
  AlertCircle,
  Check,
  Loader2,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

type Phase = "idle" | "sending" | "waiting" | "uncertain" | "success" | "failed";

type StatusPayload = {
  providerReportedSuccess?: boolean;
  ok?: boolean;
  pending?: boolean;
  settled?: boolean;
  dispatched?: boolean;
  paymentStatus?: string;
  orderStatus?: string;
  mpesaReceipt?: string | null;
  failureReason?: string | null;
  resultCode?: string | number | null;
  message?: string;
  error?: string;
};

type StkPayload = {
  ok?: boolean;
  error?: string;
  message?: string;
  paymentId?: string;
  phone?: string;
  attemptCount?: number;
};

type MappedFailure = {
  message: string;
  retryDelaySec: number;
  highlightPhone?: boolean;
};

const STK_COUNTDOWN_SECONDS = 60;
const POLL_BACKOFF_MS = [3000, 4000, 5000, 8000] as const;
const MAX_POLL_DURATION_MS = 150_000;

function mapDarajaFailure(
  rawReason: string | null | undefined,
  resultCode?: string | number | null,
): MappedFailure {
  const code = resultCode != null ? String(resultCode).trim() : "";
  const text = String(rawReason ?? "").trim();
  const combined = `${code} ${text}`.trim();
  const lower = combined.toLowerCase();

  // Check exact Daraja codes first (including embedded codes like "M-Pesa result 1032: ...")
  if (
    /\b500\.001\.1001\b/.test(combined) ||
    /\b2006\b/.test(combined) ||
    lower.includes("duplicate") ||
    lower.includes("temporary") && lower.includes("network")
  ) {
    return {
      message:
        "M-Pesa is momentarily busy or a prompt was just sent to this phone. Check your phone first and wait 30 seconds before retrying.",
      retryDelaySec: 30,
    };
  }
  if (/\b1032\b/.test(combined) || lower.includes("cancel")) {
    return {
      message:
        "You cancelled the M-Pesa prompt on your phone. No money was deducted — tap Retry when you’re ready.",
      retryDelaySec: 0,
    };
  }
  if (
    /\b1037\b/.test(combined) ||
    lower.includes("unreachable") ||
    lower.includes("ds timeout") ||
    lower.includes("user cannot be reached")
  ) {
    return {
      message:
        "We couldn’t reach your phone in time. Make sure your screen is unlocked and signal is steady, then tap Retry.",
      retryDelaySec: 0,
    };
  }
  if (/\b1019\b/.test(combined) || lower.includes("expired") || lower.includes("timeout")) {
    return {
      message:
        "The 60-second M-Pesa prompt expired. No money was deducted — tap Retry to send a new prompt.",
      retryDelaySec: 0,
    };
  }
  if (
    /\b2001\b/.test(combined) ||
    lower.includes("wrong pin") ||
    lower.includes("invalid pin") ||
    lower.includes("initiator information is invalid")
  ) {
    return {
      message: "Wrong M-Pesa PIN entered. Double-check your PIN and tap Retry.",
      retryDelaySec: 0,
    };
  }
  if (
    /\b1001\b/.test(combined) ||
    lower.includes("unable to lock") ||
    lower.includes("already open") ||
    lower.includes("subscriber") && lower.includes("busy")
  ) {
    return {
      message:
        "Another M-Pesa prompt is still open on this phone. Complete or cancel it, then wait 30 seconds before retrying.",
      retryDelaySec: 30,
    };
  }
  if (
    /(?:^|[^\d.])1(?:[^\d.]|$)/.test(code) ||
    /\b(?:result|code)\s*[:=]?\s*1\b/i.test(text) ||
    lower.includes("insufficient") ||
    lower.includes("balance is insufficient")
  ) {
    return {
      message:
        "Insufficient M-Pesa balance. Top up or switch to another M-Pesa number below.",
      retryDelaySec: 0,
      highlightPhone: true,
    };
  }

  return {
    message: publicErrorMessage(
      rawReason,
      "Payment was not completed. No money was lost — retry or use another payment method.",
    ),
    retryDelaySec: 0,
  };
}

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

/** Direct M-Pesa STK payment UX for customers, guests, and staff counter sales. */
export function MpesaStkPanel({
  orderId,
  accessToken,
  defaultPhone = "",
  staffMode = false,
  guestMode = false,
  autoStart = false,
  onSuccess,
  onClose,
  compact = false,
  className = "",
}: {
  orderId: string;
  accessToken?: string;
  defaultPhone?: string;
  staffMode?: boolean;
  guestMode?: boolean;
  autoStart?: boolean;
  onSuccess?: (info: { paymentId: string; orderStatus: string; receipt?: string | null }) => void;
  onClose?: () => void;
  compact?: boolean;
  className?: string;
}) {
  const [phone, setPhone] = useState(defaultPhone);
  const [lastDefaultPhone, setLastDefaultPhone] = useState(defaultPhone);
  const [phoneDirty, setPhoneDirty] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [phase, setPhase] = useState<Phase>(autoStart && defaultPhone ? "sending" : "idle");
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState<boolean>(false);
  const [paidByMpesa, setPaidByMpesa] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(STK_COUNTDOWN_SECONDS);
  const [retryCooldown, setRetryCooldown] = useState(0);
  const [highlightPhone, setHighlightPhone] = useState(false);

  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollActiveRef = useRef(false);
  const pollPidRef = useRef<string | null>(null);
  const pollPhoneRef = useRef<string>("");
  const pollStartRef = useRef<number>(0);
  const pollStatusRef = useRef<((pid: string, p: string, reschedule?: boolean) => Promise<void>) | null>(null);
  const attemptsRef = useRef(0);
  const startedRef = useRef(false);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  // Sync updated defaultPhone prop cleanly during render without requestAnimationFrame
  if (defaultPhone !== lastDefaultPhone) {
    setLastDefaultPhone(defaultPhone);
    if (!phoneDirty && defaultPhone) {
      setPhone(defaultPhone);
    }
  }

  const normalized = useMemo(() => normalizeKenyaPhone(phone), [phone]);
  const showPhoneInvalid =
    (phoneTouched || phase === "failed") && phone.trim().length > 0 && !normalized.ok;

  const stopPoll = useCallback(() => {
    pollActiveRef.current = false;
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const scheduleNextPoll = useCallback((pid: string, p: string) => {
    if (!pollActiveRef.current) return;
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    const elapsed = Date.now() - pollStartRef.current;
    if (elapsed >= MAX_POLL_DURATION_MS) {
      stopPoll();
      setPhase("uncertain");
      setMessage(
        "Confirmation is taking longer than expected. Do not pay again until this attempt is confirmed or declined. Check status or retry if no prompt arrived.",
      );
      return;
    }
    const idx = Math.min(attemptsRef.current, POLL_BACKOFF_MS.length - 1);
    const delay = POLL_BACKOFF_MS[idx];
    pollTimerRef.current = setTimeout(() => {
      if (!pollActiveRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        // Defer while backgrounded; visibilitychange/focus will resume immediately.
        return;
      }
      void pollStatusRef.current?.(pid, p, true);
    }, delay);
  }, [stopPoll]);

  const pollStatus = useCallback(
    async (pid: string, p: string, reschedule = false) => {
      attemptsRef.current += 1;
      const queryProvider = attemptsRef.current % 2 === 0;
      const qs = new URLSearchParams({
        paymentId: pid,
        orderId,
        query: queryProvider ? "1" : "0",
      });
      if (guestMode || staffMode) qs.set("phone", p);
      try {
        const response = await fetch(`/api/payments/mobile/status?${qs.toString()}`, {
          cache: "no-store",
          headers: accessToken ? { "x-order-access-token": accessToken } : undefined,
        });
        const payload = (await response.json().catch(() => ({}))) as StatusPayload;
        if (!response.ok) {
          setMessage(
            "Payment status is temporarily unavailable. Do not pay again until this attempt is confirmed or declined.",
          );
          if (reschedule && pollActiveRef.current) {
            scheduleNextPoll(pid, p);
          }
          return;
        }

        if (payload.paymentStatus === "completed") {
          stopPoll();
          setPhase("success");
          setPaidByMpesa(true);
          setHighlightPhone(false);
          setReceipt(payload.mpesaReceipt ?? null);
          setMessage(
            payload.dispatched
              ? "Payment confirmed — marked dispatched."
              : "Payment confirmed. Order reserved until collection.",
          );
          onSuccess?.({
            paymentId: pid,
            orderStatus: payload.orderStatus || "paid",
            receipt: payload.mpesaReceipt,
          });
          toast.success("M-Pesa payment confirmed");
          return;
        }

        if (payload.settled) {
          stopPoll();
          setPhase("success");
          setPaidByMpesa(false);
          setHighlightPhone(false);
          setMessage(
            "This order was settled by another method. This M-Pesa attempt has not been confirmed.",
          );
          return;
        }

        if (payload.providerReportedSuccess) {
          setMessage(
            "M-Pesa reports success, but receipt confirmation is pending. Do not pay again. Check status shortly or contact support with this payment reference.",
          );
        }

        if (payload.paymentStatus === "failed") {
          stopPoll();
          const mapped = mapDarajaFailure(payload.failureReason, payload.resultCode);
          setPhase("failed");
          setMessage(mapped.message);
          setRetryCooldown(mapped.retryDelaySec);
          setHighlightPhone(Boolean(mapped.highlightPhone));
          return;
        }

        if (reschedule && pollActiveRef.current) {
          scheduleNextPoll(pid, p);
        }
      } catch {
        if (reschedule && pollActiveRef.current) {
          scheduleNextPoll(pid, p);
        }
      }
    },
    [orderId, guestMode, staffMode, onSuccess, stopPoll, accessToken, scheduleNextPoll],
  );

  useEffect(() => {
    pollStatusRef.current = pollStatus;
  }, [pollStatus]);

  const startPoll = useCallback(
    (pid: string, p: string) => {
      stopPoll();
      attemptsRef.current = 0;
      pollActiveRef.current = true;
      pollPidRef.current = pid;
      pollPhoneRef.current = p;
      pollStartRef.current = Date.now();
      setSecondsLeft(STK_COUNTDOWN_SECONDS);
      setPhase("waiting");
      void pollStatus(pid, p, true);
    },
    [pollStatus, stopPoll],
  );

  // Resume polling immediately when tab returns to focus/visibility
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      if (!pollActiveRef.current || !pollPidRef.current) return;
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      void pollStatus(pollPidRef.current, pollPhoneRef.current, true);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleVisibility);
    };
  }, [pollStatus]);

  // 60-second STK prompt countdown while waiting (never auto-retries)
  useEffect(() => {
    if (phase !== "waiting") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, paymentId]);

  // Optional 30s cooldown countdown for Daraja 1001 / 500.001.1001 / 2006
  useEffect(() => {
    if (retryCooldown <= 0) return;
    const timer = setInterval(() => {
      setRetryCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [retryCooldown]);

  const initiatePayment = useCallback(
    async (forceRetry = false) => {
      setPhoneTouched(true);
      const targetPhone = phone.trim();
      const check = normalizeKenyaPhone(targetPhone);
      if (targetPhone && !check.ok) {
        setHighlightPhone(true);
        setMessage(
          "Enter a valid Kenyan mobile number starting with 07, 01, or +254 (e.g. 0712 345 678).",
        );
        phoneInputRef.current?.focus();
        return;
      }
      if (!targetPhone && guestMode) {
        setHighlightPhone(true);
        setMessage("Enter the M-Pesa mobile number to receive the PIN prompt.");
        phoneInputRef.current?.focus();
        return;
      }

      stopPoll();
      setPhase("sending");
      setMessage("");
      setReceipt(null);
      setPaidByMpesa(false);
      setNotConfigured(false);
      setHighlightPhone(false);
      setSecondsLeft(STK_COUNTDOWN_SECONDS);

      const mpesaPhone = check.ok ? check.mpesa : undefined;

      try {
        const response = await fetch("/api/payments/mobile/stk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            accessToken,
            phone: mpesaPhone,
            forceRetry: Boolean(forceRetry),
          }),
        });
        const payload = (await response.json().catch(() => ({}))) as StkPayload;
        if (!response.ok || payload.ok === false) {
          if (payload.error === "daraja_not_configured" || response.status === 503) {
            setNotConfigured(true);
            setPhase("failed");
            const notReadyMsg =
              payload.message ||
              "Online payment isn’t available for this pharmacy yet. Please pay in person at collection.";
            setMessage(notReadyMsg);
            toast.error(notReadyMsg);
            return;
          }

          if (payload.error === "pending_payment_exists") {
            if (payload.paymentId) setPaymentId(payload.paymentId);
            setPhase("uncertain");
            setMessage(
              payload.message ||
                "An M-Pesa attempt is already being verified. Check your phone first — do not pay twice.",
            );
            setRetryCooldown(30);
            return;
          }

          const mapped = mapDarajaFailure(
            payload.message || publicApiErrorMessage(payload, ""),
            payload.error,
          );
          setPhase("failed");
          setMessage(
            mapped.message ||
              "Could not initiate M-Pesa prompt. Please check your phone number and try again.",
          );
          setRetryCooldown(mapped.retryDelaySec);
          setHighlightPhone(Boolean(mapped.highlightPhone));
          toast.error(mapped.message);
          return;
        }

        if (payload.paymentId) {
          setPaymentId(payload.paymentId);
        }

        setPhase("waiting");
        setMessage(
          payload.message ||
            `Prompt sent to ${check.ok ? check.display : targetPhone}. Enter your M-Pesa PIN to complete payment.`,
        );
        toast.success("M-Pesa prompt sent to phone");
        if (payload.paymentId) {
          startPoll(payload.paymentId, mpesaPhone || targetPhone);
        }
      } catch {
        setPhase("uncertain");
        setMessage(
          "Could not confirm whether the payment request was sent. Check your phone and tap Check status before retrying.",
        );
        toast.error("Could not start payment.");
      }
    },
    [accessToken, guestMode, orderId, phone, startPoll, stopPoll],
  );

  const handleChangeNumber = useCallback(() => {
    stopPoll();
    setPhase("idle");
    setMessage("");
    setRetryCooldown(0);
    setHighlightPhone(true);
    setSecondsLeft(STK_COUNTDOWN_SECONDS);
    requestAnimationFrame(() => phoneInputRef.current?.focus());
  }, [stopPoll]);

  useEffect(() => {
    if (autoStart && !startedRef.current) {
      startedRef.current = true;
      void initiatePayment(false);
    }
    return () => stopPoll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-4 text-left ${className}`}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--status-success)] text-[var(--brand-on-primary)]">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {paidByMpesa ? "M-Pesa payment confirmed" : "Order settled"}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{message}</p>
            {receipt && (
              <p className="clinical-num mt-1.5 text-xs font-semibold text-[var(--status-success)]">
                Receipt: {receipt}
              </p>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              aria-label="Close payment status"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const countdownExpired = phase === "waiting" && secondsLeft === 0;
  const progressPct = Math.max(0, Math.min(100, (secondsLeft / STK_COUNTDOWN_SECONDS) * 100));
  const phoneErrorId = `mpesa-phone-error-${orderId}`;
  const phoneHintId = `mpesa-phone-hint-${orderId}`;

  return (
    <div
      className={`space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left shadow-[var(--elev-1)] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <p className={`font-semibold text-[var(--text-primary)] ${compact ? "text-xs" : "text-sm"}`}>
            {staffMode ? "Counter M-Pesa" : "Pay with M-Pesa"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-[var(--status-success-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-success)]">
            Direct to Pharmacy Till / PayBill
          </span>
          {onClose && phase === "idle" && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
              aria-label="Close payment panel"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {!notConfigured && (
        <div>
          <label
            htmlFor={`mpesa-phone-${orderId}`}
            className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
          >
            M-Pesa phone number
          </label>
          <div className="relative">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <input
              ref={phoneInputRef}
              id={`mpesa-phone-${orderId}`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => {
                setPhoneDirty(true);
                setPhone(event.target.value);
                if (highlightPhone) setHighlightPhone(false);
              }}
              onBlur={() => setPhoneTouched(true)}
              placeholder="07XX XXX XXX"
              aria-invalid={showPhoneInvalid ? "true" : undefined}
              aria-describedby={showPhoneInvalid ? phoneErrorId : phoneHintId}
              disabled={phase === "sending" || (phase === "waiting" && !countdownExpired)}
              className={`min-h-12 w-full rounded-xl border bg-[var(--bg-surface)] py-2.5 pl-10 pr-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] md:text-sm ${
                showPhoneInvalid
                  ? "border-[var(--status-danger)] focus:border-[var(--status-danger)] focus:ring-[var(--status-danger-soft)]"
                  : highlightPhone
                    ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-soft)] focus:border-[var(--brand-primary)]"
                    : "border-[var(--border-control)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-soft)]"
              }`}
            />
          </div>

          {showPhoneInvalid ? (
            <p
              id={phoneErrorId}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Use a Kenyan mobile number like 0712 345 678 or 0110 123 456.
            </p>
          ) : normalized.ok ? (
            <p
              id={phoneHintId}
              className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--status-success)]"
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Will send prompt to <span className="clinical-num font-semibold">{normalized.display}</span>
                {" "}({normalized.e164})
              </span>
            </p>
          ) : (
            <p id={phoneHintId} className="mt-1.5 text-xs text-[var(--text-tertiary)]">
              Accepts 07XX, 01XX, 2547XX or +254. Used only for this M-Pesa PIN prompt and receipt SMS.
            </p>
          )}
        </div>
      )}

      {phase === "waiting" && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-3.5 text-xs text-[var(--text-primary)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-semibold text-[var(--brand-primary)]">
              {countdownExpired ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
              ) : (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              )}
              {countdownExpired
                ? "Prompt timed out — didn’t see it?"
                : "Waiting for your M-Pesa PIN…"}
            </span>
            <span className="clinical-num shrink-0 font-bold text-[var(--brand-primary)]">
              {countdownExpired ? "0:00" : `${formatCountdown(secondsLeft)} left`}
            </span>
          </div>

          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]"
            aria-hidden="true"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
                countdownExpired ? "bg-[var(--status-warning)]" : "bg-[var(--brand-primary)]"
              }`}
              style={{ width: `${countdownExpired ? 100 : progressPct}%` }}
            />
          </div>

          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-[var(--text-secondary)]">
            <li><strong className="text-[var(--text-primary)]">1.</strong> Unlock your phone</li>
            <li aria-hidden="true">·</li>
            <li><strong className="text-[var(--text-primary)]">2.</strong> Wait for M-Pesa prompt</li>
            <li aria-hidden="true">·</li>
            <li><strong className="text-[var(--text-primary)]">3.</strong> Enter your PIN</li>
          </ol>

          <p className="flex items-start gap-1.5 text-[11px] leading-4 text-[var(--text-secondary)]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            Do not send another payment while this prompt is active. Your order stays reserved.
          </p>
        </div>
      )}

      {message && phase !== "waiting" && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${
            phase === "failed"
              ? "border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]"
              : "border-[var(--status-warning)] bg-[var(--status-warning-soft)] text-[var(--text-primary)]"
          }`}
          role={phase === "failed" ? "alert" : "status"}
          aria-live={phase === "failed" ? "assertive" : "polite"}
        >
          <AlertCircle
            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
              phase === "failed" ? "text-[var(--status-danger)]" : "text-[var(--status-warning)]"
            }`}
            aria-hidden="true"
          />
          <span>{message}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(phase === "idle" || (phase === "failed" && !notConfigured)) && (
          <>
            <button
              type="button"
              disabled={retryCooldown > 0}
              onClick={() => void initiatePayment(phase === "failed")}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {phase === "failed" ? (
                <>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {retryCooldown > 0 ? `Retry in ${retryCooldown}s` : "Retry M-Pesa prompt"}
                </>
              ) : (
                <>
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  Send M-Pesa prompt
                </>
              )}
            </button>
            {phase === "failed" && (
              <button
                type="button"
                onClick={handleChangeNumber}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Change number
              </button>
            )}
          </>
        )}

        {notConfigured && (
          <p className="w-full rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-3 text-xs font-medium text-[var(--text-primary)]">
            Online payment is not yet connected for this pharmacy. You can pay with cash or card upon collection.
          </p>
        )}

        {phase === "sending" && (
          <div className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-primary)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending M-Pesa prompt to {normalized.ok ? normalized.display : "phone"}…
          </div>
        )}

        {(phase === "waiting" || phase === "uncertain") && (
          <div className="flex w-full flex-wrap items-center gap-2">
            {paymentId && (
              <button
                type="button"
                onClick={() =>
                  void pollStatus(paymentId, normalized.ok ? normalized.mpesa : phone.trim(), false)
                }
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)]"
              >
                Check status
              </button>
            )}
            {(countdownExpired || phase === "uncertain") && (
              <>
                <button
                  type="button"
                  disabled={retryCooldown > 0}
                  onClick={() => void initiatePayment(true)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {retryCooldown > 0 ? `Retry in ${retryCooldown}s` : "Retry prompt"}
                </button>
                <button
                  type="button"
                  onClick={handleChangeNumber}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)]"
                >
                  Change number
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {staffMode && (
        <p className="text-xs text-[var(--text-tertiary)]">
          The customer only needs to enter their M-Pesa PIN on their phone. Funds settle directly into your pharmacy shortcode.
        </p>
      )}
    </div>
  );
}

