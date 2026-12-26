import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { AtmosphericCanvas, SculptedStage3D } from "@/app/components/motion";
import HeroSearchBar from "./HeroSearchBar";
import styles from "./LandingEditorial.module.css";

/**
 * Flagship patient-first hero.
 * Living sapphire + copper AtmosphericCanvas behind a frame-0 legible
 * Fraunces H1 (preserving the sr-only SEO anchor), compact single-row mobile
 * search capsule, and a floating SculptedStage3D switching seamlessly between
 * hero-apothecary.webp (light) and hero-3d-prism.webp (dark).
 */
export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} relative isolate overflow-hidden px-4 pb-8 sm:px-6 sm:pb-14 lg:px-8 lg:pb-16`}
    >
      <AtmosphericCanvas variant="hero" twinkle />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Minimal architectural topline */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5 sm:pb-3.5">
          <p
            className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]`}
          >
            PPB-licensed network · Kenya
          </p>
          <Link
            href="#how-it-works"
            className="afyvia-focus-ring hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)] sm:inline-flex"
          >
            How it works
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric editorial 12-col split */}
        <div className="grid items-center gap-6 pt-5 sm:gap-9 sm:pt-8 lg:grid-cols-12 lg:gap-12 lg:pt-10">
          <div className="min-w-0 lg:col-span-6">
            <h1
              className="text-[clamp(2.25rem,5.4vw,4.15rem)] font-medium leading-[1.03] tracking-[-0.032em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              Real medicine,{" "}
              <em className="font-normal italic text-[var(--brand-primary)]">
                found
              </em>{" "}
              nearby.
            </h1>

            <p className="mt-3.5 max-w-[44ch] text-[15px] leading-[1.58] text-[var(--text-secondary)] sm:mt-4 sm:text-[17px]">
              Check live local stock, upload a prescription, and pay with M-Pesa.
            </p>

            <div className="mt-5 sm:mt-7">
              <HeroSearchBar />
            </div>
          </div>

          {/* Right sculpted 3D stage swapping studio plate (light) / prism (dark) */}
          <figure className="min-w-0 lg:col-span-6">
            <SculptedStage3D
              float
              vignette
              innerClassName="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)] sm:aspect-[4/3] dark:bg-[#0b0f14]"
            >
              <Image
                src="/images/studio/hero-apothecary.webp"
                alt="Fluted amber apothecary glass bottle and midnight-sapphire ceramic vessel on honed warm travertine stone"
                fill
                priority
                sizes="(max-width: 640px) 94vw, (max-width: 1024px) 88vw, 560px"
                className={`${styles.heroMediaSettle} block object-cover dark:hidden`}
              />
              <Image
                src="/images/studio/hero-3d-prism.webp"
                alt="Faceted frosted smoked-glass apothecary prism enclosing a luminous capsule core on dark obsidian"
                fill
                loading="eager"
                sizes="(max-width: 640px) 94vw, (max-width: 1024px) 88vw, 560px"
                className={`${styles.heroMediaSettle} hidden object-cover dark:block`}
              />
            </SculptedStage3D>

            <figcaption className="mt-2.5 flex items-center justify-between gap-3 px-1 text-xs text-[var(--text-tertiary)] sm:mt-3">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[var(--accent-warm-icon)]"
                  aria-hidden="true"
                />
                Every pharmacy reviewed before listing
              </span>
              <span className="clinical-num hidden sm:inline">KES · M-Pesa</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
