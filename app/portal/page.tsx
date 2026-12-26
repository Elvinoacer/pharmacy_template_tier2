import PortalNextSteps from "@/app/components/portal/PortalNextSteps";
import { formatDateTime, formatDate } from "@/app/lib/time";
import Link from "next/link";
import { getSessionUser } from "@/app/lib/auth";
import { getCustomerDashboard } from "@/app/lib/services/crm";
import { refillStatusMeta } from "@/app/lib/types";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { StatCard, Panel, Badge, EmptyState } from "@/app/components/portal/PortalWidgets";
import { redirect } from "next/navigation";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import {
  getRefillRadarForCustomer,
  RISK_META,
  isActionable,
  type RadarItem,
} from "@/app/lib/services/refill-radar";
import { getTodayDoseBoard } from "@/app/lib/services/dose-board";
import { TodayStrip } from "@/app/components/portal/TodayStrip";

import {
  FileText,
  Pill,
  Award,
  CalendarClock,
  Plus,
  ArrowRight,
  Bell,
  Activity,
  CheckCircle2,
  Clock,
} from "lucide-react";

export const metadata = { title: "My dashboard" };

export default async function PortalDashboardPage() {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  await requireOnboarded();

  const data = await getCustomerDashboard(user.customerId);
  const [radar, board] = await Promise.all([
    getRefillRadarForCustomer(user.customerId),
    getTodayDoseBoard(user.customerId),
  ]);
  const radarItems = radar.items.filter(isActionable);
  const activeRefills = data.refills.filter(
    (r) => !["collected", "cancelled"].includes(r.status),
  ).length;
  const readyForPickup = data.refills.filter((r) => r.status === "ready_for_pickup").length;
  const firstName = data.profile?.fullName?.split(" ")[0] || "there";

  return (
    <PortalShell
      user={user}
      title={`Hello, ${firstName}`}
      subtitle="Prescriptions, refills, and care updates in one view."
      actions={
        <Link href="/portal/refills/new" className="btn-primary min-h-12 sm:min-h-11">
          <Plus className="h-4 w-4" aria-hidden /> Request refill
        </Link>
      }
    >
      <div className="mx-auto w-full max-w-[1280px] min-w-0">
        {/* Emergency guidance — calm, high-contrast, always reachable */}
        <p className="mb-5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-xl border border-[var(--status-danger)]/30 bg-[var(--status-danger-soft)] px-3 py-2.5 text-center text-xs text-[var(--status-danger)] sm:text-sm">
          <Activity className="h-4 w-4 shrink-0" aria-hidden />
          <span>
            Medical emergency? Call <a href="tel:999" className="font-bold underline">999</a> or{" "}
            <a href="tel:112" className="font-bold underline">112</a> · Poison info:{" "}
            <a href="tel:0800723253" className="font-bold underline">0800 723 253</a>
          </span>
        </p>

        {/* Action-required alert when a refill is ready for collection */}
        {readyForPickup > 0 && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--status-success)]">
                {readyForPickup} refill{readyForPickup === 1 ? "" : "s"} ready for collection
              </p>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                View your refill status for pickup or delivery details.
              </p>
            </div>
            <Link
              href="/portal/refills"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--status-success)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:opacity-95"
            >
              View refills <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        )}

        <TodayStrip board={board} />

        {/* Refill Radar — proactive days-of-supply warnings */}
        {radarItems.length > 0 && (
          <section className="card-premium mb-6 p-4 sm:p-5" aria-labelledby="refill-radar-heading">
            <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 id="refill-radar-heading" className="text-base font-bold text-[var(--text-primary)]">
                  Refills due soon
                </h2>
                <p className="mt-0.5 text-sm font-medium text-[var(--brand-primary)]">{radar.headline}</p>
              </div>
              <Link
                href="/portal/trip?auto=1"
                className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:w-auto"
              >
                <Pill className="h-4 w-4" aria-hidden /> Plan one trip
              </Link>
            </div>
            <ul className="grid gap-2.5 lg:grid-cols-2">
              {radarItems.map((item: RadarItem) => {
                const meta = RISK_META[item.risk];
                const days =
                  item.daysRemaining == null
                    ? null
                    : item.daysRemaining <= 0
                      ? "Likely finished"
                      : item.daysRemaining === 1
                        ? "1 day left"
                        : `${item.daysRemaining} days left`;
                return (
                  <li
                    key={item.prescriptionId}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.medicineName}
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                        {days ? `${days} · ${meta.label}` : meta.label} — {item.note}
                      </p>
                    </div>
                    <Link
                      href={`/portal/refills/new?prescriptionId=${item.prescriptionId}`}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-soft)]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden /> Request refill
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Clickable KPI summary row */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <Link href="/portal/prescriptions" className="block rounded-2xl transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <StatCard
              label="Active prescriptions"
              value={data.prescriptions.length}
              hint={`${data.prescriptions.filter((p) => p.status === "active").length} active`}
              icon={FileText}
              accent="brand"
            />
          </Link>
          <Link href="/portal/refills" className="block rounded-2xl transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <StatCard
              label="Open refills"
              value={activeRefills}
              hint={readyForPickup > 0 ? `${readyForPickup} ready for pickup` : "None ready yet"}
              icon={Pill}
              accent="info"
            />
          </Link>
          <Link href="/portal/loyalty" className="block rounded-2xl transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <StatCard
              label="Loyalty points"
              value={data.loyalty?.points ?? 0}
              hint={data.loyalty ? `${data.loyalty.tier} tier` : "Earned on refills"}
              icon={Award}
              accent="accent"
            />
          </Link>
          <Link href="/portal/calendar" className="block rounded-2xl transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">
            <StatCard
              label="Reminders"
              value={data.reminders.length}
              hint={
                data.reminders[0]?.scheduledFor
                  ? `Next: ${formatDate(data.reminders[0].scheduledFor)}`
                  : "None scheduled"
              }
              icon={CalendarClock}
              accent="neutral"
            />
          </Link>
        </div>

        <PortalNextSteps readyForPickup={readyForPickup} />

        {/* Two-column main grid */}
        <div className="grid min-w-0 gap-4 sm:gap-6 md:grid-cols-2">
          {/* Active prescriptions */}
          <Panel
            title="Active prescriptions"
            description="Refills available on your current list"
            action={
              <Link
                href="/portal/prescriptions"
                className="inline-flex min-h-11 items-center gap-1 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            }
          >
            {data.prescriptions.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No prescriptions on file"
                description="Upload a prescription or ask your pharmacy to add one so you can track refills here."
                action={
                  <Link href="/prescription" className="btn-primary min-h-11 text-sm">
                    Upload prescription
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {data.prescriptions.slice(0, 4).map((p) => (
                  <li
                    key={p.id}
                    className="flex min-w-0 flex-col items-stretch gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 transition hover:border-[var(--brand-primary)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--text-primary)]">{p.medicineName}</p>
                      <p className="mt-0.5 break-words text-sm text-[var(--text-secondary)]">
                        {p.rxReference || "No reference"} ·{" "}
                        <span className="clinical-num">{p.refillsRemaining ?? 0}</span> refills left
                      </p>
                    </div>
                    <Link
                      href={`/portal/refills/new?prescriptionId=${p.id}&medicine=${encodeURIComponent(p.medicineName)}&rx=${encodeURIComponent(p.rxReference || "")}`}
                      className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition hover:bg-[var(--brand-primary-hover)] sm:w-auto"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden /> Refill
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Recent refill requests */}
          <Panel
            title="Recent refill requests"
            description="Your last 5 submitted requests"
            action={
              <Link
                href="/portal/refills/new"
                className="inline-flex min-h-11 items-center gap-1 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
              >
                New request <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            }
          >
            {data.refills.length === 0 ? (
              <EmptyState
                icon={Pill}
                title="No refill requests yet"
                description="Submit a refill request and your pharmacy will prepare it for pickup or delivery."
                action={
                  <Link href="/portal/refills/new" className="btn-primary min-h-11 text-sm">
                    <Plus className="h-4 w-4" aria-hidden /> Request a refill
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {data.refills.slice(0, 5).map((r) => {
                  const meta = refillStatusMeta(r.status);
                  return (
                    <li
                      key={r.id}
                      className="flex min-w-0 flex-col items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition hover:border-[var(--brand-primary)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-[var(--text-primary)]">{r.medicineName}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          {formatDate(r.createdAt)}
                        </p>
                      </div>
                      <Badge className={`${meta.color} px-3 py-1 text-xs font-semibold`}>{meta.label}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Notifications */}
          <Panel
            title="Notifications"
            description="Updates from your pharmacy team"
            action={
              <Link
                href="/portal/messages"
                className="inline-flex min-h-11 items-center gap-1 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            }
          >
            {data.notifications.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="You're all caught up"
                description="New refill updates and pharmacist replies will land here."
              />
            ) : (
              <ul className="space-y-3">
                {data.notifications.map((n) => (
                  <li key={n.id}>
                    <Link
                      href="/portal/messages"
                      className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 transition hover:border-[var(--brand-primary)]"
                    >
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                        <Bell className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{n.title}</p>
                        <p className="mt-0.5 break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                          {n.body}
                        </p>
                        <p className="mt-1.5 text-xs text-[var(--text-tertiary)]">
                          {formatDateTime(n.createdAt)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Activity timeline */}
          <Panel
            title="Recent activity"
            description="Updates on your account"
          >
            {data.timeline.length === 0 ? (
              <EmptyState icon={Activity} title="No activity yet" />
            ) : (
              <ol className="relative space-y-4 pl-4">
                <span className="absolute bottom-1 left-2 top-1 w-px bg-[var(--border-subtle)]" aria-hidden />
                {data.timeline.slice(0, 8).map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-2 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-primary)] ring-4 ring-[var(--bg-surface)]">
                      <CheckCircle2 className="h-3 w-3 text-[var(--brand-on-primary)]" aria-hidden />
                    </span>
                    <div className="ml-4">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{e.title}</p>
                      {e.description && (
                        <p className="mt-0.5 break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                          {e.description}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                        {formatDateTime(e.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>
    </PortalShell>
  );
}
