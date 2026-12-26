import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { getActiveCaregiverLinks } from "@/app/lib/services/caregiver-permissions";
import { getAdherenceStatsForCustomer, getAdherencePerPrescription } from "@/app/lib/services/adherence";
import { DoseConfirmButton } from "@/app/components/caregiver/DoseConfirmButton";
import { formatDate, PROJECT_LOCALE, PROJECT_TIMEZONE } from "@/app/lib/time";
import { Activity, TrendingUp, Calendar, Award, AlertTriangle, ShieldAlert, CheckCircle2, UserCheck, ArrowRight } from "lucide-react";

export const metadata = { title: "Adherence Command Center" };

export default async function CaregiverAdherencePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver/adherence");

  const links = await getActiveCaregiverLinks(user.id);

  // Fetch adherence stats & recent dose logs for each patient.
  const patientStats = await Promise.all(
    links.map(async (link) => {
      const [stats, perRx, recentLogs] = await Promise.all([
        getAdherenceStatsForCustomer(link.customerId, 14),
        getAdherencePerPrescription(link.customerId, 14),
        prisma.doseLog.findMany({
          where: { customerId: link.customerId },
          include: { prescription: { select: { medicineName: true } } },
          orderBy: { createdAt: "desc" },
          take: 6,
        }),
      ]);
      return { link, stats, perRx, recentLogs };
    })
  );

  // Aggregate command center metrics
  const totalPatients = patientStats.length;
  const ratedPatients = patientStats.filter((p) => p.stats.adherenceRate !== null);
  const avgAdherence = ratedPatients.length > 0
    ? Math.round(ratedPatients.reduce((acc, p) => acc + (p.stats.adherenceRate ?? 0), 0) / ratedPatients.length)
    : null;
  const totalMissedCount = patientStats.reduce((acc, p) => acc + p.stats.missedCount, 0);
  const patientsAtRisk = patientStats.filter(
    (p) => (p.stats.adherenceRate !== null && p.stats.adherenceRate < 75) || p.stats.missedCount > 0,
  );

  return (
    <CaregiverShell
      user={user}
      title="Adherence tracking"
      subtitle="14-day medication adherence, missed doses, and patients needing follow-up."
    >
      {patientStats.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--elev-1)] sm:p-10">
          <Activity className="mx-auto h-10 w-10 text-[var(--text-tertiary)]" aria-hidden />
          <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">No linked patients yet</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Accept a caregiver invitation from a patient to start tracking their daily medication adherence.
          </p>
        </div>
      ) : (
        <div className="space-y-5 sm:space-y-6">
          {/* Top Summary Stats */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Patients</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <UserCheck className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <p className="clinical-num mt-3 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">{totalPatients}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">Active patient accounts</p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Avg adherence</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success-soft)] text-[var(--status-success)]">
                  <TrendingUp className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <p
                className={`clinical-num mt-3 text-2xl font-bold sm:text-3xl ${
                  avgAdherence === null
                    ? "text-[var(--text-primary)]"
                    : avgAdherence >= 85
                      ? "text-[var(--status-success)]"
                      : avgAdherence >= 70
                        ? "text-[var(--status-warning)]"
                        : "text-[var(--status-danger)]"
                }`}
              >
                {avgAdherence !== null ? `${avgAdherence}%` : "No data"}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">14-day average</p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--status-danger)]">Missed doses</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                  <ShieldAlert className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <p className="clinical-num mt-3 text-2xl font-bold text-[var(--status-danger)] sm:text-3xl">{totalMissedCount}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">In the last 14 days</p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--status-warning)]">Need follow-up</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--status-warning-soft)] text-[var(--status-warning)]">
                  <AlertTriangle className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <p className="clinical-num mt-3 text-2xl font-bold text-[var(--status-warning)] sm:text-3xl">{patientsAtRisk.length}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">Patients with missed doses</p>
            </div>
          </div>

          {/* Patients At Risk Action Watchlist */}
          {patientsAtRisk.length > 0 && (
            <div className="rounded-2xl border border-[var(--status-danger)]/35 bg-[var(--status-danger-soft)] p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-[var(--status-danger)]">
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
                <h3 className="text-base font-bold">Patients needing attention</h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {patientsAtRisk.map(({ link, stats }) => (
                  <div key={link.id} className="flex flex-col items-stretch gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">{link.customer.fullName}</h4>
                      <p className="clinical-num mt-0.5 text-sm font-semibold text-[var(--status-danger)]">
                        {stats.adherenceRate !== null ? `${stats.adherenceRate}% adherence · ` : ""}
                        {stats.missedCount} missed
                      </p>
                    </div>
                    <Link
                      href={`/caregiver/patients/${link.customerId}`}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--status-danger-solid)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 sm:w-auto"
                    >
                      Review <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Per Patient Dashboard Cards */}
          <div className="space-y-6">
            {patientStats.map(({ link, stats, perRx, recentLogs }) => (
              <section key={link.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-5 lg:p-6">
                {/* Header */}
                <div className="mb-5 flex flex-col items-stretch justify-between gap-4 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-[var(--text-primary)]">{link.customer.fullName}</h2>
                      <span className="rounded-full bg-[var(--brand-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                        {link.relationship || "Caregiver"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {link.canLogAdherence
                        ? "Adherence logging enabled — you can confirm doses for this patient."
                        : "Read-only view (patient has not enabled dose logging)."}
                    </p>
                  </div>

                  <Link
                    href={`/caregiver/patients/${link.customerId}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-xl px-2 text-sm font-bold text-[var(--brand-primary)] hover:bg-[var(--bg-surface-subtle)] hover:underline sm:w-auto sm:justify-start"
                  >
                    Full Patient Profile →
                  </Link>
                </div>

                {/* Big Stat Row */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl bg-gradient-to-br from-[var(--brand-primary)]/10 to-[var(--brand-primary)]/5 p-4">
                    <p className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                      <Activity className="h-3.5 w-3.5" /> 14-Day Rate
                    </p>
                    <p className={`mt-2 text-3xl font-extrabold ${
                      stats.adherenceRate >= 80 ? "text-[var(--status-success)]" : stats.adherenceRate >= 60 ? "text-amber-700" : "text-rose-700"
                    }`}>
                      {stats.adherenceRate}%
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] p-4">
                    <p className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                      <Award className="h-3.5 w-3.5 text-[var(--brand-primary)]" /> Streak
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--brand-primary)]">{stats.currentStreakDays}d</p>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] p-4">
                    <p className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                      <Calendar className="h-3.5 w-3.5" /> Doses Logged
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">{stats.totalLogged}</p>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-surface-subtle)] p-4">
                    <p className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                      <TrendingUp className="h-3.5 w-3.5 text-rose-600" /> Missed
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-rose-700">{stats.missedCount}</p>
                  </div>
                </div>

                {/* Last 7 Days Dot Matrix */}
                <div className="mt-5">
                  <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    7-Day Visual Adherence Calendar
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
                    {stats.last7Days.map((d) => {
                      const colors: Record<string, string> = {
                        taken: "bg-[var(--status-success)] text-[var(--brand-on-primary)] shadow-xs",
                        late: "bg-amber-500 text-white shadow-xs",
                        missed: "bg-rose-500 text-white shadow-xs",
                        skipped: "bg-slate-400 text-white",
                        unknown: "bg-slate-300 text-slate-700",
                        none: "bg-slate-100 text-slate-400",
                      };
                      return (
                        <div
                          key={d.date}
                          className={`flex min-w-0 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition sm:block sm:px-2 sm:py-3 sm:text-center ${colors[d.status]}`}
                          title={`${d.date}: ${d.status}`}
                        >
                          <p className="text-sm uppercase font-semibold opacity-80">
                            {new Date(d.date + "T00:00:00Z").toLocaleDateString(PROJECT_LOCALE, {
                              weekday: "short",
                              timeZone: PROJECT_TIMEZONE,
                            })}
                          </p>
                          <p className="text-sm font-extrabold mt-0.5">
                            {new Date(d.date + "T00:00:00Z").toLocaleDateString(PROJECT_LOCALE, {
                              day: "numeric",
                              timeZone: PROJECT_TIMEZONE,
                            })}
                          </p>
                          <p className="mt-1 text-sm font-extrabold uppercase tracking-tight">
                            {d.status === "none" ? "—" : d.status}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Per Medication Breakdown */}
                <div className="mt-6">
                  <p className="mb-3 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Active Medications & Compliance Breakdown
                  </p>
                  {perRx.length === 0 ? (
                    <p className="text-sm text-[var(--text-secondary)]">No active prescriptions on file.</p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {perRx.map((rx) => (
                        <div
                          key={rx.prescriptionId}
                          className="flex flex-col items-stretch gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="font-bold text-[var(--text-primary)]">{rx.medicineName}</p>
                            <p className="text-sm text-[var(--text-secondary)]">{rx.dosage || "Standard Dose"}</p>
                          </div>

                          <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                            {rx.adherenceRate != null && (
                              <span
                                className={`rounded-full px-2.5 py-1 text-sm font-bold ${
                                  rx.adherenceRate >= 80
                                    ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                                    : rx.adherenceRate >= 60
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-rose-100 text-rose-800"
                                }`}
                              >
                                {rx.adherenceRate}%
                              </span>
                            )}
                            {link.canLogAdherence && (
                              <DoseConfirmButton
                                customerId={link.customerId}
                                prescriptionId={rx.prescriptionId}
                                medicineName={rx.medicineName}
                                actor="caregiver"
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Dose Activity Audit Trail */}
                {recentLogs.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-[var(--border-subtle)]">
                    <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Recent Dose Activity Audit Trail
                    </p>
                    <div className="space-y-1.5">
                      {recentLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-col items-stretch gap-2 rounded-xl border border-black/5 bg-[var(--bg-surface-subtle)] px-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <span className="font-bold text-[var(--text-primary)]">{log.prescription.medicineName}</span>
                            <span className="mt-1 block text-sm text-[var(--text-tertiary)] sm:ml-2 sm:mt-0 sm:inline">
                              {formatDate(log.scheduledDate)}{log.scheduledTime ? ` @ ${log.scheduledTime}` : ""}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-sm font-bold capitalize ${
                                log.status === "taken" ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                                : log.status === "late" ? "bg-amber-100 text-amber-800"
                                : log.status === "missed" ? "bg-rose-100 text-rose-800"
                                : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {log.status}
                            </span>
                            <span className="text-sm text-[var(--text-tertiary)]">
                              by {log.recordedBy}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      )}
    </CaregiverShell>
  );
}
