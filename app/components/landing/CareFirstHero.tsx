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
    label: "Live stock",
  },
  {
    icon: Smartphone,
    label: "KES & M-Pesa",
  },
  {
    icon: ShieldCheck,
    label: "PPB-licensed",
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
          className={`${styles.reveal} flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5 text-xs text-[var(--text-secondary)] sm:pb-5`}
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
        <div className="grid items-center gap-8 pt-5 sm:gap-10 sm:pt-10 md:pt-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h1
              className="text-[clamp(2.05rem,6vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.032em] text-[var(--text-primary)] sm:leading-[1.02]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              <span className={styles.lineMask}>
                <span className={styles.lineInner}>Pharmacy care,</span>
              </span>
              <span className={styles.lineMask}>
                <span className={styles.lineInner}>without the</span>
              </span>
              <span className={styles.lineMask}>
                <span className={styles.lineInner}>
                  <em className={styles.displayItalic}>chase.</em>
                </span>
              </span>
            </h1>

            <p
              className={`${styles.reveal} ${styles.delay1} mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:mt-6 sm:text-[1.08rem]`}
            >
              Afyvia quietly does the legwork — licensed pharmacies near you,
              live shelf stock, and clear KES prices — so you make one
              confident trip instead of five phone calls.
            </p>

            <div className={`${styles.reveal} ${styles.delay2} mt-5 sm:mt-8`}>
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
            <div className={`${styles.editorialFrame} aspect-[16/10] sm:aspect-[4/3] lg:aspect-[5/4]`}>
              <Image
                src="/images/care/editorial-pharmacy.webp"
                alt="A pharmacist helping a patient review medication"
                fill
                priority
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 90vw, 480px"
                className="object-cover object-[70%_center]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e]/88 via-[#06120e]/22 to-transparent"
                aria-hidden="true"
              />

              {/* Top floating verification pill */}
              <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                <span
                  className={`${styles.floatChip} inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-[#061510]/70 px-3 py-1 text-[11px] font-semibold text-emerald-200 backdrop-blur-md`}
                >
                  <span
                    className={`${styles.liveDot} h-1.5 w-1.5 rounded-full bg-emerald-300`}
                    aria-hidden="true"
                  />
                  PPB-Verified Network
                </span>
              </div>

              {/* Bottom frosted-glass clinical assurance card */}
              <div className="absolute inset-x-3.5 bottom-3.5 rounded-[var(--radius-lg)] border border-white/15 bg-[#071510]/80 p-3.5 text-white shadow-2xl backdrop-blur-xl sm:p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-400/15 text-emerald-300 sm:h-10 sm:w-10">
                    <HeartPulse className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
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

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {LIVE_SIGNALS.map((signal) => {
                    const Icon = signal.icon;
                    return (
                      <div
                        key={signal.label}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-sm)] bg-white/[0.08] px-2.5 py-1.5 text-[11px] font-medium text-emerald-50/95"
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>{signal.label}</span>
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
