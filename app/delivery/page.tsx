import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Phone, ShieldCheck, Store, Truck } from "lucide-react";
import {
  AtmosphericCanvas,
  EditorialReveal,
  GlimmerCard,
  ScrollProgressRail,
  SculptedStage3D,
} from "@/app/components/motion";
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
  "Choose a medicine or upload your prescription photo.",
  "A licensed pharmacist verifies stock and safety notes.",
  "Orders leave sealed, with cold-chain handling when needed.",
  "Rider delivers with recipient confirmation at handover.",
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
            "Same-day and scheduled delivery from PPB-licensed Kenyan pharmacies.",
          deliveryFeeKes: 150,
          deliveryRadiusKm: 15,
        };

  const deliverySteps =
    view?.status === "active" && view.content.deliverySteps?.length
      ? view.content.deliverySteps
      : DEFAULT_DELIVERY_STEPS;

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
        <PageHero
          eyebrow="Delivery"
          title={
            isTenant
              ? `Medication delivery from ${pharmacy.name}`
              : "Medication delivery to your door"
          }
          description={
            pharmacy.deliveryNotes ||
            "Same-day local delivery from licensed branches across Kenya."
          }
          crumbs={[{ label: "Delivery" }]}
        />

        <section className="px-4 pb-10 sm:px-6 sm:pb-16">
          <div className="mx-auto w-full max-w-6xl">
            {!isTenant && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2.5 border-y border-[var(--border-subtle)] py-3 text-sm sm:mb-8 sm:py-3.5">
                <span className="text-[var(--text-secondary)]">
                  Looking for delivery from your closest neighbourhood branch?
                </span>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Find your local branch
                </Link>
              </div>
            )}

            <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
              <div className="min-w-0 space-y-5 sm:space-y-6">
                {/* Bespoke studio parcel photography */}
                <figure>
                  <SculptedStage3D
                    float={false}
                    vignette
                    innerClassName="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)] sm:aspect-[4/3]"
                  >
                    <Image
                      src="/images/studio/story-mpesa-delivery.webp"
                      alt="Sealed alabaster pharmacy care parcel with midnight-sapphire band and terracotta wax seal on sunlit travertine"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  </SculptedStage3D>
                  <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--text-tertiary)] sm:mt-3">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Truck
                        className="h-3.5 w-3.5 text-[var(--accent-warm-icon)]"
                        aria-hidden="true"
                      />
                      Tamper-evident pharmacy dispatch
                    </span>
                    <span>ID check on prescription handovers</span>
                  </figcaption>
                </figure>

                <EditorialReveal>
                  <GlimmerCard>
                    <div className="p-4 sm:p-7">
                      <h2
                        className="text-xl font-medium text-[var(--text-primary)]"
                        style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                      >
                        How delivery works
                      </h2>
                      <ol className="mt-4 divide-y divide-[var(--border-subtle)] sm:mt-5">
                        {deliverySteps.map((step: string, index: number) => (
                          <li
                            key={step}
                            className="flex min-w-0 items-start gap-3 py-3 first:pt-0 last:pb-0 sm:gap-3.5 sm:py-3.5"
                          >
                            <span className="clinical-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface-subtle)] text-xs font-semibold text-[var(--brand-primary)]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <p className="min-w-0 pt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                              {step}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </GlimmerCard>
                </EditorialReveal>

                <EditorialReveal delay={60} className={`${panelClass} space-y-4 p-4 sm:p-6`}>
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
                          depends on your zone. Contact the branch for a quote.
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
                      Insulated packs for temperature-sensitive items.
                    </p>
                  </div>

                  <a
                    href={pharmacy.phoneHref}
                    className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call {pharmacy.phone}
                  </a>
                </EditorialReveal>
              </div>

              <GlimmerCard featured className="h-fit min-w-0 lg:sticky lg:top-28">
                <div className="p-4 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                    {isTenant ? "Check your area" : "Choose branch"}
                  </p>
                  <h2
                    className="mt-1.5 text-xl font-medium text-[var(--text-primary)] sm:mt-2 sm:text-2xl"
                    style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                  >
                    {isTenant ? "Delivery enquiry" : "Select a pharmacy for delivery"}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {isTenant
                      ? "Share your location to confirm coverage, fee, and timing."
                      : "Orders are dispatched directly by licensed neighbourhood branches."}
                  </p>
                  <div className="relative mt-5 min-w-0">
                    {isTenant && pharmacy.slug ? (
                      <DeliveryForm pharmacySlug={pharmacy.slug} />
                    ) : (
                      <div className="space-y-2">
                        {pharmacies.slice(0, 6).map((p) => (
                          <Link
                            key={p.slug}
                            href={`/p/${p.slug}/delivery`}
                            className="afyvia-focus-ring group flex min-h-13 items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:p-3.5"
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
                        <div className="pt-1.5">
                          <Link
                            href="/pharmacies"
                            className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                          >
                            <Store className="h-4 w-4" aria-hidden="true" />
                            View all branches
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </GlimmerCard>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
