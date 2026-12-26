import Link from "next/link";
import { getBrowseLocation } from "@/app/lib/browse-location";
import { PageHead } from "@/app/components/listing/pieces";
import listStyles from "@/app/components/listing/listing.module.css";
import { listNetworkMedicineListings } from "../lib/services/network-catalog";
import MedicinesDirectory from "./MedicinesDirectory";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Medicines & Stock Proximity — Afyvia",
  description:
    "Explore real-time medicine availability, direct pricing, and prescription dispensing across verified local pharmacies.",
  alternates: { canonical: "/medicines" },
};

const INITIAL_PAGE_SIZE = 48;

const VALID_RX = new Set(["otc", "rx"]);
const VALID_SORT = new Set(["relevance", "near", "price-asc", "price-desc", "stock", "name"]);

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    page?: string;
    stock?: string;
    rx?: string;
    sort?: string;
  }>;
}) {
  const sp = await searchParams;
  const origin = await getBrowseLocation();
  const q = sp.q?.trim() || "";
  const category = sp.category?.trim() || "";
  const inStock = sp.stock !== "all";
  const rx = sp.rx && VALID_RX.has(sp.rx) ? (sp.rx as "otc" | "rx") : "all";
  const sort = sp.sort && VALID_SORT.has(sp.sort)
    ? (sp.sort as "relevance" | "near" | "price-asc" | "price-desc" | "stock" | "name")
    : undefined;

  const data = await listNetworkMedicineListings({
    q: q || undefined,
    origin,
    category: category || undefined,
    inStock,
    take: INITIAL_PAGE_SIZE,
  }).catch(() => null);

  const items = data?.items || [];
  const categories = data?.categories || [];
  const total = data?.total || 0;

  return (
    <div className="afyvia-route-surface min-h-screen overflow-x-clip text-[var(--foreground)]">
      <section className="px-4 pb-28 pt-[var(--public-header-offset)] sm:px-6">
        <div className="mx-auto max-w-7xl">
          <PageHead
            kicker="Browse medicines"
            title="Medicines"
            lede="Live stock and KES prices from licensed local pharmacies."
            aside={
              <Link className={listStyles.ghost} href="/prescription">
                Upload a prescription
              </Link>
            }
            media={{
              src: "/images/studio/story-search-stock.webp",
              alt: "Organized pharmacy medicine vials and trays",
            }}
          />
          <MedicinesDirectory
            initialItems={items}
            categories={categories}
            total={total}
            initialQuery={q}
            initialCategory={category}
            initialInStock={inStock}
            initialRx={rx}
            initialSort={sort}
            initialLocation={origin}
          />
        </div>
      </section>
    </div>
  );
}
