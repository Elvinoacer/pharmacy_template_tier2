"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/app/components/Toaster";
import { publicApiErrorMessage, publicErrorMessage } from "@/app/lib/public-error";
import { Check, Loader2, RotateCcw, Smartphone, X } from "lucide-react";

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
  const [phase, setPhase] = useState<Phase>(autoStart && defaultPhone ? "sending" : "idle");
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState<boolean>(false);
  const [paidByMpesa, setPaidByMpesa] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const attemptsRef = useRef(0);
  const startedRef = useRef(false);

  const stopPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const pollStatus = useCallback(
    async (pid: string, p: string) => {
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
        const payload = (await response.json()) as StatusPayload;
        if (!response.ok) {
          setMessage("Payment status is temporarily unavailable. Do not pay again until this attempt is confirmed or declined.");
          return;
        }

        if (payload.paymentStatus === "completed") {
          stopPoll();
          setPhase("success");
          setPaidByMpesa(true);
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
          setMessage("This order was settled by another method. This M-Pesa attempt has not been confirmed.");
          return;
        }

        if (payload.providerReportedSuccess) {
          setMessage("M-Pesa reports success, but receipt confirmation is pending. Do not pay again. Check status shortly or contact support with this payment reference.");
        }

        if (payload.paymentStatus === "failed") {
          stopPoll();
          setPhase("failed");
          setMessage(
            publicErrorMessage(
              payload.failureReason,
              "Payment was not completed. Please retry or choose another payment method.",
            ),
          );
        }
      } catch {
        /* keep polling */
      }
    },
    [orderId, guestMode, staffMode, onSuccess, stopPoll, accessToken],
  );

  const startPoll = useCallback(
    (pid: string, p: string) => {
      stopPoll();
      attemptsRef.current = 0;
      setPhase("waiting");
      void pollStatus(pid, p);
      let ticks = 0;
      pollRef.current = setInterval(() => {
        ticks += 1;
        if (ticks > 50) {
          stopPoll();
          setPhase("uncertain");
          setMessage(
            "Confirmation is taking longer than expected. Do not pay again until this attempt is confirmed or declined. Check its status or contact support.",
          );
          return;
        }
        void pollStatus(pid, p);
      }, 3000);
    },
    [pollStatus, stopPoll],
  );

  const initiatePayment = useCallback(
    async (forceRetry = false) => {
      setPhase("sending");
      setMessage("");
      setReceipt(null);
      setPaidByMpesa(false);
      setNotConfigured(false);
      try {
        const response = await fetch("/api/payments/mobile/stk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            accessToken,
            phone: phone.trim() || undefined,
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
              "Online payment isn't available for this pharmacy yet. Please pay in person at collection.";
            setMessage(notReadyMsg);
            toast.error(notReadyMsg);
            return;
          }

          if (payload.error === "pending_payment_exists") {
            if (payload.paymentId) setPaymentId(payload.paymentId);
            setPhase("uncertain");
            setMessage(payload.message || "An M-Pesa attempt is still being verified. Do not pay again.");
            return;
          }

          const safeMessage = publicApiErrorMessage(
            payload,
            "Could not initiate M-Pesa prompt. Please check your phone number and try again.",
          );
          setPhase("failed");
          setMessage(safeMessage);
          toast.error(safeMessage);
          return;
        }

        if (payload.paymentId) {
          setPaymentId(payload.paymentId);
        }

        setPhase("waiting");
        setMessage(payload.message || "Enter your M-Pesa PIN on your phone to complete payment.");
        toast.success("M-Pesa prompt sent to phone");
        if (payload.paymentId) {
          startPoll(payload.paymentId, phone.trim());
        }
      } catch {
        setPhase("uncertain");
        setMessage("Could not confirm whether the payment request was sent. Check your phone and the order status before trying again.");
        toast.error("Could not start payment.");
      }
    },
    [accessToken, orderId, phone, startPoll],
  );

  useEffect(() => {
    if (autoStart && !startedRef.current) {
      startedRef.current = true;
      void initiatePayment(false);
    }
    return () => stopPoll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (defaultPhone) {
      const frame = requestAnimationFrame(() => setPhone(defaultPhone));
      return () => cancelAnimationFrame(frame);
    }
  }, [defaultPhone]);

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
          <input
            id={`mpesa-phone-${orderId}`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="07XX XXX XXX"
            disabled={phase === "sending" || phase === "waiting"}
            className="min-h-12 w-full rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-soft)] disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-subtle)] disabled:text-[var(--text-tertiary)] md:text-sm"
          />
        </div>
      )}

      {message && (
        <p
          className={`text-xs leading-relaxed ${
            phase === "failed" ? "font-medium text-[var(--status-danger)]" : "text-[var(--text-secondary)]"
          }`}
          role={phase === "failed" ? "alert" : "status"}
          aria-live={phase === "failed" ? "assertive" : "polite"}
        >
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {(phase === "idle" || (phase === "failed" && !notConfigured)) && (
          <button
            type="button"
            onClick={() => void initiatePayment(phase === "failed")}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 sm:min-h-11 sm:py-2.5"
          >
            {phase === "failed" ? (
              <>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry M-Pesa Prompt
              </>
            ) : (
              <>
                <Smartphone className="h-4 w-4" aria-hidden="true" /> Send M-Pesa Prompt
              </>
            )}
          </button>
        )}

        {notConfigured && (
          <p className="w-full rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-3 text-xs font-medium text-[var(--text-primary)]">
            Online payment is not yet connected for this pharmacy. You can pay with cash or card upon collection.
          </p>
        )}

        {phase === "sending" && (
          <div className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-primary)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending M-Pesa prompt…
          </div>
        )}

        {(phase === "waiting" || phase === "uncertain") && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-3.5 py-2.5 text-xs text-[var(--brand-primary)]">
            <span className="flex items-center gap-2 font-semibold">
              {phase === "waiting" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {phase === "waiting" ? "Check phone for M-Pesa PIN prompt…" : "Payment outcome awaiting confirmation"}
            </span>
            {paymentId && (
              <button
                type="button"
                onClick={() => void pollStatus(paymentId, phone.trim())}
                className="min-h-11 rounded-lg px-2 font-semibold underline underline-offset-2 hover:text-[var(--brand-primary-hover)]"
              >
                Check status
              </button>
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
