"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import styles from "./OnboardSurface.module.css";

const POLL_DELAYS_MS = [4000, 6000, 9000, 12000];
const MAX_AUTO_POLLS = 18;

export default function PaymentStatusRefresh({
  pending,
  pharmacyId,
}: {
  pending: boolean;
  pharmacyId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentReturn = searchParams?.get("payment") || "";
  const invoiceId = paymentReturn.startsWith("return_") ? paymentReturn.slice(7) : undefined;
  const [refreshing, startTransition] = useTransition();
  const [checking, setChecking] = useState(false);
  const [providerPending, setProviderPending] = useState(pending);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [pollEpoch, setPollEpoch] = useState(0);

  const checkingRef = useRef(false);
  const lastSignatureRef = useRef<string | null>(null);

  const check = useCallback(async (manual = false): Promise<boolean> => {
    if (checkingRef.current) return false;
    if (!manual && document.visibilityState !== "visible") return false;
    checkingRef.current = true;
    setChecking(true);

    try {
      const response = await fetch("/api/payments/billing/status", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ pharmacyId, invoiceId }),
        cache: "no-store",
      });
      const data = (await response.json().catch(() => null)) as {
        pending?: number;
        state?: string;
        message?: string;
      } | null;

      if (response.ok && typeof data?.pending === "number") {
        const stillPending = invoiceId ? data.state === "pending" : data.pending > 0;
        const nextSignature = `${data.state ?? "unknown"}|${data.pending}|${stillPending ? 1 : 0}`;
        const changed = lastSignatureRef.current !== null && lastSignatureRef.current !== nextSignature;
        const settled = !stillPending;
        lastSignatureRef.current = nextSignature;

        setProviderPending(stillPending);
        setCheckError(
          data.state === "failed"
            ? "This checkout failed. Review the invoice and start a new checkout only after its status is confirmed."
            : data.message?.includes("awaiting verified")
              ? "The provider reports success; receipt verification is still underway. Please do not pay again."
              : null,
        );

        if (settled || changed) {
          startTransition(() => router.refresh());
        }
        return settled;
      }

      if (!response.ok) {
        setCheckError(
          "We couldn't confirm payment status right now. You can retry in a moment.",
        );
      }
      return false;
    } catch {
      setCheckError("Payment status is temporarily unavailable. Please retry shortly.");
      return false;
    } finally {
      setChecking(false);
      checkingRef.current = false;
    }
  }, [router, pharmacyId, invoiceId]);

  useEffect(() => {
    if (!pending && !providerPending) return;

    let active = true;
    let attempts = 0;
    let timerId: number | null = null;

    const scheduleNext = () => {
      if (!active) return;
      if (attempts >= MAX_AUTO_POLLS) {
        setTimedOut(true);
        return;
      }
      const delay = POLL_DELAYS_MS[Math.min(attempts, POLL_DELAYS_MS.length - 1)];
      timerId = window.setTimeout(async () => {
        if (!active) return;
        attempts += 1;
        const settled = await check(false);
        if (!settled && active) scheduleNext();
      }, delay);
    };

    const onVisibility = () => {
      if (!active || document.visibilityState !== "visible") return;
      if (attempts >= MAX_AUTO_POLLS) return;
      if (timerId != null) window.clearTimeout(timerId);
      void check(false).then((settled) => {
        if (!settled && active) scheduleNext();
      });
    };

    void check(false).then((settled) => {
      if (!settled && active) scheduleNext();
    });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      if (timerId != null) window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [check, pending, providerPending, pollEpoch]);

  const handleManualRetry = () => {
    setTimedOut(false);
    setCheckError(null);
    setPollEpoch((n) => n + 1);
    void check(true);
  };

  const waiting = (pending || providerPending) && !timedOut;
  return (
    <div className="mt-5">
      {waiting ? (
        <p role="status" className="mb-3 text-sm text-[var(--text-secondary)]">
          Confirming your payment. You can stay on this page; the status updates automatically. Please do not pay again while confirmation is running.
        </p>
      ) : null}
      {timedOut ? (
        <p role="status" className="mb-3 text-sm text-[var(--text-secondary)]">
          Confirmation is taking longer than expected. If you already completed payment on your phone, do not pay again — tap Retry to check again.
        </p>
      ) : null}
      {checkError ? (
        <p role="alert" className="mb-3 text-sm text-[var(--status-danger)]">
          {checkError}
        </p>
      ) : null}
      <button
        type="button"
        className={styles.quietLink}
        disabled={checking || refreshing}
        onClick={handleManualRetry}
      >
        <RefreshCw className={`h-3.5 w-3.5 ${checking || refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
        {checking || refreshing
          ? "Checking payment…"
          : timedOut
            ? "Retry payment check"
            : "Check payment status"}
      </button>
    </div>
  );
}
