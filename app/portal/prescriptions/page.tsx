import { withPlatformBypass } from "@/app/lib/tenant-context";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { Panel, Badge, EmptyState } from "@/app/components/portal/PortalWidgets";
import { AdherenceTracker } from "@/app/components/portal/AdherenceTracker";
import { DoseReminderBanner, type PendingDoseItem } from "@/app/components/portal/DoseReminderBanner";
import { DoseActionHandler } from "@/app/components/portal/DoseActionHandler";
import {
  parseDosageFormula,
  calculatePrescriptionMetrics,
  getTodaysDosesForCustomer,
  processAutoMissedDoses,
} from "@/app/lib/services/medication-schedule";
import { formatDate, formatTime } from "@/app/lib/time";
import {
  FileText,
  Plus,
  CalendarClock,
  User,
  Hash,
  Pill,
  Activity,
  TrendingUp,
  AlertCircle,
  PackageCheck,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";

import { PrescriptionUploadModal } from "@/app/components/portal/PrescriptionUploadModal";

export const metadata = { title: "Prescriptions & Dosage Management" };

const STATUS_COLOR: Record<string, string> = {
  active: "bg-[var(--status-success-soft)] text-[var(--status-success)] border border-[var(--status-success)]/30",
  on_hold: "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  expired: "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700/50 dark:text-slate-300 dark:border-slate-600/60",
  discontinued: "bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
};

export default async function PortalPrescriptionsPage() {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  await requireOnboarded();
  const customerId = user.customerId;
  return withPlatformBypass(async () => {

  await processAutoMissedDoses(customerId).catch(() => 0);

  const [prescriptions, todaysDoses, otcOrders] = await Promise.all([
    prisma.prescription.findMany({
      where: { customerId },
      orderBy: { nextRefillDue: "asc" },
      include: {
        doseLogs: {
          orderBy: { scheduledDate: "desc" },
          take: 60,
        },
        doseSchedule: {
          where: { active: true },
          orderBy: { timeOfDay: "asc" },
        },
      },
    }),
    getTodaysDosesForCustomer(customerId),
    prisma.order.findMany({
      where: { customerId, status: { in: ["paid", "fulfilled"] } },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const active = prescriptions.filter((p) => p.status === "active");
  const others = prescriptions.filter((p) => p.status !== "active");

  const calculatedPrescriptions = active.map((p) => {
    const metrics = calculatePrescriptionMetrics(
      {
        startDate: p.startDate,
        createdAt: p.createdAt,
        dosage: p.dosage,
        schedule: p.schedule,
        quantity: p.quantity,
      },
      p.doseLogs,
      p.doseSchedule.map((s) => ({ timeOfDay: s.timeOfDay, label: s.label || undefined }))
    );

    return {
      prescription: p,
      metrics,
      formula: parseDosageFormula(p.dosage, p.schedule),
    };
  });

  const totalExpectedDoses = calculatedPrescriptions.reduce((acc, c) => acc + c.metrics.expectedDosesToDate, 0);
  const totalTakenDoses = calculatedPrescriptions.reduce((acc, c) => acc + c.metrics.takenDosesCount, 0);
  const totalMissedDoses = calculatedPrescriptions.reduce((acc, c) => acc + c.metrics.missedDosesCount, 0);
  const totalRemainingUnits = calculatedPrescriptions.reduce((acc, c) => acc + c.metrics.unitsRemaining, 0);

  const hasExpectedDoses = totalExpectedDoses > 0;
  const overallAdherence = hasExpectedDoses
    ? Math.min(100, Math.round((totalTakenDoses / totalExpectedDoses) * 100))
    : null;

  const nowTime = formatTime(new Date());

  const pendingDoseItems: PendingDoseItem[] = todaysDoses
    .filter((d) => (!d.doseLog || d.doseLog.status === "unknown") && d.timeOfDay <= nowTime)
    .map((d) => ({
      scheduleId: d.scheduleId,
      prescriptionId: d.prescriptionId,
      medicineName: d.medicineName,
      dosage: d.dosage,
      timeOfDay: d.timeOfDay,
      label: d.label,
      status: "overdue",
    }));

  const otcCourseItems = otcOrders.flatMap((o) =>
    o.items.map((item) => ({
      orderId: o.id,
      name: item.name,
      quantity: item.quantity,
      purchasedAt: o.createdAt,
      source: o.source,
      formula: parseDosageFormula(item.name, null),
    }))
  );

  return (
    <PortalShell
      user={user}
      title="Prescriptions"
      subtitle="Upload prescriptions, check today's doses, and track supply."
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="min-w-0 flex-1 sm:flex-initial">
            <PrescriptionUploadModal />
          </div>
          <Link
            href="/portal/refills/new"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-subtle)] sm:min-h-11 sm:flex-initial"
          >
            <Plus className="h-4 w-4" aria-hidden /> Request refill
          </Link>
          <Link
            href="/portal/calendar"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
          >
            <CalendarClock className="h-4 w-4" aria-hidden />
            <span>Calendar</span>
          </Link>
          <Link
            href="/portal/sync"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            <span>Align dates</span>
          </Link>
        </div>
      }
    >
      <DoseActionHandler />

      <DoseReminderBanner pendingDoses={pendingDoseItems} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:mb-6 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Adherence"
          value={overallAdherence == null ? "No data" : `${overallAdherence}%`}
          hint={hasExpectedDoses ? `${totalTakenDoses} of ${totalExpectedDoses} doses` : "No doses logged yet"}
          icon={<TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />}
          tone={
            overallAdherence == null
              ? "neutral"
              : overallAdherence >= 85
                ? "good"
                : overallAdherence >= 70
                  ? "warn"
                  : "bad"
          }
        />
        <StatCard
          label="Active"
          value={String(active.length)}
          hint={`${todaysDoses.length} slot${todaysDoses.length === 1 ? "" : "s"} today`}
          icon={<Pill className="h-4 w-4 sm:h-5 sm:w-5" />}
          tone="neutral"
        />
        <StatCard
          label="Supply left"
          value={String(totalRemainingUnits)}
          hint="units remaining"
          icon={<PackageCheck className="h-4 w-4 sm:h-5 sm:w-5" />}
          tone="info"
        />
        <StatCard
          label="Missed"
          value={String(totalMissedDoses)}
          hint="auto-marked past due"
          icon={<ShieldAlert className="h-4 w-4 sm:h-5 sm:w-5" />}
          tone="bad"
        />
      </div>

      <Panel
        title="Today's doses"
        description="Confirm each slot when taken"
        className="mb-6 sm:mb-8"
      >
        {todaysDoses.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No scheduled doses for today"
            description="Active medications will show time slots here."
          />
        ) : (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {todaysDoses.map((dose) => {
              const isPast = dose.timeOfDay < nowTime;
              const status = dose.doseLog?.status || (isPast ? "missed" : "pending");

              return (
                <div
                  key={dose.scheduleId}
                  className={`flex min-w-0 flex-col rounded-2xl border p-4 sm:p-4 ${
                    status === "taken" || status === "late"
                      ? "border-[var(--status-success)]/30 bg-[var(--status-success-soft)]"
                      : status === "missed"
                      ? "border-rose-200 bg-rose-50/50 dark:border-rose-500/30 dark:bg-rose-500/10"
                      : isPast
                      ? "border-amber-200 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-500/10"
                      : "border-[var(--border-subtle)] bg-white dark:border-white/10 dark:bg-white/[0.035]"
                  }`}
                >
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex max-w-full items-center gap-1 font-mono text-sm font-bold text-[var(--brand-primary)]">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-words">{dose.timeOfDay}{dose.label ? ` · ${dose.label}` : ""}</span>
                      </span>
                      <h4 className="mt-1 break-words font-bold text-[var(--text-primary)] dark:text-slate-100">{dose.medicineName}</h4>
                      {dose.dosage && (
                        <p className="mt-1 break-words text-sm text-[var(--text-secondary)] dark:text-slate-400">{dose.dosage}</p>
                      )}
                    </div>
                    <StatusPill status={status} />
                  </div>

                  <div className="mt-3 space-y-2 border-t border-black/5 pt-3 dark:border-white/10">
                    <span className="block text-sm text-[var(--text-tertiary)] dark:text-slate-500">
                      {dose.doseLog?.recordedBy
                        ? `Logged by ${dose.doseLog.recordedBy}`
                        : isPast
                          ? "Overdue — confirm now"
                          : "Upcoming — confirm when taken"}
                    </span>
                    {(!dose.doseLog || dose.doseLog.status === "unknown") && (
                      <AdherenceTracker
                        prescriptionId={dose.prescriptionId}
                        scheduledTime={dose.timeOfDay}
                        scheduleId={dose.scheduleId}
                        initialStatus={
                          dose.doseLog?.status === "unknown"
                            ? null
                            : (dose.doseLog?.status as
                                | "taken"
                                | "missed"
                                | "skipped"
                                | "late"
                                | null
                                | undefined)
                        }
                        stacked
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel
        title="Active prescriptions"
        description={`${active.length} active · supply & refill forecast`}
        className="mb-6 sm:mb-8"
      >
        {active.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No active prescriptions"
            description="Issued prescriptions appear here with calculated supply."
          />
        ) : (
          <ul className="min-w-0 space-y-4 sm:space-y-6">
            {calculatedPrescriptions.map(({ prescription: p, metrics, formula }) => {
              const percentRemaining = Math.min(
                100,
                Math.max(0, Math.round((metrics.unitsRemaining / metrics.totalQuantity) * 100))
              );

              return (
                <li
                  key={p.id}
                  className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.035] sm:rounded-3xl sm:p-6"
                >
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)] sm:h-12 sm:w-12 sm:rounded-2xl">
                        <Pill className="h-5 w-5 sm:h-6 sm:w-6" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-base font-bold text-[var(--text-primary)] dark:text-slate-100 sm:text-lg">
                            {p.medicineName}
                          </h3>
                          {p.lifecycleStatus ? (
                            <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-sm font-bold capitalize text-[var(--status-success)]">
                              {p.lifecycleStatus.replace("_", " ")}
                            </span>
                          ) : (
                            <Badge className={STATUS_COLOR[p.status] || "bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300"}>
                              {p.status.replace("_", " ")}
                            </Badge>
                          )}
                          {p.intakeChannel && (
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-sm font-medium capitalize text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {p.intakeChannel.replace("_", " ")}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 break-words text-sm font-medium text-[var(--brand-primary)]">
                          {formula.formulaLabel}
                        </p>
                        {p.schedule && (
                          <p className="mt-1 break-words text-sm text-[var(--text-tertiary)] dark:text-slate-500">{p.schedule}</p>
                        )}
                        {p.doseSchedule.length > 0 && (
                          <p className="mt-2 flex flex-wrap gap-1">
                            {p.doseSchedule.map((s) => (
                              <span
                                key={s.id}
                                className="rounded-md bg-[var(--brand-soft)] px-2 py-1 font-mono text-sm font-semibold text-[var(--brand-primary)]"
                              >
                                {s.timeOfDay}
                                {s.label ? ` ${s.label}` : ""}
                              </span>
                            ))}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${
                          metrics.adherenceRate >= 85
                            ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                            : metrics.adherenceRate >= 70
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300"
                        }`}
                      >
                        {metrics.adherenceRate}% adherence
                      </span>
                      <p className="mt-1 text-sm text-[var(--text-tertiary)] dark:text-slate-500">
                        {metrics.takenDosesCount} taken · {metrics.missedDosesCount} missed
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[#f8faf8] p-3 dark:border-white/10 dark:bg-white/[0.025] sm:rounded-2xl sm:p-4">
                    <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between">
                      <span className="font-bold text-[var(--text-primary)] dark:text-slate-100">
                        {metrics.unitsRemaining} / {metrics.totalQuantity} units left
                      </span>
                      <span className="font-semibold text-[var(--brand-primary)]">
                        ~{metrics.daysRemaining} days supply
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)] sm:h-3">
                      <div
                        className={`h-full rounded-full transition-[width] ${
                          percentRemaining > 30
                            ? "bg-[var(--brand-primary)]"
                            : percentRemaining > 15
                            ? "bg-[var(--status-warning)]"
                            : "bg-[var(--status-danger)]"
                        }`}
                        style={{ width: `${percentRemaining}%` }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-sm text-[var(--text-secondary)]">
                      <span>Started {formatDate(metrics.startDate)}</span>
                      {metrics.projectedRunOutDate && (
                        <span>Run-out {formatDate(metrics.projectedRunOutDate)}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    {p.rxReference && (
                      <div className="flex min-w-0 items-center gap-2 text-[var(--text-secondary)]">
                        <Hash className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden />
                        <span className="clinical-num break-words">{p.rxReference}</span>
                      </div>
                    )}
                    {p.prescriber && (
                      <div className="flex min-w-0 items-center gap-2 text-[var(--text-secondary)]">
                        <User className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden />
                        <span className="break-words">{p.prescriber}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <Activity className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" aria-hidden />
                      <span><span className="clinical-num">{p.refillsRemaining ?? 0}</span> refills left</span>
                    </div>
                    {p.nextRefillDue && (
                      <div className="flex items-center gap-2 text-[var(--brand-primary)]">
                        <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span>Due {formatDate(p.nextRefillDue)}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
                    <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                      <Link
                        href="/portal/counselling"
                        className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                      >
                        <FileText className="h-4 w-4 shrink-0" aria-hidden />
                        <span className="break-words">Medicine leaflet</span>
                      </Link>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        Log doses from <strong>Today&apos;s doses</strong> above.
                      </p>
                    </div>
                    {(p.refillsRemaining ?? 0) > 0 ? (
                      <Link
                        href={`/portal/refills/new?prescriptionId=${p.id}&medicine=${encodeURIComponent(p.medicineName)}&rx=${encodeURIComponent(p.rxReference || "")}`}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:w-auto"
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                        Request refill
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--bg-surface-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-tertiary)] sm:w-auto">
                        No refills left
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {otcCourseItems.length > 0 && (
        <Panel
          title="Over-the-counter"
          description="Recent non-prescription purchases"
          className="mb-6 sm:mb-8"
        >
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            {otcCourseItems.map((item, idx) => (
              <div
                key={`${item.orderId}-${idx}`}
                className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 dark:border-white/10 dark:bg-white/[0.025] sm:p-4"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                    <span className="break-words text-sm font-bold text-[var(--text-primary)] dark:text-slate-100">{item.name}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-blue-100 px-2 py-1 text-sm font-semibold capitalize text-blue-800 dark:bg-blue-500/15 dark:text-blue-300">
                    {item.source}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--text-secondary)] dark:text-slate-400">
                  Qty {item.quantity} · {formatDate(item.purchasedAt)}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {others.length > 0 && (
        <Panel title="Past prescriptions" description="On hold, expired, or discontinued">
          <ul className="min-w-0 space-y-2">
            {others.map((p) => (
              <li
                key={p.id}
                className="flex min-w-0 flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 dark:border-white/10 dark:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm font-bold text-[var(--text-primary)] dark:text-slate-100">{p.medicineName}</p>
                  <p className="break-words text-sm text-[var(--text-secondary)] dark:text-slate-400">
                    {p.rxReference || "No reference"} · {p.prescriber || "Staff pharmacist"}
                  </p>
                </div>
                <Badge className={STATUS_COLOR[p.status] || "bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300"}>
                  {p.status.replace("_", " ")}
                </Badge>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </PortalShell>
  );
  });
}

function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  tone: "good" | "warn" | "bad" | "neutral" | "info";
}) {
  const iconBg =
    tone === "good"
      ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
      : tone === "warn"
      ? "bg-[var(--status-warning-soft)] text-[var(--status-warning)]"
      : tone === "bad"
      ? "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
      : tone === "info"
      ? "bg-[var(--status-info-soft)] text-[var(--status-info)]"
      : "bg-[var(--brand-soft)] text-[var(--brand-primary)]";
  const valueColor =
    tone === "good"
      ? "text-[var(--status-success)]"
      : tone === "warn"
      ? "text-[var(--status-warning)]"
      : tone === "bad"
      ? "text-[var(--status-danger)]"
      : "text-[var(--text-primary)]";

  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className="break-words text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {label}
        </span>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </span>
      </div>
      <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-1 sm:mt-3">
        <span className={`clinical-num break-words text-2xl font-bold sm:text-3xl ${valueColor}`}>{value}</span>
      </div>
      <p className="mt-1 break-words text-xs leading-snug text-[var(--text-secondary)] sm:text-sm">{hint}</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "taken") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Taken
      </span>
    );
  }
  if (status === "late") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--status-warning-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-warning)]">
        <Clock className="h-3.5 w-3.5" aria-hidden /> Late
      </span>
    );
  }
  if (status === "missed") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--status-danger-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-danger)]">
        <AlertCircle className="h-3.5 w-3.5" aria-hidden /> Missed
      </span>
    );
  }
  if (status === "skipped") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
        Skipped
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--status-info-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-info)]">
      Upcoming
    </span>
  );
}
