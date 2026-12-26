import type { Metadata } from "next";
import PageHero from "../../components/PageHero";
import CtaBanner from "../../components/CtaBanner";
import {
  ADULT_IMMUNIZATION_SCHEDULE,
  KEPI_CHILDHOOD_SCHEDULE,
} from "../../lib/vaccination-catalog";

export const metadata: Metadata = {
  title: "Immunisation schedules",
  description: "Adult, travel, and KEPI childhood immunisation schedules — information to plan overdue doses and travel vaccines.",
  alternates: { canonical: "/vaccinations/schedule" },
};

export default function ImmunizationSchedulePage() {
  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Immunisation information"
        title="Schedules for adults, travel, and children"
        description="Use these as a conversation starter with our pharmacists. Childhood KEPI doses are given at public immunisation clinics; we help you read the booklet and catch up."
        crumbs={[
          { label: "Vaccinations", href: "/vaccinations" },
          { label: "Schedules" },
        ]}
      />
      <section className="px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto grid max-w-6xl gap-5 sm:gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
              Adult &amp; travel
            </h2>
            <ul className="mt-4 space-y-4">
              {ADULT_IMMUNIZATION_SCHEDULE.map((row) => (
                <li key={row.ageOrTrigger} className="border-b border-[var(--border-subtle)] pb-3 last:border-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">{row.ageOrTrigger}</p>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{row.vaccines.join(" · ")}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{row.note}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)]">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display), serif" }}>
              KEPI childhood (information)
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {KEPI_CHILDHOOD_SCHEDULE.map((row) => (
                <li key={row.age} className="flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-3 last:border-0 sm:flex-row sm:gap-4">
                  <span className="w-28 shrink-0 font-semibold text-[var(--brand-primary)]">{row.age}</span>
                  <span className="text-[var(--text-secondary)]">{row.vaccines.join(", ")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <CtaBanner
        title="Not sure what you are due?"
        description="Bring any paper records. We will review, explain, and book what this pharmacy is authorised to give — or refer you."
        primaryHref="/vaccinations/book"
        primaryLabel="Book a review"
        secondaryHref="/preventive"
        secondaryLabel="Immunisation counselling"
      />
    </div>
  );
}
