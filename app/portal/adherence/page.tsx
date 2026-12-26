import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { PortalShell } from "@/app/components/portal/PortalShell";
import {
  getAdherenceInsightsForCustomer,
  type MedAdherence,
  type WeekdayStat,
  type TimeOfDayStat,
} from "@/app/lib/services/adherence-insights";
import { getAdherenceStatsForCustomer } from "@/app/lib/services/adherence";
import { Flame, TrendingUp, Sunrise, CalendarDays, Printer } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Adherence insights" };

/** One calm brand-coloured bar per medication — no red/amber moralising. */
function MedBar({ med }: { med: MedAdherence }) {
  const pct = med.rate ?? 0;
  return (
    <li className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
          {med.medicineName}
        </p>
        <p className="clinical-num shrink-0 text-sm font-bold text-[var(--brand-primary)]">
          {med.rate == null ? "—" : `${med.rate}%`}
        </p>
      </div>
      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-[var(--text-secondary)] sm:text-sm">
        {med.adherent} of {med.logged} logged doses taken
      </p>
    </li>
  );
}

function WeekdayBars({ weekdays }: { weekdays: WeekdayStat[] }) {
  const maxRate = 100;
  return (
    <div
      className="flex items-end justify-between gap-1.5 sm:gap-3"
      role="img"
      aria-label={`Adherence by weekday: ${weekdays
        .map((d) => `${d.label} ${d.rate == null ? "no data" : d.rate + "%"} (${d.logged} logged)`)
        .join(", ")}`}
    >
      {weekdays.map((d) => (
        <div key={d.weekday} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <span className="clinical-num text-xs font-bold text-[var(--brand-primary)]">
            {d.rate == null ? "–" : `${d.rate}%`}
          </span>
          <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-[var(--bg-surface-subtle)] sm:h-28">
            {d.rate == null ? (
              <div className="h-full w-full border-b-2 border-dashed border-[var(--border-control)]" />
            ) : (
              <div
                className="w-full rounded-t-lg bg-[var(--brand-primary)] transition-[height] duration-200"
                style={{ height: `${(d.rate / maxRate) * 100}%` }}
              />
            )}
          </div>
          <span className="text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function TimeOfDayStats({ stats }: { stats: TimeOfDayStat[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {stats.map((s) => (
        <li
          key={s.bucketKey}
          className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-3 text-center"
        >
          <span className="text-sm font-semibold capitalize text-[var(--text-primary)]">{s.label}</span>
          <span className="clinical-num text-xl font-bold text-[var(--brand-primary)] sm:text-2xl">
            {s.rate == null ? "—" : `${s.rate}%`}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            {s.logged === 0 ? "No doses yet" : `${s.logged} logged`}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function PortalAdherenceInsightsPage() {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  const customerId = user.customerId;
  await requireOnboarded();

  const [insights, stats] = await Promise.all([
    getAdherenceInsightsForCustomer(customerId, 30),
    getAdherenceStatsForCustomer(customerId, 30).catch(() => null),
  ]);
  const streakDays = stats?.currentStreakDays ?? 0;
  const rate = insights.adherenceRate;

  // Ring geometry for the overall score.
  const R = 52;
  const C = 2 * Math.PI * R;
  const filled = rate == null ? 0 : (rate / 100) * C;

  return (
    <PortalShell
      user={user}
      title="Adherence insights"
      subtitle={`How your medicine-taking has gone over the last ${insights.windowDays} days.`}
      actions={
        <Link
          href="/portal/today"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] shadow-2xs transition"
        >
          <Sunrise className="h-3.5 w-3.5" />
          <span>Today&apos;s medicines</span>
        </Link>
      }
    >
      <div className="mx-auto w-full max-w-7xl min-w-0 space-y-5">
        {!insights.enoughHistory ? (
          <div className="card-premium p-6 text-center sm:p-10">
            <TrendingUp className="mx-auto h-10 w-10 text-[var(--brand-primary)]" aria-hidden />
            <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
              Not enough history yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Patterns become meaningful once you&apos;ve logged a few days of doses —
              around {5} logs. Your board is ready whenever you are.
            </p>
            <div className="mx-auto mt-6 flex w-full max-w-sm flex-col justify-center gap-2 sm:flex-row">
              <Link
                href="/portal/today"
                className="min-h-11 inline-flex items-center justify-center rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
              >
                Log today&apos;s doses
              </Link>
              <Link
                href="/portal/calendar"
                className="min-h-11 inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)]"
              >
                Open calendar
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Overall score + streak */}
            <section className="card-premium p-4 sm:p-6" aria-label="Overall adherence">
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
                <div className="relative shrink-0" role="img" aria-label={`30-day adherence ${rate}%`}>
                  <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
                    <circle cx="64" cy="64" r={R} fill="none" stroke="var(--bg-surface-subtle)" strokeWidth="11" />
                    <circle
                      cx="64"
                      cy="64"
                      r={R}
                      fill="none"
                      stroke="var(--brand-primary)"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={`${filled} ${C - filled}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="clinical-num text-3xl font-bold text-[var(--text-primary)]">
                      {rate}%
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      taken
                    </span>
                  </div>
                </div>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                    The last {insights.windowDays} days
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {insights.totalLogged} doses logged
                    {streakDays >= 2
                      ? ` · you're on a ${streakDays}-day streak of logged days`
                      : " · log today to start a streak"}
                    .
                  </p>
                  {insights.hardestTimeOfDay && (
                    <p className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm leading-relaxed text-[var(--text-primary)]">
                      <strong>{insights.hardestTimeOfDay.label} doses are your hardest</strong> —{" "}
                      {insights.hardestTimeOfDay.rate}% logged vs{" "}
                      {insights.hardestTimeOfDay.versusRate}% in the{" "}
                      {insights.hardestTimeOfDay.versusLabel}. A reminder at that time can
                      help.
                    </p>
                  )}
                  {insights.hardestWeekday && (
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {insights.hardestWeekday.label} is when you most often slip (
                      {insights.hardestWeekday.rate}% logged).
                    </p>
                  )}
                </div>
                {streakDays >= 2 && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800 sm:self-auto">
                    <Flame className="h-4 w-4" aria-hidden />
                    {streakDays}-day streak
                  </span>
                )}
              </div>
            </section>

            {/* Per-medication bars */}
            {insights.meds.length > 0 && (
              <section aria-labelledby="per-med-heading">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 id="per-med-heading" className="text-base font-bold text-[var(--text-primary)]">
                    By medicine
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                    late doses still count as taken
                  </p>
                </div>
                <ul className="grid gap-3 lg:grid-cols-2">
                  {insights.meds.map((m) => (
                    <MedBar key={m.prescriptionId} med={m} />
                  ))}
                </ul>
              </section>
            )}

            {/* Weekday pattern */}
            <section aria-labelledby="weekday-heading" className="card-premium p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id="weekday-heading" className="text-base font-bold text-[var(--text-primary)]">
                  By day of the week
                </h2>
              </div>
              <WeekdayBars weekdays={insights.weekdays} />
              <p className="mt-3 text-xs text-[var(--text-secondary)] sm:text-sm">
                Dashed bars mean no logged doses on that weekday yet.
              </p>
            </section>

            {/* Time-of-day pattern */}
            <section aria-labelledby="tod-heading" className="card-premium p-4 sm:p-6">
              <h2 id="tod-heading" className="mb-4 text-base font-bold text-[var(--text-primary)]">
                By time of day
              </h2>
              <TimeOfDayStats stats={insights.timeOfDay} />
            </section>

            {/* Pharmacist summary */}
            <section
              aria-labelledby="pharmacist-heading"
              className="rounded-3xl border-2 border-dashed border-[var(--brand-primary)]/40 bg-[var(--bg-surface-subtle)] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="pharmacist-heading" className="text-base font-bold text-[var(--text-primary)]">
                  For your pharmacist
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)]">
                  <Printer className="h-3.5 w-3.5" aria-hidden />
                  Show or print this at your next visit
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
                <li>
                  30-day adherence: <strong>{rate}%</strong> ({insights.totalLogged} doses
                  logged)
                </li>
                {insights.meds.map((m) => (
                  <li key={m.prescriptionId}>
                    {m.medicineName}: <strong>{m.rate == null ? "—" : `${m.rate}%`}</strong>{" "}
                    ({m.adherent} of {m.logged})
                  </li>
                ))}
                {insights.hardestTimeOfDay && (
                  <li>
                    Hardest time of day: <strong>{insights.hardestTimeOfDay.label}</strong> (
                    {insights.hardestTimeOfDay.rate}% logged)
                  </li>
                )}
              </ul>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/portal/today"
                  className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)]"
                >
                  <Sunrise className="h-4 w-4" aria-hidden />
                  Back to today&apos;s board
                </Link>
                <Link
                  href="/portal/calendar"
                  className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-subtle)]"
                >
                  <CalendarDays className="h-4 w-4" aria-hidden />
                  Full calendar history
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </PortalShell>
  );
}
