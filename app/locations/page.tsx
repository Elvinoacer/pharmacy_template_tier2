import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHead } from "@/app/components/listing/pieces";
import listStyles from "@/app/components/listing/listing.module.css";
import { EditorialReveal } from "@/app/components/motion";
import { listDiscoveryLocations } from "@/app/lib/services/local-discovery";
import { locationPath } from "@/app/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Find pharmacies, medicines and health services by location in Kenya",
  description: "Browse verified Afyvia pharmacies by town. Find medicine listings, pharmacy services and local care providers across Kenya.",
  alternates: { canonical: "/locations" },
  openGraph: { title: "Find care by location in Kenya", description: "Explore verified Afyvia pharmacies, medicine listings and local health services by town.", url: "/locations" },
};
const KENYA_HUBS = [
  "Nairobi",
  "Mombasa",
  "Kisumu",
  "Nakuru",
  "Eldoret",
  "Kilifi",
  "Kiambu",
  "Machakos",
] as const;

export default async function LocationsPage() {
  const cities = await listDiscoveryLocations();
  return <div className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-16 pt-[var(--public-header-offset)] sm:px-6">
    <PageHead
      kicker="By town"
      title="Locations"
      lede="Pick a town to see verified pharmacies, live stock, and services."
      aside={
        <Link href="/pharmacies" className={listStyles.textLink}>
          All pharmacies
        </Link>
      }
      media={{
        src: "/images/studio/partner-pharmacy.webp",
        alt: "Licensed community pharmacy interior",
      }}
    />

    {cities.length > 0 ? (
      <EditorialReveal className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <Link
            className="group flex min-h-20 items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            key={city}
            href={locationPath(city)}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <strong className="block text-base font-semibold text-[var(--text-primary)]">{city}</strong>
                <span className="mt-0.5 block text-sm text-[var(--text-secondary)]">
                  Pharmacies, medicines & services
                </span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)] transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </EditorialReveal>
    ) : (
      <div className="mt-6 space-y-6">
        <EditorialReveal className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]">
          <div className="grid items-center gap-6 p-6 sm:grid-cols-[minmax(0,1fr)_260px] sm:p-8">
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Directory temporarily unavailable
              </p>
              <p className="mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
                Browse Afyvia by Kenya hub
              </p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                Live town counts aren’t available right now. Jump straight into any major hub below or browse our pharmacy and medicine directories directly.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/pharmacies" className="btn-primary inline-flex min-h-11 items-center">
                  Browse pharmacies
                </Link>
                <Link
                  href="/medicines"
                  className="afyvia-focus-ring inline-flex min-h-11 items-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
                >
                  Browse medicines
                </Link>
              </div>
            </div>
            <div className="afyvia-media-plate relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
              <Image
                src="/images/studio/partner-pharmacy.webp"
                alt="Licensed community pharmacy interior"
                fill
                sizes="260px"
                className="object-cover"
              />
            </div>
          </div>
        </EditorialReveal>

        <EditorialReveal className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KENYA_HUBS.map((hub) => (
            <Link
              key={hub}
              href={`/pharmacies?city=${encodeURIComponent(hub)}`}
              className="group flex min-h-16 items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[var(--elev-1)] transition hover:-translate-y-0.5 hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <MapPin className="h-4 w-4" aria-hidden />
                </span>
                <strong className="truncate text-sm font-semibold text-[var(--text-primary)]">{hub}</strong>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand-primary)] transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </EditorialReveal>
      </div>
    )}

    <p className="mt-8 text-sm text-[var(--text-secondary)]">
      <Link href="/pharmacies" className="font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline">
        Browse all pharmacies
      </Link>
      <span className="mx-2 text-[var(--text-tertiary)]" aria-hidden>·</span>
      <Link href="/for-pharmacies" className="font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline">
        Add your pharmacy to Afyvia
      </Link>
    </p>
  </div>;
}
