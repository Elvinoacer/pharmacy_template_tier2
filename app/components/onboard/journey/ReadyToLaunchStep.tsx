"use client";

import { useFormStatus } from "react-dom";
import { ArrowRight, CheckCircle2, Rocket } from "lucide-react";
import { goLiveAction } from "@/app/actions/tenant-admin";
import type { PharmacyOnboardingSnapshot } from "@/app/lib/services/pharmacy-onboarding-journey";
import styles from "@/app/components/onboard/OnboardSurface.module.css";
import polish from "@/app/components/onboard/OnboardFormPolish.module.css";

function PublishButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary min-h-12 w-full sm:w-auto px-8 justify-center inline-flex items-center gap-2 text-sm font-semibold shadow-md"
    >
      {pending ? "Publishing pharmacy…" : "Publish pharmacy & open dashboard"}
      {!pending ? <ArrowRight className="h-4 w-4" /> : null}
    </button>
  );
}

export function ReadyToLaunchStep({ snapshot }: { snapshot: PharmacyOnboardingSnapshot }) {
  const pharmacy = snapshot.pharmacy;
  const setup = snapshot.setup;
  if (!pharmacy) return null;

  const medicineLabel =
    setup && setup.counts.medicines > 0
      ? `${setup.counts.medicines} medicine${setup.counts.medicines === 1 ? "" : "s"} listed`
      : "Medicines deferred (add after launch)";

  const serviceLabel =
    setup && setup.counts.services > 0
      ? `${setup.counts.services} care service${setup.counts.services === 1 ? "" : "s"} listed`
      : "Pharmacy service on file";

  return (
    <div className={`${styles.form} ${styles.status} ${polish.wizardShell}`}>
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
        <Rocket className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className={styles.kicker}>Ready for launch</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {pharmacy.name} is ready for patients
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        Verification and storefront setup are complete. Publishing opens your free storefront. Premium is optional later if you need more than 5 public medicines or 2 services.
      </p>

      {/* Checklist grid */}
      <div className="mx-auto my-6 grid max-w-lg grid-cols-1 gap-2.5 text-left text-xs sm:grid-cols-2 md:grid-cols-3">
        {[
          "Verified premises",
          "Opening hours",
          medicineLabel,
          serviceLabel,
          "Public profile",
          "Free plan included",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 font-semibold text-[var(--text-primary)]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
            <span className="min-w-0 truncate">{item}</span>
          </div>
        ))}
      </div>

      <form action={goLiveAction}>
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />
        <PublishButton />
      </form>

      <p className="mt-3 text-xs text-[var(--text-tertiary)]">
        Public storefront will be live at <strong className="text-[var(--text-primary)]">/p/{pharmacy.slug}</strong>
      </p>
    </div>
  );
}
