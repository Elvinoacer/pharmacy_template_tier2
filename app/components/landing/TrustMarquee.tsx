import { MapPin, ShieldCheck, Smartphone, Truck } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "PPB-licensed pharmacies",
    detail: "Premises reviewed before listing",
  },
  {
    icon: MapPin,
    title: "Live local stock",
    detail: "Check nearby shelves first",
  },
  {
    icon: Smartphone,
    title: "Clear KES & M-Pesa",
    detail: "Upfront prices before you travel",
  },
  {
    icon: Truck,
    title: "Pickup or delivery",
    detail: "Collect or arrange doorstep drop-off",
  },
] as const;

/**
 * Static, scannable 4-item trust strip (replaces the infinite TrustMarquee ticker).
 * All claims are immediately visible to both sighted readers and assistive tech.
 */
export default function TrustMarquee() {
  return (
    <section
      aria-label="Why patients use Afyvia"
      className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 sm:px-6 lg:px-8"
    >
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4 md:gap-6">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.title} className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[var(--text-tertiary)]">
                  {item.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
