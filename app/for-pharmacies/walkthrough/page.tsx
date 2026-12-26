import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FileCheck2,
  Rocket,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import PharmacyDemo from "@/app/components/onboard/PharmacyDemo";

export const metadata = {
  title: "How pharmacies join | Step-by-step walkthrough",
  description:
    "From your name to a live storefront patients can use. Step-by-step onboarding walkthrough for Kenyan community pharmacies.",
};

const steps = [
  {
    num: "1",
    title: "Name & Owner Account",
    desc: "Name your pharmacy, create your owner login, and choose your web address (afyvia.gtss.software/p/your-name). Your storefront stays completely private until approved.",
    duration: "1 minute",
    href: "/onboard",
    cta: "Start pharmacy profile",
    icon: Store,
    detail: "No paperwork required to begin — just your trading name and email.",
  },
  {
    num: "2",
    title: "Verification Details",
    desc: "Share the PPB, premises, pharmacist, and business details you already have. Missing licensing documents do not stop intake; an admin reviews the application and evidence before approval.",
    duration: "2 minutes",
    href: "/onboard/verification",
    cta: "Review verification details",
    icon: ShieldCheck,
    detail: "PPB and licensing evidence strengthens review when available. Final approval is always manual.",
  },
  {
    num: "3",
    title: "GPS Pin & KES 100 Review",
    desc: "Pin your shop location on the map so nearby patients can find you. Pay the one-time KES 100 verification fee through IntaSend, then submit your application for review. Connect your pharmacy’s M-Pesa separately to receive customer payments.",
    duration: "1 minute",
    href: "/onboard/billing",
    cta: "See fee details",
    icon: Smartphone,
    detail: "Verification is paid once. Launch on Free; Premium is optional at KES 500/month.",
  },
  {
    num: "4",
    title: "Stock & Opening Hours",
    desc: "Pick your medicines from 1,400+ pre-loaded Kenyan brands with standard dosages, set your opening hours, and list your services.",
    duration: "5 minutes",
    href: "/admin/setup",
    cta: "Preview setup workspace",
    icon: FileCheck2,
    detail: "Pre-loaded with popular medicines (Augmentin, Metformin, Amoxicillin).",
  },
  {
    num: "5",
    title: "Go Live & Retain Patients",
    desc: "Publish on the free plan with up to 5 public medicines, 2 services, and 10 Afyvia marketplace prescription referrals per month. Upgrade to Premium (KES 500/month) for unlimited marketplace referrals and expanded tools.",
    duration: "Instant after approval",
    href: "/onboard",
    cta: "Launch your pharmacy",
    icon: Rocket,
    detail: "Retaining a single regular refill typically covers several months of Premium.",
  },
] as const;

export default function Walkthrough() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] px-4 pb-16 pt-[calc(5rem+env(safe-area-inset-top))] text-[var(--text-primary)] sm:px-6 sm:pt-[calc(var(--public-header-offset,8rem)+0.75rem)] lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8 sm:space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <Link
            href="/for-pharmacies"
            className="afyvia-focus-ring inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            Admin-reviewed onboarding flow
          </span>
        </div>

        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
            Onboarding roadmap
          </p>
          <h1
            className="mt-2 text-[clamp(1.85rem,4.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.026em] text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            From application to your first online patient.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            A clear 5-step path built for Kenyan community pharmacists. Explore
            the interactive preview below, then configure your branch in under 10
            minutes.
          </p>
        </header>

        {/* Interactive preview */}
        <section className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:p-4">
          <PharmacyDemo />
        </section>

        {/* Step-by-Step Stepper */}
        <section aria-label="Onboarding steps" className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h2
              className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Your 5-step journey to going live
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Estimated setup time: under 10 minutes. Draft progress saves as you go.
            </p>
          </div>

          <ol className="space-y-3.5">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.num}
                  className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="clinical-num inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--brand-soft)] text-sm font-semibold text-[var(--brand-primary)]">
                        {step.num}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">
                          {step.title}
                        </h3>
                        <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-tertiary)]">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {step.duration}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={step.href}
                      className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
                    >
                      {step.cta}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.desc}
                  </p>

                  <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[var(--text-secondary)]">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>{step.detail}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Closing band */}
        <section className="rounded-[var(--radius-xl)] border border-white/15 bg-[var(--surface-dark-band)] p-6 text-[#f1f6f4] shadow-[var(--elev-2)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
          <div className="max-w-lg">
            <h2
              className="text-2xl font-semibold leading-tight tracking-[-0.02em]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Ready to claim your storefront?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#c4d9d1]">
              Start with Step 1 now. You pay nothing monthly on the free launch tier.
            </p>
          </div>
          <Link
            href="/onboard"
            className="afyvia-focus-ring afyvia-tactile mt-5 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#34d3bf] px-6 text-sm font-semibold text-[#061a16] transition-colors hover:bg-[#5eead4] sm:mt-0 sm:w-auto"
          >
            Create your pharmacy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
