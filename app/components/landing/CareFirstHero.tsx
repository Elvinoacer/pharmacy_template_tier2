import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  FileUp,
  HeartPulse,
  Pill,
  RotateCw,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/app/components/ui";
import { INTERACTIVE_CARD_CLASS } from "@/app/lib/motion";
import HeroSearchBar from "./HeroSearchBar";

const CARE_PATHWAYS = [
  {
    href: "/prescription",
    kicker: "Have a prescription?",
    title: "Upload prescription",
    description:
      "Snap a photo, review the medicine names, and see real stock nearby.",
    cta: "Upload photo",
    icon: FileUp,
  },
  {
    href: "/refill",
    kicker: "Keep your care going",
    title: "Request a refill",
    description:
      "Start with the medicine you take regularly and check live availability.",
    cta: "Check refill",
    icon: RotateCw,
  },
  {
    href: "/services",
    kicker: "Preventive care",
    title: "Book screenings & vaccines",
    description:
      "Blood pressure checks, vaccines, and everyday clinical services near you.",
    cta: "Browse services",
    icon: HeartPulse,
  },
  {
    href: "/how-do-you-feel",
    kicker: "Not sure what you need?",
    title: "Check your symptoms",
    description:
      "Guided self-care triage with safe OTC suggestions and pharmacist escalation.",
    cta: "Start check-in",
    icon: Stethoscope,
  },
] as const;

export default function CareFirstHero() {
  return (
    <section className="surface-editorial overflow-hidden px-4 pb-12 pt-6 sm:px-6 md:pb-16 md:pt-10 lg:px-8">
      <div className="afyvia-aurora-mesh" aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        {/* Subtle editorial topline */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 text-xs text-[var(--text-secondary)]">
          <div className="inline-flex items-center gap-2 font-medium">
            <Badge tone="brand" dot pulse>
              Kenya&apos;s Connected Pharmacy Network
            </Badge>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline underline-offset-4"
          >
            How Afyvia connects care
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 2-column flagship editorial hero */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="afyvia-animate-in lg:col-span-7">
            <h1
              className="text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              Find what you need.
              <br />
              <em className="font-normal italic text-[var(--brand-primary)]">
                Feel cared for.
              </em>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Your medicines, refills, and everyday pharmacy care across Kenya.
              Compare real local stock and KES prices in one calm place.
            </p>

            <div className="mt-7">
              <HeroSearchBar />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-4">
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
                className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline underline-offset-4"
              >
                Browse all medicines
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right studio editorial card */}
          <div className="relative lg:col-span-5">
            <div className="relative aspect-[4/4.3] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] shadow-[var(--elev-3)]">
              <Image
                src="/images/care/editorial-pharmacy.png"
                alt="Illustrative scene of a pharmacist helping a customer"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07110e]/80 via-[#07110e]/15 to-transparent"
                aria-hidden="true"
              />

              <div className="absolute inset-x-4 bottom-4 rounded-[var(--radius-lg)] border border-white/15 bg-[#07110e]/75 p-4 text-white backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                    <HeartPulse className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      Care starts with clarity
                    </p>
                    <p className="mt-0.5 text-sm font-medium leading-snug text-white">
                      Verified stock, clear KES pricing, and real pharmacists.
                    </p>
                  </div>
                </div>
              </div>

              <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white/85 backdrop-blur-sm">
                Illustrative imagery
              </span>
            </div>
          </div>
        </div>

        {/* Section intro for Care Pathways */}
        <div className="mx-auto mt-14 max-w-2xl text-center md:mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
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

        {/* 4 Tactile Care Pathway Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARE_PATHWAYS.map((pathway) => {
            const Icon = pathway.icon;
            return (
              <Link
                key={pathway.href}
                href={pathway.href}
                className={`group flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] ${INTERACTIVE_CARD_CLASS}`}
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)] transition-colors group-hover:bg-[var(--brand-primary)] group-hover:text-[var(--brand-on-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                    {pathway.kicker}
                  </p>
                  <h3 className="mt-1 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                    {pathway.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pathway.description}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)]">
                  {pathway.cta}
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Directory link bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3 text-center text-xs text-[var(--text-secondary)]">
          <Pill
            className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
            aria-hidden="true"
          />
          <span>
            Looking for a specific neighbourhood pharmacy?
          </span>
          <Link
            href="/pharmacies"
            className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline underline-offset-4"
          >
            Browse the verified directory
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
