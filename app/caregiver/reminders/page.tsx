import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { CaregiverShell } from "@/app/components/caregiver/CaregiverShell";
import { getActiveCaregiverLinks } from "@/app/lib/services/caregiver-permissions";
import { formatDateTime, formatTimeAgo } from "@/app/lib/time";
import { Clock, Calendar } from "lucide-react";

export const metadata = { title: "Reminders" };

export default async function CaregiverRemindersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/caregiver/reminders");

  const links = await getActiveCaregiverLinks(user.id);
  const customerIds = links.map((l) => l.customerId);
  const customerNameById = new Map(links.map((l) => [l.customerId, l.customer.fullName]));

  // Fetch all reminders (upcoming + recent) for these patients.
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const reminders = customerIds.length
    ? await prisma.reminder.findMany({
        where: {
          customerId: { in: customerIds },
          scheduledFor: { gte: since },
        },
        include: { customer: { select: { fullName: true } } },
        orderBy: { scheduledFor: "desc" },
        take: 100,
      })
    : [];

  const now = new Date();
  const upcoming = reminders.filter((r) => r.scheduledFor >= now && r.status !== "cancelled");
  const past = reminders.filter((r) => r.scheduledFor < now || r.status === "cancelled");

  return (
    <CaregiverShell
      user={user}
      title="Reminders"
      subtitle="Medication, pickup, and follow-up reminders for your patients (read-only)."
    >
      {reminders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 text-center sm:p-8">
          <Clock className="mx-auto h-10 w-10 text-[var(--text-tertiary)]" />
          <p className="mt-3 font-semibold text-[var(--text-primary)]">No reminders scheduled</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Reminders will appear here as soon as the pharmacy schedules them for your patients.
          </p>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          <section className="card-premium p-4 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              <Calendar className="h-4 w-4 text-[var(--brand-primary)]" /> Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No upcoming reminders.</p>
            ) : (
              <ul className="space-y-2">
                {upcoming.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col items-stretch gap-3 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{r.title}</p>
                      {r.body && <p className="text-sm text-[var(--text-secondary)]">{r.body}</p>}
                      <p className="text-sm text-[var(--text-tertiary)]">
                        {r.customer?.fullName} · {r.type.replace(/_/g, " ")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-left sm:block sm:text-right">
                      <p className="text-sm font-semibold text-[var(--brand-primary)]">{formatDateTime(r.scheduledFor)}</p>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-sm font-semibold ${
                        r.status === "sent" ? "bg-blue-100 text-blue-700"
                        : r.status === "answered" ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                        : r.status === "escalated" ? "bg-rose-100 text-rose-700"
                        : "bg-slate-100 text-slate-700"
                      }`}>
                        {r.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card-premium p-4 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              <Clock className="h-4 w-4 text-[var(--text-tertiary)]" /> Recent ({past.length})
            </h2>
            {past.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No recent reminders.</p>
            ) : (
              <ul className="space-y-1.5">
                {past.slice(0, 30).map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col items-stretch gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-[var(--text-primary)]">{r.title}</span>
                      <span className="mt-1 block text-[var(--text-tertiary)] sm:ml-2 sm:mt-0 sm:inline">{r.customer?.fullName} · {r.type.replace(/_/g, " ")}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                      <span className="text-sm text-[var(--text-secondary)]">{formatTimeAgo(r.scheduledFor)}</span>
                      <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${
                        r.status === "answered" ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                        : r.status === "escalated" ? "bg-rose-100 text-rose-700"
                        : r.status === "sent" ? "bg-blue-100 text-blue-700"
                        : r.status === "cancelled" ? "bg-slate-100 text-slate-500"
                        : "bg-slate-100 text-slate-700"
                      }`}>
                        {r.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </CaregiverShell>
  );
}
