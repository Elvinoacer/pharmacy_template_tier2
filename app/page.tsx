import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  FileUp,
  HeartPulse,
  MapPin,
  Pill,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Truck,
} from "lucide-react";
import { platform } from "@/app/lib/data";
import CareFirstHero from "./components/landing/CareFirstHero";
import Reveal from "./components/landing/Reveal";
import styles from "./components/landing/LandingEditorial.module.css";

export const metadata = {
  title: `${platform.name} | Kenya's Connected Pharmacy Network`,
  description: platform.description,
  alternates: { canonical: "/" },
};

const TRUST_STRIP = [
  {
    icon: ShieldCheck,
    title: "PPB-licensed pharmacies",
    detail: "Premises reviewed before listing",
  },
  {
    icon: MapPin,
    title: "Live local stock",
    detail: "Check nearby shelves first",
  },
  {
    icon: Smartphone,
    title: "Clear KES & M-Pesa",
    detail: "Transparent prices before you travel",
  },
  {
    icon: Truck,
    title: "Pickup or delivery",
    detail: "Collect or arrange doorstep drop-off",
  },
] as const;

const CARE_PATHWAYS = [
  {
    href: "/prescription",
    kicker: "Have a prescription?",
    title: "Upload prescription",
    description:
      "Snap a photo, confirm the medicine names, and see licensed pharmacies with stock nearby.",
    cta: "Upload photo",
    icon: FileUp,
    featured: true,
  },
  {
    href: "/refill",
    kicker: "Regular medication",
    title: "Request a refill",
    description:
      "Reorder medicines you take regularly and check live availability before visiting.",
    cta: "Start refill",
    icon: RotateCw,
    featured: false,
  },
  {
    href: "/services",
    kicker: "Preventive care",
    title: "Screenings & vaccines",
    description:
      "Blood pressure checks, vaccinations, and everyday clinical services near you.",
    cta: "Browse services",
    icon: HeartPulse,
    featured: false,
  },
  {
    href: "/how-do-you-feel",
    kicker: "Not sure what you need?",
    title: "Symptom check-in",
    description:
      "Guided self-care triage with safe OTC suggestions and pharmacist escalation.",
    cta: "Check symptoms",
    icon: Stethoscope,
    featured: false,
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Search or upload your prescription",
    text: "Look up a medicine by brand or generic name, upload a prescription photo, or pick a clinical service.",
  },
  {
    step: "2",
    title: "Compare stock and KES prices",
    text: "See which licensed pharmacies near you carry what you need, with transparent prices before you travel.",
  },
  {
    step: "3",
    title: "Reserve, pay with M-Pesa, or deliver",
    text: "Arrange pickup or doorstep delivery with direct pharmacist support whenever you have questions.",
  },
] as const;

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    eyebrow: "Clinical trust",
    title: "PPB-Verified Pharmacies",
    description:
      "Every partner pharmacy undergoes premise and licence review before appearing in patient search results.",
    accent: "brand",
  },
  {
    icon: MapPin,
    eyebrow: "Local availability",
    title: "Real Local Stock",
    description:
      "Stop calling five shops to check availability. Compare real stock across licensed neighbourhood pharmacies.",
    accent: "brand",
  },
  {
    icon: Smartphone,
    eyebrow: "Kenya-first care",
    title: "Built for Kenyan Care",
    description:
      "Clear KES pricing, M-Pesa checkout, WhatsApp pharmacist handoff, and handling aligned with Kenya's Data Protection Act 2019.",
    accent: "warm",
  },
] as const;

export default function MarketplacePage() {
  return (
    <>
      <CareFirstHero />

      {/* Calm static 4-item trust strip */}
      <section
        aria-label="Key patient guarantees"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 sm:px-6 lg:px-8"
      >
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4 md:gap-6">
          {TRUST_STRIP.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-3"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[var(--text-tertiary)]">
                    {item.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Patient task pathways */}
      <section className="px-4 py-12 sm:px-6 md:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-2xl">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]`}
            >
              Patient services
            </p>
            <h2
              className="mt-3 text-[clamp(1.5rem,3.2vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              What do you need today?
            </h2>
            <p className="mt-2.5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Choose a task below — we&apos;ll show licensed pharmacies near you
              that can help.
            </p>
          </Reveal>

          <div className="mt-7 grid gap-4 sm:mt-9 sm:grid-cols-2 lg:grid-cols-4">
            {CARE_PATHWAYS.map((pathway) => {
              const Icon = pathway.icon;
              return (
                <Link
                  key={pathway.href}
                  href={pathway.href}
                  className={`${styles.pathwayCard} ${
                    pathway.featured ? styles.pathwayCardFeatured : ""
                  } afyvia-focus-ring group flex h-full min-w-0 flex-col justify-between p-5`}
                >
                  <div>
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] ${
                        pathway.featured
                          ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                          : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                      {pathway.kicker}
                    </p>
                    <h3 className="mt-1 text-[17px] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
                      {pathway.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pathway.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
                    <span className="text-sm font-semibold text-[var(--brand-primary)]">
                      {pathway.cta}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--brand-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Directory bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Pill className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Prefer to go straight to a pharmacy?
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href="/locations"
                className="afyvia-focus-ring inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] sm:min-h-9"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Browse by town
              </Link>
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline sm:min-h-9"
              >
                View pharmacy directory
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — genuine sequential 1 · 2 · 3 steps */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-12 sm:px-6 md:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
          <figure className={`${styles.editorialFrame} min-w-0`}>
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
              <Image
                src="/images/care/medicine-still-life.webp"
                alt="Medicine supplies prepared neatly in morning light"
                fill
                sizes="(max-width: 768px) 92vw, 560px"
                className="object-cover"
              />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-xs sm:px-5 sm:text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                <Truck
                  className="h-4 w-4 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                Pickup or doorstep delivery
              </span>
              <span className="clinical-num rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                KES · M-Pesa
              </span>
            </figcaption>
          </figure>

          <div className="min-w-0">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]`}
            >
              How it works
            </p>
            <h2
              className="mt-3 text-[clamp(1.5rem,3.2vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Three clear steps from search to medicine.
            </h2>

            <ol className={`${styles.stepRail} mt-7 space-y-6`}>
              {HOW_IT_WORKS.map((item) => (
                <li key={item.step} className="relative flex gap-4">
                  <span className="clinical-num relative z-10 mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--brand-primary)]">
                    {item.step}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/medicines"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
              >
                Browse medicines
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:w-auto"
              >
                Find a pharmacy
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust pillars */}
      <section className="border-t border-[var(--border-subtle)] px-4 py-12 sm:px-6 md:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]`}
            >
              Why patients trust Afyvia
            </p>
            <h2
              className="mt-3 text-[clamp(1.5rem,3.2vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Built around licensed care, never guesswork.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isWarm = pillar.accent === "warm";
              return (
                <article
                  key={pillar.title}
                  className="flex h-full min-w-0 flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] ${
                        isWarm
                          ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
                          : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                      {pillar.eyebrow}
                    </span>
                  </div>

                  <h3 className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Demoted B2B pharmacy partner strip (calm subtle surface) */}
      <section
        aria-label="For pharmacy owners"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-primary)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 max-w-xl">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Run a licensed pharmacy in Kenya?
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                Launch your verified storefront, manage patient refills, and
                accept M-Pesa orders online.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <Link
              href="/for-pharmacies"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:w-auto"
            >
              Explore Afyvia for pharmacies
            </Link>
            <Link
              href="/onboard"
              className="afyvia-focus-ring inline-flex min-h-11 items-center justify-center gap-1 px-2 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline sm:min-h-12"
            >
              Start application
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Closing patient band — solid deep forest */}
      <section className="px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className={`${styles.closingBand} px-6 py-12 text-center sm:px-10 md:py-16`}>
            <div className="mx-auto max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#ecc968]">
                Kenya&apos;s connected pharmacy network
              </p>
              <h2
                className="mt-3 text-[clamp(1.65rem,3.6vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#f1f6f4]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Ready to check availability near you?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#c4d9d1] sm:text-base">
                Search real stock and transparent KES prices across licensed
                pharmacies, then reserve for pickup or doorstep delivery.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#34d3bf] px-6 text-sm font-semibold text-[#061a16] transition-colors hover:bg-[#5eead4] sm:w-auto"
                >
                  Browse medicines
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5f857b] bg-transparent px-5 text-sm font-semibold text-[#f1f6f4] transition-colors hover:bg-white/10 sm:w-auto"
                >
                  Find a pharmacy
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
