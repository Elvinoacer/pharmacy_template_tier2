import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  HeartPulse,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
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
 * grain camouflage canvas, and a responsive editorial card that splits cleanly
 * below the photograph on mobile/tablet and floats over it on desktop.
 */
export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} px-4 pb-10 sm:px-6 sm:pb-16 md:pb-20 lg:px-8`}
    >
      <div className={styles.auroraCanvas} aria-hidden="true" />
      <div className={styles.gridVeil} aria-hidden="true" />
      <div className={styles.grainVeil} aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        {/* Editorial topline */}
        <div
          className={`${styles.reveal} flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3 text-xs text-[var(--text-secondary)] sm:pb-4`}
        >
          <p
            className={`${styles.eyebrowRule} text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)] sm:text-xs sm:tracking-[0.16em]`}
          >
            Kenya&apos;s Connected Pharmacy Network
          </p>
          <Link
            href="/about"
            className="afyvia-focus-ring hidden shrink-0 items-center gap-1 rounded-full px-2 py-1 font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)] sm:inline-flex"
          >
            How Afyvia connects care
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 12-column flagship editorial hero */}
        <div className="grid items-center gap-7 pt-4 sm:gap-10 sm:pt-8 md:pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h1
              className="text-[clamp(2.15rem,7.2vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.032em] text-[var(--text-primary)] sm:leading-[1.02]"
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
              className={`${styles.reveal} ${styles.delay1} mt-3.5 max-w-xl text-[15px] leading-relaxed text-[var(--text-secondary)] sm:mt-5 sm:text-[1.08rem]`}
            >
              Afyvia quietly does the legwork — licensed pharmacies near you,
              live shelf stock, and clear KES prices — so you make one
              confident trip instead of five phone calls.
            </p>

            <div className={`${styles.reveal} ${styles.delay2} mt-5 sm:mt-7`}>
              <HeroSearchBar />
            </div>

            <div
              className={`${styles.reveal} ${styles.delay3} mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-secondary)] sm:mt-6 sm:pt-5`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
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

          {/* Right editorial visual card: split cleanly on mobile/tablet, overlay on desktop */}
          <div className={`${styles.reveal} ${styles.delay2} relative lg:col-span-5`}>
            <div className={`${styles.editorialFrame} flex flex-col lg:block lg:aspect-[4/4.35]`}>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#dde5df] sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full dark:bg-[#13221c]">
                <Image
                  src="/images/care/editorial-pharmacy.webp"
                  alt="A pharmacist helping a patient review medication"
                  fill
                  priority
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 90vw, 480px"
                  className="object-cover object-[66%_22%]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e]/35 via-transparent to-transparent lg:from-[#06120e]/88 lg:via-[#06120e]/24 lg:to-transparent"
                  aria-hidden="true"
                />

                {/* Top floating verification pill */}
                <div className="absolute left-3 top-3">
                  <span
                    className={`${styles.floatChip} inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-[#061510]/78 px-3 py-1 text-[11px] font-semibold text-emerald-200 backdrop-blur-md`}
                  >
                    <span
                      className={`${styles.liveDot} h-1.5 w-1.5 rounded-full bg-emerald-300`}
                      aria-hidden="true"
                    />
                    PPB-Verified Network
                  </span>
                </div>
              </div>

              {/* Assurance panel: stacked cleanly below photo on <lg, floating overlay on lg+ */}
              <div className="relative border-t border-white/10 bg-[#071510] p-4 text-white lg:absolute lg:inset-x-3.5 lg:bottom-3.5 lg:rounded-[var(--radius-lg)] lg:border lg:border-white/15 lg:bg-[#071510]/82 lg:shadow-2xl lg:backdrop-blur-xl">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-400/15 text-emerald-300 lg:h-10 lg:w-10">
                    <HeartPulse className="h-4 w-4 lg:h-5 lg:w-5" aria-hidden="true" />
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
