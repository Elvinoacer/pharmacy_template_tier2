import { withPlatformBypass } from "@/app/lib/tenant-context";
import { formatDate } from "@/app/lib/time";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { getSessionUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { refillStatusMeta } from "@/app/lib/types";
import { cancelRefillAction } from "@/app/actions/portal";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { Panel, Badge, EmptyState } from "@/app/components/portal/PortalWidgets";
import { computeRefillScheduleMetrics } from "@/app/lib/services/refills";
import {
  Plus,
  Pill,
  XCircle,
  Truck,
  Store,
  Check,
} from "lucide-react";

export const metadata = { title: "My Refills" };

export default async function PortalRefillsPage() {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  await requireOnboarded();
  return withPlatformBypass(async () => {
    const [refills, activePrescriptions] = await Promise.all([
      prisma.refillRequest.findMany({
        where: { customerId: user.customerId },
        include: {
          prescriptionFill: {
            include: {
              order: {
                include: { payments: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.prescription.findMany({
        where: { customerId: user.customerId!, status: "active" },
        orderBy: [{ nextRefillDue: "asc" }, { createdAt: "desc" }],
      }),
    ]);

    const active = refills.filter((r) => !["collected", "cancelled"].includes(r.status));
    const past = refills.filter((r) => ["collected", "cancelled"].includes(r.status));

    const schedules = activePrescriptions.map((rx) => {
      const metrics = computeRefillScheduleMetrics(rx);
      const hasOpenRequest = active.some(
        (r) => r.prescriptionId === rx.id || r.medicineName.toLowerCase() === rx.medicineName.toLowerCase(),
      );
      return {
        ...rx,
        metrics,
        hasOpenRequest,
      };
    });

    const STEPS = [
      { id: "submitted", label: "Received" },
      { id: "under_review", label: "In review" },
      { id: "approved", label: "Approved" },
      { id: "preparing", label: "Preparing" },
      { id: "ready_for_pickup", label: "Ready" },
    ];

    function getStepIndex(status: string) {
      if (status === "submitted") return 0;
      if (status === "under_review") return 1;
      if (status === "approved") return 2;
      if (status === "preparing") return 3;
      return 4;
    }

    return (
      <PortalShell
        user={user}
        title="Medication refills"
        subtitle="Track upcoming due dates, active requests, and pickup or delivery."
        actions={
          <Link href="/portal/refills/new" className="btn-primary min-h-12 sm:min-h-11">
            <Plus className="h-4 w-4" aria-hidden /> Request a refill
          </Link>
        }
      >
        {/* Active Refill Schedules */}
        <Panel
          title="Upcoming refills"
          description="Your active prescriptions and estimated supply remaining."
          className="mb-6"
        >
          {schedules.length === 0 ? (
            <EmptyState
              icon={Pill}
              title="No active prescriptions on file"
              description="Once your pharmacy adds a prescription, upcoming refill dates appear here."
              action={
                <Link href="/prescription" className="btn-primary min-h-11 text-sm">
                  Upload prescription
                </Link>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {schedules.map((rx) => {
                const { metrics } = rx;
                const isDue = !rx.hasOpenRequest && metrics.daysRemaining <= 5 && metrics.daysRemaining >= 0;
                const isOverdue = !rx.hasOpenRequest && metrics.daysRemaining < 0;
                const totalDays = rx.daysSupply || 30;
                const supplyPercent = Math.max(0, Math.min(100, Math.round((metrics.daysRemaining / totalDays) * 100)));

                const cardBorder = rx.hasOpenRequest
                  ? "border-[var(--brand-primary)]/40 bg-[var(--brand-soft)]/35"
                  : isOverdue
                    ? "border-[var(--status-danger)]/40 bg-[var(--status-danger-soft)]/45"
                    : isDue
                      ? "border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)]/45"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)]";

                const statusText = rx.hasOpenRequest
                  ? "Refill in progress"
                  : metrics.daysRemaining > 0
                    ? `${metrics.daysRemaining} days left`
                    : metrics.statusLabel;

                const statusTone = rx.hasOpenRequest
                  ? "text-[var(--brand-primary)]"
                  : isOverdue
                    ? "text-[var(--status-danger)]"
                    : isDue
                      ? "text-[var(--status-warning)]"
                      : "text-[var(--brand-primary)]";

                return (
                  <article key={rx.id} className={`flex flex-col gap-3 rounded-2xl border p-4 ${cardBorder}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-bold text-[var(--text-primary)]">
                          {rx.medicineName}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {rx.dosage || "Standard regimen"}
                        </p>
                      </div>
                      <span
                        className={`clinical-num shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          (rx.refillsRemaining ?? 0) > 0
                            ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                            : "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
                        }`}
                      >
                        {rx.refillsRemaining ?? 0} left
                      </span>
                    </div>

                    {/* Supply meter */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-[var(--text-secondary)]">Supply status</span>
                        <strong className={statusTone}>{statusText}</strong>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                        <div
                          className={`h-full rounded-full ${
                            rx.hasOpenRequest
                              ? "bg-[var(--brand-primary)]"
                              : isOverdue
                                ? "bg-[var(--status-danger)]"
                                : isDue
                                  ? "bg-[var(--status-warning)]"
                                  : "bg-[var(--brand-primary)]"
                          }`}
                          style={{ width: `${isOverdue ? 100 : supplyPercent}%` }}
                        />
                      </div>
                    </div>

                    <dl className="space-y-1 text-sm text-[var(--text-secondary)]">
                      {!rx.hasOpenRequest && (
                        <div className="flex justify-between gap-2">
                          <dt>Next due</dt>
                          <dd className={`clinical-num font-semibold ${isOverdue ? "text-[var(--status-danger)]" : isDue ? "text-[var(--status-warning)]" : "text-[var(--text-primary)]"}`}>
                            {formatDate(metrics.projectedDueDate)}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-2">
                        <dt>Rx number</dt>
                        <dd className="clinical-num font-medium text-[var(--text-primary)]">
                          {rx.rxReference || "On file"}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-auto border-t border-[var(--border-subtle)] pt-3">
                      {rx.hasOpenRequest ? (
                        <Link
                          href="#active-requests"
                          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[var(--brand-primary)]/30 bg-[var(--brand-soft)] px-3 py-2 text-sm font-semibold text-[var(--brand-primary)] transition hover:opacity-90"
                        >
                          Track refill status
                        </Link>
                      ) : (
                        <Link
                          href={`/portal/refills/new?prescriptionId=${rx.id}&medicine=${encodeURIComponent(rx.medicineName)}&rx=${encodeURIComponent(rx.rxReference || "")}`}
                          className="btn-primary min-h-12 w-full justify-center text-sm sm:min-h-11"
                        >
                          {isOverdue ? "Request refill now" : "Request refill"}
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Panel>

        {/* Active Requests in Progress */}
        <div id="active-requests" className="scroll-mt-24">
          <Panel
            title="Active refill requests"
            description={`${active.length} request${active.length === 1 ? "" : "s"} in progress.`}
            className="mb-6"
          >
            {active.length === 0 ? (
              <EmptyState
                icon={Pill}
                title="No active refills in queue"
                description="When you submit a refill, you can follow every step right here."
                action={
                  <Link href="/portal/refills/new" className="btn-primary min-h-11 text-sm">
                    <Plus className="h-4 w-4" aria-hidden /> Request a refill
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {active.map((r) => {
                  const meta = refillStatusMeta(r.status);
                  const currentStepIdx = getStepIndex(r.status);
                  const order = r.prescriptionFill?.order;
                  const isDelivery = r.pickupPreference === "delivery";

                  return (
                    <article
                      key={r.id}
                      className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                            <Pill className="h-5 w-5" aria-hidden />
                          </div>
                          <div className="min-w-0">
                            <h3 className="break-words text-base font-bold text-[var(--text-primary)]">
                              {r.medicineName}
                            </h3>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--text-secondary)]">
                              <span>Submitted {formatDate(r.createdAt)}</span>
                              <span aria-hidden>·</span>
                              <span className="inline-flex items-center gap-1">
                                {isDelivery ? (
                                  <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                ) : (
                                  <Store className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                )}
                                {isDelivery ? "Home delivery" : "Branch pickup"}
                              </span>
                              {r.rxReference && (
                                <>
                                  <span aria-hidden>·</span>
                                  <span className="clinical-num">Rx {r.rxReference}</span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge className={`${meta.color} px-3 py-1 text-xs font-semibold`}>
                            {meta.label}
                          </Badge>
                          {r.status === "submitted" && (
                            <form action={cancelRefillAction}>
                              <input type="hidden" name="id" value={r.id} />
                              <button
                                type="submit"
                                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--status-danger)] transition hover:bg-[var(--status-danger-soft)]"
                                title="Cancel this refill request"
                                aria-label="Cancel refill request"
                              >
                                <XCircle className="h-4 w-4" aria-hidden />
                              </button>
                            </form>
                          )}
                        </div>
                      </div>

                      {/* Stepper tracker — calm static state indicators */}
                      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                        {STEPS.map((step, idx) => {
                          const isDone = idx < currentStepIdx;
                          const isCurrent = idx === currentStepIdx;
                          return (
                            <li
                              key={step.id}
                              className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 sm:flex-col sm:border-0 sm:bg-transparent sm:p-0 sm:text-center"
                            >
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                  isDone || isCurrent
                                    ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                                    : "border border-[var(--border-control)] bg-[var(--bg-surface)] text-[var(--text-tertiary)]"
                                } ${isCurrent ? "ring-4 ring-[var(--brand-soft)]" : ""}`}
                                aria-current={isCurrent ? "step" : undefined}
                              >
                                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden /> : idx + 1}
                              </span>
                              <span
                                className={`text-xs font-semibold leading-tight sm:text-sm ${
                                  isCurrent
                                    ? "text-[var(--brand-primary)]"
                                    : isDone
                                      ? "text-[var(--text-primary)]"
                                      : "text-[var(--text-tertiary)]"
                                }`}
                              >
                                {step.label}
                              </span>
                            </li>
                          );
                        })}
                      </ol>

                      {order && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 text-sm">
                          <div>
                            <strong className="block text-[var(--text-primary)]">Refill order ready for payment</strong>
                            <span className="clinical-num text-[var(--text-secondary)]">
                              Total: KES {Number(order.total).toLocaleString()}
                            </span>
                          </div>
                          {order.amountPaid >= order.total ? (
                            <span className="rounded-full bg-[var(--status-success-soft)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                              Paid in full
                            </span>
                          ) : (
                            <Link href="/portal/orders" className="btn-primary min-h-11 text-sm">
                              Pay with M-Pesa
                            </Link>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>

        {/* Past Refill History */}
        <Panel
          title="Refill history"
          description={`${past.length} completed or cancelled request${past.length === 1 ? "" : "s"}.`}
        >
          {past.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
              No past refill history yet.
            </p>
          ) : (
            <>
              <div className="afyvia-scroll-x hidden lg:block">
                <table className="table-premium">
                  <thead>
                    <tr>
                      <th className="afyvia-sticky-col">Medicine</th>
                      <th>Submitted</th>
                      <th>Updated</th>
                      <th>Fulfillment</th>
                      <th>Order total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {past.map((r) => {
                      const meta = refillStatusMeta(r.status);
                      const order = r.prescriptionFill?.order;
                      return (
                        <tr key={r.id}>
                          <td className="afyvia-sticky-col">
                            <p className="font-semibold text-[var(--text-primary)]">{r.medicineName}</p>
                            <p className="clinical-num text-xs text-[var(--text-tertiary)]">
                              {r.rxReference || "—"}
                            </p>
                          </td>
                          <td className="text-[var(--text-secondary)]">{formatDate(r.createdAt)}</td>
                          <td className="text-[var(--text-secondary)]">{formatDate(r.statusUpdatedAt)}</td>
                          <td className="text-[var(--text-secondary)]">
                            {r.pickupPreference === "delivery" ? "Delivery" : "Pickup"}
                          </td>
                          <td>
                            {order ? (
                              <span className="clinical-num text-sm font-semibold text-[var(--brand-primary)]">
                                KES {Number(order.total).toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-sm text-[var(--text-tertiary)]">—</span>
                            )}
                          </td>
                          <td>
                            <Badge className={`${meta.color} text-xs font-semibold`}>{meta.label}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <ul className="grid gap-3 lg:hidden" aria-label="Refill history">
                {past.map((r) => {
                  const meta = refillStatusMeta(r.status);
                  const order = r.prescriptionFill?.order;
                  return (
                    <li
                      key={r.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="break-words font-semibold text-[var(--text-primary)]">{r.medicineName}</p>
                          <p className="clinical-num text-xs text-[var(--text-tertiary)]">{r.rxReference || "—"}</p>
                        </div>
                        <Badge className={`${meta.color} shrink-0 text-xs font-semibold`}>{meta.label}</Badge>
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm text-[var(--text-secondary)]">
                        <div>
                          <dt className="text-xs font-semibold text-[var(--text-tertiary)]">Submitted</dt>
                          <dd>{formatDate(r.createdAt)}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-[var(--text-tertiary)]">Updated</dt>
                          <dd>{formatDate(r.statusUpdatedAt)}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-[var(--text-tertiary)]">Fulfillment</dt>
                          <dd>{r.pickupPreference === "delivery" ? "Delivery" : "Pickup"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-[var(--text-tertiary)]">Receipt</dt>
                          <dd className="clinical-num">
                            {order ? `KES ${Number(order.total).toLocaleString()}` : "—"}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Panel>
      </PortalShell>
    );
  });
}
