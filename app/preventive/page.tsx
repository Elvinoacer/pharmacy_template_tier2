import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import PageHero from "../components/PageHero";
import CtaBanner from "../components/CtaBanner";
import { AtmosphericCanvas, EditorialReveal, GlimmerCard } from "../components/motion";
import { PreventiveHealthHub } from "../components/vaccination/PreventiveHealthHub";
import { platform } from "../lib/data";
import { listPublicHealthCampaigns } from "../lib/services/vaccination-service";
import { getSessionUser } from "../lib/auth";
import { prisma } from "../lib/db";
import { loadStorefront } from "@/app/components/StorefrontGate";
import { listMarketplacePharmacies } from "@/app/lib/tenant";

export const metadata: Metadata = {
  title: "Preventive health",
  description: `Preventive-health counselling, public-health campaigns, and education at ${platform.name}: immunisation, travel health, cessation, heart risk, malaria, and more.`,
  alternates: { canonical: "/preventive" },
};

export const dynamic = "force-dynamic";

export default async function PreventivePage() {
  const [campaigns, session, pharmacy, pharmacies] = await Promise.all([
    listPublicHealthCampaigns({ activeOnly: true }).catch(() => []),
    getSessionUser().catch(() => null),
    loadStorefront().catch(() => null),
    listMarketplacePharmacies().catch(() => []),
  ]);

  let defaultName = "";
  let defaultPhone = "";
  if (session?.customerId) {
    const profile = await prisma.customerProfile
      .findUnique({
        where: { id: session.customerId },
        select: { fullName: true, phone: true },
      })
      .catch(() => null);
    defaultName = profile?.fullName || "";
    defaultPhone = profile?.phone || "";
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PageHero
        eyebrow="Preventive services"
        title="Counselling, campaigns, and public-health education"
        description="Book pharmacist counselling, join community campaigns, or read practical guides."
        crumbs={[{ label: "Preventive health" }]}
      />
      <section className="relative isolate overflow-clip px-4 py-6 sm:px-6 sm:py-10">
        <AtmosphericCanvas variant="subtle" />
        <div className="relative z-10 mx-auto max-w-6xl space-y-6 sm:space-y-8">
          <EditorialReveal immediate offsetY={10}>
            <GlimmerCard className="overflow-hidden rounded-2xl">
              <figure className="grid overflow-hidden md:grid-cols-[1.15fr_1fr]">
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
                <figcaption className="flex flex-col justify-center gap-3 p-4 sm:p-8">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Everyday prevention
                  </p>
                  <h2
                    className="text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl"
                    style={{ fontFamily: "var(--font-display), serif" }}
                  >
                    Private guidance before illness starts.
                  </h2>
                  <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                    Book 20–30 minute sessions for travel health, heart risk, malaria advice, and seasonal protection.
                  </p>
                </figcaption>
              </figure>
            </GlimmerCard>
          </EditorialReveal>
          <PreventiveHealthHub
            campaigns={campaigns.map((c) => ({
              slug: c.slug,
              title: c.title,
              theme: c.theme,
              short: c.short,
              startDate: c.startDate.toISOString(),
              endDate: c.endDate ? c.endDate.toISOString() : null,
              walkInDays: c.walkInDays,
              targetPopulation: c.targetPopulation,
            }))}
            defaultName={defaultName}
            defaultPhone={defaultPhone}
            pharmacySlug={pharmacy?.slug ?? undefined}
            pharmacies={pharmacies.map((p) => ({ slug: p.slug, name: p.name, city: p.city }))}
          />
        </div>
      </section>
      <CtaBanner
        title="Pair prevention with a screening or vaccine"
        description="Many counselling visits sit naturally next to a BP check or a flu shot."
        primaryHref="/vaccinations"
        primaryLabel="Vaccination clinic"
        secondaryHref="/screenings"
        secondaryLabel="Health screenings"
      />
    </div>
  );
}
