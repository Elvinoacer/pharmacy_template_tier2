import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/components/PageHero";
import CtaBanner from "@/app/components/CtaBanner";
import SelfCareTriageClient from "@/app/components/health/SelfCareTriageClient";
import styles from "./SelfCareGuideSurface.module.css";

export const metadata: Metadata = {
  title: "Self-Care vs Medical Attention Guide | Clinical Triage",
  description:
    "Learn when your symptoms are safe for self-care with non-prescription OTC products and when you should consult a pharmacist or seek emergency medical attention.",
  alternates: { canonical: "/health/self-care-guide" },
};

export default function SelfCareGuidePage() {
  return (
    <div className={`${styles.surface} min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]`}>
      <PageHero
        eyebrow="Clinical Triage & Self-Care"
        title="When is a Condition Appropriate for Self-Care?"
        description="A comprehensive pharmacist-backed guide to help you distinguish between mild conditions suitable for home OTC care and symptoms requiring in-person clinical review or emergency attention."
        crumbs={[
          { label: "Health Library", href: "/health" },
          { label: "Self-Care vs Medical Attention Guide" },
        ]}
      />

      <section className="px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 grid gap-4 md:grid-cols-3 md:gap-5 sm:mb-10">
            <div className="rounded-2xl border border-[var(--status-success)] bg-[var(--status-success-soft)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <div className="flex items-center gap-2.5 text-[var(--status-success)]">
                <span className="clinical-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--status-success)] text-xs font-bold text-[var(--brand-on-primary)]">1</span>
                <h3 className="font-bold text-[var(--text-primary)]">Self-Care Appropriate</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Mild, known, or transient symptoms with clear triggers. Safe to manage at home using over-the-counter (OTC) products, hydration, and rest for 3 to 7 days.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <div className="flex items-center gap-2.5 text-[var(--status-warning)]">
                <span className="clinical-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--status-warning)] text-xs font-bold text-[var(--brand-on-primary)]">2</span>
                <h3 className="font-bold text-[var(--text-primary)]">Pharmacist / GP Review</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Symptoms persisting beyond expected timeframes, moderate discomfort, recurring episodes, or patients on multiple chronic prescription medicines.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <div className="flex items-center gap-2.5 text-[var(--status-danger)]">
                <span className="clinical-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--status-danger)] text-xs font-bold text-[var(--brand-on-primary)]">3</span>
                <h3 className="font-bold text-[var(--text-primary)]">Emergency Red Flags</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Severe pain, breathing difficulty, chest tightness, blood in stool/vomit, sudden confusion, or infant fever under 3 months. Call{" "}
                <a href="tel:999" className="font-bold text-[var(--status-danger)] underline">999</a> or{" "}
                <a href="tel:112" className="font-bold text-[var(--status-danger)] underline">112</a> immediately (Poison Info:{" "}
                <a href="tel:0800723253" className="font-bold text-[var(--status-danger)] underline">0800 723 253</a>).
              </p>
            </div>
          </div>

          <SelfCareTriageClient />

          <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:mt-14 sm:p-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
              The 4 Golden Rules of Safe OTC Self-Care
            </h2>
            <div className="mt-5 grid gap-3.5 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <h3 className="font-semibold text-[var(--text-primary)]">Always Check Labels</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">Check active ingredients to avoid accidental double-dosing (e.g. taking paracetamol cold sachets alongside paracetamol pain tablets).</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <h3 className="font-semibold text-[var(--text-primary)]">Respect Time Limits</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">OTC products are meant for short-term relief. If symptoms do not improve within 3–7 days, stop and consult our pharmacist or doctor.</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <h3 className="font-semibold text-[var(--text-primary)]">Weight-Based Pediatric Dosing</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">Always dose children by weight, never by age alone. Use oral measuring syringes, never household tablespoons.</p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:p-5">
                <h3 className="font-semibold text-[var(--text-primary)]">Ask About Interactions</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">Certain OTC medicines interact with blood pressure, diabetes, and blood-thinning prescriptions. Tell us what you take.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5 sm:mt-8 sm:pt-6">
              <p className="text-sm text-[var(--text-secondary)]">Need personalised guidance? Our licensed pharmacists are available during open hours.</p>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/medicines" className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">Browse OTC Catalog</Link>
                <Link href="/how-do-you-feel" className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">Try Symptom Check</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Need to speak with a pharmacist?"
        description="Our clinical team is always available to help you evaluate symptoms, recommend the safest OTC treatment, or arrange doctor referrals when needed."
      />
    </div>
  );
}
