import "server-only";

/**
 * One-Trip Planner — multi-pharmacy stock coverage ranking.
 *
 * Patients with several prescriptions should not have to call pharmacies one
 * by one to ask "do you have this?". Borrowed from the best of grocery
 * delivery UX (per-item store availability, store switching, coverage-aware
 * ranking) and made pharmacist-grade: when the exact product is not stocked,
 * the same *active ingredient* (generic name) at the same pharmacy counts as
 * a substitute — exactly how pharmacists substitute brand ↔ generic — and is
 * always labelled as such.
 */

import { prismaUnscoped } from "@/app/lib/db";
import { withPlatformBypass } from "@/app/lib/tenant-context";
import { distanceKm, type Coordinates } from "@/app/lib/proximity";
import { getBrowseLocation } from "@/app/lib/browse-location";
import { sellableFromInventory } from "@/app/lib/inventory-availability";
import { medicineDisplayName } from "@/app/lib/prescription-discovery";

export type TripItem = {
  prescriptionId: string;
  medicineName: string;
  dosage: string | null;
  /** Catalogue link resolved from the prescription; null = not matched. */
  masterId: string | null;
  masterName: string | null;
  genericName: string | null;
  strengthDisplay: string | null;
};

export type TripPharmacy = {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  county: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type TripInventoryRow = {
  inventoryId: string;
  inventorySlug: string;
  price: number;
  sellable: number;
  masterId: string;
  masterName: string;
  genericName: string | null;
  strengthDisplay: string | null;
  pharmacy: TripPharmacy;
};

export type TripMatch = {
  prescriptionId: string;
  medicineName: string;
  /** "exact" = same catalogue product; "same-generic" = same active ingredient. */
  kind: "exact" | "same-generic";
  listingName: string;
  price: number;
  sellable: number;
  listingHref: string;
};

export type PharmacyTripOption = {
  pharmacy: TripPharmacy;
  distanceKm: number | null;
  matches: TripMatch[];
  coveredCount: number;
  totalItems: number;
  /** 0–100, rounded. */
  coveragePct: number;
  totalPrice: number;
  exactCount: number;
  substituteCount: number;
  /** Items no listing at this pharmacy covers. */
  missing: Array<{ prescriptionId: string; medicineName: string }>;
};

export type TwoStopPlan = {
  stops: [PharmacyTripOption, PharmacyTripOption];
  coveredCount: number;
  totalItems: number;
};

export type TripPlan = {
  items: TripItem[];
  options: PharmacyTripOption[];
  /** Best two-stop plan, only when no single pharmacy covers everything. */
  twoStop: TwoStopPlan | null;
  /** Prescriptions we could not link to any catalogue medicine. */
  unmatched: Array<{ prescriptionId: string; medicineName: string }>;
  /** Matched items that no listed pharmacy currently stocks. */
  unstocked: Array<{ prescriptionId: string; medicineName: string }>;
  originKnown: boolean;
};

function listingHref(row: Pick<TripInventoryRow, "inventorySlug" | "pharmacy">): string {
  return `/p/${row.pharmacy.slug}/medicines/${row.inventorySlug}`;
}

/**
 * Group public inventory rows into per-pharmacy options and rank them:
 * coverage first (more of your list in stock = better), then distance,
 * then total price. Missing items are always reported, never hidden.
 */
export function rankPharmacyOptions(
  items: TripItem[],
  rows: TripInventoryRow[],
  origin: Coordinates | null,
): PharmacyTripOption[] {
  const byPharmacy = new Map<string, { pharmacy: TripPharmacy; rows: TripInventoryRow[] }>();
  for (const row of rows) {
    if (row.sellable <= 0) continue;
    const bucket = byPharmacy.get(row.pharmacy.id) ?? { pharmacy: row.pharmacy, rows: [] };
    bucket.rows.push(row);
    byPharmacy.set(row.pharmacy.id, bucket);
  }

  const options: PharmacyTripOption[] = [];
  for (const { pharmacy, rows: pharmacyRows } of byPharmacy.values()) {
    const matches: TripMatch[] = [];
    const coveredIds = new Set<string>();

    for (const item of items) {
      if (!item.masterId || coveredIds.has(item.prescriptionId)) continue;
      const exact = pharmacyRows.find((r) => r.masterId === item.masterId);
      const substitute =
        !exact && item.genericName
          ? pharmacyRows.find((r) => r.genericName === item.genericName)
          : undefined;
      const row = exact ?? substitute;
      if (!row) continue;
      coveredIds.add(item.prescriptionId);
      matches.push({
        prescriptionId: item.prescriptionId,
        medicineName: item.medicineName,
        kind: exact ? "exact" : "same-generic",
        listingName: medicineDisplayName(row.masterName, row.strengthDisplay),
        price: row.price,
        sellable: row.sellable,
        listingHref: listingHref(row),
      });
    }

    const coveredCount = matches.length;
    const totalItems = items.filter((i) => i.masterId).length;
    options.push({
      pharmacy,
      distanceKm: origin ? distanceKm(origin, pharmacy) : null,
      matches,
      coveredCount,
      totalItems,
      coveragePct: totalItems > 0 ? Math.round((coveredCount / totalItems) * 100) : 0,
      totalPrice: matches.reduce((sum, m) => sum + m.price, 0),
      exactCount: matches.filter((m) => m.kind === "exact").length,
      substituteCount: matches.filter((m) => m.kind === "same-generic").length,
      missing: items
        .filter((i) => i.masterId && !coveredIds.has(i.prescriptionId))
        .map((i) => ({ prescriptionId: i.prescriptionId, medicineName: i.medicineName })),
    });
  }

  options.sort((a, b) => {
    if (a.coveredCount !== b.coveredCount) return b.coveredCount - a.coveredCount;
    const da = a.distanceKm ?? Number.POSITIVE_INFINITY;
    const db = b.distanceKm ?? Number.POSITIVE_INFINITY;
    if (da !== db) return da - db;
    if (a.totalPrice !== b.totalPrice) return a.totalPrice - b.totalPrice;
    return a.pharmacy.name.localeCompare(b.pharmacy.name);
  });

  return options;
}

/**
 * Greedy two-stop plan: the pharmacy that covers most of the list, plus the
 * pharmacy that covers most of what is left. Suggested only when no single
 * pharmacy covers everything.
 */
export function planTwoStop(
  options: PharmacyTripOption[],
  totalMatched: number,
): TwoStopPlan | null {
  if (options.length === 0 || totalMatched === 0) return null;
  const full = options.find((o) => o.coveredCount === totalMatched);
  if (full) return null;

  const first = options[0];
  const firstCovered = new Set(first.matches.map((m) => m.prescriptionId));
  let second: PharmacyTripOption | null = null;
  let secondNew = 0;
  for (const option of options.slice(1)) {
    const adds = option.matches.filter((m) => !firstCovered.has(m.prescriptionId)).length;
    if (adds > secondNew) {
      second = option;
      secondNew = adds;
    }
  }
  if (!second || secondNew === 0) return null;
  return {
    stops: [first, second],
    coveredCount: Math.min(totalMatched, first.coveredCount + secondNew),
    totalItems: totalMatched,
  };
}

/** Server loader: resolve prescriptions → catalogue → live public stock. */
export async function getTripPlan(
  customerId: string,
  prescriptionIds: string[],
): Promise<TripPlan> {
  const ids = [...new Set(prescriptionIds)].slice(0, 12);
  if (ids.length === 0) {
    return { items: [], options: [], twoStop: null, unmatched: [], unstocked: [], originKnown: false };
  }

  const prescriptions = await withPlatformBypass(() =>
    prismaUnscoped.prescription.findMany({
      where: { id: { in: ids }, customerId, status: "active" },
      select: {
        id: true,
        medicineName: true,
        dosage: true,
        medication: {
          select: {
            medicationMasterId: true,
            medicationMaster: {
              select: { id: true, name: true, genericName: true, strengthDisplay: true },
            },
          },
        },
      },
    }),
  );
  prescriptions.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));

  // Prescriptions with no catalogue link: try to resolve by medicine name so
  // free-text prescriptions still participate in stock matching.
  const unresolved = prescriptions.filter((p) => !p.medication?.medicationMaster);
  const nameLookups = new Map<string, { id: string; name: string; genericName: string; strengthDisplay: string | null }>();
  if (unresolved.length > 0) {
    const names = [...new Set(unresolved.map((p) => p.medicineName.trim()).filter(Boolean))];
    if (names.length > 0) {
      const found = await withPlatformBypass(() =>
        prismaUnscoped.medicationMaster.findMany({
          where: {
            status: "active",
            OR: [
              { name: { in: names, mode: "insensitive" } },
              { genericName: { in: names, mode: "insensitive" } },
            ],
          },
          select: { id: true, name: true, genericName: true, strengthDisplay: true },
        }),
      );
      for (const row of found) {
        const byName = names.find(
          (n) => n.toLowerCase() === row.name.toLowerCase() || n.toLowerCase() === row.genericName.toLowerCase(),
        );
        if (byName && !nameLookups.has(byName)) nameLookups.set(byName, row);
      }
    }
  }

  const items: TripItem[] = prescriptions.map((p) => {
    const linked = p.medication?.medicationMaster ?? null;
    const lookup = linked ? null : nameLookups.get(p.medicineName.trim()) ?? null;
    const master = linked ?? lookup;
    return {
      prescriptionId: p.id,
      medicineName: p.medicineName,
      dosage: p.dosage,
      masterId: master?.id ?? null,
      masterName: master?.name ?? null,
      genericName: master?.genericName ?? null,
      strengthDisplay: master?.strengthDisplay ?? null,
    };
  });

  const matched = items.filter((i) => i.masterId);
  const unmatched = items
    .filter((i) => !i.masterId)
    .map((i) => ({ prescriptionId: i.prescriptionId, medicineName: i.medicineName }));

  const [origin, inventoryRows] = await Promise.all([
    getBrowseLocation(),
    matched.length === 0
      ? Promise.resolve([])
      : withPlatformBypass(() =>
          prismaUnscoped.pharmacyInventory.findMany({
            where: {
              active: true,
              publicListing: true,
              currentStock: { gt: 0 },
              pharmacy: { status: "active", listed: true, verifiedAt: { not: null } },
              OR: [
                { medicationMasterId: { in: matched.map((i) => i.masterId!) } },
                {
                  medicationMaster: {
                    genericName: { in: [...new Set(matched.map((i) => i.genericName).filter((g): g is string => Boolean(g)))], },
                    status: "active",
                  },
                },
              ],
            },
            select: {
              id: true,
              slug: true,
              price: true,
              currentStock: true,
              medicationMasterId: true,
              medicationMaster: {
                select: { id: true, name: true, genericName: true, strengthDisplay: true },
              },
              pharmacy: {
                select: { id: true, slug: true, name: true, city: true, county: true, latitude: true, longitude: true },
              },
              reservations: { where: { status: "active" }, select: { quantity: true } },
            },
            take: 400,
          }),
        ).then((rows) =>
          rows.map((row) => ({
            inventoryId: row.id,
            inventorySlug: row.slug,
            price: Number(row.price),
            sellable: sellableFromInventory(row),
            masterId: row.medicationMasterId,
            masterName: row.medicationMaster.name,
            genericName: row.medicationMaster.genericName,
            strengthDisplay: row.medicationMaster.strengthDisplay,
            pharmacy: row.pharmacy,
          })),
        ),
  ]);

  const options = rankPharmacyOptions(items, inventoryRows, origin);
  const totalMatched = matched.length;
  const coveredSomewhere = new Set(options.flatMap((o) => o.matches.map((m) => m.prescriptionId)));
  const unstocked = matched
    .filter((i) => !coveredSomewhere.has(i.prescriptionId))
    .map((i) => ({ prescriptionId: i.prescriptionId, medicineName: i.medicineName }));

  return {
    items,
    options,
    twoStop: planTwoStop(options, totalMatched),
    unmatched,
    unstocked,
    originKnown: Boolean(origin),
  };
}
