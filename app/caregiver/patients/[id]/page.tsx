import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { DoseConfirmButton } from "@/app/components/caregiver/DoseConfirmButton";
import { requireCaregiverForPatient } from "@/app/lib/services/caregiver-permissions";
import { getAdherenceStatsForCustomer, getAdherencePerPrescription } from "@/app/lib/services/adherence";
import { getTodaysDosesForCustomer, getScheduleForPrescription } from "@/app/lib/services/medication-schedule";
import { formatDate, formatDateTime } from "@/app/lib/time";
import {
  ArrowLeft,
  Pill,
  FileText,
  Bell,
  Clock,
  Activity,
  CalendarDays,
  Check,
  X,
  Plus,
} from "lucide-react";

export const metadata = { title: "Patient detail" };

/**
 * Read-only patient detail for caregivers. Shows:
 *   - Patient basic info (name, relationship) — NO email, phone, address, DOB
 *   - Active prescriptions + per-prescription schedule
 *   - Today's doses with one-tap confirmation (if canLogAdherence)
 *   - Active refill requests + status
 *   - Pickup-ready notifications (if canReceivePickupNotifications)
 *   - Upcoming reminders
 *   - 14-day adherence summary with per-prescription breakdown
 *
 * Caregivers cannot: edit patient profile, create prescriptions, approve refills,
 * access CRM notes / loyalty / campaigns / admin features.
 */
export default async function CaregiverPatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver");
  const { id: customerId } = await params;

  let link;
  try {
    link = await requireCaregiverForPatient(user, customerId);
  } catch {
    notFound();
  }

  const [patient, stats, perRx, todaysDoses, refillRequests, readyPickups, reminders] = await Promise.all([
    prisma.customerProfile.findUnique({
      where: { id: customerId },
      select: {
        id: true,
        fullName: true,
        prescriptions: {
          where: { status: "active" },
          orderBy: { medicineName: "asc" },
        },
        refillRequests: {
          where: { status: { in: ["submitted", "under_review", "approved", "preparing", "ready_for_pickup"] } },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        notifications: {
          where: { deletedAt: null, type: { in: ["refill", "pickup", "reminder"] } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        reminders: {
          where: { status: { in: ["scheduled", "sent"] }, scheduledFor: { gte: new Date() } },
          orderBy: { scheduledFor: "asc" },
          take: 10,
        },
      },
    }),
    getAdherenceStatsForCustomer(customerId, 14),
    getAdherencePerPrescription(customerId, 14),
    getTodaysDosesForCustomer(customerId),
    prisma.refillRequest.findMany({
      where: { customerId, status: { in: ["submitted", "under_review", "approved", "preparing", "ready_for_pickup"] } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.refillRequest.findMany({
      where: { customerId, status: "ready_for_pickup" },
    }),
    prisma.reminder.findMany({
      where: { customerId, status: { in: ["scheduled", "sent"] }, scheduledFor: { gte: new Date() } },
      orderBy: { scheduledFor: "asc" },
      take: 10,
    }),
  ]);

  if (!patient) notFound();

  // Load schedule per prescription.
  const schedulesByRx = await Promise.all(
    patient.prescriptions.map(async (p) => ({
      prescriptionId: p.id,
      schedule: await getScheduleForPrescription(p.id),
    })),
  );
  const scheduleMap = new Map(schedulesByRx.map((s) => [s.prescriptionId, s.schedule]));

  return (
    <CaregiverShell
      user={user}
      title={patient.fullName}
      subtitle={`Relationship: ${link.relationship || "Caregiver"}`}
      actions={
        <Link
          href="/caregiver/patients"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft-strong)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All patients
        </Link>
      }
    >
      {/* Top stat strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card-stat p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">14-day adherence</p>
          <p
            className={`clinical-num mt-1 text-xl font-bold ${
              stats.adherenceRate === null
                ? "text-[var(--text-primary)]"
                : stats.adherenceRate >= 80
                  ? "text-[var(--status-success)]"
                  : stats.adherenceRate >= 60
                    ? "text-[var(--status-warning)]"
                    : "text-[var(--status-danger)]"
            }`}
          >
            {stats.adherenceRate !== null ? `${stats.adherenceRate}%` : "No data"}
          </p>
        </div>
        <div className="card-stat p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Doses logged (14d)</p>
          <p className="clinical-num mt-1 text-xl font-bold text-[var(--text-primary)]">{stats.totalLogged}</p>
        </div>
        <div className="card-stat p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Current streak</p>
          <p className="clinical-num mt-1 text-xl font-bold text-[var(--brand-primary)]">{stats.currentStreakDays}d</p>
        </div>
        <div className="card-stat p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Active meds</p>
          <p className="clinical-num mt-1 text-xl font-bold text-[var(--text-primary)]">{patient.prescriptions.length}</p>
        </div>
      </div>

      {/* Today's doses */}
      <section className="mt-5 card-premium p-4 sm:mt-6 sm:p-5 lg:p-6">
        <div className="mb-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
            <CalendarDays className="h-4 w-4 text-[var(--brand-primary)]" /> Today's doses
          </h2>
          {!link.canLogAdherence && (
            <span className="text-sm font-semibold text-[var(--text-tertiary)]">Read-only — patient has not granted adherence permission</span>
          )}
        </div>
        {todaysDoses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-6 text-center">
            <Check className="mx-auto h-8 w-8 text-[var(--text-tertiary)]" />
            <p className="mt-1 text-sm text-[var(--text-secondary)]">No scheduled doses for today.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {todaysDoses.map((d) => (
              <li
                key={d.scheduleId}
                className="flex min-w-0 flex-col items-stretch gap-3 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {d.medicineName}
                    {d.label ? <span className="ml-1 text-[var(--text-tertiary)]">· {d.label}</span> : null}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {d.timeOfDay}
                    {d.dosage ? ` · ${d.dosage}` : ""}
                    {d.doseLog ? ` · already logged as ${d.doseLog.status}` : ""}
                  </p>
                </div>
                {link.canLogAdherence ? (
                  <DoseConfirmButton
                    actor="caregiver"
                    customerId={customerId}
                    prescriptionId={d.prescriptionId}
                    scheduleId={d.scheduleId}
                    scheduledTime={d.timeOfDay}
                    medicineName={d.medicineName}
                    initialStatus={
                      d.doseLog?.status === "taken" || d.doseLog?.status === "missed" || d.doseLog?.status === "skipped" || d.doseLog?.status === "late"
                        ? (d.doseLog.status as "taken" | "missed" | "skipped" | "late")
                        : null
                    }
                  />
                ) : d.doseLog ? (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                    {d.doseLog.status}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-500">pending</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Medications + schedules */}
      <section className="mt-5 card-premium p-4 sm:mt-6 sm:p-5 lg:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
          <FileText className="h-4 w-4 text-[var(--brand-primary)]" /> Active medications
        </h2>
        {patient.prescriptions.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No active prescriptions on file.</p>
        ) : (
          <ul className="space-y-3">
            {patient.prescriptions.map((p) => {
              const schedule = scheduleMap.get(p.id) ?? [];
              const rxStats = perRx.find((s) => s.prescriptionId === p.id);
              return (
                <li key={p.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                  <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{p.medicineName}</p>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {p.dosage || "—"}
                        {p.refillsRemaining != null ? ` · ${p.refillsRemaining} refills left` : ""}
                        {p.nextRefillDue ? ` · due ${formatDate(p.nextRefillDue)}` : ""}
                        {p.schedule ? ` · ${p.schedule}` : ""}
                      </p>
                      {schedule.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {schedule.map((s) => (
                            <span
                              key={s.id}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-sm font-medium text-[var(--brand-primary)]"
                            >
                              <Clock className="h-2.5 w-2.5" />
                              {s.timeOfDay}
                              {s.label ? ` · ${s.label}` : ""}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:shrink-0 sm:items-end">
                      {rxStats?.adherenceRate != null && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-semibold ${
                            rxStats.adherenceRate >= 80
                              ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                              : rxStats.adherenceRate >= 60
                                ? "bg-amber-100 text-amber-700"
                                : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          <Activity className="h-2.5 w-2.5" /> {rxStats.adherenceRate}%
                        </span>
                      )}
                      {link.canRequestRefills && (p.refillsRemaining ?? 0) > 0 && (
                        <Link
                          href={`/caregiver/refills/new?customerId=${customerId}&prescriptionId=${p.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-3 py-1 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                        >
                          <Plus className="h-3 w-3" /> Request refill
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Active refills + reminders + pickups */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:grid-cols-2 lg:grid-cols-3">
        <section className="card-premium min-w-0 p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Pill className="h-4 w-4 text-[var(--brand-primary)]" /> Refill requests
          </h2>
          {refillRequests.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">None in progress.</p>
          ) : (
            <ul className="space-y-1.5">
              {refillRequests.map((r) => (
                <li key={r.id} className="rounded-lg bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm">
                  <span className="font-semibold text-[var(--text-primary)]">{r.medicineName}</span>
                  <span className="ml-2 capitalize text-[var(--text-secondary)]">{r.status.replace(/_/g, " ")}</span>
                  <span className="block text-sm text-[var(--text-tertiary)]">{formatDate(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-premium min-w-0 p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Bell className="h-4 w-4 text-[var(--brand-primary)]" /> Pickup alerts
          </h2>
          {readyPickups.length > 0 ? (
            <ul className="space-y-1.5">
              {readyPickups.map((r) => (
                <li
                  key={r.id}
                  className="rounded-lg border border-[var(--status-success)]/30 bg-[var(--status-success-soft)] px-3 py-2 text-sm text-[var(--status-success)]"
                >
                  <strong>{r.medicineName}</strong> is ready for pickup.
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">No pickups ready right now.</p>
          )}
        </section>

        <section className="card-premium min-w-0 p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Clock className="h-4 w-4 text-[var(--brand-primary)]" /> Upcoming reminders
          </h2>
          {reminders.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No upcoming reminders.</p>
          ) : (
            <ul className="space-y-1.5">
              {reminders.map((r) => (
                <li key={r.id} className="rounded-lg bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm">
                  <p className="font-medium text-[var(--text-primary)]">{r.title}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{formatDateTime(r.scheduledFor)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </CaregiverShell>
  );
}
