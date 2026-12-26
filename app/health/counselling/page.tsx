import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/components/PageHero";
import CtaBanner from "@/app/components/CtaBanner";
import { AtmosphericCanvas } from "@/app/components/motion";
import CounsellingSearchClient from "@/app/components/health/CounsellingSearchClient";
import MissedDoseCalculator from "@/app/components/health/MissedDoseCalculator";
import DeviceDosageViewer from "@/app/components/health/DeviceDosageViewer";
import styles from "./CounsellingSurface.module.css";
import { getAllCounsellingMedications } from "@/app/lib/services/medication-counselling-db";
import { platform } from "@/app/lib/data";
import {
  Pill,
  Clock,
  Utensils,
  Thermometer,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
  Activity,
  HeartPulse,
  PhoneCall,
  Calendar,
  Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Patient Medication Counselling Hub | Clinical Guidance",
  description: `Comprehensive 12-pillar digital medication counselling, administration techniques, missed-dose calculators, food interactions, device guides, and clinical safety from ${platform.name} pharmacists.`,
  alternates: { canonical: "/health/counselling" },
};

export default async function DigitalCounsellingHubPage() {
  const allMedications = await getAllCounsellingMedications();

  return (
    <div className={`${styles.surface} min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]`}>
      <PageHero
        eyebrow="Digital Pharmacy Standard"
        title="Digital Patient Medication Counselling Hub"
        description="Every medicine prescribed or dispensed by Afyvia Pharmacy comes with comprehensive clinical counselling. Explore administration techniques, timing, food rules, storage, device protocols, missed-dose decisions, and when to seek medical attention."
        crumbs={[
          { label: "Health Library", href: "/health" },
          { label: "Patient Medication Counselling" },
        ]}
      />

      <div className="px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-6xl space-y-10 sm:space-y-14">
          {/* Top 12 Pillars Overview Grid */}
          <section>
            <div className="mb-6 text-center sm:text-left">
              <span className="inline-flex rounded-full bg-[var(--status-success-soft)] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[var(--status-success)]">
                12-Pillar Digital Clinical Framework
              </span>
              <h2
                className="mt-2 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                The 12 Essential Medication Counselling Pillars
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-[var(--text-secondary)]">
                Our digital platform ensures you understand every critical aspect of your medication therapy:
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <PillarSummaryCard
                number={1}
                title="How to Take"
                desc="Correct administration technique, swallowing whole, posture, suspension shaking, and route."
                icon={<Pill className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={2}
                title="When to Take"
                desc="Optimal time of day (morning vs bedtime, circadian timing, integrating into daily routines)."
                icon={<Clock className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={3}
                title="How Often (Frequency)"
                desc="Evenly spaced dosing intervals (every 8h, 12h, 24h), PRN limits, and strict daily maximum caps."
                icon={<Calendar className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={4}
                title="Food & Drink Rules"
                desc="With meals vs empty stomach, avoiding dairy/calcium binding, grapefruit juice, and alcohol."
                icon={<Utensils className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={5}
                title="How to Store"
                desc="Temperature controls, avoiding humid bathroom cabinets, refrigeration (2–8°C), and 28-day discard rules."
                icon={<Thermometer className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={6}
                title="Special Dosage Forms"
                desc="Step-by-step techniques for inhalers, eye drops (punctal occlusion), ear drops, patches, and suppositories."
                icon={<Droplets className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={7}
                title="Expected Side Effects"
                desc="Common manageable side effects with home remedies, and emergency red-flag allergic reactions."
                icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={8}
                title="Missed Dose Protocol"
                desc="Safe cutoff windows, what to do when forgotten, and the strict golden rule: NEVER double up doses."
                icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={9}
                title="Course Completion"
                desc="Why completing full antibiotic courses prevents superbug resistance (AMR), and chronic adherence."
                icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={10}
                title="Medical Device Guides"
                desc="Illustrated instructions for inhaler spacers, glucometers, blood pressure cuffs, insulin pens, and nebulizers."
                icon={<Activity className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={11}
                title="Safe Handling & Disposal"
                desc="Child-resistant storage, hand hygiene, hazardous drug precautions, and pharmacy return bins."
                icon={<Lock className="h-4 w-4" aria-hidden="true" />}
              />
              <PillarSummaryCard
                number={12}
                title="When to Return to Clinician"
                desc="Expected recovery timelines, monitoring parameters, and when to seek urgent medical review."
                icon={<HeartPulse className="h-4 w-4" aria-hidden="true" />}
              />
            </div>
          </section>

          {/* Section 1: Search & Interactive Leaflet Viewer */}
          <section>
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Interactive Medication Directory
              </span>
              <h2
                className="text-2xl font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                Search &amp; Access Digital Medication Counselling
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-[var(--text-secondary)]">
                Select any medication below to instantly render its complete 12-pillar clinical counselling guide, printable summary, and sharing leaflet.
              </p>
            </div>

            <CounsellingSearchClient allMedications={allMedications} />
          </section>

          {/* Section 2: Interactive Missed Dose Decision Engine */}
          <section>
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Clinical Safety Tool
              </span>
              <h2
                className="text-2xl font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                Missed Dose Decision Engine
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-[var(--text-secondary)]">
                Forgot a dose? Use our pharmacist-designed decision tool to determine whether you should take it now or skip and wait.
              </p>
            </div>

            <MissedDoseCalculator />
          </section>

          {/* Section 3: Special Dosage Forms & Device Mastery */}
          <section>
            <div className="mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                Technique Library
              </span>
              <h2
                className="text-2xl font-bold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                Special Dosage Forms &amp; Medical Devices Mastery
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-[var(--text-secondary)]">
                Up to 70% of medication administration errors occur due to incorrect device or special formulation technique. Review our step-by-step clinical guides:
              </p>
            </div>

            <DeviceDosageViewer />
          </section>

          {/* Section 4: Deep Dive Focus Areas (AMR & Safe Storage) */}
          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--status-info)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-info-soft)] text-[var(--status-info)]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-info)]">
                    Antimicrobial Stewardship
                  </span>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    Why Finishing Your Full Antibiotic Course Matters
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                <p>
                  When you take antibiotics, the most vulnerable bacteria die within the first 48 hours, making you feel much better. However, the most resilient, mutated bacteria survive longer.
                </p>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--status-info-soft)] p-3.5 text-sm font-medium text-[var(--text-primary)]">
                  <strong>Stopping early:</strong> Allows the surviving superbugs to multiply, creating <em>Antimicrobial Resistance (AMR)</em> that makes standard antibiotics useless for future infections.
                </div>
                <ul className="space-y-1.5 pt-1">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]" aria-hidden="true" />
                    <span>Always take the exact number of days prescribed (e.g. 5, 7, or 10 days).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]" aria-hidden="true" />
                    <span>Never save leftover antibiotics for future sore throats or colds.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]" aria-hidden="true" />
                    <span>Never share prescription antibiotics with family members.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--status-success)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--status-success)]">
                    Medication Safety
                  </span>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    Safe Storage, Child Safety &amp; Disposal
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                <p>
                  Heat, moisture, and light degrade active pharmaceutical ingredients, converting them into ineffective or toxic compounds.
                </p>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--status-success-soft)] p-3.5 text-sm font-medium text-[var(--text-primary)]">
                  <strong>Avoid bathroom medicine cabinets:</strong> Shower steam and humidity destroy tablets and capsules. Store medicines in a high, dry bedroom cupboard.
                </div>
                <ul className="space-y-1.5 pt-1">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                    <span>Keep sweet-tasting pediatric syrups locked out of reach of toddlers.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                    <span>Return expired medicines to our pharmacy take-back bins for incineration.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                    <span>Never flush medicines down the toilet or sink (protects local water supply).</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 5: Direct 1-on-1 Counselling Booking */}
          <section className="relative isolate overflow-hidden rounded-2xl border border-[#273140] bg-[var(--surface-dark-band)] p-5 text-[#f1f5f9] shadow-[var(--elev-2)] sm:p-8">
            <AtmosphericCanvas variant="vault" twinkle />
            <div className="relative z-10 mx-auto max-w-4xl text-center">
              <span className="inline-flex rounded-full border border-[#273140] bg-[#16263b] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#96c6fc]">
                Personalized Care
              </span>
              <h2
                className="mt-3 text-2xl font-bold text-[#f1f5f9] sm:text-3xl"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                Schedule a 1-on-1 Medication Therapy Review
              </h2>
              <p className="mx-auto mt-2 max-w-[68ch] text-sm text-[#c8d2de]">
                Are you taking multiple chronic medicines, starting a new treatment, or experiencing unexplained side effects? Our licensed pharmacists provide confidential private counselling sessions in-store, by phone, or via video.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-6 sm:gap-3">
                <Link
                  href="/services/medication-counselling"
                  className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#96c6fc] px-5 text-sm font-bold text-[#0b1524] transition hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
                >
                  Book In-Person / Virtual Counselling →
                </Link>
                <Link
                  href={platform.phoneHref}
                  className="inline-flex min-h-10 w-auto items-center gap-2 rounded-full border border-[#425066] bg-transparent px-4 text-sm font-semibold text-[#f1f5f9] transition hover:bg-[#1e3452] sm:min-h-11 sm:px-5"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Call network support ({platform.phone})
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <CtaBanner
        title="Have questions about your prescription?"
        description="Our licensed pharmacists are here to ensure your medication routine is safe, effective, and tailored to your lifestyle."
      />
    </div>
  );
}

function PillarSummaryCard({
  number,
  title,
  desc,
  icon,
}: {
  number: number;
  title: string;
  desc: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] transition hover:border-[var(--border-strong)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)]">
            {number}
          </span>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
        </div>
        <span className="text-[var(--brand-primary)]">{icon}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{desc}</p>
    </div>
  );
}
