import { withPlatformBypass } from "@/app/lib/tenant-context";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/app/lib/auth";
import { requireOnboarded } from "@/app/lib/require-onboarded";
import { prisma } from "@/app/lib/db";
import { PortalShell } from "@/app/components/portal/PortalShell";
import { Panel, EmptyState } from "@/app/components/portal/PortalWidgets";
import { formatDateTime } from "@/app/lib/time";
import { formatPrice } from "@/app/lib/format";
import { MpesaPayButton } from "@/app/components/portal/MpesaPayButton";
import { getPharmacyPaymentCapability } from "@/app/lib/platform/integrations";
import { ShoppingCart, Plus } from "lucide-react";

export const metadata = { title: "My orders" };

export default async function PortalOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ placed?: string; orderId?: string }>;
}) {
  const user = await getSessionUser();
  if (!user?.customerId) redirect("/login");
  await requireOnboarded();
  return withPlatformBypass(async () => {
    const sp = await searchParams;

    const orders = await prisma.order.findMany({
      where: { customerId: user.customerId },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" }, take: 3 },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const profile = await prisma.customerProfile.findUnique({
      where: { id: user.customerId! },
      select: { phone: true },
    });

    const highlight = sp.orderId || sp.placed;
    const pharmacyIds = [...new Set(orders.map((order) => order.pharmacyId))];
    const paymentReady = new Set(
      (
        await Promise.all(
          pharmacyIds.map(async (pharmacyId) => {
            const capability = await getPharmacyPaymentCapability(pharmacyId);
            return capability.onlinePaymentsEnabled ? pharmacyId : null;
          }),
        )
      ).filter((pharmacyId): pharmacyId is string => Boolean(pharmacyId)),
    );
    const placedOrder = sp.placed ? orders.find((order) => order.id === sp.placed) : null;
    const placedCanPay = placedOrder ? paymentReady.has(placedOrder.pharmacyId) : false;

    return (
      <PortalShell
        user={user}
        title="Orders & payments"
        subtitle="Over-the-counter purchases and refill payments."
        actions={
          <Link href="/medicines" className="btn-primary min-h-12 w-full justify-center text-sm sm:min-h-11 sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden /> Browse medicines
          </Link>
        }
      >
        {sp.placed && (
          <div className="mb-4 rounded-xl border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] p-4 text-sm leading-relaxed text-[var(--status-success)]">
            {placedCanPay
              ? "Order reserved — stock is held. Pay with M-Pesa below or at the counter when you collect."
              : "Order reserved — stock is held. This pharmacy will confirm collection or delivery. Pay when you collect."}
          </div>
        )}

        <Panel
          title="Your orders"
          description={`${orders.length} recent order${orders.length === 1 ? "" : "s"}`}
        >
          {orders.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="No orders yet"
              description="Buy over-the-counter medicines online, or pay here when a refill is approved by your pharmacy."
              action={
                <Link href="/medicines" className="btn-primary min-h-12 text-sm sm:min-h-11">
                  <Plus className="h-4 w-4" aria-hidden /> Browse medicines
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {orders.map((o) => {
                const isHighlight = highlight === o.id;
                const pendingPay = o.status === "pending";
                const isDispatched = Boolean(o.dispatchedAt) || o.status === "fulfilled";

                const statusPillClass =
                  o.status === "paid"
                    ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                    : o.status === "fulfilled"
                      ? "bg-[var(--status-info-soft)] text-[var(--status-info)]"
                      : o.status === "waived"
                        ? "bg-[var(--status-warning-soft)] text-[var(--status-warning)]"
                        : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]";

                return (
                  <li
                    key={o.id}
                    className={`min-w-0 rounded-2xl border p-4 ${
                      isHighlight
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]/40"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <p className="min-w-0 break-words text-base font-semibold text-[var(--text-primary)]">
                            {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                          </p>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusPillClass}`}>
                            {o.status}
                          </span>
                          {isDispatched ? (
                            <span className="rounded-full bg-[var(--status-info-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-info)]">
                              Dispatched
                            </span>
                          ) : o.status === "paid" ? (
                            <span className="rounded-full bg-[var(--status-warning-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-warning)]">
                              Ready for collection
                            </span>
                          ) : null}
                          <span className="rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--text-secondary)]">
                            {o.source}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{formatDateTime(o.createdAt)}</p>
                        {o.payments[0] && (
                          <p className="mt-1 break-words text-xs leading-relaxed text-[var(--text-tertiary)]">
                            Last payment: {o.payments[0].provider} · {o.payments[0].status}
                          </p>
                        )}
                      </div>
                      <div className="flex w-full min-w-0 flex-col items-stretch gap-3 border-t border-[var(--border-subtle)] pt-3 md:w-auto md:min-w-64 md:items-end md:border-0 md:pt-0 md:text-right">
                        <p className="clinical-num self-start text-lg font-bold text-[var(--text-primary)] md:self-auto">
                          {formatPrice(Number(o.total))}
                        </p>
                        {pendingPay && paymentReady.has(o.pharmacyId) ? (
                          <div className="w-full min-w-0 md:w-auto">
                            <MpesaPayButton
                              orderId={o.id}
                              defaultPhone={o.guestPhone || profile?.phone || ""}
                            />
                          </div>
                        ) : pendingPay ? (
                          <p className="w-full text-sm leading-relaxed text-[var(--text-secondary)] md:max-w-52">
                            Pay at collection. The pharmacy will confirm your visit.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </PortalShell>
    );
  });
}
