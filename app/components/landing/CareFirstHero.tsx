import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  FileUp,
  HeartPulse,
  MapPin,
  Pill,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/app/components/ui";
import HeroSearchBar from "./HeroSearchBar";
import styles from "./LandingEditorial.module.css";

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

const LIVE_SIGNALS = [
  {
    icon: CheckCircle2,
    label: "Live shelf stock",
  },
  {
    icon: Smartphone,
    label: "Clear KES & M-Pesa",
  },
  {
    icon: ShieldCheck,
    label: "Licensed pharmacists",
  },
] as const;

export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} px-4 pb-14 pt-6 sm:px-6 md:pb-20 md:pt-10 lg:px-8`}
    >
      <div className={styles.auroraCanvas} aria-hidden="true" />
      <div className={styles.gridVeil} aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        {/* Refined editorial topline */}
        <div
          className={`${styles.reveal} mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 text-xs text-[var(--text-secondary)]`}
        >
          <div className="inline-flex items-center gap-2 font-medium">
            <Badge tone="brand" dot pulse>
              Kenya&apos;s Connected Pharmacy Network
            </Badge>
          </div>
          <Link
            href="/about"
            className="afyvia-focus-ring inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
          >
            How Afyvia connects care
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 12-column flagship editorial hero */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1
              className={`${styles.reveal} ${styles.delay1} text-[2.5rem] font-semibold leading-[1.03] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[3.35rem] lg:text-[3.95rem]`}
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              Find what you need.
              <br />
              <em className={styles.displayItalic}>Feel cared for.</em>
            </h1>

            <p
              className={`${styles.reveal} ${styles.delay2} mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-[1.08rem]`}
            >
              Your medicines, refills, and everyday pharmacy care across Kenya.
              Compare real local stock and clear KES prices in one calm place.
            </p>

            <div className={`${styles.reveal} ${styles.delay3} mt-7`}>
              <HeroSearchBar />
            </div>

            <div
              className={`${styles.reveal} ${styles.delay4} mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]`}
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check
                    className="h-3.5 w-3.5 text-[var(--status-success)]"
                    aria-hidden="true"
                  />
                  No account needed to browse
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[var(--accent-warm)]"
                    aria-hidden="true"
                  />
                  PPB-licensed pharmacies
                </span>
              </div>
              <Link
                href="/medicines"
                className="afyvia-focus-ring inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline underline-offset-4"
              >
                Browse all medicines
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right studio editorial visual card */}
          <div className={`${styles.reveal} ${styles.delay2} relative lg:col-span-5`}>
            <div className={`${styles.editorialFrame} aspect-[4/4.35]`}>
              <Image
                src="/images/care/editorial-pharmacy.png"
                alt="Illustrative scene of a pharmacist helping a customer"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e]/88 via-[#06120e]/22 to-transparent"
                aria-hidden="true"
              />

              {/* Top floating verification pills */}
              <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-[#061510]/70 px-3 py-1 text-[11px] font-semibold text-emerald-200 backdrop-blur-md">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  PPB-Verified Network
                </span>
                <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
                  Illustrative
                </span>
              </div>

              {/* Bottom frosted-glass clinical assurance card */}
              <div className="absolute inset-x-3.5 bottom-3.5 rounded-[var(--radius-lg)] border border-white/15 bg-[#071510]/80 p-4 text-white shadow-2xl backdrop-blur-xl">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-400/15 text-emerald-300">
                    <HeartPulse className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                      Care starts with clarity
                    </p>
                    <p className="mt-0.5 text-sm font-medium leading-snug text-white">
                      Verified stock, clear KES pricing, and real pharmacists.
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-white/10 pt-3">
                  {LIVE_SIGNALS.map((signal) => {
                    const Icon = signal.icon;
                    return (
                      <div
                        key={signal.label}
                        className="flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-white/[0.06] px-2 py-1.5 text-[11px] font-medium text-emerald-50/90"
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span className="truncate">{signal.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section intro for Care Pathways */}
        <div className="mx-auto mt-16 max-w-2xl text-center md:mt-24">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
            What brings you today?
          </p>
          <h2
            className="mt-2.5 text-3xl font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-4xl"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Start with your need.{" "}
            <em className="font-normal italic text-[var(--brand-primary)]">
              Not a pharmacy.
            </em>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Tell us what you need and we connect you directly to licensed
            pharmacies that actually have it ready.
          </p>
        </div>

        {/* 4 Tactile Bento Care Pathway Cards */}
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARE_PATHWAYS.map((pathway) => {
            const Icon = pathway.icon;
            return (
              <Link
                key={pathway.href}
                href={pathway.href}
                className={`${styles.pathwayCard} ${
                  pathway.featured ? styles.pathwayCardFeatured : ""
                } afyvia-focus-ring group flex flex-col justify-between p-5`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-200 ${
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

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                    {pathway.kicker}
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--text-primary)]">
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
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-on-primary)]">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Directory link strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-5 py-3.5 text-xs text-[var(--text-secondary)] shadow-[var(--elev-1)] backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)]">
              <Pill className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              Looking for a specific neighbourhood pharmacy?
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/locations"
              className="afyvia-focus-ring inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Browse by town
            </Link>
            <Link
              href="/pharmacies"
              className="afyvia-focus-ring inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline underline-offset-4"
            >
              Browse the verified directory
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
