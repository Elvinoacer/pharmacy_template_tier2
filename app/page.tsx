import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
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
import TrustMarquee from "./components/landing/TrustMarquee";
import Reveal from "./components/landing/Reveal";
import SpotlightCard from "./components/landing/SpotlightCard";
import { Badge } from "./components/ui";
import styles from "./components/landing/LandingEditorial.module.css";

export const metadata = {
  title: `${platform.name} | Kenya's Connected Pharmacy Network`,
  description: platform.description,
  alternates: { canonical: "/" },
};

const CARE_PATHWAYS = [
  {
    index: "01",
    href: "/prescription",
    kicker: "Have a prescription?",
    title: "Upload prescription",
    description:
      "Snap a photo, review the medicine names, and see real stock nearby.",
    cta: "Upload photo",
    icon: FileUp,
    featured: true,
  },
  {
    index: "02",
    href: "/refill",
    kicker: "Keep your care going",
    title: "Request a refill",
    description:
      "Start with the medicine you take regularly and check live availability.",
    cta: "Check refill",
    icon: RotateCw,
    featured: false,
  },
  {
    index: "03",
    href: "/services",
    kicker: "Preventive care",
    title: "Book screenings & vaccines",
    description:
      "Blood pressure checks, vaccines, and everyday clinical services near you.",
    cta: "Browse services",
    icon: HeartPulse,
    featured: false,
  },
  {
    index: "04",
    href: "/how-do-you-feel",
    kicker: "Not sure what you need?",
    title: "Check your symptoms",
    description:
      "Guided self-care triage with safe OTC suggestions and pharmacist escalation.",
    cta: "Start check-in",
    icon: Stethoscope,
    featured: false,
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Start with your need",
    text: "Search a medicine by brand or generic name, upload a prescription photo, or pick a clinical service.",
  },
  {
    step: "02",
    title: "Compare real local stock and KES prices",
    text: "See which licensed pharmacies actually carry what you need, with transparent pricing before you travel.",
  },
  {
    step: "03",
    title: "Continue with confidence",
    text: "Reserve for pickup, request doorstep delivery, or pay smoothly via M-Pesa with pharmacist guidance.",
  },
] as const;

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    eyebrow: "Clinical authenticity",
    title: "PPB-Verified Pharmacies",
    description:
      "Every partner pharmacy on the network is licensed and reviewed for authentic clinical dispensing.",
    accent: "brand",
  },
  {
    icon: MapPin,
    eyebrow: "Real-time shelves",
    title: "Live Local Availability",
    description:
      "No more calling five shops to ask if your prescription is in stock. Check real shelves near you.",
    accent: "brand",
  },
  {
    icon: Smartphone,
    eyebrow: "Kenyan-first checkout",
    title: "Built for Kenyan Care",
    description:
      "Clear KES pricing, seamless M-Pesa checkout, WhatsApp pharmacist handoffs, and refill reminders.",
    accent: "warm",
  },
] as const;

const PARTNER_CAPABILITIES = [
  "Branded digital storefront",
  "Refills & dispensing register",
  "M-Pesa ready checkout",
] as const;

export default function MarketplacePage() {
  return (
    <>
      <CareFirstHero />

      {/* Calm infinite trust ticker */}
      <TrustMarquee />

      {/* Care pathways bento */}
      <section className="px-4 pt-12 sm:px-6 sm:pt-16 md:pt-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p
              className={`${styles.eyebrowRule} justify-center text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]`}
            >
              What brings you today?
            </p>
            <h2
              className="mt-3 text-[1.8rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Start with your need.{" "}
              <em className="font-normal italic text-[var(--brand-primary)]">
                Not a pharmacy.
              </em>
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-3">
              Tell us what you need and we connect you directly to licensed
              pharmacies that actually have it ready.
            </p>
          </Reveal>

          <div className="mt-7 grid gap-3.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {CARE_PATHWAYS.map((pathway, i) => {
              const Icon = pathway.icon;
              return (
                <Reveal key={pathway.href} delay={i * 90} className="h-full">
                  <SpotlightCard className="h-full">
                    <Link
                      href={pathway.href}
                      className={`${styles.pathwayCard} ${
                        pathway.featured ? styles.pathwayCardFeatured : ""
                      } ${styles.spotlightSurface} afyvia-focus-ring group flex h-full flex-col justify-between p-4 sm:p-5`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-200 sm:h-11 sm:w-11 ${
                              pathway.featured
                                ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] shadow-[var(--elev-1)]"
                                : "bg-[var(--brand-soft)] text-[var(--brand-primary)] group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-on-primary)]"
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="clinical-num text-xs font-semibold text-[var(--text-tertiary)]">
                            {pathway.index}
                          </span>
                        </div>

                        <p className="mt-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)] sm:mt-4">
                          {pathway.kicker}
                        </p>
                        <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                          {pathway.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-2">
                          {pathway.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 sm:mt-5 sm:pt-3.5">
                        <span className="text-sm font-semibold text-[var(--brand-primary)]">
                          {pathway.cta}
                        </span>
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-on-primary)]">
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>

          {/* Directory link strip */}
          <Reveal delay={120} className="mt-5 sm:mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 p-4 text-xs text-[var(--text-secondary)] shadow-[var(--elev-1)] backdrop-blur-sm sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Pill className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium text-[var(--text-primary)]">
                  Looking for a specific neighbourhood pharmacy?
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link
                  href="/locations"
                  className="afyvia-focus-ring inline-flex items-center gap-1 py-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] sm:py-0"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Browse by town
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring inline-flex items-center gap-1 py-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline sm:py-0"
                >
                  Browse the verified directory
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Three quiet steps */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
          <Reveal className="relative">
            <div className="md:sticky md:top-32">
              <div className={`${styles.editorialFrame} aspect-[4/3] bg-[#e6ece7] dark:bg-[#14231d]`}>
                <Image
                  src="/images/care/medicine-still-life.webp"
                  alt="Medicine supplies in morning light"
                  fill
                  sizes="(max-width: 768px) 92vw, 560px"
                  className="object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e]/70 via-transparent to-transparent"
                  aria-hidden="true"
                />

                {/* Compact fulfillment assurance strip */}
                <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-white/15 bg-[#071510]/82 px-3 py-2 text-[11px] text-white backdrop-blur-md sm:inset-x-3.5 sm:bottom-3.5 sm:px-3.5 sm:py-2.5 sm:text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Truck
                      className="h-3.5 w-3.5 text-emerald-300"
                      aria-hidden="true"
                    />
                    Pickup or doorstep delivery
                  </span>
                  <span className="clinical-num rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    KES · M-Pesa
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p
                className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]`}
              >
                Less searching. More living.
              </p>
              <h2
                className="mt-3 text-[1.8rem] font-semibold leading-[1.1] tracking-[-0.028em] text-[var(--text-primary)] sm:text-4xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Your next step,
                <br />
                <em className={styles.displayItalic}>made a little simpler.</em>
              </h2>
            </Reveal>

            <ol className={`${styles.stepRail} mt-6 space-y-5 sm:mt-8 sm:space-y-6`}>
              {HOW_IT_WORKS.map((item, i) => (
                <Reveal as="li" key={item.step} delay={i * 110} className="relative flex gap-3.5 sm:gap-4">
                  <span className="clinical-num relative z-10 mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--brand-primary)] shadow-[var(--elev-1)]">
                    {item.step}
                  </span>
                  <div className="pt-0.5">
                    <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>

            <Reveal delay={160}>
              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-2)] hover:bg-[var(--brand-primary-hover)] sm:w-auto"
                >
                  Browse medicines and prices
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:w-auto"
                >
                  Explore pharmacies
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Network proof & pharmacy partner band */}
      <section className="border-t border-[var(--border-subtle)]/70 bg-[var(--bg-surface)]/45 px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-xl">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]`}
            >
              Why patients trust Afyvia
            </p>
            <h2
              className="mt-3 text-[1.65rem] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Built around licensed care, never guesswork.
            </h2>
          </Reveal>

          <div className="mt-7 grid gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {TRUST_PILLARS.map((pillar, i) => {
              const Icon = pillar.icon;
              const isWarm = pillar.accent === "warm";
              return (
                <Reveal key={pillar.title} delay={i * 100} className="h-full">
                  <div className="flex h-full flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-[var(--border-strong)] hover:shadow-[var(--elev-2)] sm:gap-3.5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] sm:h-11 sm:w-11 ${
                          isWarm
                            ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
                            : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                        {pillar.eyebrow}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Pharmacy owner camouflage banner */}
          <Reveal delay={120} className="mt-7 sm:mt-8">
            <div
              className={`${styles.partnerBanner} relative flex flex-col items-start justify-between gap-6 p-5 sm:gap-8 sm:p-8 md:flex-row md:items-center`}
            >
              <div className="max-w-xl">
                <Badge tone="warm">For Pharmacy Owners</Badge>
                <h2
                  className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
                  style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                >
                  Run a licensed pharmacy in Kenya?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/80">
                  Launch your branded digital storefront, manage refills and
                  dispensing records, and connect directly with patients
                  searching near you.
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-emerald-50/90">
                  {PARTNER_CAPABILITIES.map((capability) => (
                    <li
                      key={capability}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Check
                        className="h-3.5 w-3.5 text-[#e6c35c]"
                        aria-hidden="true"
                      />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/onboard"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[#2dd4bf] px-5 text-sm font-semibold text-[#07110e] shadow-[0_8px_24px_rgba(45,212,191,0.35)] transition-colors hover:bg-[#5eead4] sm:w-auto"
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  Join Afyvia
                </Link>
                <Link
                  href="/for-pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-white/25 bg-white/[0.06] px-4 text-sm font-semibold text-[#f3faf7] backdrop-blur-sm transition-colors hover:bg-white/[0.12] sm:w-auto"
                >
                  Learn more
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Closing call */}
      <section className="px-4 py-10 sm:px-6 sm:py-16 md:py-24 lg:px-8">
        <Reveal className="mx-auto max-w-6xl">
          <div
            className={`${styles.closingBand} relative overflow-hidden px-5 py-11 text-center sm:px-10 md:py-20`}
          >
            <span
              className={styles.ghostWord}
              aria-hidden="true"
            >
              afyvia
            </span>

            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e6c35c]">
                Built for Kenya. Calm by design.
              </p>
              <h2
                className="mt-4 text-3xl font-semibold leading-[1.06] tracking-[-0.028em] text-[#f3faf7] sm:text-5xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Your health,
                <br />
                <em className="font-normal italic text-[#2dd4bf]">
                  quietly handled.
                </em>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/75 sm:text-base">
                One calm search connects you to licensed pharmacies with real
                stock and clear prices — reserve, collect, or have it delivered.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3.5">
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2dd4bf] px-6 text-sm font-semibold text-[#07110e] shadow-[0_8px_24px_rgba(45,212,191,0.35)] transition-colors hover:bg-[#5eead4] sm:w-auto"
                >
                  Browse medicines & prices
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/[0.06] px-5 text-sm font-semibold text-[#f3faf7] backdrop-blur-sm transition-colors hover:bg-white/[0.12] sm:w-auto"
                >
                  Find a pharmacy near you
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
