"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { resubmitPharmacyApplicationAction, type OnboardState } from "@/app/actions/onboard";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

const REVIEW_POLL_INTERVAL_MS = 30_000;

export function AdminReviewStatusStep({
  snapshot,
}: {
  snapshot: PharmacyOnboardingSnapshot;
}) {
  const router = useRouter();
  const pharmacy = snapshot.pharmacy;

  const [state, resubmitFormAction, resubmitPending] = useActionState(
    resubmitPharmacyApplicationAction,
    {} as OnboardState,
  );
  const resubmittedRef = useRef(false);

  const status = pharmacy?.status;
  const isWaitingForReview = status === "submitted" || status === "under_review";

  useEffect(() => {
    if (state.success && !resubmittedRef.current) {
      resubmittedRef.current = true;
      router.refresh();
    }
  }, [state.success, router]);

  // Gentle visibility-aware auto-polling so approval advances automatically
  useEffect(() => {
    if (!isWaitingForReview) return;

    const tick = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };

    const interval = window.setInterval(tick, REVIEW_POLL_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isWaitingForReview, router]);

  if (!pharmacy) return null;

  const isNeedsInfo = status === "needs_info";
  const isRejected = status === "rejected";
  const isUnderReview = status === "under_review";

  if (isRejected) {
    return (
      <div className={`${styles.form} ${polish.wizardShell}`}>
        <div className={polish.topline}>
          <span className={polish.stepPill}>Step 4 of 5 · Review Decision</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-800 dark:text-rose-200">
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> Not Approved
          </span>
        </div>

        <header className={`${styles.formHead} ${polish.heading}`}>
          <h2>Verification Review Decision</h2>
          <p>
            Your application for <strong>{pharmacy.name}</strong> was reviewed by the Afyvia verification team and could not be approved at this time.
          </p>
        </header>

        <section className="mb-5 rounded-[var(--radius-lg)] border border-rose-500/20 bg-rose-50/50 p-4 dark:bg-rose-950/20">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <div>
              <strong className="block text-sm font-bold text-rose-950 dark:text-rose-100">
                Reason from Reviewer
              </strong>
              <p className="mt-1 text-xs leading-relaxed text-rose-900 dark:text-rose-200">
                {pharmacy.rejectionReason || "Please check your account email for full details."}
              </p>
            </div>
          </div>
        </section>

        <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-xs text-[var(--text-secondary)]">
          <p className="mb-1 font-semibold text-[var(--text-primary)]">Have questions or additional evidence?</p>
          <p>
            You can appeal this decision or submit supporting documentation by replying to your review email or reaching out to{" "}
            <a href="mailto:support@afyvia.co.ke" className="text-[var(--brand-primary)] underline">
              support@afyvia.co.ke
            </a>.
          </p>
        </div>
      </div>
    );
  }

  if (isNeedsInfo) {
    return (
      <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={resubmitPending}>
        <div className={polish.topline}>
          <span className={polish.stepPill}>Step 4 of 5 · Review Status</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-900 dark:text-amber-100">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Correction Requested
          </span>
        </div>

        <header className={`${styles.formHead} ${polish.heading}`}>
          <h2>A correction is needed</h2>
          <p>
            The Afyvia verification team reviewed your application and requested additional information or evidence.
          </p>
        </header>

        <section className="mb-5 rounded-[var(--radius-lg)] border border-amber-500/30 bg-amber-50/60 p-4 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <div>
              <strong className="block text-sm font-bold text-amber-950 dark:text-amber-100">
                Reviewer Note
              </strong>
              <p className="mt-1 text-xs font-medium leading-relaxed text-amber-900 dark:text-amber-200">
                {pharmacy.verificationNotes || "Please review your verification details and provide the missing information."}
              </p>
            </div>
          </div>
        </section>

        {state.error ? (
          <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
            {state.error}
          </p>
        ) : null}

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <Link
            href={`/onboard?stage=verification&pharmacyId=${pharmacy.id}`}
            className="group block rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 transition-colors hover:border-[var(--brand-primary)]"
          >
            <span className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)]">
              <span>Update Verification Information</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-xs text-[var(--text-secondary)]">
              Update PPB premises number, superintendent details, or upload documents.
            </p>
          </Link>

          <Link
            href={`/onboard?stage=details&pharmacyId=${pharmacy.id}`}
            className="group block rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 transition-colors hover:border-[var(--brand-primary)]"
          >
            <span className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)]">
              <span>Update Premises &amp; Contact</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-xs text-[var(--text-secondary)]">
              Update premises location map pin, town, or phone numbers.
            </p>
          </Link>
        </div>

        <form action={resubmitFormAction}>
          <input type="hidden" name="pharmacyId" value={pharmacy.id} />

          <div className={`${styles.actions} ${polish.actionsBar}`}>
            <button
              className={`btn-primary justify-center ${polish.primaryAction}`}
              type="submit"
              disabled={resubmitPending}
            >
              {resubmitPending ? "Resubmitting…" : "Resubmit application for review"}
              {!resubmitPending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`${styles.form} ${styles.status} ${polish.wizardShell}`}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 4 of 5 · Review Status</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-soft-strong)] bg-[var(--brand-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-primary)]">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          {isUnderReview ? "Under Review" : "Submitted for Review"}
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>{pharmacy.name} is with the network team</h2>
        <p>
          We are independently reviewing your premises, regulatory and ownership evidence. Your pharmacy listing remains private until approval.
        </p>
      </header>

      <div className="my-6 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-[var(--radius-md)] bg-[var(--status-success-soft)] p-2.5 font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
            <span>Submitted</span>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--brand-primary)_30%,transparent)] bg-[var(--brand-soft)] p-2.5 font-semibold text-[var(--brand-primary)]">
            <Clock3 className="mx-auto mb-1 h-4 w-4" aria-hidden="true" />
            <span>{isUnderReview ? "Under Review" : "In Review"}</span>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 font-medium text-[var(--text-tertiary)]">
            <span className="mb-1 block text-sm font-bold" aria-hidden="true">→</span>
            <span>Setup Next</span>
          </div>
        </div>
      </div>

      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-left text-sm leading-relaxed text-[var(--text-secondary)]">
        <p className="mb-1 font-semibold text-[var(--text-primary)]">What happens next?</p>
        <p>
          This page checks automatically every 30 seconds and advances once approved. You will also receive an email immediately when the review is complete.
        </p>
      </div>

      <div className="mt-5 flex items-center justify-center">
        <button
          type="button"
          onClick={() => router.refresh()}
          className="btn-ghost inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] px-4 text-sm font-semibold text-[var(--text-primary)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh status
        </button>
      </div>
    </div>
  );
}
