import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import PageHero from "../components/PageHero";
import CtaBanner from "../components/CtaBanner";
import { AtmosphericCanvas, EditorialReveal, GlimmerCard } from "../components/motion";
import { HealthScreeningHub } from "../components/screening/HealthScreeningHub";
import { platform } from "../lib/data";

export const metadata: Metadata = {
  title: "Health Screenings & Vitals",
  description: `Walk-in and booked health screening services at ${platform.name}: Blood pressure, blood glucose, BMI, temperature, and authorized point-of-care tests with structured Kenyan clinic/hospital referral pathways.`,
  alternates: { canonical: "/screenings" },
};

export const dynamic = "force-dynamic";

export default async function HealthScreeningsPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Clinical Care & Prevention"
        title="Health Screenings & Point-of-Care Testing"
        description="Quick, confidential vital checks by licensed pharmacists with clear referral notes."
        crumbs={[
          { label: "Services", href: "/services" },
          { label: "Health Screenings" },
        ]}
      />

      <section className="relative isolate overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 mx-auto max-w-6xl space-y-6 sm:space-y-8">
          <EditorialReveal immediate offsetY={10}>
            <GlimmerCard className="overflow-hidden rounded-2xl">
              <figure className="grid overflow-hidden md:grid-cols-[1.15fr_1fr]">
                <div className="afyvia-media-plate relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:min-h-[240px]">
                  <Image
                    src="/images/studio/care-preventive.webp"
                    alt="Calm preventive care still life with stethoscope, glass carafe, amber dropper, and porcelain cup"
                    fill
                    priority
                    sizes="(max-width: 767px) 100vw, 48vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="flex flex-col justify-center gap-3 p-4 sm:p-8">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" /> PPB-calibrated checks
                  </p>
                  <h2
                    className="text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl"
                    style={{ fontFamily: "var(--font-display), serif" }}
                  >
                    Know your numbers in 10 minutes.
                  </h2>
                  <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                    Blood pressure, glucose, BMI, and rapid point-of-care checks with structured clinic referrals when needed.
                  </p>
                </figcaption>
              </figure>
            </GlimmerCard>
          </EditorialReveal>
          <HealthScreeningHub />
        </div>
      </section>

      <CtaBanner
        title="Ready for your routine health screening?"
        description="Walk in during open hours or book your screening in advance for quick, dedicated care with our pharmacist."
        primaryHref="/services/health-screenings"
        primaryLabel="Book a Screening"
        secondaryHref="/contact"
        secondaryLabel="Pharmacy Location & Hours"
      />
    </div>
  );
}
