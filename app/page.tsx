import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { platform } from "@/app/lib/data";
import CareFirstHero from "./components/landing/CareFirstHero";
import { Badge } from "./components/ui";
import styles from "./components/landing/LandingEditorial.module.css";

export const metadata = {
  title: `${platform.name} | Kenya's Connected Pharmacy Network`,
  description: platform.description,
  alternates: { canonical: "/" },
};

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

      {/* 3-Step Clinical Editorial Flow */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className={`${styles.editorialFrame} aspect-[4/3.2]`}>
              <Image
                src="/images/care/medicine-still-life.png"
                alt="Illustrative medicine supplies in morning light"
                fill
                sizes="(max-width: 768px) 100vw, 48vw"
                className="object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e]/70 via-transparent to-transparent"
                aria-hidden="true"
              />

              {/* Compact fulfillment assurance strip */}
              <div className="absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-white/15 bg-[#071510]/78 px-3.5 py-2.5 text-xs text-white backdrop-blur-md">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Truck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  Pickup or doorstep delivery
                </span>
                <span className="clinical-num rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                  KES · M-Pesa
                </span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
              Less searching. More living.
            </p>
            <h2
              className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.028em] text-[var(--text-primary)] sm:text-4xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Your next step,
              <br />
              <em className={styles.displayItalic}>made a little simpler.</em>
            </h2>

            <ol className={`${styles.stepRail} mt-8 space-y-6`}>
              {HOW_IT_WORKS.map((item) => (
                <li key={item.step} className="relative flex gap-4">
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
                </li>
              ))}
            </ol>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/medicines"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-2)] hover:bg-[var(--brand-primary-hover)]"
              >
                Browse medicines and prices
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
              >
                Explore pharmacies
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Network Proof & Pharmacy Partner Band */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
              Why patients trust Afyvia
            </p>
            <h2
              className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Built around licensed care, never guesswork.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isWarm = pillar.accent === "warm";
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col gap-3.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] transition-[border-color,box-shadow] duration-200 hover:border-[var(--border-strong)] hover:shadow-[var(--elev-2)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] ${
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
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <Badge tone="warm">For Pharmacy Owners</Badge>
              <h2
                className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Run a licensed pharmacy in Kenya?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Launch your branded digital storefront, manage refills and
                dispensing records, and connect directly with patients searching
                near you.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/onboard"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] hover:bg-[var(--brand-primary-hover)]"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Join Afyvia
              </Link>
              <Link
                href="/for-pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
              >
                Learn more
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
