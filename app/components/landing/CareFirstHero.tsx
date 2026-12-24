import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  HeartPulse,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/app/components/ui";
import HeroSearchBar from "./HeroSearchBar";
import styles from "./LandingEditorial.module.css";

const LIVE_SIGNALS = [
  {
    icon: Check,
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

/**
 * Flagship editorial hero: masked line-by-line display headline, aurora +
 * grain camouflage canvas, and a floating glass assurance card over the
 * editorial artwork. All motion is entrance-only and reduced-motion aware.
 */
export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} px-4 pb-16 sm:px-6 md:pb-24 lg:px-8`}
    >
      <div className={styles.auroraCanvas} aria-hidden="true" />
      <div className={styles.gridVeil} aria-hidden="true" />
      <div className={styles.grainVeil} aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        {/* Editorial topline */}
        <div
          className={`${styles.reveal} flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5 text-xs text-[var(--text-secondary)]`}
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
        <div className="grid items-center gap-10 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h1
              className="text-[clamp(2.55rem,6.4vw,4.35rem)] font-semibold leading-[1.02] tracking-[-0.032em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              <span className={styles.lineMask}>
                <span
                  className={styles.lineInner}
                  style={{ animationDelay: "90ms" }}
                >
                  Pharmacy care,
                </span>
              </span>
              <span className={styles.lineMask}>
                <span
                  className={styles.lineInner}
                  style={{ animationDelay: "180ms" }}
                >
                  without the
                </span>
              </span>
              <span className={styles.lineMask}>
                <span
                  className={styles.lineInner}
                  style={{ animationDelay: "270ms" }}
                >
                  <em className={styles.displayItalic}>chase.</em>
                </span>
              </span>
            </h1>

            <p
              className={`${styles.reveal} ${styles.delay1} mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-[1.08rem]`}
            >
              Afyvia quietly does the legwork — licensed pharmacies near you,
              live shelf stock, and clear KES prices — so you make one
              confident trip instead of five phone calls.
            </p>

            <div className={`${styles.reveal} ${styles.delay2} mt-8`}>
              <HeroSearchBar />
            </div>

            <div
              className={`${styles.reveal} ${styles.delay3} mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)]`}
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
                className="afyvia-focus-ring inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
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
                <span
                  className={`${styles.floatChip} inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-[#061510]/70 px-3 py-1 text-[11px] font-semibold text-emerald-200 backdrop-blur-md"}
                >
                  <span
                    className={`${styles.liveDot} h-1.5 w-1.5 rounded-full bg-emerald-300`}
                    aria-hidden="true"
                  />
                  PPB-Verified Network
                </span>
                <span
                  className={`${styles.floatChipSlow} rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm`}
                >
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
      </div>
    </section>
  );
}
