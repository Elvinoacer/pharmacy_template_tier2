import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Syringe } from "lucide-react";
import PageHero from "../components/PageHero";
import CtaBanner from "../components/CtaBanner";
import { EditorialReveal } from "../components/motion";
import { VaccinationHub } from "../components/vaccination/VaccinationHub";
import { platform } from "../lib/data";
import {
  getImmunizationPolicy,
  listPublicVaccines,
  listPublicHealthCampaigns,
} from "../lib/services/vaccination-service";
import { getResolvedPharmacyOrNull } from "../lib/services/pharmacy-settings";
import { VACCINE_CATALOG } from "../lib/vaccination-catalog";

export const metadata: Metadata = {
  title: "Vaccinations & Immunisation",
  description: `Pharmacy vaccinations at ${platform.name}: influenza, COVID-19, hepatitis B, Tdap, pneumococcal, travel vaccines, digital records, and immunisation information — where locally authorised.`,
  alternates: { canonical: "/vaccinations" },
};

export const dynamic = "force-dynamic";

export default async function VaccinationsPage() {
  const pharmacy = await getResolvedPharmacyOrNull().catch(() => null);

  const [vaccines, campaigns, policy] = pharmacy
    ? await Promise.all([
        listPublicVaccines().catch(() => []),
        listPublicHealthCampaigns({ activeOnly: true }).catch(() => []),
        getImmunizationPolicy().catch(() => null),
      ])
    : [VACCINE_CATALOG, [], null];

  const vaccineCards = vaccines.map((v) => ({
    id: "id" in v ? v.id : `catalog:${v.slug}`,
    slug: v.slug,
    name: v.name,
    antigen: v.antigen,
    category: v.category,
    description: v.description,
    diseasesPrevented: v.diseasesPrevented,
    priceKes: pharmacy && v.priceKes != null ? Number(v.priceKes) : null,
    pharmacyAdministered: v.pharmacyAdministered,
    bookable: pharmacy
      ? "bookable" in v && typeof v.bookable === "boolean"
        ? v.bookable
        : v.pharmacyAdministered
      : false,
    travelRelated: v.travelRelated,
    seasonLabel: v.seasonLabel,
    seriesDoses: v.seriesDoses,
  }));

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Vaccination & preventive services"
        title="Immunisation, made accessible"
        description="Book adult, seasonal, and travel vaccines with digital lot-traced records."
        crumbs={[
          { label: "Services", href: "/services" },
          { label: "Vaccinations" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={pharmacy ? `/p/${pharmacy.slug}/vaccinations/book` : "/pharmacies"}
              className="btn-primary min-h-12 px-5 text-sm"
            >
              <Syringe className="h-4 w-4" aria-hidden="true" />
              {pharmacy ? "Book a vaccination" : "Find a pharmacy to vaccinate"}
            </Link>
            <Link
              href={pharmacy ? `/p/${pharmacy.slug}/vaccinations/schedule` : "/vaccinations/schedule"}
              className="btn-ghost min-h-12 px-5 text-sm"
            >
              See walk-in days
            </Link>
          </div>
        }
      />
      <section className="px-4 pb-16 pt-8 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <EditorialReveal immediate offsetY={10}>
            <figure className="grid overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)] md:grid-cols-[1.15fr_1fr]">
              <div className="afyvia-media-plate relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:min-h-[240px]">
                <Image
                  src="/images/studio/care-preventive.webp"
                  alt="Calm preventive care still life with stethoscope, glass carafe, amber dropper, and porcelain cup"
                  fill
                  priority
                  sizes="(max-width: 767px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="flex flex-col justify-center gap-3 p-5 sm:p-8">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Certified immunisers
                </p>
                <h2
                  className="text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  Screened, consented, and recorded digitally.
                </h2>
                <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                  Every dose includes pre-vaccine screening, cold-chain lot tracking, and follow-up reminders.
                </p>
              </figcaption>
            </figure>
          </EditorialReveal>
          <VaccinationHub
            vaccines={vaccineCards}
            campaigns={campaigns.map((c) => ({
              slug: c.slug,
              title: c.title,
              theme: c.theme,
              short: c.short,
              startDate: c.startDate.toISOString(),
              endDate: c.endDate ? c.endDate.toISOString() : null,
              walkInDays: c.walkInDays,
              targetPopulation: c.targetPopulation,
              vaccinesOffered: c.vaccinesOffered,
              dosesAdministered: c.dosesAdministered,
              targetDoses: c.targetDoses,
            }))}
            policyDisclaimer={policy?.publicDisclaimer}
          />
        </div>
      </section>
      <CtaBanner
        title="Ready for your vaccine?"
        description="Walk in during open hours or book online. Screening, vaccine information, and consent are completed before every dose."
        primaryHref={pharmacy ? `/p/${pharmacy.slug}/vaccinations/book` : "/pharmacies"}
        primaryLabel={pharmacy ? "Book a vaccine" : "Choose a pharmacy"}
        secondaryHref={pharmacy ? `/p/${pharmacy.slug}/preventive` : "/preventive"}
        secondaryLabel="Preventive counselling"
      />
    </div>
  );
}
