"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Sunrise,
  Sun,
  Sunset,
  MoonStar,
  Check,
  Clock,
  X,
  AlertCircle,
  Flame,
  ArrowRight,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import type {
  BoardDose,
  BoardDoseStatus,
  BoardBucketKey,
  TodayBoard as TodayBoardData,
} from "@/app/lib/services/dose-board";
import { AdherenceTracker } from "@/app/components/portal/AdherenceTracker";

/**
 * The interactive "Today's medicines" board.
 *
 * Server-rendered data + client islands: each unlogged dose row mounts an
 * AdherenceTracker (one-tap log with notes); logging updates the board state
 * locally so the progress bar, counts and "all clear" state animate without a
 * full page refresh.
 */

const BUCKET_ICONS: Record<BoardBucketKey, typeof Sunrise> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
  bedtime: MoonStar,
};

const LOGGED = new Set<BoardDoseStatus>(["taken", "late", "missed", "skipped", "unknown"]);

const STATUS_CHIP: Record<string, { label: string; icon: typeof Check; classes: string }> = {
  taken: {
    label: "Taken",
    icon: Check,
    classes: "bg-[var(--status-success-soft)] text-[var(--status-success)] border-[var(--status-success)]/45",
  },
  late: {
    label: "Late",
    icon: Clock,
    classes: "bg-amber-100 text-amber-800 border-amber-300",
  },
  missed: {
    label: "Missed",
    icon: AlertCircle,
    classes: "bg-rose-100 text-rose-800 border-rose-300",
  },
  skipped: {
    label: "Skipped",
    icon: X,
    classes: "bg-slate-100 text-slate-700 border-slate-300",
  },
  unknown: {
    label: "Not recorded",
    icon: AlertCircle,
    classes: "bg-slate-100 text-slate-600 border-slate-300",
  },
};

function StatusChip({ status }: { status: BoardDoseStatus }) {
  const meta = STATUS_CHIP[status];
  if (!meta) return null;
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${meta.classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

function doseKey(d: BoardDose) {
  return `${d.prescriptionId}:${d.timeOfDay}`;
}

export function TodayBoard({
  initial,
  streakDays,
}: {
  initial: TodayBoardData;
  streakDays: number;
}) {
  const [doses, setDoses] = useState<BoardDose[]>(() =>
    initial.buckets.flatMap((b) => b.doses),
  );

  const onLogged = (dose: BoardDose, status: BoardDoseStatus) => {
    setDoses((prev) =>
      prev.map((d) => (doseKey(d) === doseKey(dose) ? { ...d, status } : d)),
    );
  };

  // Recompute all counts from local state — one source of truth for the UI.
  const view = useMemo(() => {
    const taken = doses.filter((d) => d.status === "taken" || d.status === "late").length;
    const logged = doses.filter((d) => LOGGED.has(d.status)).length;
    const due = doses.filter((d) => d.status === "due").length;
    const total = doses.length;
    const allClear = total > 0 && due === 0 && logged === total;
    const upcoming = doses
      .filter((d) => d.status === "pending")
      .sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay));
    return { taken, logged, due, total, allClear, next: upcoming[0] ?? null };
  }, [doses]);

  const pct = view.total > 0 ? Math.round((view.taken / view.total) * 100) : 0;

  const headline = !view.allClear
    ? view.due > 0
      ? view.due === 1
        ? "1 dose still to log"
        : `${view.due} doses still to log`
      : view.next
        ? `Next: ${view.next.medicineName} at ${view.next.timeOfDay}`
        : `${view.logged} of ${view.total} logged`
    : "All logged for today — nice work";

  const buckets: Array<{
    key: BoardBucketKey;
    doses: BoardDose[];
    done: boolean;
  }> = (["morning", "afternoon", "evening", "bedtime"] as const).map((key) => {
    const bucketDoses = doses
      .filter((d) => bucketOf(d.timeOfDay) === key)
      .sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay));
    return {
      key,
      doses: bucketDoses,
      done: bucketDoses.length > 0 && bucketDoses.every((d) => LOGGED.has(d.status)),
    };
  });

  if (view.total === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl min-w-0 rounded-3xl border border-dashed border-[var(--brand-primary)]/30 bg-white/80 p-6 text-center sm:p-10">
        <CalendarDays className="mx-auto h-10 w-10 text-[var(--brand-primary)]" aria-hidden />
        <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">Nothing scheduled today</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Your daily board fills in once a pharmacy you use has an active medication plan
          for you. Check your prescriptions or open the calendar to see your schedule.
        </p>
        <div className="mx-auto mt-6 flex w-full max-w-sm flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/portal/prescriptions"
            className="min-h-11 inline-flex items-center justify-center rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
          >
            View prescriptions
          </Link>
          <Link
            href="/portal/calendar"
            className="min-h-11 inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)]"
          >
            Open calendar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-5">
      {/* Progress hero */}
      <section
        aria-label="Today's progress"
        className="card-premium p-4 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--brand-primary)]">{headline}</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {view.taken} of {view.total} doses logged
              {streakDays >= 2 ? ` · ${streakDays}-day streak` : ""}
            </p>
          </div>
          {streakDays >= 2 && (
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800 sm:self-auto">
              <Flame className="h-4 w-4" aria-hidden />
              {streakDays}-day streak
            </span>
          )}
        </div>
        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#e6efe9]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={`${view.taken} of ${view.total} doses logged`}
        >
          <div
            className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        {view.allClear && (
          <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--status-success)]">
            <Check className="h-4 w-4" aria-hidden />
            That&apos;s every dose for today accounted for.
            <Link
              href="/portal/adherence"
              className="ml-1 inline-flex items-center gap-1 font-bold text-[var(--brand-primary)] hover:underline"
            >
              See your patterns <TrendingUp className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </p>
        )}
      </section>

      {/* Honesty note about yesterday — never a punishment */}
      {initial.yesterdayUnlogged > 0 && !view.allClear && (
        <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-900">
          {initial.yesterdayUnlogged === 1
            ? "1 dose from yesterday wasn't logged. That's okay — it happens. Logging today keeps your history honest."
            : `${initial.yesterdayUnlogged} doses from yesterday weren't logged. That's okay — logging today keeps your history honest.`}{" "}
          <Link href="/portal/calendar" className="font-semibold underline">
            Check yesterday on the calendar
          </Link>
        </p>
      )}

      {/* Time-of-day buckets */}
      <div className="grid gap-4 lg:grid-cols-2">
        {buckets
          .filter((b) => b.doses.length > 0)
          .map((bucket) => {
            const Icon = BUCKET_ICONS[bucket.key];
            const bucketTaken = bucket.doses.filter(
              (d) => d.status === "taken" || d.status === "late",
            ).length;
            const bucketLogged = bucket.doses.filter((d) => LOGGED.has(d.status)).length;
            return (
              <section
                key={bucket.key}
                aria-label={`${bucket.key} doses`}
                className={`card-premium p-4 sm:p-5 ${
                  bucket.done ? "border-[var(--status-success)]/30" : ""
                }`}
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        bucket.done
                          ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                          : "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                      }`}
                    >
                      {bucket.done ? (
                        <Check className="h-5 w-5" aria-hidden />
                      ) : (
                        <Icon className="h-5 w-5" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold capitalize text-[var(--text-primary)]">
                        {bucket.key}
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {bucketLogged} of {bucket.doses.length} logged
                      </p>
                    </div>
                  </div>
                  {bucket.done && (
                    <span className="shrink-0 text-xs font-bold text-[var(--status-success)]">
                      {bucketTaken === bucket.doses.length ? "All taken" : "Done"}
                    </span>
                  )}
                </div>
                <ul className="space-y-3">
                  {bucket.doses.map((dose) => (
                    <li
                      key={doseKey(dose)}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-white p-3.5 sm:p-4"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="inline-flex shrink-0 items-center rounded-lg bg-[var(--bg-surface-subtle)] px-2 py-1 text-xs font-bold tabular-nums text-[var(--brand-primary)]">
                          {dose.timeOfDay}
                        </span>
                        <p className="min-w-0 truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                          {dose.medicineName}
                        </p>
                        {dose.label && (
                          <span className="shrink-0 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-medium text-[var(--brand-primary)]">
                            {dose.label}
                          </span>
                        )}
                      </div>
                      {dose.dosage && (
                        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{dose.dosage}</p>
                      )}
                      <div className="mt-3">
                        {LOGGED.has(dose.status) ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusChip status={dose.status} />
                            {dose.recordedBy === "caregiver" && (
                              <span className="text-xs text-[var(--text-secondary)]">
                                logged by your caregiver
                              </span>
                            )}
                          </div>
                        ) : dose.status === "due" ? (
                          <AdherenceTracker
                            prescriptionId={dose.prescriptionId}
                            scheduledTime={dose.timeOfDay}
                            scheduleId={dose.scheduleId}
                            stacked
                            onLogged={(status) => onLogged(dose, status)}
                          />
                        ) : (
                          <p className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                            <Clock className="h-3.5 w-3.5" aria-hidden />
                            Scheduled for {dose.timeOfDay}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      </div>

      {/* Footer link to the full pattern view */}
      <p className="flex justify-center">
        <Link
          href="/portal/adherence"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--bg-surface-subtle)]"
        >
          <TrendingUp className="h-4 w-4" aria-hidden />
          See your adherence patterns
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </p>
    </div>
  );
}

/** Client-side twin of bucketForTime (no server import in this module). */
function bucketOf(timeOfDay: string): BoardBucketKey {
  const hour = Number.parseInt(timeOfDay.slice(0, 2), 10);
  if (Number.isNaN(hour)) return "morning";
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "bedtime";
}
