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
  AtmosphericCanvas,
  EditorialReveal,
  GlimmerCard,
  GuidedReadingStatement,
  ScrollProgressRail,
  ScrollStoryConduit,
  SculptedStage3D,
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

      {/* Quiet compact 4-item proof ribbon */}
      <section
        aria-label="Patient guarantees"
        className={`${styles.proofRibbon} px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8`}
      >
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-4 md:gap-x-6">
          {PROOF_RIBBON.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className={`${styles.proofItem} flex min-w-0 items-center gap-2`}
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[var(--accent-warm-icon)]"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium leading-snug text-[var(--text-primary)] sm:text-[13px] md:text-sm">
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Scroll-scrubbed editorial reading band */}
      <section
        aria-label="Why Afyvia"
        className="bg-[var(--bg-canvas)] px-4 pt-10 pb-6 sm:px-6 sm:pt-14 sm:pb-8 lg:px-8 lg:pt-16 lg:pb-10"
      >
        <div className="mx-auto max-w-6xl">
          <GuidedReadingStatement
            eyebrow="Why Afyvia"
            text="Skip the phone calls across town. See real shelves, confirm with a pharmacist, pay with M-Pesa."
            accentWords={["real", "shelves", "pharmacist", "M-Pesa"]}
          />
        </div>
      </section>

      {/* Neon-style scroll-drawn conduit story (compact tabbed card on mobile) */}
      <div className="bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <ScrollStoryConduit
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
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <InteractivePricePreview />
      </section>

      {/* Asymmetric editorial care pathways — crisp surface band */}
      <section
        aria-label="Care pathways"
        className="bg-[var(--bg-surface)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <EditorialReveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]`}
              >
                Care pathways
              </p>
              <h2
                className="mt-2.5 text-[clamp(1.65rem,3.6vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.026em] text-[var(--text-primary)]"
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
              className="afyvia-focus-ring inline-flex min-h-9 shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              View pharmacy directory
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </EditorialReveal>

          <div className="mt-7 grid gap-3.5 sm:mt-9 sm:gap-5 lg:grid-cols-12">
            {/* Lead featured visual card — Prescription Upload */}
            <GlimmerCard
              featured
              className="grid min-w-0 lg:col-span-6"
            >
              <Link
                href="/prescription"
                className={`${styles.pathwayLink} afyvia-focus-ring group flex flex-col`}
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

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)] sm:h-10 sm:w-10">
                      <FileUp className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-lg font-semibold tracking-[-0.018em] text-[var(--text-primary)] sm:mt-4 sm:text-xl">
                      Upload prescription
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      Snap a photo for pharmacist quotes.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm font-semibold text-[var(--brand-primary)] sm:mt-6 sm:pt-4">
                    <span>Upload photo</span>
                    <ArrowUpRight
                      className={`${styles.pathwayArrow} h-4 w-4`}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </GlimmerCard>

            {/* Right asymmetric stack */}
            <div className="grid min-w-0 gap-3.5 sm:gap-5 lg:col-span-6">
              {/* Secondary visual card — Screenings & Vaccines */}
              <GlimmerCard className="grid min-w-0">
                <Link
                  href="/services"
                  className={`${styles.pathwayLink} afyvia-focus-ring group grid sm:grid-cols-[1.05fr_1fr]`}
                >
                  <div className="afyvia-media-plate relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)] sm:aspect-auto sm:min-h-[13.5rem]">
                    <Image
                      src="/images/studio/care-preventive.webp"
                      alt="Minimalist midnight-sapphire stethoscope, glass carafe, and amber dropper"
                      fill
                      sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 290px"
                      className={`${styles.pathwayCardImg} object-cover`}
                    />
                  </div>

                  <div className="flex flex-col justify-between p-4 sm:p-6">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)] sm:text-xs">
                        Preventive care
                      </p>
                      <h3 className="mt-1.5 text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] sm:mt-2 sm:text-lg">
                        Screenings &amp; vaccines
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        BP checks, vaccines, everyday care.
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm font-semibold text-[var(--brand-primary)] sm:mt-5 sm:pt-3.5">
                      <span>Browse services</span>
                      <ArrowUpRight
                        className={`${styles.pathwayArrow} h-4 w-4`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </GlimmerCard>

              {/* Bottom 2 compact cards side-by-side on mobile */}
              <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-5">
                <GlimmerCard className="grid min-w-0">
                  <Link
                    href="/refill"
                    className={`${styles.pathwayLink} ${styles.pathwayCardLinen} afyvia-focus-ring group flex flex-col justify-between p-4 sm:p-6`}
                  >
                    <div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-[var(--elev-1)] sm:h-10 sm:w-10">
                        <RotateCw className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                      </span>
                      <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] sm:mt-4 sm:text-[17px]">
                        Request a refill
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        Reorder regular medicines fast.
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--brand-primary)] sm:mt-5 sm:pt-3.5 sm:text-sm">
                      <span>Start refill</span>
                      <ArrowUpRight
                        className={`${styles.pathwayArrow} h-3.5 w-3.5 sm:h-4 sm:w-4`}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </GlimmerCard>

                <GlimmerCard className="grid min-w-0">
                  <Link
                    href="/how-do-you-feel"
                    className={`${styles.pathwayLink} ${styles.pathwayCardLinen} afyvia-focus-ring group flex flex-col justify-between p-4 sm:p-6`}
                  >
                    <div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] text-[var(--accent-warm)] shadow-[var(--elev-1)] sm:h-10 sm:w-10">
                        <Stethoscope className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                      </span>
                      <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)] sm:mt-4 sm:text-[17px]">
                        Symptom check-in
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        Guided triage and OTC options.
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--brand-primary)] sm:mt-5 sm:pt-3.5 sm:text-sm">
                      <span>Check now</span>
                      <ArrowUpRight
                        className={`${styles.pathwayArrow} h-3.5 w-3.5 sm:h-4 sm:w-4`}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </GlimmerCard>
              </div>
            </div>
          </div>

          {/* Quiet town & directory rail */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-5 text-sm sm:mt-8 sm:pt-6">
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <Pill
                className="h-4 w-4 text-[var(--accent-warm-icon)]"
                aria-hidden="true"
              />
              Prefer a neighbourhood branch?
            </span>
            <Link
              href="/locations"
              className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Browse by town
            </Link>
          </div>
        </div>
      </section>

      {/* Midnight Vault Partner Band — architectural dark showcase */}
      <section
        aria-label="For pharmacy owners"
        className={`${styles.vaultBand} border-y border-[#96c6fc]/15 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20`}
      >
        <AtmosphericCanvas variant="vault" twinkle />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-7 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <SculptedStage3D
              float={false}
              vignette
              innerClassName="relative aspect-[16/9] w-full overflow-hidden bg-[#0b0f14]"
            >
              <Image
                src="/images/studio/conduit-3d-beacon.webp"
                alt="Isometric layered smoked frosted glass light-table sculpture with luminous sapphire and copper fiber-optic threads converging on a calm beacon core"
                fill
                sizes="(max-width: 1024px) 94vw, 660px"
                className="object-cover"
              />
            </SculptedStage3D>
          </div>

          <EditorialReveal className="min-w-0 lg:col-span-5">
            <p
              className={`${styles.eyebrowRule} text-xs font-semibold uppercase tracking-[0.09em] text-[#ebb387]`}
            >
              For pharmacies
            </p>
            <h2
              className="mt-2.5 text-[clamp(1.65rem,3.4vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#f1f5f9]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Your pharmacy,{" "}
              <em className="font-normal italic text-[#96c6fc]">
                trusted
              </em>{" "}
              online.
            </h2>
            <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-[#c8d2de] sm:text-base">
              Launch a verified storefront, manage refills, and accept M-Pesa.
            </p>

            <div className="mt-6 inline-flex flex-wrap items-center gap-2.5">
              <Link
                href="/for-pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-semibold text-[#0b1524] shadow-[var(--elev-1)] transition-colors hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
              >
                Explore Afyvia
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/onboard"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-1.5 rounded-full border border-[#5b718e] bg-transparent px-4 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:min-h-11 sm:px-5"
              >
                Start application
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Calm Closing Midnight Vault Band (Peak-End anchor) */}
      <section className="bg-[var(--bg-canvas)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className={`${styles.closingBand} px-5 py-11 text-center sm:px-10 md:py-16`}>
            <AtmosphericCanvas variant="vault" twinkle />
            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#ebb387]">
                Afyvia Kenya
              </p>
              <h2
                className="mt-2.5 text-[clamp(1.75rem,4vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.028em] text-[#f1f5f9]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Ready to check local{" "}
                <em className="font-normal italic text-[#96c6fc]">stock</em>?
              </h2>
              <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#c8d2de] sm:text-base">
                Free to search. Licensed pharmacies across Kenya.
              </p>
              <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 sm:mt-7">
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
                >
                  Browse medicines
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-4 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:min-h-11 sm:px-5"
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
