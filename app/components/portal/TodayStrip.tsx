import { Sunrise, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { TodayBoard as TodayBoardData } from "@/app/lib/services/dose-board";

/**
 * Today's medicines — compact dashboard strip.
 *
 * Answers the single most important daily question ("what do I take now, and
 * did I take it?") directly on the dashboard, and hands off to the full board
 * at /portal/today for logging.
 */
export function TodayStrip({ board }: { board: TodayBoardData }) {
  if (!board.hasSchedule) {
    return (
      <section className="card-premium mb-6 p-4 sm:p-5" aria-labelledby="today-strip-heading">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f4ef] text-[#0d6e5a]">
            <Sunrise className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 id="today-strip-heading" className="text-base font-bold text-[#0c1a14]">
              Today&apos;s medicines
            </h2>
            <p className="text-sm text-[#5a6b62]">
              Your daily dose board fills in once a pharmacy you use has an active
              medication plan for you.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const pct =
    board.totalDoses > 0
      ? Math.round((board.takenDoses / board.totalDoses) * 100)
      : 0;
  const nextDue = board.nextDue;

  return (
    <section className="card-premium mb-6 p-4 sm:p-5" aria-labelledby="today-strip-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f4ef] text-[#0d6e5a]">
            <Sunrise className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 id="today-strip-heading" className="text-base font-bold text-[#0c1a14]">
              Today&apos;s medicines
            </h2>
            <p className="mt-0.5 truncate text-sm font-semibold text-[#0d6e5a]">
              {board.headline}
            </p>
            <p className="text-sm text-[#5a6b62]">
              {board.takenDoses} of {board.totalDoses} doses logged
              {board.yesterdayUnlogged > 0 && !board.allClear
                ? ` · ${board.yesterdayUnlogged} from yesterday unlogged`
                : ""}
            </p>
          </div>
        </div>
        <Link
          href="/portal/today"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 self-start rounded-xl bg-[#0d6e5a] px-4 text-sm font-semibold text-white transition hover:bg-[#084c3f] sm:self-auto"
        >
          <Sunrise className="h-4 w-4" aria-hidden />
          {board.dueUnlogged > 0 ? "Log a dose" : board.allClear ? "Open board" : "Open today's board"}
        </Link>
      </div>
      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e6efe9]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={`${board.takenDoses} of ${board.totalDoses} doses logged`}
      >
        <div
          className="h-full rounded-full bg-[#0d6e5a] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {board.allClear ? (
        <p className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
          <TrendingUp className="h-4 w-4" aria-hidden />
          <Link href="/portal/adherence" className="font-bold text-[#0d6e5a] hover:underline">
            See your adherence patterns
          </Link>
        </p>
      ) : (
        nextDue && (
          <p className="mt-2.5 text-xs text-[#5a6b62] sm:text-sm">
            Next up: {nextDue.medicineName} at {nextDue.timeOfDay}
          </p>
        )
      )}
    </section>
  );
}
