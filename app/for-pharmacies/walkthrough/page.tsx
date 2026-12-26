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
import {
  AtmosphericCanvas,
  EditorialReveal,
  GlimmerCard,
  ScrollProgressRail,
} from "@/app/components/motion";
import PharmacyDemo from "@/app/components/onboard/PharmacyDemo";

export const metadata = {
  title: "How pharmacies join | Step-by-step walkthrough",
  description:
    "From your name to a live storefront patients can use. Step-by-step onboarding walkthrough for Kenyan community pharmacies.",
};

const steps = [
  {
    num: "01",
    title: "Name & Owner Account",
    desc: "Name your pharmacy, create your login, and pick your link. Your storefront stays private until approved.",
    duration: "1 min",
    href: "/onboard",
    cta: "Start profile",
    icon: Store,
    detail: "No paperwork required to start — just trading name and email.",
  },
  {
    num: "02",
    title: "Verification Details",
    desc: "Share PPB, premises, and pharmacist details as available. Missing documents never block intake.",
    duration: "2 min",
    href: "/onboard/verification",
    cta: "Review details",
    icon: ShieldCheck,
    detail: "Final approval is always reviewed manually by our team.",
  },
  {
    num: "03",
    title: "GPS Pin & KES 100 Review",
    desc: "Pin your shop location and pay the one-time KES 100 review fee via IntaSend. Connect your own M-Pesa separately.",
    duration: "1 min",
    href: "/onboard/billing",
    cta: "Fee details",
    icon: Smartphone,
    detail: "Paid once. Launch free; Premium is optional at KES 500/month.",
  },
  {
    num: "04",
    title: "Stock & Opening Hours",
    desc: "Select from 1,400+ pre-loaded Kenyan medicines, set hours, and list everyday clinical services.",
    duration: "5 min",
    href: "/admin/setup",
    cta: "Preview setup",
    icon: FileCheck2,
    detail: "Includes popular brands with standard strengths and pack sizes.",
  },
  {
    num: "05",
    title: "Go Live & Retain Patients",
    desc: "Publish free with 5 public medicines, 2 services, and 10 monthly marketplace referrals. Upgrade anytime.",
    duration: "Instant after approval",
    href: "/onboard",
    cta: "Launch pharmacy",
    icon: Rocket,
    detail: "One retained chronic refill typically covers several months of Premium.",
  },
] as const;

export default function Walkthrough() {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] px-4 pb-12 pt-[calc(4.75rem+env(safe-area-inset-top))] text-[var(--text-primary)] sm:px-6 sm:pb-16 sm:pt-[calc(var(--public-header-offset,7.25rem)+0.5rem)] lg:px-8">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />

      <div className="relative z-10 mx-auto max-w-4xl space-y-7 sm:space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <Link
            href="/for-pharmacies"
            className="afyvia-focus-ring inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-warm-icon)]" aria-hidden="true" />
            Admin-reviewed onboarding
          </span>
        </div>

        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
            Onboarding roadmap
          </p>
          <h1
            className="mt-2 text-[clamp(1.9rem,4.5vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.028em] text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            From signup to your first{" "}
            <em className="font-normal italic text-[var(--brand-primary)]">
              online
            </em>{" "}
            patient.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Five calm steps. Configure your branch in under 10 minutes.
          </p>
        </header>

        {/* Interactive preview */}
        <section className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--elev-1)] sm:p-5">
          <PharmacyDemo />
        </section>

        {/* Step-by-Step Stepper */}
        <section aria-label="Onboarding steps" className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-2.5">
            <h2
              className="text-xl font-medium text-[var(--text-primary)] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Your 5-step journey
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Draft progress saves automatically as you go.
            </p>
          </div>

          <ol className="space-y-3 sm:space-y-4">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <EditorialReveal as="li" key={step.num} delay={idx * 40}>
                  <GlimmerCard featured={idx === 4}>
                    <div className="p-4 sm:p-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-3">
                          <span className="clinical-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--brand-soft)] text-xs font-semibold text-[var(--brand-primary)] sm:h-9 sm:w-9">
                            {step.num}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-[15px] font-semibold text-[var(--text-primary)] sm:text-base">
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
                          className="afyvia-focus-ring afyvia-tactile inline-flex min-h-9 w-auto shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:min-h-10"
                        >
                          {step.cta}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <p className="mt-2.5 max-w-[66ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                        {step.desc}
                      </p>

                      <div className="mt-3 flex items-start gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs font-medium text-[var(--text-tertiary)]">
                        <Icon
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-warm-icon)]"
                          aria-hidden="true"
                        />
                        <span>{step.detail}</span>
                      </div>
                    </div>
                  </GlimmerCard>
                </EditorialReveal>
              );
            })}
          </ol>
        </section>

        {/* Closing Midnight Vault band */}
        <section className="relative isolate overflow-hidden rounded-[var(--radius-xl)] border border-[#96c6fc]/20 bg-[var(--surface-dark-band)] p-6 text-[#f1f5f9] shadow-[var(--elev-2)] sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-9">
          <AtmosphericCanvas variant="vault" twinkle />
          <div className="relative z-10 max-w-lg">
            <h2
              className="text-xl font-medium leading-tight tracking-[-0.02em] text-[#f1f5f9] sm:text-2xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Ready to claim your storefront?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#c8d2de]">
              Start with Step 1 now. Zero monthly fee on the launch tier.
            </p>
          </div>
          <Link
            href="/onboard"
            className="afyvia-focus-ring afyvia-tactile relative z-10 mt-4 inline-flex min-h-10 w-auto shrink-0 items-center justify-center gap-2 rounded-full bg-[#96c6fc] px-5 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] sm:mt-0 sm:min-h-11 sm:px-6"
          >
            Create your pharmacy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
