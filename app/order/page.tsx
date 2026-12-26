import { getPharmacyPaymentCapability } from "@/app/lib/platform/integrations";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/app/components/PageHero";
import { GuestOrderForm } from "@/app/components/GuestOrderForm";
import { AtmosphericCanvas, EditorialReveal, GlimmerCard } from "@/app/components/motion";
import { prisma } from "@/app/lib/db";
import { platform } from "@/app/lib/data";
import { formatPrice } from "@/app/lib/format";
import { getSessionUser } from "@/app/lib/auth";
import { ShoppingBag, ShieldCheck, Clock, BadgeCheck } from "lucide-react";
import ChoosePharmacy from "@/app/components/ChoosePharmacy";
import { loadStorefront } from "@/app/components/StorefrontGate";
import { buildPublicInventoryWhere } from "@/app/lib/services/public-medication-visibility";
import { pharmacySupportsDelivery, sellableFromInventory } from "@/app/lib/inventory-availability";

export const metadata: Metadata = {
  title: "Order OTC medication",
  description: `Reserve over-the-counter products from ${platform.name} online — no account required. We'll confirm by phone.`,
  alternates: { canonical: "/order" },
};

export const dynamic = "force-dynamic";

export default async function GuestOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ medicationId?: string; slug?: string }>;
}) {
  const sp = await searchParams;
  const pharmacy = await loadStorefront();
  if (!pharmacy) {
    const qStr = new URLSearchParams();
    if (sp.medicationId) qStr.set("medicationId", sp.medicationId);
    if (sp.slug) qStr.set("slug", sp.slug);
    const nextWithParams = `/order${qStr.toString() ? `?${qStr.toString()}` : ""}`;
    return <ChoosePharmacy next={nextWithParams} />;
  }
  const session = await getSessionUser().catch(() => null);

  const capability = await getPharmacyPaymentCapability(pharmacy.id);
  const supportsDelivery = pharmacySupportsDelivery(pharmacy);

  const preselected = sp.medicationId
    ? await prisma.pharmacyInventory.findFirst({
        where: {
          ...buildPublicInventoryWhere({
            id: sp.medicationId,
            pharmacyId: pharmacy.id,
          }),
          overTheCounter: true,
        },
        include: {
          medicationMaster: { select: { name: true } },
          reservations: {
            where: { status: "active" },
            select: { quantity: true },
          },
        },
      })
    : sp.slug
      ? await prisma.pharmacyInventory.findFirst({
          where: {
            ...buildPublicInventoryWhere({
              slug: sp.slug,
              pharmacyId: pharmacy.id,
            }),
            overTheCounter: true,
          },
          include: {
            medicationMaster: { select: { name: true } },
            reservations: {
              where: { status: "active" },
              select: { quantity: true },
            },
          },
        })
      : null;

  const otcMeds = await prisma.pharmacyInventory.findMany({
    where: {
      ...buildPublicInventoryWhere({
        pharmacyId: pharmacy.id,
        inStock: true,
      }),
      overTheCounter: true,
    },
    include: {
      medicationMaster: { select: { name: true } },
      reservations: {
        where: { status: "active" },
        select: { quantity: true },
      },
    },
    orderBy: { medicationMaster: { name: "asc" } },
    take: 40,
  });

  const list = otcMeds.filter((m) => sellableFromInventory(m) > 0);
  if (preselected && !list.some((m) => m.id === preselected.id)) {
    list.unshift(preselected);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="OTC order"
        title="Reserve over-the-counter products"
        description="Reserve live stock for pickup or delivery — no account needed."
        crumbs={[{ label: "Order OTC" }]}
      />

      <section className="relative isolate overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_0.85fr] lg:gap-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-8">
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  className="text-xl font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  Place a guest order
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  OTC only — prescription medicines need a portal refill or in-store Rx.
                  {session?.customerId ? (
                    <>
                      {" "}
                      You&apos;re signed in — orders also appear in{" "}
                      <Link
                        href={`/portal/orders/new${preselected ? `?medicationId=${preselected.id}` : ""}`}
                        className="font-semibold text-[var(--brand-primary)] underline underline-offset-2"
                      >
                        your portal
                      </Link>
                      .
                    </>
                  ) : null}
                </p>
              </div>
            </div>

            {preselected && (
              <div className="mb-5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                  Selected from catalogue
                </p>
                <p className="mt-1 font-semibold text-[var(--text-primary)]">
                  {preselected.medicationMaster.name}
                </p>
                <p className="clinical-num mt-0.5 text-sm font-bold text-[var(--brand-primary)]">
                  {formatPrice(Number(preselected.price))}
                </p>
              </div>
            )}

            <GuestOrderForm
              onlinePaymentsEnabled={capability.onlinePaymentsEnabled}
              medications={list.map((m) => ({
                id: m.id,
                name: m.medicationMaster.name,
                price: Number(m.price),
                stockQty: sellableFromInventory(m),
                slug: m.slug,
              }))}
              defaultMedicationId={preselected?.id || sp.medicationId || ""}
              isLoggedIn={Boolean(session?.customerId)}
              supportsDelivery={supportsDelivery}
              deliveryNotes={pharmacy.deliveryNotes}
              deliveryRadiusKm={pharmacy.deliveryRadiusKm}
              pharmacyId={pharmacy.id || undefined}
              pharmacySlug={pharmacy.slug || undefined}
            />
          </div>

          <aside className="space-y-4 sm:space-y-5">
            <EditorialReveal immediate offsetY={10}>
              <GlimmerCard className="overflow-hidden rounded-2xl">
                <figure className="overflow-hidden">
                  <div className="afyvia-media-plate relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src="/images/studio/story-mpesa-delivery.webp"
                      alt="Sealed matte alabaster pharmacy care parcel and smartphone on sunlit travertine"
                      fill
                      priority
                      sizes="(max-width: 1023px) 100vw, 38vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-2 px-4 py-3 text-xs font-medium text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-warm)]">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" /> Direct dispatch
                    </span>
                    <span>M-Pesa or pay at collection</span>
                  </figcaption>
                </figure>
              </GlimmerCard>
            </EditorialReveal>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <h3
                className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                <ShieldCheck className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" /> How it works
              </h3>
              <ol className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                <li className="flex gap-3">
                  <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)]">
                    1
                  </span>
                  <span>Choose an OTC product — we reserve live stock immediately.</span>
                </li>
                <li className="flex gap-3">
                  <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)]">
                    2
                  </span>
                  <span>
                    {capability.onlinePaymentsEnabled
                      ? "Pay with M-Pesa on your phone (optional) or settle at collection."
                      : "The pharmacy will confirm payment arrangements for collection or delivery."}
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="clinical-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)]">
                    3
                  </span>
                  <span>Staff dispatch when you pick up or when delivery leaves — no wasted trips.</span>
                </li>
              </ol>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-warm-soft)] p-3.5 text-xs text-[var(--text-primary)]">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-warm-icon)]" aria-hidden="true" />
                <span>
                  <strong className="text-[var(--accent-warm)]">PPB premise verified by Afyvia.</strong>{" "}
                  Orders are fulfilled directly by licensed pharmacy premises in Kenya.
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6">
              <h3
                className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                <Clock className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" /> Prefer the full portal?
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Guest reservations do not require an account. Accounts add refill history, loyalty,
                and dose reminders.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(() => {
                  const params = new URLSearchParams();
                  if (pharmacy.slug) params.set("pharmacy", pharmacy.slug);
                  if (preselected?.id || sp.medicationId) {
                    params.set("medicationId", preselected?.id || sp.medicationId || "");
                  }
                  if (preselected?.slug || sp.slug) {
                    params.set("slug", preselected?.slug || sp.slug || "");
                  }
                  const qs = params.toString();
                  const nextPath = `/order${qs ? `?${qs}` : ""}`;
                  const encodedNext = encodeURIComponent(nextPath);
                  return (
                    <>
                      <Link href={`/login?next=${encodedNext}`} className="btn-primary min-h-10 px-4 text-sm sm:min-h-11 sm:px-5">
                        Sign in
                      </Link>
                      <Link href={`/register?next=${encodedNext}`} className="btn-ghost min-h-10 w-auto px-4 text-sm sm:min-h-11 sm:px-5">
                        Register
                      </Link>
                    </>
                  );
                })()}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
