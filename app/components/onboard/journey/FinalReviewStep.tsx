"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Edit2,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { submitPharmacyApplicationAction, type OnboardState } from "@/app/actions/onboard";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

export function FinalReviewStep({ snapshot }: { snapshot: PharmacyOnboardingSnapshot }) {
  const router = useRouter();
  const pharmacy = snapshot.pharmacy;
  const user = snapshot.user;
  const profile = snapshot.verificationProfile;
  const payment = snapshot.verificationPayment;
  const drafts = snapshot.documentDrafts;

  const [state, formAction, pending] = useActionState(
    submitPharmacyApplicationAction,
    {} as OnboardState,
  );
  const submittedRef = useRef(false);

  useEffect(() => {
    if (state.success && !submittedRef.current) {
      submittedRef.current = true;
      router.refresh();
    }
  }, [state.success, router]);

  if (!pharmacy) return null;

  const hasLicenseDoc = Boolean(drafts.license?.reference || pharmacy?.licenseDocumentUrl);
  const hasBusinessDoc = Boolean(drafts.business?.reference || profile?.businessDocumentUrl);

  return (
    <div className={`${styles.form} ${polish.wizardShell}`} aria-busy={pending}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 3 of 5 · Check &amp; Submit</span>
        <span className={polish.savedPill}>
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Ready for review
        </span>
      </div>

      <header className={`${styles.formHead} ${polish.heading}`}>
        <h2>Review your application</h2>
        <p>
          Confirm your details before submitting to the Afyvia review team. Most applications are reviewed within 1 business day, and we’ll email you immediately.
        </p>
      </header>

      {state.error ? (
        <p className={`${styles.alert} ${styles.alertError} mb-4`} role="alert">
          {state.error}
        </p>
      ) : null}

      <div className={polish.contentStack}>
        {/* 1. Owner Account */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <UserRound className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Owner Account
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-[var(--status-success)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Verified
            </span>
          </div>
          <div className="grid gap-1 text-xs sm:grid-cols-2">
            <div>
              <span className="block text-[var(--text-secondary)]">Email</span>
              <strong className="text-[var(--text-primary)]">{user?.email}</strong>
            </div>
            {user?.fullName ? (
              <div>
                <span className="block text-[var(--text-secondary)]">Name</span>
                <strong className="text-[var(--text-primary)]">{user.fullName}</strong>
              </div>
            ) : null}
          </div>
        </section>

        {/* 2. Pharmacy Identity & Contact */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Building2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Pharmacy Identity &amp; Premises
            </span>
            <Link
              href={`/onboard?stage=details&pharmacyId=${pharmacy.id}&from=review`}
              aria-label="Edit pharmacy identity and premises"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              <Edit2 className="h-3 w-3" aria-hidden="true" /> Edit
            </Link>
          </div>
          <div className="grid gap-2 text-xs sm:grid-cols-2">
            <div>
              <span className="block text-[var(--text-secondary)]">Trading Name</span>
              <strong className="text-[var(--text-primary)]">{pharmacy.name}</strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Public URL</span>
              <strong className="text-[var(--text-primary)]">/p/{pharmacy.slug}</strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Premises Area</span>
              <strong className="text-[var(--text-primary)]">
                {[pharmacy.city, pharmacy.county].filter(Boolean).join(", ") || "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Patient Phone</span>
              <strong className="text-[var(--text-primary)]">{pharmacy.phone || "Not provided"}</strong>
            </div>
            {pharmacy.latitude != null && pharmacy.longitude != null ? (
              <div className="flex items-center gap-1.5 font-medium text-[var(--status-success)] sm:col-span-2">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Premises GPS pin captured
              </div>
            ) : null}
          </div>
        </section>

        {/* 3. Verification Information */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" /> Verification Information
            </span>
            <Link
              href={`/onboard?stage=verification&pharmacyId=${pharmacy.id}&from=review`}
              aria-label="Edit verification information and documents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              <Edit2 className="h-3 w-3" aria-hidden="true" /> Edit
            </Link>
          </div>
          <div className="grid gap-2 text-xs sm:grid-cols-2">
            <div>
              <span className="block text-[var(--text-secondary)]">PPB Premises Number</span>
              <strong className="text-[var(--text-primary)]">
                {pharmacy.ppbPremisesNumber || "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Superintendent</span>
              <strong className="text-[var(--text-primary)]">
                {profile?.superintendentName || "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Ownership Type</span>
              <strong className="text-[var(--text-primary)]">
                {profile?.ownershipType || "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Licence Document</span>
              <strong className={hasLicenseDoc ? "text-[var(--status-success)]" : "text-[var(--text-primary)]"}>
                {hasLicenseDoc ? "Uploaded securely" : "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Business Document</span>
              <strong className={hasBusinessDoc ? "text-[var(--status-success)]" : "text-[var(--text-primary)]"}>
                {hasBusinessDoc ? "Uploaded securely" : "Not provided"}
              </strong>
            </div>
            <div>
              <span className="block text-[var(--text-secondary)]">Authority Declaration</span>
              <strong className="text-[var(--status-success)]">
                Confirmed by applicant
              </strong>
            </div>
          </div>
        </section>

        {/* 4. Verification Payment */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" /> Verification Fee
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-[var(--status-success)]">
              {payment.waived ? "Waived by promo" : payment.isBundlePaid ? "Paid (Bundle)" : "Paid"}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {payment.hasPrepaidBundleCredit
              ? "Your KES 600 bundle payment is confirmed. First month platform service is prepaid."
              : "Your KES 100 verification fee has been settled."}
          </p>
        </section>
      </div>

      <form action={formAction} className="mt-6">
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />

        <div className={`${styles.actions} ${polish.actionsBar}`}>
          <button
            className={`btn-primary justify-center ${polish.primaryAction}`}
            type="submit"
            disabled={pending}
          >
            {pending ? "Submitting application…" : "Submit application for review"}
            {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
      </form>
    </div>
  );
}
