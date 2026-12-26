import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Phone, ShieldCheck, Store, Truck } from "lucide-react";
import DeliveryForm from "../components/DeliveryForm";
import PageHero from "../components/PageHero";
import { platform } from "../lib/data";
import StorefrontUnavailable from "@/app/components/StorefrontUnavailable";
import { getStorefrontView } from "@/app/lib/services/storefront-content";
import { listMarketplacePharmacies } from "@/app/lib/tenant";

export const metadata: Metadata = {
  title: "Delivery Information",
  description: `Enquire about medication delivery from a ${platform.name} pharmacy near you in Kenya.`,
  alternates: { canonical: "/delivery" },
};

const panelClass =
  "rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]";

const DEFAULT_DELIVERY_STEPS = [
  "Select your medicine or upload your prescription photo online.",
  "Your licensed pharmacist verifies the prescription, confirms stock, and checks safety notes.",
  "Your order is packed with tamper-evident seals and cold-chain handling when required.",
  "A rider delivers to your home, workplace, or preferred address with handover confirmation.",
];

export default async function DeliveryPage() {
  const view = await getStorefrontView().catch(() => null);
  if (view && view.status === "unavailable") {
    return <StorefrontUnavailable slug={view.slug} next="/delivery" />;
  }

  const isTenant = view?.status === "active";
  const rawPharmacies = !isTenant ? await listMarketplacePharmacies() : [];
  const pharmacies = rawPharmacies.map((p) => ({
    slug: p.slug,
    name: p.name,
    city: p.city || "Kenya",
    notes: p.tagline || "Same-day & scheduled delivery",
  }));

  const pharmacy =
    view?.status === "active"
      ? view.resolved
      : {
          name: platform.name,
          slug: null,
          phone: platform.phone,
          phoneHref: `tel:${platform.phone}`,
          deliveryNotes:
            "Reliable same-day and scheduled medication delivery from PPB-licensed neighbourhood pharmacies across Nairobi and major Kenyan towns.",
          deliveryFeeKes: 150,
          deliveryRadiusKm: 15,
        };

  const deliverySteps =
    view?.status === "active" && view.content.deliverySteps?.length
      ? view.content.deliverySteps
      : DEFAULT_DELIVERY_STEPS;

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Delivery"
        title={
          isTenant
            ? `Medication delivery from ${pharmacy.name}`
            : "Medication delivery to your door"
        }
        description={
          pharmacy.deliveryNotes ||
          "Reliable local delivery across Kenya. Send an enquiry to confirm coverage, delivery fee, and arrival timing."
        }
        crumbs={[{ label: "Delivery" }]}
      />

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl">
          {!isTenant && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 text-sm shadow-[var(--elev-1)]">
              <span className="text-[var(--text-secondary)]">
                Want delivery from your closest neighbourhood pharmacy?
              </span>
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                Find your local branch
              </Link>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
            <div className="min-w-0 space-y-5">
              {/* Strictly framed photo with opaque caption plate below */}
              <figure className={`${panelClass} overflow-hidden`}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
                  <Image
                    src="https://pub-cc07856d657b4a7197710051042b3eda.r2.dev/images/services/delivery-services.webp"
                    alt="Delivery rider preparing sealed pharmacy orders"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs sm:px-5 sm:text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <Truck
                      className="h-4 w-4 text-[var(--brand-primary)]"
                      aria-hidden="true"
                    />
                    Tamper-evident pharmacy dispatch
                  </span>
                  <span className="text-xs font-medium text-[var(--text-tertiary)]">
                    ID check on prescription handovers
                  </span>
                </figcaption>
              </figure>

              <div className={`${panelClass} p-5 sm:p-6`}>
                <h2
                  className="text-lg font-semibold text-[var(--text-primary)] sm:text-xl"
                  style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                >
                  How delivery works
                </h2>
                <ol className="mt-4 space-y-3">
                  {deliverySteps.map((step: string, index: number) => (
                    <li
                      key={step}
                      className="flex min-w-0 items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
                    >
                      <span className="clinical-num flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--brand-primary)]">
                        {index + 1}
                      </span>
                      <p className="min-w-0 pt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className={`${panelClass} space-y-4 p-5 sm:p-6`}>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pharmacy.deliveryFeeKes != null ? (
                      <>
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Estimated fee:
                        </strong>{" "}
                        from{" "}
                        <span className="clinical-num font-semibold text-[var(--text-primary)]">
                          KES {pharmacy.deliveryFeeKes.toLocaleString("en-KE")}
                        </span>
                        {pharmacy.deliveryRadiusKm
                          ? ` within ${pharmacy.deliveryRadiusKm} km`
                          : ""}
                        .
                      </>
                    ) : (
                      <>
                        <strong className="font-semibold text-[var(--text-primary)]">
                          Delivery fee:
                        </strong>{" "}
                        depends on your delivery zone. Contact the pharmacy for
                        an exact quote.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Cold-chain &amp; handover:
                    </strong>{" "}
                    Temperature-sensitive items travel in insulated packs.
                    Prescription deliveries may require recipient verification at
                    handover.
                  </p>
                </div>

                <a
                  href={pharmacy.phoneHref}
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:w-auto"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {pharmacy.phone}
                </a>
              </div>
            </div>

            <div className={`${panelClass} h-fit min-w-0 p-5 sm:p-7 lg:sticky lg:top-28`}>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                {isTenant ? "Check your area" : "Choose branch"}
              </p>
              <h2
                className="mt-2 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                {isTenant ? "Delivery enquiry" : "Select a pharmacy for delivery"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isTenant
                  ? "Tell us where you are. The pharmacy will confirm coverage, delivery cost, and timing before dispatch."
                  : "Prescription and OTC deliveries are dispatched directly by licensed community pharmacies. Select your local branch to check coverage."}
              </p>
              <div className="relative mt-6 min-w-0">
                {isTenant && pharmacy.slug ? (
                  <DeliveryForm pharmacySlug={pharmacy.slug} />
                ) : (
                  <div className="space-y-2.5">
                    {pharmacies.slice(0, 6).map((p) => (
                      <Link
                        key={p.slug}
                        href={`/p/${p.slug}/delivery`}
                        className="afyvia-focus-ring group flex min-h-14 items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)]">
                            {p.name}
                          </p>
                          <p className="truncate text-xs text-[var(--text-secondary)]">
                            {p.city} · {p.notes}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                          Enquire
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    ))}
                    <div className="pt-2">
                      <Link
                        href="/pharmacies"
                        className="afyvia-focus-ring inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                      >
                        <Store className="h-4 w-4" aria-hidden="true" />
                        View all branches in directory
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
