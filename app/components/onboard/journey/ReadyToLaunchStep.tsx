"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Check, CheckCircle2, Copy, Rocket } from "lucide-react";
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
      className="btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 px-8 text-sm font-semibold shadow-md sm:w-auto"
    >
      {pending ? "Publishing pharmacy…" : "Publish pharmacy & open dashboard"}
      {!pending ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
    </button>
  );
}

export function ReadyToLaunchStep({ snapshot }: { snapshot: PharmacyOnboardingSnapshot }) {
  const [copied, setCopied] = useState(false);
  const pharmacy = snapshot.pharmacy;
  const setup = snapshot.setup;
  if (!pharmacy) return null;

  const storefrontPath = `/p/${pharmacy.slug}`;

  const medicineLabel =
    setup && setup.counts.medicines > 0
      ? `${setup.counts.medicines} medicine${setup.counts.medicines === 1 ? "" : "s"} listed`
      : "Medicines deferred (add after launch)";

  const serviceLabel =
    setup && setup.counts.services > 0
      ? `${setup.counts.services} care service${setup.counts.services === 1 ? "" : "s"} listed`
      : "Pharmacy service on file";

  async function handleCopyUrl() {
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${storefrontPath}` : storefrontPath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={`${styles.form} ${styles.status} ${polish.wizardShell}`}>
      <div className={polish.topline}>
        <span className={polish.stepPill}>Step 5 of 5 · Ready to Launch</span>
        <span className={polish.savedPill}>
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" /> Ready
        </span>
      </div>

      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
        <Rocket className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {pharmacy.name} is ready for patients
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        Verification and storefront setup are complete. Publishing opens your free storefront and takes you straight to your dashboard.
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

      {/* Storefront URL copy bar */}
      <div className="mx-auto mb-5 flex max-w-md items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs">
        <span className="truncate font-mono font-semibold text-[var(--text-primary)]">
          {storefrontPath}
        </span>
        <button
          type="button"
          onClick={() => void handleCopyUrl()}
          className="btn-ghost inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-control)] px-3 text-xs font-semibold text-[var(--text-primary)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy link
            </>
          )}
        </button>
      </div>

      <form action={goLiveAction}>
        <input type="hidden" name="pharmacyId" value={pharmacy.id} />
        <PublishButton />
      </form>
    </div>
  );
}
