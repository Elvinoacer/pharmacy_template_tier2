import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { ParallaxFrame } from "@/app/components/motion";
import HeroSearchBar from "./HeroSearchBar";
import styles from "./LandingEditorial.module.css";

/**
 * Flagship patient-first hero.
 * Monumental calm Fraunces H1 (frame-0 legible, preserves sr-only SEO anchor),
 * one concise subline, elevated tactile search capsule, and a bespoke
 * studio apothecary plate inside a subtle ParallaxFrame.
 */
export default function CareFirstHero() {
  return (
    <section
      className={`${styles.heroSection} px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20`}
    >
      <div className="mx-auto max-w-6xl">
        {/* Minimal architectural topline */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-3 sm:pb-4">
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
        <div className="grid items-center gap-10 pt-8 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12">
          <div className="min-w-0 lg:col-span-6">
            <h1
              className="text-[clamp(2.5rem,5.4vw,4.15rem)] font-medium leading-[1.03] tracking-[-0.032em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              <span className="sr-only">Afyvia Pharmacy Network: </span>
              Real medicine,{" "}
              <em className="font-normal italic text-[var(--brand-primary)]">
                found
              </em>{" "}
              nearby.
            </h1>

            <p className="mt-5 max-w-[44ch] text-base leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
              Check live local stock, upload a prescription, and pay with M-Pesa.
            </p>

            <div className="mt-7 sm:mt-8">
              <HeroSearchBar />
            </div>
          </div>

          {/* Right bespoke studio plate blended seamlessly on canvas */}
          <figure className="min-w-0 lg:col-span-6">
            <ParallaxFrame
              vignette
              range={10}
              aspectClassName="aspect-[4/3]"
              innerClassName="relative h-full w-full"
            >
              <Image
                src="/images/studio/hero-apothecary.webp"
                alt="Fluted amber apothecary glass bottle and midnight-sapphire ceramic vessel on honed warm travertine stone"
                fill
                priority
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 88vw, 560px"
                className={`${styles.heroMediaSettle} scale-[1.06] object-cover`}
              />
            </ParallaxFrame>

            <figcaption className="mt-3 flex items-center justify-between gap-3 px-1 text-xs text-[var(--text-tertiary)]">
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
