import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import { AtmosphericCanvas } from "../components/motion";
import HowDoYouFeelStableClient from "../components/feel/HowDoYouFeelStableClient";
import { platform } from "../lib/data";
import { getTenant, listMarketplacePharmacies } from "../lib/tenant";
import "./feel.css";

export const metadata: Metadata = {
  title: "How do you feel?",
  description: `Guided symptom check-in at ${platform.name}. AI helps structure mild everyday concerns, then pharmacists can take over when needed.`,
  alternates: { canonical: "/how-do-you-feel" },
};

export default async function HowDoYouFeelPage(props: {
  searchParams: Promise<{ pharmacy?: string }>;
}) {
  const searchParams = await props.searchParams;
  const tenant = await getTenant();
  const initialSlug = searchParams?.pharmacy?.trim() || tenant.slug || null;
  const rawPharmacies = await listMarketplacePharmacies();
  const pharmacies = rawPharmacies.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    address: p.city ? `${p.city}, ${p.county || ""}` : undefined,
  }));

  return (
    <main className="feel-page min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Care check-in"
        title="How do you feel?"
        description="Guided questions for mild symptoms, with pharmacist handoff anytime."
        crumbs={[{ label: "How do you feel?" }]}
      />

      <section className="relative isolate overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--elev-1)] sm:p-6">
            <HowDoYouFeelStableClient
              mode="public"
              pharmacySlug={initialSlug}
              pharmacies={pharmacies}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
