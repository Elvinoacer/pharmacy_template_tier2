"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { pharmacyBillingAction } from "@/app/actions/pharmacy-billing";
import { WaiverRequestForm } from "@/app/components/onboard/BillingForms";
import PaymentStatusRefresh from "@/app/components/onboard/PaymentStatusRefresh";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

export function VerificationPaymentStep({
  snapshot,
  isReviewEdit = false,
  paymentAvailable = true,
}: {
  snapshot: PharmacyOnboardingSnapshot;
  isReviewEdit?: boolean;
  paymentAvailable?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isReturned =
    searchParams?.get("status") === "returned" ||
    (searchParams?.get("payment") || "").startsWith("return_") ||
    searchParams?.get("payment") === "returned";

  const pharmacy = snapshot.pharmacy;
  const payment = snapshot.verificationPayment;
  const grant = snapshot.promotionGrant;

  const [promoCode, setPromoCode] = useState("");
  const [state, action, pending] = useActionState(pharmacyBillingAction, {});

  // Redirect to IntaSend checkout if provided
  useEffect(() => {
    if (state.checkoutUrl) {
      window.location.href = state.checkoutUrl;
    }
  }, [state.checkoutUrl]);

  // If payment was already completed / settled:
  useEffect(() => {
    if (payment.paid || payment.waived || state.settled) {
      router.push(`/onboard?stage=review&pharmacyId=${pharmacy?.id}`);
    }
  }, [payment.paid, payment.waived, state.settled, router, pharmacy?.id]);

  // Sync promo code on error so user input is preserved
  useEffect(() => {
    if (typeof state.values?.code === "string") {
      setPromoCode(state.values.code);
    }
  }, [state.values]);

  // If promo code applied successfully:
  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  if (!pharmacy) return null;

  const verificationWaived = Boolean(grant?.verification);
  const verificationDiscountKes = grant?.verificationDiscountKes || (verificationWaived ? 100 : 0);
  const currentCost = Math.max(0, 100 - verificationDiscountKes);
  const isWaivedZero = currentCost === 0;
  const isDisabled = pending || (!paymentAvailable && !isWaivedZero);

  return (
    <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={pending}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 3 of 5 · Verification Fee</span>
        <span className={polish.securePill}>
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Secure IntaSend Checkout
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Anti-clone verification fee</h2>
        <p>
          A one-time KES 100 fee covers the review of your pharmacy application.
          The verification team checks your details before approval.
        </p>
      </header>

      <p className="mb-4 text-sm text-[var(--text-secondary)]">
        After payment is confirmed, review your details and select Submit for verification.
        The verification team is notified when you submit. Payment alone does not approve your pharmacy.
      </p>

      {isReturned && !payment.paid ? (
        <div className="mb-5 rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--brand-primary)_30%,transparent)] bg-[var(--brand-soft)] p-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <strong className="block text-sm font-semibold text-[var(--text-primary)]">
                Confirming payment with IntaSend…
              </strong>
              <p className="text-xs text-[var(--text-secondary)]">
                Checking your transaction status. This screen will advance
                automatically once confirmed.
              </p>
            </div>
          </div>
          <PaymentStatusRefresh pending={true} pharmacyId={pharmacy?.id} />
        </div>
      ) : null}

      {state.success ? (
        <p className={`${styles.alert} ${styles.alertOk} mb-4`} role="status">
          {state.success}
        </p>
      ) : null}

      {state.error ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {state.error}
        </p>
      ) : null}

      {!paymentAvailable && !isWaivedZero ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          Online payment is temporarily unavailable. Please try again later or
          contact support.
        </p>
      ) : null}

      <GlimmerCard featured className="mb-4 rounded-[var(--radius-lg)] sm:mb-5">
        <section className="overflow-hidden rounded-[calc(var(--radius-lg)-1px)]">
          <div className="relative isolate flex items-center gap-3 overflow-hidden border-b border-[#273140] bg-[#0b0f14] px-4 py-3 text-[#f1f5f9]">
            <AtmosphericCanvas variant="vault" twinkle className="z-0 opacity-85" />
            <img
              src="/images/studio/conduit-3d-beacon.webp"
              alt=""
              aria-hidden="true"
              className="relative z-[1] h-11 w-16 shrink-0 rounded-md border border-[#96c6fc]/25 object-cover object-center sm:h-12 sm:w-20"
            />
            <div className="relative z-[1] min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#ebb387]">
                Anti-clone verification
              </p>
              <h3 className="text-sm font-semibold leading-snug text-[#f1f5f9] sm:text-base">
                One-time verification · <span className="clinical-num text-[#96c6fc]">KES {currentCost}</span>
              </h3>
            </div>
          </div>
          <div className="bg-[var(--bg-surface-subtle)] p-4">
            <p className="text-sm text-[var(--text-secondary)]">
              No monthly payment is required to join or launch. Your free plan includes 5 public medicine listings, 2 services, 10 direct Afyvia prescription referrals per month, reservations and bookings.
            </p>
            <p className="mt-2 text-xs text-[var(--text-tertiary)]">
              Upgrade later to Premium for KES 500/month when you need unlimited direct Afyvia prescription referrals, more listings or premium tools.
            </p>
          </div>
        </section>
      </GlimmerCard>

      <form action={action}>
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />
        <input type="hidden" name="intent" value="verification_checkout" />

        <div className={`${styles.actions} ${polish.actionsBar}`}>
          {isReviewEdit ? (
            <button
              type="button"
              onClick={() =>
                router.push(`/onboard?stage=review&pharmacyId=${pharmacy.id}`)
              }
              className={`btn-ghost justify-center ${polish.secondaryAction}`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Return to review
            </button>
          ) : null}

          <button
            className={`btn-primary justify-center ${polish.primaryAction}`}
            type="submit"
            disabled={isDisabled}
          >
            {pending
              ? "Securing checkout…"
              : isWaivedZero
                ? "Continue (Waiver Applied · KES 0)"
                : `Pay KES ${currentCost} via IntaSend / M-PESA`}
            {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
      </form>

      <details
        className="mt-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
        open={Boolean(grant) || state.field === "code"}
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-3 text-xs font-semibold text-[var(--text-primary)] marker:hidden">
          <Tag className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Have a promo code?</span>
          <span className="ml-auto text-xs font-medium text-[var(--text-tertiary)]">
            Voucher or fee waiver
          </span>
        </summary>
        <div className="space-y-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <form action={action} className="space-y-2">
            <input type="hidden" name="pharmacyId" value={pharmacy.id} />
            <input type="hidden" name="intent" value="apply_promo" />
            <label
              className="block text-xs font-semibold text-[var(--text-primary)]"
              htmlFor="pharmacy-promo-code"
            >
              Promotional code
              <span className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="pharmacy-promo-code"
                  name="code"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Enter your code"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="input-admin min-h-10 w-full min-w-0 flex-1 font-mono text-sm uppercase tracking-wider"
                  disabled={pending}
                />
                <button
                  type="submit"
                  disabled={pending || !promoCode.trim()}
                  className="btn-ghost min-h-10 w-full shrink-0 justify-center px-4 text-xs font-semibold sm:w-auto"
                >
                  {pending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    "Apply code"
                  )}
                </button>
              </span>
            </label>
          </form>

          {grant ? (
            <div className="flex items-start gap-2 rounded-lg bg-[var(--status-success-soft)] p-2.5 text-xs text-[var(--status-success)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <strong>
                    Active benefit: {grant.promotionName || "Promotion"}
                  </strong>
                  {grant.promotionCode ? (
                    <span className="rounded bg-[var(--status-success-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                      {grant.promotionCode}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[11px]">
                  {grant.verificationDiscountKes
                    ? `KES ${grant.verificationDiscountKes} off verification. `
                    : ""}
                  {grant.recurringDiscountKes
                    ? `KES ${grant.recurringDiscountKes} off monthly service for ${grant.recurringMonths} period${grant.recurringMonths === 1 ? "" : "s"}.`
                    : ""}
                </p>
              </div>
            </div>
          ) : null}

          <WaiverRequestForm
            pharmacyId={pharmacy.id}
            latestRequest={snapshot.waiverRequest}
          />
        </div>
      </details>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--text-tertiary)]">
        <Lock className="h-3 w-3" aria-hidden="true" />
        <span>
          Supports M-PESA STK Push, Visa, Mastercard, and Bank Transfer
        </span>
      </div>
    </div>
  );
}
