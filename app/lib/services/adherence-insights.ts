import "server-only";

import { prisma } from "@/app/lib/db";
import { withPlatformBypass } from "@/app/lib/tenant-context";
import { toLocalDateInputValue } from "@/app/lib/time";
import { bucketForTime, type BoardBucketKey } from "@/app/lib/services/dose-board";

/**
 * Adherence Insights — the patient-side pattern view.
 *
 * Research basis (MEDSReM weekly-summary studies, JMIR gamification reviews):
 *   - Per-medication bar/ring summaries beat a single blended percentage:
 *     patients want to know WHICH medicine slips, not just a global score.
 *     Bars were preferred over rings by ~63% of participants.
 *   - Honest patterns beat pseudo-scoring: only claim "evenings are hardest"
 *     when both buckets have enough history and a meaningful gap. No traffic-
 *     light moralising — fill ratio of one calm brand colour is enough.
 *   - Adherent = taken + late (consistent with the rest of the platform:
 *     a late dose still counts as taken, just not on time).
 */

export type MedAdherence = {
  prescriptionId: string;
  medicineName: string;
  /** Logs in the window for this med. */
  logged: number;
  /** taken + late. */
  adherent: number;
  /** 0–100, or null when nothing logged. */
  rate: number | null;
};

export type WeekdayStat = {
  /** 1 = Monday … 7 = Sunday. */
  weekday: number;
  label: string;
  logged: number;
  rate: number | null;
};

export type TimeOfDayStat = {
  bucketKey: BoardBucketKey;
  label: string;
  logged: number;
  rate: number | null;
};

export type AdherenceInsights = {
  windowDays: number;
  totalLogged: number;
  /** 0–100 across all logged doses; null when nothing logged. */
  adherenceRate: number | null;
  meds: MedAdherence[];
  weekdays: WeekdayStat[];
  timeOfDay: TimeOfDayStat[];
  /** Plain-language pattern call-outs; only present when the data supports them. */
  hardestTimeOfDay: { label: string; rate: number; versusLabel: string; versusRate: number } | null;
  hardestWeekday: { label: string; rate: number } | null;
  /** Whether enough history exists to show patterns at all. */
  enoughHistory: boolean;
};

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const isAdherent = (status: string) => status === "taken" || status === "late";

function rateOf(adherent: number, logged: number): number | null {
  if (logged <= 0) return null;
  return Math.round((adherent / logged) * 100);
}

/** How many logged doses each bucket needs before a "hardest" claim is honest. */
const MIN_BUCKET_LOGS = 4;
/** Minimum adherence-rate gap (percentage points) before calling it a pattern. */
const MIN_PATTERN_GAP = 15;

export type InsightsDoseLog = {
  prescriptionId: string;
  medicineName: string;
  /** Local date YYYY-MM-DD. */
  scheduledDate: string;
  scheduledTime: string | null;
  status: string;
};

export type InsightsDailyLog = {
  /** Local date YYYY-MM-DD. */
  takenOn: string;
  status: string;
};

/**
 * Pure builder: derive insights from the two adherence layers over a window.
 */
export function buildAdherenceInsights(input: {
  doseLogs: InsightsDoseLog[];
  dailyLogs: InsightsDailyLog[];
  windowDays: number;
}): AdherenceInsights {
  const { doseLogs, dailyLogs, windowDays } = input;

  // ── Per-medication ──────────────────────────────────────────────────────
  const medMap = new Map<
    string,
    { medicineName: string; logged: number; adherent: number }
  >();
  const bumpMed = (prescriptionId: string, medicineName: string, adherent: boolean) => {
    const entry =
      medMap.get(prescriptionId) ?? { medicineName, logged: 0, adherent: 0 };
    entry.logged += 1;
    if (adherent) entry.adherent += 1;
    medMap.set(prescriptionId, entry);
  };
  for (const l of doseLogs) {
    bumpMed(l.prescriptionId, l.medicineName, isAdherent(l.status));
  }

  const meds: MedAdherence[] = Array.from(medMap.entries())
    .map(([prescriptionId, e]) => ({
      prescriptionId,
      medicineName: e.medicineName,
      logged: e.logged,
      adherent: e.adherent,
      rate: rateOf(e.adherent, e.logged),
    }))
    // Worst first, but only among meds with actual history; nulls sink.
    .sort((a, b) => (a.rate ?? 101) - (b.rate ?? 101) || a.medicineName.localeCompare(b.medicineName));

  // ── Weekday pattern (both layers: daily logs carry a date too) ──────────
  const weekdayMap = new Map<number, { logged: number; adherent: number }>();
  const bumpWeekday = (dateStr: string, adherent: boolean) => {
    const d = new Date(dateStr + "T00:00:00Z");
    // getUTCDay: 0=Sun … 6=Sat → ISO 1=Mon … 7=Sun
    const iso = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
    const entry = weekdayMap.get(iso) ?? { logged: 0, adherent: 0 };
    entry.logged += 1;
    if (adherent) entry.adherent += 1;
    weekdayMap.set(iso, entry);
  };
  for (const l of doseLogs) bumpWeekday(l.scheduledDate, isAdherent(l.status));
  for (const l of dailyLogs) bumpWeekday(l.takenOn, isAdherent(l.status));

  const weekdays: WeekdayStat[] = Array.from({ length: 7 }, (_, i) => {
    const iso = i + 1;
    const e = weekdayMap.get(iso);
    return {
      weekday: iso,
      label: WEEKDAY_LABELS[i],
      logged: e?.logged ?? 0,
      rate: e ? rateOf(e.adherent, e.logged) : null,
    };
  });

  // ── Time-of-day pattern (per-dose logs only — daily logs carry no time) ─
  const bucketMap = new Map<BoardBucketKey, { logged: number; adherent: number }>();
  for (const l of doseLogs) {
    if (!l.scheduledTime) continue;
    const key = bucketForTime(l.scheduledTime);
    const entry = bucketMap.get(key) ?? { logged: 0, adherent: 0 };
    entry.logged += 1;
    if (isAdherent(l.status)) entry.adherent += 1;
    bucketMap.set(key, entry);
  }
  const bucketOrder: BoardBucketKey[] = ["morning", "afternoon", "evening", "bedtime"];
  const timeOfDay: TimeOfDayStat[] = bucketOrder.map((key) => {
    const e = bucketMap.get(key);
    return {
      bucketKey: key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      logged: e?.logged ?? 0,
      rate: e ? rateOf(e.adherent, e.logged) : null,
    };
  });

  // ── Totals ──────────────────────────────────────────────────────────────
  const totalLoggedDoses = doseLogs.length;
  const adherentDoses = doseLogs.filter((l) => isAdherent(l.status)).length;
  const totalLoggedDaily = dailyLogs.length;
  const adherentDaily = dailyLogs.filter((l) => isAdherent(l.status)).length;
  const totalLogged = totalLoggedDoses + totalLoggedDaily;
  const totalAdherent = adherentDoses + adherentDaily;
  const adherenceRate = rateOf(totalAdherent, totalLogged);

  // ── Honest pattern claims ──────────────────────────────────────────────
  let hardestTimeOfDay: AdherenceInsights["hardestTimeOfDay"] = null;
  const eligibleBuckets = timeOfDay.filter((b) => b.logged >= MIN_BUCKET_LOGS && b.rate != null);
  if (eligibleBuckets.length >= 2) {
    const worst = [...eligibleBuckets].sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))[0];
    const best = [...eligibleBuckets].sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];
    const gap = (best.rate ?? 0) - (worst.rate ?? 0);
    if (gap >= MIN_PATTERN_GAP) {
      hardestTimeOfDay = {
        label: worst.label.toLowerCase(),
        rate: worst.rate ?? 0,
        versusLabel: best.label.toLowerCase(),
        versusRate: best.rate ?? 0,
      };
    }
  }

  let hardestWeekday: AdherenceInsights["hardestWeekday"] = null;
  const eligibleWeekdays = weekdays.filter((d) => d.logged >= MIN_BUCKET_LOGS && d.rate != null);
  if (eligibleWeekdays.length >= 3) {
    const worst = [...eligibleWeekdays].sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))[0];
    const best = [...eligibleWeekdays].sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];
    if ((best.rate ?? 0) - (worst.rate ?? 0) >= MIN_PATTERN_GAP) {
      hardestWeekday = { label: worst.label, rate: worst.rate ?? 0 };
    }
  }

  return {
    windowDays,
    totalLogged,
    adherenceRate,
    meds,
    weekdays,
    timeOfDay,
    hardestTimeOfDay,
    hardestWeekday,
    enoughHistory: totalLogged >= 5,
  };
}

/** Below this, the page shows "keep logging" instead of thin patterns. */
export const MIN_LOGS_FOR_PATTERNS = 5;

/**
 * Server wrapper: pulls the last `windowDays` of both adherence layers for a
 * customer and builds the insights view.
 */
export async function getAdherenceInsightsForCustomer(
  customerId: string,
  windowDays = 30,
): Promise<AdherenceInsights> {
  return withPlatformBypass(async () => {
    const now = new Date();
    const windowStart = new Date(now);
    windowStart.setDate(windowStart.getDate() - (windowDays - 1));
    const windowStartObj = new Date(toLocalDateInputValue(windowStart) + "T00:00:00Z");

    const [doseLogs, dailyLogs] = await Promise.all([
      prisma.doseLog.findMany({
        where: { customerId, scheduledDate: { gte: windowStartObj } },
        select: {
          prescriptionId: true,
          scheduledDate: true,
          scheduledTime: true,
          status: true,
          prescription: { select: { medicineName: true } },
        },
      }),
      prisma.prescriptionAdherence.findMany({
        where: { customerId, takenOn: { gte: windowStartObj } },
        select: { takenOn: true, status: true },
      }),
    ]);

    return buildAdherenceInsights({
      doseLogs: doseLogs.map((l) => ({
        prescriptionId: l.prescriptionId,
        medicineName: l.prescription.medicineName,
        scheduledDate: toLocalDateInputValue(l.scheduledDate),
        scheduledTime: l.scheduledTime,
        status: l.status,
      })),
      dailyLogs: dailyLogs.map((l) => ({
        takenOn: toLocalDateInputValue(l.takenOn),
        status: l.status,
      })),
      windowDays,
    });
  });
}
