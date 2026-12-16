import "server-only";

import { prisma } from "@/app/lib/db";
import { withPlatformBypass } from "@/app/lib/tenant-context";
import { parseDosageFormula } from "@/app/lib/services/medication-schedule";
import { localTodayStr, toLocalDateInputValue } from "@/app/lib/time";

/**
 * Today's Medicines dose board.
 *
 * The daily "did I take it?" moment is the single most-used part of a patient
 * portal — research on adherence apps (Medisafe, MyTherapy, Mango Health and
 * the MEDSReM studies) consistently shows that patients need a glanceable,
 * one-tap daily surface, not a month calendar. This service computes exactly
 * that view: today's scheduled doses grouped into four time-of-day buckets,
 * each with an honest, actionable status.
 *
 * Status semantics (aligned with the medication calendar):
 *   - logged (taken | late | missed | skipped | unknown): a DoseLog exists.
 *   - pending: the scheduled time is still in the future.
 *   - due: the time has passed but nothing is logged yet. The calendar calls
 *     these "missed" at month scale; on today's board they stay actionable —
 *     the patient can still take it, so we never scold before the day is over.
 */

export type BoardDoseStatus =
  | "taken"
  | "late"
  | "missed"
  | "skipped"
  | "unknown"
  | "pending"
  | "due";

export type BoardBucketKey = "morning" | "afternoon" | "evening" | "bedtime";

export type BoardDose = {
  prescriptionId: string;
  scheduleId: string | null;
  medicineName: string;
  dosage: string | null;
  /** HH:mm (24h, project timezone). */
  timeOfDay: string;
  label: string | null;
  status: BoardDoseStatus;
  recordedBy: string | null;
  notes: string | null;
  confirmedAt: string | null;
};

export type BoardBucket = {
  key: BoardBucketKey;
  label: string;
  /** e.g. "6am – 12pm" */
  windowLabel: string;
  doses: BoardDose[];
  /** taken + late. */
  adherent: number;
  logged: number;
  total: number;
};

export type TodayBoard = {
  /** Local calendar date this board describes (YYYY-MM-DD). */
  dateStr: string;
  hasSchedule: boolean;
  buckets: BoardBucket[];
  totalDoses: number;
  /** Any log exists for today (taken + late + missed + skipped + unknown). */
  loggedDoses: number;
  /** taken + late. */
  takenDoses: number;
  /** Past-due slots still without a log — the "log it now" list. */
  dueUnlogged: number;
  nextDue: BoardDose | null;
  allClear: boolean;
  /** Yesterday's slots that were never logged — surfaced honestly, never punished. */
  yesterdayUnlogged: number;
  headline: string;
};

export const BUCKET_META: Record<
  BoardBucketKey,
  { label: string; windowLabel: string }
> = {
  morning: { label: "Morning", windowLabel: "5am – 12pm" },
  afternoon: { label: "Afternoon", windowLabel: "12pm – 5pm" },
  evening: { label: "Evening", windowLabel: "5pm – 9pm" },
  bedtime: { label: "Bedtime", windowLabel: "9pm – 5am" },
};

/** Slot-to-bucket assignment used by the board and the insights page. */
export function bucketForTime(timeOfDay: string): BoardBucketKey {
  const hour = Number.parseInt(timeOfDay.slice(0, 2), 10);
  if (Number.isNaN(hour)) return "morning";
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "bedtime";
}

const LOGGED_STATUSES = new Set(["taken", "late", "missed", "skipped", "unknown"]);

/** Minutes since midnight for an "HH:mm" string. */
function minutesOf(timeOfDay: string): number {
  const h = Number.parseInt(timeOfDay.slice(0, 2), 10);
  const m = Number.parseInt(timeOfDay.slice(3, 5), 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export type BoardPrescriptionInput = {
  id: string;
  medicineName: string;
  dosage: string | null;
  startDate: Date | null;
  endDate: Date | null;
  /** Schedule string for dose-frequency parsing (e.g. "1-0-1"). */
  schedule: string | null;
  doseSchedule: Array<{ id: string; timeOfDay: string; label: string | null; active: boolean }>;
};

export type BoardDoseLogInput = {
  prescriptionId: string;
  scheduleId: string | null;
  /** Local date YYYY-MM-DD. */
  scheduledDate: string;
  scheduledTime: string | null;
  status: string;
  recordedBy: string | null;
  notes: string | null;
  confirmedAt: Date | null;
};

/**
 * Pure builder: derive today's board from prescriptions + dose logs.
 * `nowMinutes` is minutes since midnight in the project timezone, and
 * `yesterdayStr`/`todayStr` are local calendar dates.
 */
export function buildTodayBoard(input: {
  prescriptions: BoardPrescriptionInput[];
  doseLogs: BoardDoseLogInput[];
  todayStr: string;
  yesterdayStr: string;
  nowMinutes: number;
}): TodayBoard {
  const { prescriptions, doseLogs, todayStr, yesterdayStr, nowMinutes } = input;

  const todayLogs = doseLogs.filter((l) => l.scheduledDate === todayStr);
  const yesterdayLogs = doseLogs.filter((l) => l.scheduledDate === yesterdayStr);

  // Same matching rule as the medication calendar: a log matches a slot when
  // the times are equal, or (legacy rows) an unscheduled log at 08:00 matches
  // the 08:00 default slot.
  const findLog = (prescriptionId: string, scheduleId: string | null, timeOfDay: string) =>
    todayLogs.find(
      (l) =>
        l.prescriptionId === prescriptionId &&
        (l.scheduledTime === timeOfDay ||
          (!l.scheduledTime && !scheduleId && timeOfDay === "08:00")),
    );

  const doses: BoardDose[] = [];
  let yesterdayUnlogged = 0;

  for (const rx of prescriptions) {
    const rxStart = rx.startDate ? toLocalDateInputValue(rx.startDate) : null;
    const rxEnd = rx.endDate ? toLocalDateInputValue(rx.endDate) : null;
    if (rxStart && todayStr < rxStart) continue;
    if (rxEnd && todayStr > rxEnd) continue;

    const slots =
      rx.doseSchedule.length > 0
        ? rx.doseSchedule
            .filter((s) => s.active)
            .map((s) => ({ scheduleId: s.id, timeOfDay: s.timeOfDay, label: s.label }))
        : parseDosageFormula(rx.dosage, rx.schedule).slots.map((s) => ({
            scheduleId: null as string | null,
            timeOfDay: s.timeOfDay,
            label: null as string | null,
          }));

    for (const slot of slots) {
      const log = findLog(rx.id, slot.scheduleId, slot.timeOfDay);
      let status: BoardDoseStatus;
      if (log && LOGGED_STATUSES.has(log.status)) {
        status = log.status as BoardDoseStatus;
      } else if (minutesOf(slot.timeOfDay) <= nowMinutes) {
        status = "due";
      } else {
        status = "pending";
      }
      doses.push({
        prescriptionId: rx.id,
        scheduleId: slot.scheduleId,
        medicineName: rx.medicineName,
        dosage: rx.dosage,
        timeOfDay: slot.timeOfDay,
        label: slot.label,
        status,
        recordedBy: log?.recordedBy ?? null,
        notes: log?.notes ?? null,
        confirmedAt: log?.confirmedAt ? log.confirmedAt.toISOString() : null,
      });
    }

    // Honesty note: yesterday's slots that were never logged at all.
    const ySlots =
      rx.doseSchedule.length > 0
        ? rx.doseSchedule.filter((s) => s.active).map((s) => s.timeOfDay)
        : parseDosageFormula(rx.dosage, rx.schedule).slots.map((s) => s.timeOfDay);
    const yStartOk = !rxStart || yesterdayStr >= rxStart;
    const yEndOk = !rxEnd || yesterdayStr <= rxEnd;
    if (yStartOk && yEndOk) {
      for (const t of ySlots) {
        const logged = yesterdayLogs.some(
          (l) =>
            l.prescriptionId === rx.id &&
            (l.scheduledTime === t || (!l.scheduledTime && t === "08:00")),
        );
        if (!logged) yesterdayUnlogged += 1;
      }
    }
  }

  doses.sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay) || a.medicineName.localeCompare(b.medicineName));

  const bucketOrder: BoardBucketKey[] = ["morning", "afternoon", "evening", "bedtime"];
  const buckets: BoardBucket[] = bucketOrder
    .map((key) => {
      const bucketDoses = doses.filter((d) => bucketForTime(d.timeOfDay) === key);
      return {
        key,
        label: BUCKET_META[key].label,
        windowLabel: BUCKET_META[key].windowLabel,
        doses: bucketDoses,
        adherent: bucketDoses.filter((d) => d.status === "taken" || d.status === "late").length,
        logged: bucketDoses.filter((d) => LOGGED_STATUSES.has(d.status)).length,
        total: bucketDoses.length,
      };
    })
    .filter((b) => b.doses.length > 0);

  const totalDoses = doses.length;
  const loggedDoses = doses.filter((d) => LOGGED_STATUSES.has(d.status)).length;
  const takenDoses = doses.filter((d) => d.status === "taken" || d.status === "late").length;
  const dueDoses = doses.filter((d) => d.status === "due");
  const dueUnlogged = dueDoses.length;

  const upcoming = doses
    .filter((d) => d.status === "pending")
    .sort((a, b) => minutesOf(a.timeOfDay) - minutesOf(b.timeOfDay));

  const allClear = totalDoses > 0 && dueUnlogged === 0 && loggedDoses === totalDoses;

  let headline: string;
  if (totalDoses === 0) {
    headline = "Nothing scheduled today";
  } else if (allClear) {
    headline = "All logged for today — nice work";
  } else if (dueUnlogged > 0) {
    headline =
      dueUnlogged === 1
        ? "1 dose still to log"
        : `${dueUnlogged} doses still to log`;
  } else if (upcoming.length > 0) {
    const next = upcoming[0];
    headline = `Next: ${next.medicineName} at ${next.timeOfDay}`;
  } else {
    headline = `${loggedDoses} of ${totalDoses} logged`;
  }

  return {
    dateStr: todayStr,
    hasSchedule: totalDoses > 0,
    buckets,
    totalDoses,
    loggedDoses,
    takenDoses,
    dueUnlogged,
    nextDue: upcoming[0] ?? dueDoses[0] ?? null,
    allClear,
    yesterdayUnlogged,
    headline,
  };
}

/**
 * Server wrapper: fetches prescriptions + the last two days of dose logs and
 * builds today's board. Returns null when the customer has no customer
 * profile (callers redirect to login before this point).
 */
export async function getTodayDoseBoard(customerId: string): Promise<TodayBoard> {
  return withPlatformBypass(async () => {
    const now = new Date();
    const todayStr = localTodayStr(now);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = localTodayStr(yesterday);

    const localTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: process.env.TIMEZONE || "Africa/Nairobi",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
    const nowMinutes = minutesOf(localTime);

    const [prescriptions, doseLogs] = await Promise.all([
      prisma.prescription.findMany({
        where: { customerId, status: { in: ["active", "on_hold"] } },
        select: {
          id: true,
          medicineName: true,
          dosage: true,
          startDate: true,
          endDate: true,
          schedule: true,
          doseSchedule: {
            where: { active: true },
            select: { id: true, timeOfDay: true, label: true, active: true },
          },
        },
      }),
      prisma.doseLog.findMany({
        where: {
          customerId,
          scheduledDate: {
            gte: new Date(yesterdayStr + "T00:00:00Z"),
            lte: new Date(todayStr + "T23:59:59Z"),
          },
        },
        select: {
          prescriptionId: true,
          scheduleId: true,
          scheduledDate: true,
          scheduledTime: true,
          status: true,
          recordedBy: true,
          notes: true,
          confirmedAt: true,
        },
      }),
    ]);

    const logs = doseLogs.map((l) => ({
      ...l,
      scheduledDate: toLocalDateInputValue(l.scheduledDate),
    }));

    return buildTodayBoard({
      prescriptions,
      doseLogs: logs,
      todayStr,
      yesterdayStr,
      nowMinutes,
    });
  });
}
