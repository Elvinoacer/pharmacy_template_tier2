import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FileUp,
  MapPin,
  Pill,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Truck,
} from "lucide-react";
import { platform } from "@/app/lib/data";
import {
  EditorialReveal,
  ParallaxFrame,
  ScrollProgressRail,
  StickyStorySection,
  type StoryChapter,
} from "@/app/components/motion";
import CareFirstHero from "./components/landing/CareFirstHero";
import InteractivePricePreview from "./components/landing/InteractivePricePreview";
import styles from "./components/landing/LandingEditorial.module.css";

export const metadata = {
  title: `${platform.name} | Kenya's Connected Pharmacy Network`,
  description: platform.description,
  alternates: { canonical: "/" },
};

const PROOF_RIBBON = [
  { icon: ShieldCheck, label: "PPB-licensed pharmacies" },
  { icon: MapPin, label: "Live local stock" },
  { icon: Smartphone, label: "Clear KES & M-Pesa" },
  { icon: Truck, label: "Pickup or delivery" },
] as const;

const STORY_CHAPTERS: ReadonlyArray<StoryChapter> = [
  {
    id: "search-stock",
    indexLabel: "01",
    eyebrow: "Live stock",
    title: "Find it nearby",
    description: "Compare real stock and KES prices across licensed pharmacies.",
    imageSrc: "/images/studio/story-search-stock.webp",
    imageAlt:
      "Frosted glass vials and midnight-sapphire apothecary trays arranged on warm linen stone",
    mediaCaption: "Nearby shelves · Updated by branches",
    preview: (
      <div className={styles.storyChip}>
        <span
          className="h-2 w-2 shrink-0 rounded-full bg-[var(--status-success)]"
          aria-hidden="true"
        />
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          Panadol 500mg
        </span>
        <span className="clinical-num text-xs font-semibold text-[var(--brand-primary)]">
          KES 120
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">In stock</span>
      </div>
    ),
    action: (
      <Link
        href="/medicines"
        className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Browse medicines
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
  {
    id: "rx-verify",
    indexLabel: "02",
    eyebrow: "Pharmacist review",
    title: "Verify your prescription",
    description: "Upload a photo for a fast, safe pharmacist quote.",
    imageSrc: "/images/studio/story-rx-verify.webp",
    imageAlt:
      "Licensed Kenyan pharmacist inspecting a prescription card beside an amber glass bottle",
    mediaCaption: "Reviewed by a licensed pharmacist",
    preview: (
      <div className={styles.storyChip}>
        <ShieldCheck
          className="h-3.5 w-3.5 shrink-0 text-[var(--accent-warm-icon)]"
          aria-hidden="true"
        />
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          Rx photo attached
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">
          PPB review · ~12 min
        </span>
      </div>
    ),
    action: (
      <Link
        href="/prescription"
        className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Upload prescription
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
  {
    id: "mpesa-delivery",
    indexLabel: "03",
    eyebrow: "Checkout & dispatch",
    title: "Pay with M-Pesa",
    description: "Collect at the counter or arrange doorstep delivery.",
    imageSrc: "/images/studio/story-mpesa-delivery.webp",
    imageAlt:
      "Matte alabaster care parcel sealed with a midnight-sapphire band and terracotta wax seal on sunlit travertine",
    mediaCaption: "Sealed dispatch · Pickup or doorstep",
    preview: (
      <div className={styles.storyChip}>
        <Smartphone
          className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
          aria-hidden="true"
        />
        <span className="text-xs font-semibold text-[var(--text-primary)]">
          M-Pesa confirmed
        </span>
        <span className="clinical-num text-xs text-[var(--text-tertiary)]">
          ~30 min
        </span>
      </div>
    ),
    action: (
      <Link
        href="/delivery"
        className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Delivery options
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
];

export default function MarketplacePage() {
  return (
    <>
      <ScrollProgressRail />
      <CareFirstHero />

      {/* Quiet typographic proof ribbon */}
      <section
        aria-label="Patient guarantees"
        className={`${styles.proofRibbon} px-4 py-5 sm:px-6 lg:px-8`}
      >
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-4 md:gap-x-6">
          {PROOF_RIBBON.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className={`${styles.proofItem} flex min-w-0 items-center gap-2.5`}
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[var(--accent-warm-icon)]"
                  aria-hidden="true"
                />
                <span className="text-[13px] font-medium leading-snug text-[var(--text-primary)] sm:text-sm">
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Sticky scroll-controlled story chapter */}
      <div className="bg-[var(--bg-canvas)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <StickyStorySection
            id="how-it-works"
            ariaLabel="How Afyvia works"
            eyebrow="How it works"
            heading="Three calm steps to care."
            chapters={STORY_CHAPTERS}
            mediaSide="right"
            vignette
          />
        </div>
      </div>

      {/* Interactive care & price preview — warm linen band */}
      <section
        aria-label="Interactive price preview"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      >
        <InteractivePricePreview />
      </section>

      {/* Asymmetric editorial care pathways — crisp surface band */}
      <section
        aria-label="Care pathways"
        className="bg-[var(--bg-surface)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <EditorialReveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]`}
              >
                Care pathways
              </p>
              <h2
                className="mt-3 text-[clamp(1.75rem,3.6vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.026em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                What do you{" "}
                <em className="font-normal italic text-[var(--brand-primary)]">
                  need
                </em>
                ?
              </h2>
            </div>

            <Link
              href="/pharmacies"
              className="afyvia-focus-ring inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              View pharmacy directory
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </EditorialReveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Lead large visual card — Prescription Upload */}
            <Link
              href="/prescription"
              className={`${styles.pathwayCard} afyvia-focus-ring group flex min-w-0 flex-col lg:col-span-6`}
            >
              <div className="afyvia-media-plate relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
                <Image
                  src="/images/studio/story-rx-verify.webp"
                  alt="Pharmacist reviewing a patient prescription on a warm oak counter"
                  fill
                  sizes="(max-width: 1024px) 94vw, 560px"
                  className={`${styles.pathwayCardImg} object-cover`}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]">
                    <FileUp className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-xl font-semibold tracking-[-0.018em] text-[var(--text-primary)]">
                    Upload prescription
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    Snap a photo for pharmacist quotes.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-sm font-semibold text-[var(--brand-primary)]">
                  <span>Upload photo</span>
                  <ArrowUpRight
                    className={`${styles.pathwayArrow} h-4 w-4`}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>

            {/* Right asymmetric stack */}
            <div className="grid min-w-0 gap-5 lg:col-span-6">
              {/* Secondary visual card — Screenings & Vaccines */}
              <Link
                href="/services"
                className={`${styles.pathwayCard} afyvia-focus-ring group grid min-w-0 sm:grid-cols-[1.05fr_1fr]`}
              >
                <div className="afyvia-media-plate relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-subtle)] sm:aspect-auto sm:min-h-[14rem]">
                  <Image
                    src="/images/studio/care-preventive.webp"
                    alt="Minimalist midnight-sapphire stethoscope, glass carafe, and amber dropper"
                    fill
                    sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 290px"
                    className={`${styles.pathwayCardImg} object-cover`}
                  />
                </div>

                <div className="flex flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)]">
                      Preventive care
                    </p>
                    <h3 className="mt-2 text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      Screenings &amp; vaccines
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      BP checks, vaccines, everyday care.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-sm font-semibold text-[var(--brand-primary)]">
                    <span>Browse services</span>
                    <ArrowUpRight
                      className={`${styles.pathwayArrow} h-4 w-4`}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>

              {/* Bottom 2 warm-linen tactile cards */}
              <div className="grid min-w-0 gap-5 sm:grid-cols-2">
                <Link
                  href="/refill"
                  className={`${styles.pathwayCard} ${styles.pathwayCardLinen} afyvia-focus-ring group flex min-w-0 flex-col justify-between p-6`}
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-[var(--elev-1)]">
                      <RotateCw className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      Request a refill
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      Reorder regular medicines fast.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-sm font-semibold text-[var(--brand-primary)]">
                    <span>Start refill</span>
                    <ArrowUpRight
                      className={`${styles.pathwayArrow} h-4 w-4`}
                      aria-hidden="true"
                    />
                  </div>
                </Link>

                <Link
                  href="/how-do-you-feel"
                  className={`${styles.pathwayCard} ${styles.pathwayCardLinen} afyvia-focus-ring group flex min-w-0 flex-col justify-between p-6`}
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--accent-warm)] shadow-[var(--elev-1)]">
                      <Stethoscope className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      Symptom check-in
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      Guided triage and OTC options.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-sm font-semibold text-[var(--brand-primary)]">
                    <span>Check symptoms</span>
                    <ArrowUpRight
                      className={`${styles.pathwayArrow} h-4 w-4`}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Quiet town & directory rail */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-sm">
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <Pill
                className="h-4 w-4 text-[var(--accent-warm-icon)]"
                aria-hidden="true"
              />
              Prefer a neighbourhood branch?
            </span>
            <Link
              href="/locations"
              className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Browse by town
            </Link>
          </div>
        </div>
      </section>

      {/* Architectural Partner Feature Band — warm linen */}
      <section
        aria-label="For pharmacy owners"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <ParallaxFrame
              vignette
              range={10}
              aspectClassName="aspect-[16/10]"
              innerClassName="relative h-full w-full"
            >
              <Image
                src="/images/studio/partner-pharmacy.webp"
                alt="Warm walnut and dark-slate modern independent pharmacy interior at dusk"
                fill
                sizes="(max-width: 1024px) 94vw, 660px"
                className="scale-[1.06] object-cover"
              />
            </ParallaxFrame>
          </div>

          <EditorialReveal className="min-w-0 lg:col-span-5">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]`}
            >
              For pharmacies
            </p>
            <h2
              className="mt-3 text-[clamp(1.75rem,3.4vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Your pharmacy,{" "}
              <em className="font-normal italic text-[var(--brand-primary)]">
                trusted
              </em>{" "}
              online.
            </h2>
            <p className="mt-3 max-w-[38ch] text-base leading-relaxed text-[var(--text-secondary)]">
              Launch a verified storefront, manage refills, and accept M-Pesa.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/for-pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
              >
                Explore Afyvia
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/onboard"
                className="afyvia-focus-ring inline-flex min-h-11 items-center justify-center gap-1.5 px-3 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline sm:min-h-12"
              >
                Start application
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Calm Closing Midnight Vault Band (Peak-End anchor) */}
      <section className="bg-[var(--bg-canvas)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className={`${styles.closingBand} px-6 py-14 text-center sm:px-10 md:py-20`}>
            <div className={styles.closingBandGlow} aria-hidden="true" />
            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#ebb387]">
                Afyvia Kenya
              </p>
              <h2
                className="mt-3 text-[clamp(1.85rem,4vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.028em] text-[#f1f5f9]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Ready to check local{" "}
                <em className="font-normal italic text-[#96c6fc]">stock</em>?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#c8d2de] sm:text-base">
                Free to search. Licensed pharmacies across Kenya.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-6 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:w-auto"
                >
                  Browse medicines
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-5 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:w-auto"
                >
                  Find a pharmacy
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
