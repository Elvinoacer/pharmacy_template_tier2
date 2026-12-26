import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { getTodayDoseBoard } from "@/app/lib/services/dose-board";
import { getAdherenceStatsForCustomer } from "@/app/lib/services/adherence";
import { TodayBoard } from "@/app/components/portal/TodayBoard";
import { Calendar } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Today's medicines" };

export default async function PortalTodayPage() {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  const customerId = user.customerId;
  await requireOnboarded();

  const [board, stats] = await Promise.all([
    getTodayDoseBoard(customerId),
    getAdherenceStatsForCustomer(customerId, 30).catch(() => null),
  ]);
  const streakDays = stats?.currentStreakDays ?? 0;

  return (
    <PortalShell
      user={user}
      title="Today's medicines"
      subtitle="Your doses for today, grouped by time of day. Log each one with a tap."
      actions={
        <Link
          href="/portal/calendar"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] shadow-2xs transition"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>Calendar</span>
        </Link>
      }
    >
      <div className="mx-auto w-full max-w-7xl min-w-0">
        <TodayBoard initial={board} streakDays={streakDays} />
      </div>
    </PortalShell>
  );
}
