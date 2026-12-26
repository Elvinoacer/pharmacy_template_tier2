import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Smartphone,
  Store,
  WalletCards,
} from "lucide-react";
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
    detail: "Your own storefront link at afyvia.gtss.software/p/your-slug",
  },
  {
    title: "One clean queue",
    detail: "Refills, prescriptions, and walk-in requests in one workspace",
  },
  {
    title: "Retain chronic patients",
    detail: "Timely WhatsApp reminders before regular medication runs out",
  },
] as const;

const COMPARISON_ROWS = [
  {
    requirement: "Upfront development cost",
    agency: "KES 60,000 – KES 120,000",
    afyvia: "KES 100 one-time verification",
  },
  {
    requirement: "Monthly upkeep & hosting",
    agency: "KES 3,000 – KES 8,000 / mo",
    afyvia: "Free to launch · Premium KES 500 / mo",
  },
  {
    requirement: "Time to launch",
    agency: "2 to 4 months of scoping",
    afyvia: "Under 10 minutes to configure",
  },
  {
    requirement: "M-Pesa integration",
    agency: "Extra KES 25,000 developer fee",
    afyvia: "Pre-built for your Till or Paybill",
  },
  {
    requirement: "WhatsApp refill reminders",
    agency: "Custom integration required",
    afyvia: "Built in out of the box",
  },
  {
    requirement: "Verification badge",
    agency: "Unverified generic site",
    afyvia: "Admin-reviewed licence badge",
  },
] as const;

const LAUNCH_STEPS = [
  {
    step: "1",
    title: "Create your account",
    desc: "Register your pharmacy trading name and choose your link. Your storefront stays private until approval.",
  },
  {
    step: "2",
    title: "Share verification details",
    desc: "Submit your PPB, premises, pharmacist, and business details as available. Missing documents can be completed before final approval.",
  },
  {
    step: "3",
    title: "Complete KES 100 review",
    desc: "One-time verification fee covers premise review, duplicate-listing protection, and payment handshake.",
  },
  {
    step: "4",
    title: "Publish & welcome patients",
    desc: "After admin approval, select stocked medicines, set opening hours, and begin accepting refill and pickup requests.",
  },
] as const;

export default function ForPharmaciesPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] px-4 pb-16 pt-[calc(5rem+env(safe-area-inset-top))] text-[var(--text-primary)] sm:px-6 sm:pt-[calc(var(--public-header-offset,8rem)+0.75rem)] lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10 sm:space-y-14">
        {/* Quiet top context bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-secondary)] shadow-[var(--elev-1)]">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[var(--status-success)]" aria-hidden="true" />
            <span className="font-semibold text-[var(--text-primary)]">
              Community Pharmacy Network:
            </span>
            <span>Nairobi, Mombasa, Kisumu, Eldoret &amp; across Kenya</span>
          </div>
          <Link
            href="/for-pharmacies/walkthrough"
            className="afyvia-focus-ring inline-flex min-h-9 shrink-0 items-center gap-1 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
          >
            Step-by-step walkthrough
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Hero */}
        <section className="grid items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="min-w-0 lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              <Store className="h-4 w-4" aria-hidden="true" />
              Afyvia for pharmacies
            </p>
            <h1
              className="mt-3 text-[clamp(2rem,4.6vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.028em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Bring your pharmacy online. Keep chronic patients coming back.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Publish your verified storefront, show real stock in KES, and manage
              refill requests without juggling phone calls. Launch on the free
              plan after a one-time KES 100 verification review.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/onboard"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
              >
                Start pharmacy application
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#pricing"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:w-auto"
              >
                View pricing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-secondary)]">
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                Manual licence review before launch
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                Direct M-Pesa Till &amp; Paybill payouts
              </li>
            </ul>

            <dl className="mt-7 grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
              {OUTCOMES.map((item) => (
                <div key={item.title} className="min-w-0">
                  <dt className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </dt>
                  <dd className="mt-1 break-words text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Interactive preview inside clean solid frame */}
          <div className="min-w-0 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:p-4 lg:col-span-6">
            <PharmacyDemo />
            <p className="mt-3 text-center text-xs text-[var(--text-tertiary)]">
              Interactive preview: switch between Storefront, Live Stock, and Refill Queue above.
            </p>
          </div>
        </section>

        {/* Retention & ROI Calculator */}
        <section aria-label="Retention calculator" className="min-w-0">
          <PharmacyRoiCalculator />
        </section>

        {/* Transparent Pricing Band — 2 crisp side-by-side opaque cards */}
        <section id="pricing" className="scroll-mt-28 space-y-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              <WalletCards className="h-4 w-4" aria-hidden="true" />
              Transparent pricing
            </p>
            <h2
              className="mt-2 text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Predictable fees with zero commissions.
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
              Digital storefront, live stock, prescription intake, and refill
              tracking — no agency retainers and no percentage taken from your
              dispensing sales.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Plan 1: Free Launch + KES 100 verification */}
            <article className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                    Free Launch Plan
                  </span>
                  <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                    Paid once
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                    KES 100
                  </span>
                  <span className="text-sm text-[var(--text-secondary)]">
                    one-time verification review
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  Protecting patients and your pharmacy&apos;s reputation
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  The one-time KES 100 verification fee funds manual review
                  before any storefront appears in patient search results:
                </p>

                <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Premise &amp; licence review:
                      </strong>{" "}
                      Share PPB and licensing details when available. Missing paperwork never blocks drafting; an admin reviews evidence before approval.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Duplicate &amp; clone lock:
                      </strong>{" "}
                      Locks your pharmacy name and GPS pin so unauthorized listings cannot impersonate your premises.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Payment &amp; referral allowance:
                      </strong>{" "}
                      Includes M-Pesa verification plus 10 free Afyvia marketplace prescription referrals every month.
                    </span>
                  </li>
                </ul>
              </div>

              <p className="mt-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                Verification is charged once. Your pharmacy remains free to run on
                the launch tier with zero monthly obligation.
              </p>
            </article>

            {/* Plan 2: Optional Premium */}
            <article className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                    Optional Premium
                  </span>
                  <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                    After launch
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span className="clinical-num text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
                    KES 500
                  </span>
                  <span className="text-sm text-[var(--text-secondary)]">
                    per month (approx. KES 17/day)
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  Built for growing dispensing volumes
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Upgrade only when your branch needs unlimited marketplace reach
                  and automated chronic-care retention:
                </p>

                <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Unlimited marketplace referrals:
                      </strong>{" "}
                      Removes the 10-referral monthly cap on new Afyvia marketplace prescription requests.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Automated refill reminders:
                      </strong>{" "}
                      Follow up with hypertension, diabetes, and long-term patients via WhatsApp before medicines run out.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Pre-loaded Kenyan catalogue:
                      </strong>{" "}
                      Quickly publish from 1,400+ Kenyan medicines with standard dosages and pack sizes.
                    </span>
                  </li>
                </ul>
              </div>

              <p className="mt-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--brand-primary)]">
                Retaining a single chronic-care refill typically covers several
                months of the optional Premium plan.
              </p>
            </article>
          </div>
        </section>

        {/* Agency vs Afyvia Comparison Table */}
        <section
          aria-label="Comparison with custom agency build"
          className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-7"
        >
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              Cost comparison
            </p>
            <h2
              className="mt-1.5 text-[clamp(1.35rem,2.5vw,1.85rem)] font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Custom agency website vs Afyvia
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Practical comparison for independent Kenyan community pharmacies.
            </p>
          </div>

          <div className="afyvia-scroll-x mt-5 -mx-1 px-1">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-strong)] text-xs uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                  <th className="afyvia-sticky-col bg-[var(--bg-surface)] py-3 pr-4 font-semibold">
                    Requirement
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-secondary)]">
                    Custom agency build
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--brand-primary)]">
                    Afyvia platform
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={row.requirement}
                    className={idx % 2 === 1 ? "bg-[var(--bg-surface-subtle)]/60" : ""}
                  >
                    <td
                      className={`afyvia-sticky-col py-3 pr-4 font-medium text-[var(--text-primary)] ${
                        idx % 2 === 1 ? "bg-[var(--bg-surface-subtle)]" : "bg-[var(--bg-surface)]"
                      }`}
                    >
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
        </section>

        {/* Launch Path — Genuine sequential 1–4 steps */}
        <section aria-label="Onboarding steps" className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              Onboarding process
            </p>
            <h2
              className="mt-1.5 text-[clamp(1.35rem,2.5vw,1.85rem)] font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              From application to your first online patient
            </h2>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LAUNCH_STEPS.map((item, i) => (
              <li
                key={item.step}
                className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]"
              >
                <div>
                  <span className="clinical-num inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] text-xs font-semibold text-[var(--brand-primary)]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
                <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)]">
                  {i < LAUNCH_STEPS.length - 1 ? (
                    <>
                      Next step
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Live storefront
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Closing band — solid deep forest */}
        <section className="rounded-[var(--radius-xl)] border border-white/15 bg-[var(--surface-dark-band)] p-6 text-[#f1f6f4] shadow-[var(--elev-2)] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-9">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#ecc968]">
              Independent pharmacy network
            </p>
            <h2
              className="mt-2 text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Ready to open your digital front door?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#c4d9d1]">
              Start with your pharmacy name and save your draft at your own pace.
              Pay nothing monthly on the free launch tier.
            </p>
          </div>

          <div className="mt-6 flex w-full flex-col gap-3 sm:mt-0 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/onboard"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#34d3bf] px-6 text-sm font-semibold text-[#061a16] transition-colors hover:bg-[#5eead4] sm:w-auto"
            >
              Start application
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/for-pharmacies/walkthrough"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#5f857b] bg-transparent px-5 text-sm font-semibold text-[#f1f6f4] transition-colors hover:bg-white/10 sm:w-auto"
            >
              See walkthrough
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
