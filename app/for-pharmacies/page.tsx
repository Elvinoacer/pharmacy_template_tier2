import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  WalletCards,
} from "lucide-react";
import {
  AtmosphericCanvas,
  EditorialReveal,
  GlimmerCard,
  ScrollProgressRail,
  ScrollStoryConduit,
  SculptedStage3D,
  type StoryChapter,
} from "@/app/components/motion";
import PharmacyDemo from "@/app/components/onboard/PharmacyDemo";
import PharmacyRoiCalculator from "@/app/components/onboard/PharmacyRoiCalculator";

export const metadata = {
  title: "Pharmacy platform in Kenya — online storefront, medicines & services",
  alternates: { canonical: "/for-pharmacies" },
  openGraph: {
    title: "Afyvia for pharmacies in Kenya",
    description:
      "Publish your pharmacy storefront, medicines and services, and receive customer requests on Afyvia.",
    url: "/for-pharmacies",
  },
  description:
    "Your online storefront, refill requests and patient follow-up. KES 100 verification, then launch free. Premium is KES 500/month only when you need more.",
};

const OUTCOMES = [
  {
    title: "Get found nearby",
    detail: "Your storefront link at afyvia.gtss.software/p/your-slug",
  },
  {
    title: "One clean queue",
    detail: "Refills, prescriptions, and walk-ins together",
  },
  {
    title: "Retain patients",
    detail: "WhatsApp reminders before refills run out",
  },
] as const;

const COMPARISON_ROWS = [
  {
    requirement: "Upfront build cost",
    agency: "KES 60,000 – KES 120,000",
    afyvia: "KES 100 one-time review",
  },
  {
    requirement: "Monthly upkeep & hosting",
    agency: "KES 3,000 – KES 8,000 / mo",
    afyvia: "Free launch · Premium KES 500 / mo",
  },
  {
    requirement: "Time to launch",
    agency: "2 to 4 months",
    afyvia: "Under 10 minutes to configure",
  },
  {
    requirement: "M-Pesa integration",
    agency: "Extra KES 25,000 fee",
    afyvia: "Pre-built for Till or Paybill",
  },
  {
    requirement: "WhatsApp refill reminders",
    agency: "Custom build required",
    afyvia: "Built in",
  },
  {
    requirement: "Verification badge",
    agency: "Unverified generic site",
    afyvia: "Admin-reviewed licence badge",
  },
] as const;

const LAUNCH_CHAPTERS: ReadonlyArray<StoryChapter> = [
  {
    id: "create-account",
    indexLabel: "01",
    eyebrow: "Account",
    title: "Create your account",
    description: "Register your trading name; your draft stays private until approved.",
    imageSrc: "/images/studio/partner-pharmacy.webp",
    imageAlt:
      "Modern independent walnut and dark-slate pharmacy flagship at blue-hour dusk",
    mediaCaption: "Private draft · ~1 min",
    action: (
      <Link
        href="/onboard"
        className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Start profile
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
  {
    id: "ppb-details",
    indexLabel: "02",
    eyebrow: "Verification",
    title: "Share PPB details",
    description: "Add premises and pharmacist details as available. Missing docs never block intake.",
    imageSrc: "/images/studio/story-rx-verify.webp",
    imageAlt:
      "Licensed Kenyan pharmacist reviewing a verification card beside an amber glass bottle",
    mediaCaption: "Manual team review · ~2 min",
    action: (
      <Link
        href="/onboard/verification"
        className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Verification details
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
  {
    id: "review-fee",
    indexLabel: "03",
    eyebrow: "Trust check",
    title: "KES 100 review",
    description: "Covers premise review, GPS pin check, and duplicate-listing protection.",
    imageSrc: "/images/studio/conduit-3d-beacon.webp",
    imageAlt:
      "Isometric smoked frosted glass beacon illuminated with sapphire and copper light threads",
    mediaCaption: "One-time fee · Clone protection",
    action: (
      <Link
        href="/onboard/billing"
        className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Fee details
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
  {
    id: "go-live",
    indexLabel: "04",
    eyebrow: "Publish",
    title: "Go live",
    description: "Publish stock, opening hours, and accept M-Pesa patient requests online.",
    imageSrc: "/images/studio/story-search-stock.webp",
    imageAlt:
      "Frosted glass vials and midnight-sapphire apothecary trays arranged on warm linen stone",
    mediaCaption: "Live storefront · Zero commissions",
    action: (
      <Link
        href="/for-pharmacies/walkthrough"
        className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
      >
        Read 5-step guide
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    ),
  },
];

export default function ForPharmaciesPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <ScrollProgressRail />

      {/* Architectural Midnight Vault B2B Hero */}
      <section className="relative isolate overflow-hidden bg-[var(--surface-dark-band)] px-4 pb-10 pt-[calc(4.75rem+env(safe-area-inset-top))] text-[#f1f5f9] sm:px-6 sm:pb-16 sm:pt-[calc(var(--public-header-offset,7.25rem)+0.75rem)] lg:px-8 lg:pb-20">
        <AtmosphericCanvas variant="vault" twinkle />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs text-[#c8d2de]">
            <p className="inline-flex items-center gap-2 font-semibold uppercase tracking-[0.09em] text-[#ebb387]">
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              Afyvia for pharmacies · Kenya
            </p>
            <Link
              href="/for-pharmacies/walkthrough"
              className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1 font-semibold text-[#96c6fc] underline-offset-4 hover:underline"
            >
              5-step walkthrough
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid items-center gap-7 pt-6 sm:gap-9 sm:pt-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-5">
              <h1
                className="text-[clamp(2.15rem,5vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#f1f5f9]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Your pharmacy,{" "}
                <em className="font-normal italic text-[#96c6fc]">trusted</em>{" "}
                online.
              </h1>
              <p className="mt-3.5 max-w-[40ch] text-[15px] leading-relaxed text-[#c8d2de] sm:text-base">
                Publish live KES stock, manage refills, and launch free after a
                KES 100 review.
              </p>

              <div className="mt-5 inline-flex flex-wrap items-center gap-2.5 sm:mt-6">
                <Link
                  href="/onboard"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
                >
                  Start application
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#pricing"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-4 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:min-h-11 sm:px-5"
                >
                  View pricing
                </a>
              </div>

              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#c8d2de]">
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#ebb387]" aria-hidden="true" />
                  Manual licence review
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-[#96c6fc]" aria-hidden="true" />
                  Direct M-Pesa payouts
                </li>
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <SculptedStage3D
                float
                vignette
                innerClassName="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0f14]"
              >
                <Image
                  src="/images/studio/partner-pharmacy.webp"
                  alt="Modern independent walnut and dark-slate pharmacy flagship at blue-hour dusk"
                  fill
                  priority
                  sizes="(max-width: 1024px) 94vw, 680px"
                  className="object-cover"
                />
              </SculptedStage3D>
            </div>
          </div>

          {/* Quiet horizontal outcomes strip */}
          <dl className="mt-8 grid gap-4 border-t border-white/10 pt-5 sm:mt-10 sm:grid-cols-3 sm:gap-6 sm:pt-7">
            {OUTCOMES.map((item) => (
              <div key={item.title} className="min-w-0">
                <dt className="text-sm font-semibold text-[#f1f5f9]">
                  {item.title}
                </dt>
                <dd className="mt-0.5 break-words text-xs leading-relaxed text-[#c8d2de]">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Interactive storefront preview — warm linen */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
          <EditorialReveal className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Inside the workspace
              </p>
              <h2
                className="mt-1.5 text-[clamp(1.6rem,3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.024em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Preview your storefront and queue.
              </h2>
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">
              Switch tabs to explore Storefront, Stock, and Refills.
            </p>
          </EditorialReveal>

          <div className="min-w-0 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:p-5">
            <PharmacyDemo />
          </div>
        </div>
      </section>

      {/* ROI Calculator — alabaster canvas */}
      <section aria-label="Retention calculator" className="px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto min-w-0 max-w-6xl">
          <PharmacyRoiCalculator />
        </div>
      </section>

      {/* Transparent Pricing Band — GlimmerCard tiers */}
      <section
        id="pricing"
        className="scroll-mt-24 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
          <EditorialReveal className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
              <WalletCards className="h-4 w-4" aria-hidden="true" />
              Transparent pricing
            </p>
            <h2
              className="mt-2 text-[clamp(1.6rem,3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.024em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Predictable fees. Zero commissions.
            </h2>
            <p className="mt-1.5 text-[15px] text-[var(--text-secondary)] sm:text-base">
              No agency retainers or cuts from your dispensing sales.
            </p>
          </EditorialReveal>

          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {/* Plan 1: Free Launch + KES 100 verification */}
            <GlimmerCard as="article" className="grid min-w-0">
              <div className="flex h-full flex-col justify-between rounded-[inherit] bg-[var(--bg-canvas)] p-5 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                      Free Launch Plan
                    </span>
                    <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--status-success)] sm:py-1">
                      Paid once
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-baseline gap-2">
                    <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                      KES 100
                    </span>
                    <span className="text-sm text-[var(--text-secondary)]">
                      one-time review
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-semibold text-[var(--text-primary)]">
                    Verified storefront, free to run
                  </h3>

                  <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>Manual PPB premise and licence review.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Lock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>Locks your name and GPS against clones.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Smartphone
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>M-Pesa handshake plus 10 monthly referrals.</span>
                    </li>
                  </ul>
                </div>

                <p className="mt-5 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-tertiary)]">
                  Paid once. Zero monthly fee on the launch tier.
                </p>
              </div>
            </GlimmerCard>

            {/* Plan 2: Optional Premium (featured border glimmer) */}
            <GlimmerCard as="article" featured className="grid min-w-0">
              <div className="flex h-full flex-col justify-between rounded-[inherit] p-5 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                      Optional Premium
                    </span>
                    <span className="rounded-full bg-[var(--brand-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--brand-primary)] sm:py-1">
                      After launch
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-baseline gap-2">
                    <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                      KES 500
                    </span>
                    <span className="text-sm text-[var(--text-secondary)]">
                      / month (~KES 17/day)
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-semibold text-[var(--text-primary)]">
                    For growing dispensing volumes
                  </h3>

                  <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>Unlimited monthly marketplace prescription referrals.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>Automated WhatsApp refill reminders for chronic care.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>1,400+ pre-loaded Kenyan medicines and dosages.</span>
                    </li>
                  </ul>
                </div>

                <p className="mt-5 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--brand-primary)]">
                  One retained chronic refill typically covers several months.
                </p>
              </div>
            </GlimmerCard>
          </div>

          {/* Agency vs Afyvia comparison table */}
          <div
            aria-label="Comparison with custom agency build"
            className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 shadow-[var(--elev-1)] sm:p-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3
                className="text-lg font-semibold tracking-[-0.018em] text-[var(--text-primary)] sm:text-xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Custom agency build vs Afyvia
              </h3>
              <span className="text-xs text-[var(--text-tertiary)]">
                Independent Kenyan pharmacies
              </span>
            </div>

            <div className="afyvia-scroll-x mt-3.5 -mx-1 px-1" data-lenis-prevent-horizontal>
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] text-xs uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                    <th className="afyvia-sticky-col bg-[var(--bg-canvas)] py-2.5 pr-4 font-semibold">
                      Requirement
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                      Agency build
                    </th>
                    <th className="px-4 py-2.5 font-semibold text-[var(--brand-primary)]">
                      Afyvia
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.requirement}>
                      <td className="afyvia-sticky-col bg-[var(--bg-canvas)] py-2.5 pr-4 font-medium text-[var(--text-primary)]">
                        {row.requirement}
                      </td>
                      <td className="px-4 py-2.5 text-[var(--text-secondary)]">
                        {row.agency}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-[var(--brand-primary)]">
                        {row.afyvia}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Launch Path — Neon-style ScrollStoryConduit (compact tabbed on mobile) */}
      <section aria-label="Onboarding steps" className="px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <ScrollStoryConduit
            id="launch-steps"
            ariaLabel="Pharmacy onboarding steps"
            eyebrow="Onboarding process"
            heading="From signup to your first online patient."
            lead="Four calm steps from private draft to a verified live storefront."
            chapters={LAUNCH_CHAPTERS}
            mediaSide="right"
            vignette
          />
        </div>
      </section>

      {/* Closing Midnight Vault band with sculpted 3D beacon */}
      <section className="px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="relative isolate mx-auto grid max-w-6xl items-center gap-6 overflow-hidden rounded-[var(--radius-xl)] border border-[#96c6fc]/20 bg-[var(--surface-dark-band)] p-6 text-[#f1f5f9] shadow-[var(--elev-2)] sm:p-9 lg:grid-cols-12 lg:gap-10">
          <AtmosphericCanvas variant="vault" twinkle />

          <div className="relative z-10 min-w-0 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#ebb387]">
              Independent pharmacy network
            </p>
            <h2
              className="mt-2 text-[clamp(1.6rem,3vw,2.35rem)] font-medium leading-tight tracking-[-0.024em] text-[#f1f5f9]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Ready to open your digital counter?
            </h2>
            <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[#c8d2de]">
              Save your draft at your own pace. Free monthly launch tier.
            </p>

            <div className="mt-5 inline-flex flex-wrap items-center gap-2.5">
              <Link
                href="/onboard"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:min-h-11 sm:px-6"
              >
                Start application
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/for-pharmacies/walkthrough"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-4 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:min-h-11 sm:px-5"
              >
                See walkthrough
              </Link>
            </div>
          </div>

          <div className="relative z-10 min-w-0 lg:col-span-6">
            <SculptedStage3D
              float={false}
              vignette
              innerClassName="relative aspect-[16/9] w-full overflow-hidden bg-[#0b0f14]"
            >
              <Image
                src="/images/studio/conduit-3d-beacon.webp"
                alt="Isometric layered glass light-table sculpture showing connected pharmacy signals in sapphire and copper"
                fill
                sizes="(max-width: 1024px) 92vw, 520px"
                className="object-cover"
              />
            </SculptedStage3D>
          </div>
        </div>
      </section>
    </div>
  );
}
