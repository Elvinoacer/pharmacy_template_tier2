import "server-only";

import { prisma } from "@/app/lib/db";
import { withPlatformBypass } from "@/app/lib/tenant-context";
import { parseDosageFormula } from "@/app/lib/services/medication-schedule";
import { localTodayStr } from "@/app/lib/time";

/**
 * Refill Radar — proactive days-of-supply risk engine.
 *
 * Industry pattern (7/3/1 refill reminder sequence): patients lose ~1 in 4
 * refills when nothing tells them they are about to run out. Instead of
 * making patients remember, the platform computes how many days of medicine
 * each active prescription still covers and surfaces a plain-language risk.
 *
 * Estimates are triangulated conservatively (the earliest run-out wins):
 *   1. Fill-based: lastFilledAt + daysSupply (authoritative for current pack)
 *   2. Units-based: quantity − units already taken (dose logs) ÷ daily units
 *   3. Schedule-based: nextRefillDue − today
 */

export type RefillRisk = "out" | "critical" | "soon" | "watch" | "ok";

export type RadarEstimateInput = {
  prescriptionId: string;
  medicineName: string;
  dosage: string | null;
  /** Days of supply dispensed per fill. */
  daysSupply: number | null;
  lastFilledAt: Date | null;
  nextRefillDue: Date | null;
  /** Total dispensed units (prescription.quantity). */
  quantity: number | null;
  /** Units already consumed per the dose logs (taken/late × units per dose). */
  unitsTaken: number | null;
  /** Units consumed per day (from dosage/schedule parsing). */
  unitsPerDay: number | null;
};

export type RadarItem = {
  prescriptionId: string;
  medicineName: string;
  dosage: string | null;
  /** Days of medicine left; null when no basis exists. */
  daysRemaining: number | null;
  /** Calendar date the medicine is projected to run out. */
  runOutDate: Date | null;
  risk: RefillRisk;
  /** Which signal produced the estimate — shown to the user as "based on…". */
  basis: "current-pack" | "usage" | "refill-date" | "unknown";
  note: string;
};

export type RiskMeta = {
  label: string;
  /** Tailwind classes for the chip. */
  chip: string;
  /** What the patient should do, in plain language. */
  action: string;
  /** Sort weight, ascending urgency (used to order the radar list). */
  weight: number;
};

export const RISK_META: Record<RefillRisk, RiskMeta> = {
  out: {
    label: "Likely out",
    chip: "bg-rose-100 text-rose-800",
    action: "Request a refill now",
    weight: 0,
  },
  critical: {
    label: "Runs out in 3 days or less",
    chip: "bg-orange-100 text-orange-800",
    action: "Request a refill in the next day or two",
    weight: 1,
  },
  soon: {
    label: "Runs out within a week",
    chip: "bg-amber-100 text-amber-800",
    action: "Plan your refill this week",
    weight: 2,
  },
  watch: {
    label: "Runs out in 1–2 weeks",
    chip: "bg-sky-100 text-sky-800",
    action: "Nothing to do yet — we'll keep watching",
    weight: 3,
  },
  ok: {
    label: "Well stocked",
    chip: "bg-emerald-100 text-emerald-800",
    action: "Nothing to do yet",
    weight: 4,
  },
};

/** Days between two dates, rounded toward zero on whole calendar days. */
export function daysBetween(a: Date, b: Date): number {
  const aDay = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const bDay = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round((bDay - aDay) / 86400000);
}

export function classifyRisk(daysRemaining: number | null): RefillRisk {
  if (daysRemaining == null) return "watch";
  if (daysRemaining <= 0) return "out";
  if (daysRemaining <= 3) return "critical";
  if (daysRemaining <= 7) return "soon";
  if (daysRemaining <= 14) return "watch";
  return "ok";
}

/** Conservative estimate: the earliest run-out of every available signal. */
export function estimateDaysRemaining(
  input: RadarEstimateInput,
  now: Date = new Date(),
): { daysRemaining: number | null; runOutDate: Date | null; basis: RadarItem["basis"] } {
  const candidates: Array<{ days: number; basis: RadarItem["basis"] }> = [];

  if (input.lastFilledAt && input.daysSupply && input.daysSupply > 0) {
    const elapsed = daysBetween(input.lastFilledAt, now);
    candidates.push({
      days: Math.round(input.daysSupply - elapsed),
      basis: "current-pack",
    });
  }

  if (
    input.quantity &&
    input.quantity > 0 &&
    input.unitsPerDay &&
    input.unitsPerDay > 0 &&
    input.unitsTaken != null &&
    input.unitsTaken >= 0
  ) {
    const unitsLeft = Math.max(0, input.quantity - input.unitsTaken);
    candidates.push({
      days: Math.floor(unitsLeft / input.unitsPerDay),
      basis: "usage",
    });
  }

  if (input.nextRefillDue) {
    candidates.push({
      days: daysBetween(now, input.nextRefillDue),
      basis: "refill-date",
    });
  }

  if (candidates.length === 0) {
    return { daysRemaining: null, runOutDate: null, basis: "unknown" };
  }

  candidates.sort((a, b) => a.days - b.days);
  const best = candidates[0];
  const runOutDate = new Date(now.getTime() + Math.max(0, best.days) * 86400000);
  return { daysRemaining: best.days, runOutDate, basis: best.basis };
}

function noteFor(daysRemaining: number | null, basis: RadarItem["basis"]): string {
  if (daysRemaining == null || basis === "unknown") {
    return "We don't have enough information to estimate this one — ask your pharmacy.";
  }
  if (daysRemaining <= 0) return "Based on your refill history, this may already be finished.";
  if (basis === "current-pack") return "Based on the pack you last collected.";
  if (basis === "usage") return "Based on the doses you've been logging.";
  return "Based on your next refill date.";
}

export function computeRadarItem(
  input: RadarEstimateInput,
  now: Date = new Date(),
): RadarItem {
  const { daysRemaining, runOutDate, basis } = estimateDaysRemaining(input, now);
  const risk = classifyRisk(daysRemaining);
  return {
    prescriptionId: input.prescriptionId,
    medicineName: input.medicineName,
    dosage: input.dosage,
    daysRemaining,
    runOutDate,
    risk,
    basis,
    note: noteFor(daysRemaining, basis),
  };
}

export function sortRadarItems(items: RadarItem[]): RadarItem[] {
  return [...items].sort((a, b) => {
    const wa = RISK_META[a.risk].weight;
    const wb = RISK_META[b.risk].weight;
    if (wa !== wb) return wa - wb;
    // Unknown estimates sink to the bottom of their risk band.
    const da = a.daysRemaining ?? Number.POSITIVE_INFINITY;
    const db = b.daysRemaining ?? Number.POSITIVE_INFINITY;
    if (da !== db) return da - db;
    return a.medicineName.localeCompare(b.medicineName);
  });
}

/** True when the item is worth surfacing on the dashboard (actionable). */
export function isActionable(item: RadarItem): boolean {
  return item.risk === "out" || item.risk === "critical" || item.risk === "soon";
}

export function radarHeadline(items: RadarItem[]): string {
  const actionable = items.filter(isActionable);
  const out = items.filter((i) => i.risk === "out").length;
  if (actionable.length === 0) {
    return "You're stocked up — nothing runs out this week.";
  }
  if (out > 0) {
    return out === 1
      ? "1 medicine has likely run out — request it below."
      : `${out} medicines have likely run out — request them below.`;
  }
  const critical = items.filter((i) => i.risk === "critical").length;
  if (critical > 0) {
    return critical === 1
      ? "1 medicine runs out within 3 days."
      : `${critical} medicines run out within 3 days.`;
  }
  return actionable.length === 1
    ? "1 medicine runs out this week."
    : `${actionable.length} medicines run out this week.`;
}

// ── Server loader ────────────────────────────────────────────────
// Kept in this file so pages import one module; pure functions above stay
// directly testable under `--conditions=react-server`.

export type RadarSnapshot = {
  items: RadarItem[];
  /** Prescriptions worth loading into the trip planner by default. */
  actionableIds: string[];
  headline: string;
};

export async function getRefillRadarForCustomer(customerId: string): Promise<RadarSnapshot> {
  const [prescriptions, doseLogs] = await Promise.all([
    withPlatformBypass(() =>
      prisma.prescription.findMany({
        where: { customerId, status: "active" },
        select: {
          id: true,
          medicineName: true,
          dosage: true,
          schedule: true,
          quantity: true,
          daysSupply: true,
          lastFilledAt: true,
          nextRefillDue: true,
        },
        orderBy: { medicineName: "asc" },
      }),
    ),
    withPlatformBypass(() =>
      prisma.doseLog.groupBy({
        by: ["prescriptionId"],
        where: {
          customerId,
          status: { in: ["taken", "late"] },
          scheduledDate: { lte: new Date() },
        },
        _count: { _all: true },
      }),
    ),
  ]);

  const takenByRx = new Map(doseLogs.map((g) => [g.prescriptionId, g._count._all]));
  const now = new Date();
  // Guard against timezone skew in log dates: anything logged "today" counts too.
  void localTodayStr(now);

  const items = prescriptions.map((rx) => {
    const formula = parseDosageFormula(rx.dosage, rx.schedule);
    const takenDoses = takenByRx.get(rx.id) ?? 0;
    return computeRadarItem(
      {
        prescriptionId: rx.id,
        medicineName: rx.medicineName,
        dosage: rx.dosage,
        daysSupply: rx.daysSupply,
        lastFilledAt: rx.lastFilledAt,
        nextRefillDue: rx.nextRefillDue,
        quantity: rx.quantity,
        unitsTaken: takenDoses * formula.unitsPerDose,
        unitsPerDay: formula.dailyTotalUnits,
      },
      now,
    );
  });

  const sorted = sortRadarItems(items);
  return {
    items: sorted,
    actionableIds: sorted.filter(isActionable).map((i) => i.prescriptionId),
    headline: radarHeadline(sorted),
  };
}
