import Link from "next/link";
import { ArrowRight, Bell, Package } from "lucide-react";
import CareIntentNavigator from "@/app/components/care/CareIntentNavigator";

export default function PortalNextSteps({ readyForPickup }: { readyForPickup: number }) {
  return (
    <section aria-label="Your next step" className="mb-6">
      <CareIntentNavigator
        signedIn
        compact
        title="What do you need today?"
        description="Search live medicine stock, request a refill, or message a licensed pharmacy."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href={readyForPickup ? "/portal/refills" : "/portal/orders"}
          className="group flex min-h-20 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <Package className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-base font-semibold text-[var(--text-primary)]">
              {readyForPickup ? `${readyForPickup} ready for collection` : "Track my requests"}
            </strong>
            <span className="mt-0.5 block text-sm leading-relaxed text-[var(--text-secondary)]">
              Orders, refill progress, and payment updates.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden />
        </Link>

        <Link
          href="/portal/messages"
          className="group flex min-h-20 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <Bell className="h-5 w-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-base font-semibold text-[var(--text-primary)]">Messages &amp; updates</strong>
            <span className="mt-0.5 block text-sm leading-relaxed text-[var(--text-secondary)]">
              Replies from your pharmacy team.
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
