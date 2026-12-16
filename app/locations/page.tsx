import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { listDiscoveryLocations } from "@/app/lib/services/local-discovery";
import { locationPath } from "@/app/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Find pharmacies, medicines and health services by location in Kenya",
  description: "Browse verified Afyvia pharmacies by town. Find medicine listings, pharmacy services and local care providers across Kenya.",
  alternates: { canonical: "/locations" },
  openGraph: { title: "Find care by location in Kenya", description: "Explore verified Afyvia pharmacies, medicine listings and local health services by town.", url: "/locations" },
};
export default async function LocationsPage() {
  const cities = await listDiscoveryLocations();
  return <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-[var(--public-header-offset)]">
    <header className="page-hero-glass">
      <h1 className="text-3xl font-semibold">Find care by location</h1>
      <p className="my-4 text-[var(--muted)]">
        Explore towns with verified pharmacies on Afyvia. Pick a town to see its
        pharmacies, medicines and services. Allow location while browsing{" "}
        <Link href="/pharmacies" className="font-semibold text-[var(--brand)] underline-offset-4 hover:underline">
          in the directory
        </Link>{" "}
        to sort by distance.
      </p>
    </header>

    {cities.length > 0 ? (
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <Link
            className="care-glass group flex min-h-20 items-center justify-between gap-3 rounded-2xl p-5 transition hover:border-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
            key={city}
            href={locationPath(city)}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <strong className="block text-base font-semibold text-[var(--foreground)]">{city}</strong>
                <span className="mt-0.5 block text-sm text-[var(--muted)]">
                  Pharmacies, medicines & services
                </span>
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--brand)] transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </div>
    ) : (
      <div className="care-glass mt-5 rounded-2xl p-8 text-center">
        <p className="text-base font-semibold text-[var(--foreground)]">No locations published yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          Local listings appear as verified pharmacies publish their locations. In the
          meantime, you can browse every pharmacy in the directory.
        </p>
        <Link href="/pharmacies" className="btn-primary mt-4 inline-flex min-h-11 items-center">
          Browse all pharmacies
        </Link>
      </div>
    )}

    <p className="mt-8 text-sm">
      <Link href="/pharmacies" className="font-semibold text-[var(--brand)] underline-offset-4 hover:underline">
        Browse all pharmacies
      </Link>
      <span className="mx-2 text-[var(--muted-2)]" aria-hidden>·</span>
      <Link href="/for-pharmacies" className="font-semibold text-[var(--brand)] underline-offset-4 hover:underline">
        Add your pharmacy to Afyvia
      </Link>
    </p>
  </div>;
}
