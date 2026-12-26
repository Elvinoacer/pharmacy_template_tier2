import Link from "next/link";
import { getBrowseLocation } from "@/app/lib/browse-location";
import { PageHead } from "@/app/components/listing/pieces";
import listStyles from "@/app/components/listing/listing.module.css";
import { listNetworkServiceListings } from "../lib/services/network-catalog";
import ServicesDirectory from "./ServicesDirectory";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Clinical Services & Appointments — Afyvia",
  description:
    "Explore pharmacy screenings, vaccinations, consultations and available clinical services across verified local pharmacies.",
  alternates: { canonical: "/services" },
};

const VALID_CATEGORIES = new Set(["screening", "vaccine", "consultation"]);
const VALID_SORT = new Set(["near", "price-asc", "price-desc", "bookable", "name"]);

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; bookable?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const origin = await getBrowseLocation();
  const q = sp.q?.trim() || "";
  const bookable = sp.bookable === "1";
  const category = sp.category && VALID_CATEGORIES.has(sp.category) ? sp.category : "all";
  const sort = sp.sort && VALID_SORT.has(sp.sort)
    ? (sp.sort as "near" | "price-asc" | "price-desc" | "bookable" | "name")
    : undefined;

  const data = await listNetworkServiceListings({ q: q || undefined, origin }).catch(() => null);
  const services = data?.services || [];

  return (
    <div className="afyvia-route-surface min-h-screen overflow-x-clip text-[var(--text-primary)]">
      <section className="px-4 pb-28 pt-[var(--public-header-offset)] sm:px-6">
        <div className="mx-auto max-w-7xl">
          <PageHead
            kicker="Appointments"
            title="Services"
            lede="Screenings, vaccines, and pharmacist consultations nearby."
            aside={
              <Link className={listStyles.textLink} href="/medicines">
                Medicines
              </Link>
            }
            media={{
              src: "/images/studio/care-preventive.webp",
              alt: "Preventive care and wellness instruments",
            }}
          />
          <ServicesDirectory
            services={services}
            initialQuery={q}
            initialBookable={bookable}
            initialCategory={category}
            initialSort={sort}
            initialLocation={origin}
          />
        </div>
      </section>
    </div>
  );
}
