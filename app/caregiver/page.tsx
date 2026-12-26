import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { formatDate, formatDateTime, formatTime } from "@/app/lib/time";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { DoseConfirmButton } from "@/app/components/caregiver/DoseConfirmButton";
import { getAdherenceStatsForCustomer, getAdherencePerPrescription } from "@/app/lib/services/adherence";
import { getTodaysDosesForCustomer } from "@/app/lib/services/medication-schedule";
import {
  HeartHandshake,
  Pill,
  Bell,
  Activity,
  FileText,
  Plus,
  User,
  Clock,
  Check,
  X,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

export const metadata = { title: "Caregiver dashboard" };

/**
 * Caregiver dashboard. Shows:
 *   - Patients the caregiver supports (with quick stats)
 *   - Today's dose checklist across all patients
 *   - Active refill requests for linked patients
 *   - Pickup-ready notifications
 *   - Adherence summary tile per patient
 *
 * Caregivers have NO access to customer profile editing, CRM, loyalty, campaigns,
 * or admin functions. They can only:
 *   - View patients + their medications
 *   - Request refills (if canRequestRefills = true)
 *   - Log adherence (if canLogAdherence = true)
 *   - Receive pickup notifications (if canReceivePickupNotifications = true)
 *   - View medication reminders + adherence summary (always read-only)
 */
export default async function CaregiverPortalPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver");

  // Find active caregiver links for this user.
  const links = await prisma.caregiver.findMany({
    where: {
      caregiverUserId: user.id,
      status: "active",
    },
    include: {
      customer: {
        include: {
          prescriptions: {
            where: { status: "active" },
            orderBy: { medicineName: "asc" },
            take: 30,
          },
          refillRequests: {
            where: { status: { in: ["submitted", "under_review", "approved", "preparing", "ready_for_pickup"] } },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
          notifications: {
            where: { deletedAt: null, type: { in: ["refill", "pickup", "reminder"] } },
            orderBy: { createdAt: "desc" },
            take: 8,
          },
          reminders: {
            where: {
              status: { in: ["scheduled", "sent"] },
              scheduledFor: { gte: new Date() },
            },
            orderBy: { scheduledFor: "asc" },
            take: 5,
          },
        },
      },
    },
  });

  if (links.length === 0 && user.role !== "caregiver") {
    if (user.role === "customer" || user.customerId) redirect("/portal");
    redirect("/admin");
  }

  // Fetch adherence stats + today's doses for each linked patient in parallel.
  const patientData = await Promise.all(
    links.map(async (link) => {
      const [stats, perRx, todaysDoses] = await Promise.all([
        getAdherenceStatsForCustomer(link.customerId, 14),
        getAdherencePerPrescription(link.customerId, 14),
        getTodaysDosesForCustomer(link.customerId),
      ]);
      return { link, stats, perRx, todaysDoses };
    }),
  );

  // Aggregate metrics across all patients.
  const totalPatients = links.length;
  const totalOpenRefills = links.reduce(
    (sum, l) => sum + l.customer.refillRequests.filter((r) => r.status !== "ready_for_pickup").length,
    0,
  );
  const totalReadyPickups = links.reduce(
    (sum, l) => sum + l.customer.refillRequests.filter((r) => r.status === "ready_for_pickup").length,
    0,
  );
  const totalDosesToday = patientData.reduce(
    (sum, p) => sum + p.todaysDoses.length,
    0,
  );
  const totalDosesPendingToday = patientData.reduce(
    (sum, p) => sum + p.todaysDoses.filter((d) => !d.doseLog).length,
    0,
  );

  return (
    <CaregiverShell
      user={user}
      title="Caregiver dashboard"
      subtitle="Medications, refills, and dose logs for linked patients."
    >
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <StatCardLink
          href="/caregiver/patients"
          icon={User}
          label="Patients supported"
          value={totalPatients}
          accent="brand"
        />
        <StatCardLink
          href="/caregiver/refills"
          icon={Pill}
          label="Open refill requests"
          value={totalOpenRefills}
          accent="info"
        />
        <StatCardLink
          href="/caregiver/notifications"
          icon={Bell}
          label="Ready for pickup"
          value={totalReadyPickups}
          accent="accent"
        />
        <StatCardLink
          href="/caregiver/adherence"
          icon={Activity}
          label="Doses pending today"
          value={
            totalDosesToday === 0
              ? "None due"
              : totalDosesPendingToday === 0
                ? "All logged"
                : `${totalDosesPendingToday} of ${totalDosesToday}`
          }
          accent="neutral"
        />
      </div>

      {/* Today's dose checklist (across all patients) */}
      <section className="mt-5 card-premium p-4 sm:mt-6 sm:p-5 lg:p-6">
        <div className="mb-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
              <CalendarDays className="h-4 w-4 text-[var(--brand-primary)]" /> Today's dose checklist
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              Log taken or missed doses when permitted by the patient.
            </p>
          </div>
          <Link
            href="/caregiver/adherence"
            className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:underline"
          >
            View adherence →
          </Link>
        </div>

        {totalDosesToday === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-6 text-center">
            <Check className="mx-auto h-8 w-8 text-[var(--text-tertiary)]" />
            <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">No doses scheduled today</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
              Scheduled patient doses appear here automatically.
            </p>
            <Link
              href="/caregiver/adherence"
              className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              View adherence history
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {patientData.map(({ link, todaysDoses }) => (
              <div key={link.id} className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 sm:p-4">
                <div className="mb-3 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{link.customer.fullName}</p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {link.relationship || "Caregiver"}
                      {!link.canLogAdherence && " · Read-only"}
                    </p>
                  </div>
                  <Link
                    href={`/caregiver/patients/${link.customerId}`}
                    className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:underline"
                  >
                    View patient →
                  </Link>
                </div>
                <ul className="space-y-1.5">
                  {todaysDoses.map((d) => (
                    <li
                      key={d.scheduleId}
                      className="flex min-w-0 flex-col items-stretch gap-3 rounded-xl bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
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
                      {link.canLogAdherence && (
                        <DoseConfirmButton
                          actor="caregiver"
                          customerId={link.customerId}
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
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Patients list with adherence + medications */}
      <section className="mt-6 space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Patients you support</h2>
        {patientData.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 text-center sm:p-8">
            <User className="mx-auto h-10 w-10 text-[var(--text-tertiary)]" />
            <p className="mt-3 font-semibold text-[var(--text-primary)]">No linked patients yet</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Accept a caregiver invitation link from a patient to get started.
            </p>
          </div>
        ) : (
          patientData.map(({ link, stats, perRx }) => {
            const patient = link.customer;
            const readyPickups = patient.refillRequests.filter((r) => r.status === "ready_for_pickup");

            return (
              <section
                key={link.id}
                className="card-premium min-w-0 p-4 sm:p-5 lg:p-6"
              >
                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{patient.fullName}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Relationship: {link.relationship || "Caregiver"}
                      {link.canRequestRefills ? " · Can request refills" : ""}
                      {link.canLogAdherence ? " · Can log adherence" : ""}
                      {link.canReceivePickupNotifications ? " · Pickup alerts on" : ""}
                    </p>
                  </div>
                  <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    {stats.adherenceRate !== null && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${
                          stats.adherenceRate >= 80
                            ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                            : stats.adherenceRate >= 60
                              ? "bg-amber-100 text-amber-700"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        <Activity className="h-3 w-3" /> {stats.adherenceRate}% adherence
                      </span>
                    )}
                    <Link
                      href={`/caregiver/patients/${patient.id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft-strong)]"
                    >
                      View patient →
                    </Link>
                  </div>
                </div>

                {/* Adherence mini-stats */}
                <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                  <div className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">14-day rate</p>
                    <p className="clinical-num mt-0.5 text-base font-bold text-[var(--text-primary)]">
                      {stats.adherenceRate !== null ? `${stats.adherenceRate}%` : "No data"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Taken</p>
                    <p className="clinical-num mt-0.5 text-base font-bold text-[var(--status-success)]">{stats.takenCount}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Missed</p>
                    <p className="clinical-num mt-0.5 text-base font-bold text-[var(--status-danger)]">{stats.missedCount}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Streak</p>
                    <p className="clinical-num mt-0.5 text-base font-bold text-[var(--brand-primary)]">{stats.currentStreakDays}d</p>
                  </div>
                </div>

                {/* Last 7 days mini-calendar */}
                <div className="mt-3 flex gap-1">
                  {stats.last7Days.map((d) => {
                    const colors: Record<string, string> = {
                      taken: "bg-[var(--status-success)]",
                      late: "bg-orange-400",
                      missed: "bg-rose-500",
                      skipped: "bg-amber-400",
                      unknown: "bg-slate-400",
                      none: "bg-slate-200",
                    };
                    return (
                      <div
                        key={d.date}
                        title={`${d.date}: ${d.status}`}
                        className={`h-2 flex-1 rounded-full ${colors[d.status]}`}
                      />
                    );
                  })}
                </div>

                {/* Prescriptions */}
                <div className="mt-5">
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                    <FileText className="h-3 w-3" /> Active medications
                  </p>
                  {patient.prescriptions.length === 0 ? (
                    <p className="text-sm text-[var(--text-secondary)]">No active prescriptions on file.</p>
                  ) : (
                    <ul className="space-y-2">
                      {patient.prescriptions.map((p) => (
                        <li
                          key={p.id}
                          className="flex min-w-0 flex-col items-stretch gap-3 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{p.medicineName}</p>
                            <p className="text-sm text-[var(--text-secondary)]">
                              {p.dosage || "—"} · {p.refillsRemaining ?? 0} refills left
                              {p.nextRefillDue ? ` · due ${formatDate(p.nextRefillDue)}` : ""}
                            </p>
                          </div>
                          {link.canRequestRefills && (p.refillsRemaining ?? 0) > 0 && (
                            <Link
                              href={`/caregiver/refills/new?customerId=${patient.id}&prescriptionId=${p.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-3 py-1 text-sm font-semibold text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                            >
                              <Plus className="h-3 w-3" /> Request refill
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Active refills + pickup notifications */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                      <Pill className="h-3 w-3" /> Open refill requests
                    </p>
                    {patient.refillRequests.length === 0 ? (
                      <p className="text-sm text-[var(--text-secondary)]">None in progress.</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {patient.refillRequests.map((r) => (
                          <li key={r.id} className="rounded-lg bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm">
                            <span className="font-semibold text-[var(--text-primary)]">{r.medicineName}</span>
                            <span className="ml-2 capitalize text-[var(--text-secondary)]">
                              {r.status.replace(/_/g, " ")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                      <Bell className="h-3 w-3" /> Pickup notifications
                    </p>
                    {readyPickups.length > 0 ? (
                      <ul className="space-y-1.5">
                        {readyPickups.map((r) => (
                          <li
                            key={r.id}
                            className="rounded-lg border border-[var(--status-success)]/30 bg-[var(--status-success-soft)] px-3 py-2 text-sm text-[var(--status-success)]"
                          >
                            <strong>{r.medicineName}</strong> is ready for pickup
                          </li>
                        ))}
                      </ul>
                    ) : patient.notifications.length > 0 ? (
                      <ul className="space-y-1.5">
                        {patient.notifications.slice(0, 4).map((n) => (
                          <li key={n.id} className="rounded-lg bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)]">
                            {n.title}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-[var(--text-secondary)]">No pickup alerts right now.</p>
                    )}
                  </div>
                </div>

                {/* Upcoming reminders */}
                {patient.reminders.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                      <Clock className="h-3 w-3" /> Upcoming reminders
                    </p>
                    <ul className="space-y-1.5">
                      {patient.reminders.map((r) => (
                        <li key={r.id} className="flex items-center justify-between rounded-lg bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm">
                          <span className="font-medium text-[var(--text-primary)]">{r.title}</span>
                          <span className="text-[var(--text-secondary)]">{formatDateTime(r.scheduledFor)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })
        )}
      </section>
    </CaregiverShell>
  );
}

function StatCardLink({
  href,
  icon: Icon,
  label,
  value,
  accent,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  accent?: "brand" | "accent" | "info" | "neutral";
}) {
  const accentClass =
    accent === "accent"
      ? "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
      : accent === "info"
        ? "bg-[var(--status-info-soft)] text-[var(--status-info)]"
        : accent === "neutral"
          ? "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
          : "bg-[var(--brand-soft)] text-[var(--brand-primary)]";

  return (
    <Link href={href} className="card-stat block min-h-12 p-4 transition hover:border-[var(--brand-primary)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{label}</p>
          <p className="clinical-num mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">{value}</p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClass}`} aria-hidden="true">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Link>
  );
}
