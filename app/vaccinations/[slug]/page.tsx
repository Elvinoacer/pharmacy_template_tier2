import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "../../components/PageHero";
import CtaBanner from "../../components/CtaBanner";
import { getPublicVaccineBySlug } from "../../lib/services/vaccination-service";
import { getResolvedPharmacyOrNull } from "../../lib/services/pharmacy-settings";
import {
  VACCINE_CATALOG,
  VACCINE_CATEGORY_LABELS,
  type VaccineCategory,
} from "../../lib/vaccination-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vaccine = VACCINE_CATALOG.find((item) => item.slug === slug);
  if (!vaccine) {
    return {
      title: "Vaccine information not found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${vaccine.name} — Vaccine information in Kenya`;
  return {
    title,
    description: vaccine.visSummary,
    alternates: { canonical: `/vaccinations/${vaccine.slug}` },
    openGraph: {
      title,
      description: vaccine.visSummary,
      url: `/vaccinations/${vaccine.slug}`,
    },
  };
}

export default async function VaccineInfoPage({ params }: Props) {
  const { slug } = await params;
  const catalogVaccine = VACCINE_CATALOG.find((item) => item.slug === slug);
  if (!catalogVaccine) notFound();

  const pharmacy = await getResolvedPharmacyOrNull().catch(() => null);
  const tenantVaccine = pharmacy
    ? await getPublicVaccineBySlug(slug).catch(() => null)
    : null;
  const v = tenantVaccine ?? catalogVaccine;
  const base = pharmacy ? `/p/${pharmacy.slug}` : "";
  const bookable = tenantVaccine
    ? tenantVaccine.bookable
    : catalogVaccine.pharmacyAdministered;
  const price = v.priceKes != null ? Number(v.priceKes) : null;

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Vaccine information sheet"
        title={v.name}
        description={v.visSummary}
        crumbs={[
          { label: "Vaccinations", href: pharmacy ? `${base}/vaccinations` : "/vaccinations" },
          { label: v.name },
        ]}
      />
      <section className="px-4 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto grid max-w-6xl gap-5 sm:gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <article className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:space-y-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
              {VACCINE_CATEGORY_LABELS[v.category as VaccineCategory] || v.category}
              {v.travelRelated ? " · Travel" : ""}
              {v.seasonLabel ? ` · ${v.seasonLabel}` : ""}
            </p>
            <p className="max-w-[68ch] text-base leading-relaxed text-[var(--text-secondary)]">{v.description}</p>
            <Block title="Who should get it" items={v.whoShouldGet} />
            <Block title="Who should wait" items={v.whoShouldWait} />
            <Block title="Contraindications" items={v.contraindications} />
            <Block title="Precautions" items={v.precautions} />
            <Block title="Common side effects" items={v.commonSideEffects} />
            <Block title="Rare risks" items={v.rareRisks} />
            <div className="max-w-[68ch]">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Indications</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{v.indications}</p>
            </div>
            {v.regulatoryNotes && (
              <div className="rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-soft)] p-4 text-sm text-[var(--text-primary)]">
                <p className="font-semibold text-[var(--status-warning)]">Regulatory note</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{v.regulatoryNotes}</p>
              </div>
            )}
          </article>
          <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-6 lg:sticky lg:top-28">
            <dl className="space-y-3 text-sm">
              <Row k="Antigen" val={v.antigen} />
              <Row k="Route" val={v.route} />
              <Row k="Series" val={`${v.seriesDoses} dose${v.seriesDoses === 1 ? "" : "s"}`} />
              <Row k="Storage" val={v.storageRequirements} />
              {pharmacy && price != null && price > 0 && (
                <Row k="Pharmacy price" val={`KES ${price.toLocaleString("en-KE")}`} numeric />
              )}
              <Row k="VIS version" val={v.visVersion || "—"} numeric />
            </dl>

            {pharmacy ? (
              bookable && v.pharmacyAdministered ? (
                <Link
                  href={`${base}/vaccinations/book?vaccine=${v.slug}`}
                  className="btn-primary mt-2 inline-flex min-h-10 w-full justify-center text-sm sm:min-h-11"
                >
                  Book this vaccine
                </Link>
              ) : (
                <Link
                  href={`${base}/preventive`}
                  className="btn-primary mt-2 inline-flex min-h-10 w-full justify-center text-sm sm:min-h-11"
                >
                  Request counselling / referral
                </Link>
              )
            ) : (
              <Link
                href="/pharmacies"
                className="btn-primary mt-2 inline-flex min-h-10 w-full justify-center text-sm sm:min-h-11"
              >
                Choose a pharmacy
              </Link>
            )}

            <Link
              href={pharmacy ? `${base}/vaccinations` : "/vaccinations"}
              className="flex min-h-10 items-center justify-center rounded-xl text-center text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:min-h-11"
            >
              All vaccines
            </Link>
          </aside>
        </div>
      </section>
      <CtaBanner
        title="Questions about this vaccine?"
        description="Review eligibility and timing with a pharmacy before vaccination. Screening and consent are completed before any dose."
        primaryHref={pharmacy ? `${base}/vaccinations/book` : "/pharmacies"}
        primaryLabel={pharmacy ? "Book" : "Choose a pharmacy"}
        secondaryHref="/vaccinations"
        secondaryLabel="All vaccines"
      />
    </div>
  );
}

function Block({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="max-w-[68ch]">
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function Row({ k, val, numeric }: { k: string; val: string; numeric?: boolean }) {
  return (
    <div className="border-b border-[var(--border-subtle)] pb-2.5 last:border-0 last:pb-0">
      <dt className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">{k}</dt>
      <dd className={`mt-0.5 text-[var(--text-primary)] ${numeric ? "clinical-num font-semibold" : ""}`}>{val}</dd>
    </div>
  );
}
