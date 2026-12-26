import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  WalletCards,
} from "lucide-react";
import {
  EditorialReveal,
  ParallaxFrame,
  ScrollProgressRail,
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

const LAUNCH_STEPS = [
  {
    step: "01",
    title: "Create your account",
    desc: "Register your trading name; draft stays private.",
  },
  {
    step: "02",
    title: "Share PPB details",
    desc: "Add premises and pharmacist details as available.",
  },
  {
    step: "03",
    title: "KES 100 review",
    desc: "Covers premise review and duplicate-listing protection.",
  },
  {
    step: "04",
    title: "Go live",
    desc: "Publish stock, hours, and accept patient requests.",
  },
] as const;

export default function ForPharmaciesPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <ScrollProgressRail />

      {/* Architectural Midnight Vault B2B Hero */}
      <section className="relative overflow-hidden bg-[var(--surface-dark-band)] px-4 pb-16 pt-[calc(5.25rem+env(safe-area-inset-top))] text-[#f1f5f9] sm:px-6 sm:pb-20 sm:pt-[calc(var(--public-header-offset,8rem)+1.25rem)] lg:px-8 lg:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 50% at 80% 10%, rgba(150, 198, 252, 0.12), transparent 70%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-xs text-[#c8d2de]">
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

          <div className="grid items-center gap-10 pt-8 sm:pt-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-5">
              <h1
                className="text-[clamp(2.35rem,5vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#f1f5f9]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Your pharmacy,{" "}
                <em className="font-normal italic text-[#96c6fc]">trusted</em>{" "}
                online.
              </h1>
              <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-[#c8d2de]">
                Publish live KES stock, manage refills, and launch free after a
                KES 100 review.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/onboard"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-6 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:w-auto"
                >
                  Start application
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#pricing"
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-5 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:w-auto"
                >
                  View pricing
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#c8d2de]">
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
              <ParallaxFrame
                vignette
                range={10}
                aspectClassName="aspect-[16/10]"
                innerClassName="relative h-full w-full"
                className="border-white/15 bg-[#111a28]"
              >
                <Image
                  src="/images/studio/partner-pharmacy.webp"
                  alt="Modern independent walnut and dark-slate pharmacy flagship at blue-hour dusk"
                  fill
                  priority
                  sizes="(max-width: 1024px) 94vw, 680px"
                  className="scale-[1.06] object-cover"
                />
              </ParallaxFrame>
            </div>
          </div>

          {/* Quiet horizontal outcomes strip */}
          <dl className="mt-10 grid gap-6 border-t border-white/10 pt-7 sm:grid-cols-3">
            {OUTCOMES.map((item) => (
              <div key={item.title} className="min-w-0">
                <dt className="text-sm font-semibold text-[#f1f5f9]">
                  {item.title}
                </dt>
                <dd className="mt-1 break-words text-xs leading-relaxed text-[#c8d2de]">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Interactive storefront preview — warm linen */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <EditorialReveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Inside the workspace
              </p>
              <h2
                className="mt-2 text-[clamp(1.65rem,3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.024em] text-[var(--text-primary)]"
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
      <section aria-label="Retention calculator" className="px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="mx-auto min-w-0 max-w-6xl">
          <PharmacyRoiCalculator />
        </div>
      </section>

      {/* Transparent Pricing Band — crisp surface */}
      <section
        id="pricing"
        className="scroll-mt-24 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto max-w-6xl space-y-8">
          <EditorialReveal className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
              <WalletCards className="h-4 w-4" aria-hidden="true" />
              Transparent pricing
            </p>
            <h2
              className="mt-2 text-[clamp(1.65rem,3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.024em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Predictable fees. Zero commissions.
            </h2>
            <p className="mt-2 text-base text-[var(--text-secondary)]">
              No agency retainers or cuts from your dispensing sales.
            </p>
          </EditorialReveal>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Plan 1: Free Launch + KES 100 verification */}
            <article className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 shadow-[var(--elev-1)] sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                    Free Launch Plan
                  </span>
                  <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                    Paid once
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                  <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                    KES 100
                  </span>
                  <span className="text-sm text-[var(--text-secondary)]">
                    one-time review
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  Verified storefront, free to run
                </h3>

                <ul className="mt-5 space-y-3 text-sm text-[var(--text-secondary)]">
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

              <p className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-tertiary)]">
                Paid once. Zero monthly fee on the launch tier.
              </p>
            </article>

            {/* Plan 2: Optional Premium */}
            <article className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-6 shadow-[var(--elev-1)] sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                    Optional Premium
                  </span>
                  <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                    After launch
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                  <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                    KES 500
                  </span>
                  <span className="text-sm text-[var(--text-secondary)]">
                    / month (~KES 17/day)
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  For growing dispensing volumes
                </h3>

                <ul className="mt-5 space-y-3 text-sm text-[var(--text-secondary)]">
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

              <p className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--brand-primary)]">
                One retained chronic refill typically covers several months.
              </p>
            </article>
          </div>

          {/* Agency vs Afyvia comparison table */}
          <div
            aria-label="Comparison with custom agency build"
            className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--elev-1)] sm:p-7"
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

            <div className="afyvia-scroll-x mt-4 -mx-1 px-1">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] text-xs uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                    <th className="afyvia-sticky-col bg-[var(--bg-canvas)] py-3 pr-4 font-semibold">
                      Requirement
                    </th>
                    <th className="px-4 py-3 font-semibold text-[var(--text-secondary)]">
                      Agency build
                    </th>
                    <th className="px-4 py-3 font-semibold text-[var(--brand-primary)]">
                      Afyvia
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.requirement}>
                      <td className="afyvia-sticky-col bg-[var(--bg-canvas)] py-3 pr-4 font-medium text-[var(--text-primary)]">
                        {row.requirement}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {row.agency}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--brand-primary)]">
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

      {/* Launch Path — Horizontal timeline rail + studio photo accent */}
      <section aria-label="Onboarding steps" className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <EditorialReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Onboarding process
              </p>
              <h2
                className="mt-2 text-[clamp(1.65rem,3vw,2.35rem)] font-medium leading-[1.1] tracking-[-0.024em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                From signup to your first online patient.
              </h2>
            </EditorialReveal>

            <Link
              href="/for-pharmacies/walkthrough"
              className="afyvia-focus-ring inline-flex min-h-10 shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
            >
              Read full 5-step guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Horizontal hairline timeline rail */}
          <ol className="relative grid gap-8 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {LAUNCH_STEPS.map((item, i) => (
              <li key={item.step} className="relative min-w-0">
                <span className="clinical-num inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--brand-primary)] shadow-[var(--elev-1)]">
                  {i === LAUNCH_STEPS.length - 1 ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    item.step
                  )}
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>

          {/* Subtle dusk architectural visual band */}
          <ParallaxFrame
            vignette
            range={10}
            aspectClassName="aspect-[16/9] sm:aspect-[21/9]"
            innerClassName="relative h-full w-full"
          >
            <Image
              src="/images/studio/partner-pharmacy.webp"
              alt="Curated amber glass pharmacy shelving inside a walnut and slate dispensing space"
              fill
              sizes="(max-width: 1200px) 94vw, 1152px"
              className="scale-[1.06] object-cover object-center"
            />
          </ParallaxFrame>
        </div>
      </section>

      {/* Closing Midnight Vault band */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[var(--radius-xl)] border border-[#96c6fc]/20 bg-[var(--surface-dark-band)] p-7 text-[#f1f5f9] shadow-[var(--elev-2)] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#ebb387]">
              Independent pharmacy network
            </p>
            <h2
              className="mt-2 text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.024em] text-[#f1f5f9]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Ready to open your digital counter?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#c8d2de]">
              Save your draft at your own pace. Free monthly launch tier.
            </p>
          </div>

          <div className="mt-6 flex w-full flex-col gap-3 sm:mt-0 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/onboard"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-6 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:w-auto"
            >
              Start application
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/for-pharmacies/walkthrough"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5b718e] bg-transparent px-5 text-sm font-semibold text-[#f1f5f9] transition-colors hover:bg-white/10 sm:w-auto"
            >
              See walkthrough
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
