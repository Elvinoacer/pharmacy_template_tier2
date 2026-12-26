import { getBrowseLocation } from "@/app/lib/browse-location";
import { distanceKm, proximityOrder } from "@/app/lib/proximity";
import { medicineDisplayName } from "@/app/lib/prescription-discovery";
import { z } from "zod";
import PrescriptionFinder from "../prescription/PrescriptionFinder";
import { findAvailableInventory } from "../lib/services/available-inventory";
import type { CareResult } from "../lib/care-availability";
import { prismaUnscoped } from "@/app/lib/db";
import { withPlatformBypass } from "@/app/lib/tenant-context";
export const metadata = {
  title: "Find your refill",
  description:
    "Start with your medicine and check availability for your next refill.",
};
export default async function RefillPage({
  searchParams,
}: {
  searchParams: Promise<{
    inventoryId?: string;
    medicine?: string;
    name?: string;
    q?: string;
    pharmacy?: string;
  }>;
}) {
  const { inventoryId, medicine, name, q, pharmacy } = await searchParams;
  const initialMedicineQuery = (medicine || name || q || "").trim().slice(0, 300);
  const initialPharmacySlug = (pharmacy || "").trim().toLowerCase().slice(0, 100);
  let initialResults: CareResult[] | null = null;
  let initialError = "";
  if (inventoryId) {
    if (!z.string().uuid().safeParse(inventoryId).success)
      initialError =
        "This medicine link is invalid. Search your medicine below.";
    else {
      const rows = await findAvailableInventory([inventoryId]).catch(
        () => null,
      );
      const row = rows?.[0];
      if (row)
        initialResults = [
          {
            name: medicineDisplayName(row.medicationMaster.name, row.medicationMaster.strengthDisplay),
            truncated: false,
            matches: [
              {
                id: row.id,
                name: medicineDisplayName(row.medicationMaster.name, row.medicationMaster.strengthDisplay),
                price: Number(row.price),
                updatedAt: row.updatedAt.toISOString(),
                href: `/p/${row.pharmacy.slug}/medicines/${row.slug}`,
                pharmacy: row.pharmacy,
              },
            ],
          },
        ];
      else
        initialError = rows
          ? "This listing is no longer available. Search below to check other stock."
          : "We couldn’t check this listing. Please try again below.";
    }
  }
  const origin = await getBrowseLocation();
  const pharmacies = await withPlatformBypass(() =>
    prismaUnscoped.pharmacy.findMany({
      where: { status: "active", listed: true, verifiedAt: { not: null } },
      select: {
        id: true,
        name: true,
        slug: true,
        city: true,
        county: true,
        latitude: true,
        longitude: true,
      },
      orderBy: { name: "asc" },
    }),
  )
    .then((rows) =>
      rows
        .map((pharmacy) => ({
          ...pharmacy,
          distanceKm: origin ? distanceKm(origin, pharmacy) : null,
        }))
        .sort((a, b) => proximityOrder(a, b) || a.name.localeCompare(b.name)),
    )
    .catch(() => []);

  return (
    <PrescriptionFinder
      nearby={Boolean(origin)}
      mode="refill"
      initialResults={initialResults}
      initialError={initialError}
      initialMedicineQuery={initialMedicineQuery}
      initialPharmacySlug={initialPharmacySlug}
      pharmacies={pharmacies}
    />
  );
}
