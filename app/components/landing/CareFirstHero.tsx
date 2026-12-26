import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import HeroSearchBar from "./HeroSearchBar";
import styles from "./LandingEditorial.module.css";

/**
 * Patient-first flagship hero on solid Clinical Daylight / Calm Slate canvas.
 * Editorial photograph is strictly framed with an opaque caption plate below it —
 * never floating translucent chrome over faces or text over unpredictable pixels.
 */
export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} px-4 pb-10 sm:px-6 sm:pb-14 md:pb-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        {/* Clean static topline */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3 text-xs text-[var(--text-secondary)] sm:pb-4">
          <p
            className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]`}
          >
            PPB-licensed pharmacies in Kenya
          </p>
          <Link
            href="/about"
            className="afyvia-focus-ring hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)] sm:inline-flex"
          >
            How Afyvia works
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 12-column hero */}
        <div className="grid items-start gap-8 pt-6 sm:gap-10 sm:pt-8 md:pt-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <h1
              className="text-[clamp(2rem,5.2vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.028em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              Find real medicine stock at licensed pharmacies near you.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:mt-5">
              Search by medicine name or upload your prescription photo. Compare
              transparent KES prices, pay with M-Pesa, and pick up or arrange
              delivery from PPB-licensed pharmacies.
            </p>

            <div className="mt-6 sm:mt-7">
              <HeroSearchBar />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)] sm:mt-6 sm:pt-5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check
                    className="h-4 w-4 text-[var(--status-success)]"
                    aria-hidden="true"
                  />
                  No account needed to browse
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--accent-warm)]"
                    aria-hidden="true"
                  />
                  Premises reviewed before listing
                </span>
              </div>
              <Link
                href="/medicines"
                className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
              >
                Browse all medicines
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right framed editorial photo + solid opaque caption plate below */}
          <figure className={`${styles.editorialFrame} min-w-0 lg:col-span-5`}>
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
              <Image
                src="/images/care/editorial-pharmacy.webp"
                alt="A licensed pharmacist helping a patient review medication"
                fill
                priority
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 90vw, 480px"
                className="object-cover object-[66%_22%]"
              />
            </div>

            <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-warm)]">
                    Verified network
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Every pharmacy is reviewed before listing. Compare local
                    stock and KES prices without calling around.
                  </p>
                </div>
              </div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
