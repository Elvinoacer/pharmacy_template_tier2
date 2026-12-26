import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, HeartPulse, ShieldCheck } from "lucide-react";
import {
  AtmosphericCanvas,
  EditorialReveal,
  ScrollProgressRail,
  SculptedStage3D,
} from "@/app/components/motion";
import CtaBanner from "../components/CtaBanner";
import PageHero from "../components/PageHero";
import StorefrontUnavailable from "@/app/components/StorefrontUnavailable";
import { platform } from "../lib/data";
import { getStorefrontView } from "../lib/services/storefront-content";
import { resolvePharmacyCover } from "../lib/media-fallbacks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: `About ${platform.legalName} — Kenya’s neighbourhood pharmacy network, and the independent shops that belong to it.`,
  alternates: { canonical: "/about" },
};

const pageShell =
  "relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]";

const solidCard =
  "rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]";

function NetworkAbout() {
  return (
    <div className={pageShell}>
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
        <PageHero
          eyebrow="About the network"
          title="Independent pharmacies, connected for Kenyan patients."
          description="Shared digital tools for local pharmacies, keeping every shop independent."
          crumbs={[{ label: "About" }]}
        />

        {/* Editorial story split with bespoke flagship plate */}
        <section className="px-4 pb-10 sm:px-6 sm:pb-16">
          <div className="mx-auto grid max-w-6xl items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <SculptedStage3D
                float={false}
                vignette
                innerClassName="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)]"
              >
                <Image
                  src="/images/studio/partner-pharmacy.webp"
                  alt="Independent walnut and dark-slate pharmacy interior at blue-hour dusk"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 94vw, 660px"
                  priority
                />
              </SculptedStage3D>
            </div>

            <EditorialReveal className="min-w-0 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Our story
              </p>
              <blockquote
                className="mt-2.5 text-[clamp(1.4rem,2.8vw,2.15rem)] font-medium leading-[1.2] tracking-[-0.022em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                &ldquo;Every pharmacy keeps its name, M-Pesa, and records — while
                patients check real local stock in{" "}
                <em className="font-normal italic text-[var(--brand-primary)]">
                  one
                </em>{" "}
                calm place.&rdquo;
              </blockquote>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-tertiary)]">
                PPB-reviewed premises · Nationwide Kenyan network
              </p>
            </EditorialReveal>
          </div>
        </section>

        {/* Typographic Mission / Vision split — warm linen band */}
        <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-10 sm:px-6 sm:py-14">
          <div className="mx-auto grid max-w-6xl gap-7 md:grid-cols-2 md:gap-12">
            <EditorialReveal className="border-t border-[var(--border-strong)] pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Mission
              </p>
              <p
                className="mt-2.5 max-w-[34ch] text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Safe, transparent pharmacy care without erasing independent shops.
              </p>
            </EditorialReveal>

            <EditorialReveal delay={80} className="border-t border-[var(--border-strong)] pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-primary)]">
                Vision
              </p>
              <p
                className="mt-2.5 max-w-[34ch] text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Every Kenyan pharmacy found, trusted, and chosen online.
              </p>
            </EditorialReveal>
          </div>
        </section>

        {/* Hairline principles strip */}
        <section className="px-4 py-10 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-6 border-t border-[var(--border-subtle)] pt-8 md:grid-cols-3 md:gap-10">
              {[
                {
                  icon: ShieldCheck,
                  title: "Reviewed before listing",
                  body: "PPB licence review precedes public search.",
                },
                {
                  icon: Building2,
                  title: "Strict record separation",
                  body: "Stock and records stay isolated per pharmacy.",
                },
                {
                  icon: HeartPulse,
                  title: "One patient account",
                  body: "One login across Kenya’s connected branches.",
                },
              ].map((c, idx) => (
                <EditorialReveal key={c.title} delay={idx * 60}>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                    <c.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3.5 text-[17px] font-semibold leading-snug text-[var(--text-primary)]">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {c.body}
                  </p>
                </EditorialReveal>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-7">
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:min-h-11 sm:px-6"
              >
                Find a pharmacy
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/for-pharmacies"
                className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:min-h-11 sm:px-6"
              >
                Join as a pharmacy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default async function AboutPage() {
  const view = await getStorefrontView();
  if (view.status === "unavailable") {
    return <StorefrontUnavailable slug={view.slug} next="/about" />;
  }
  if (view.status !== "active") return <NetworkAbout />;

  const pharmacy = view.resolved;
  const content = view.content;
  const values = content.about.values;
  const aboutCopy =
    pharmacy.about ||
    `${pharmacy.name} is an independent pharmacy on the Afyvia network — careful dispensing, personal attention, and a counter that still looks up when you walk in.`;

  return (
    <div className={pageShell}>
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
      <PageHero
        eyebrow="About us"
        title={pharmacy.name}
        description={pharmacy.tagline || aboutCopy}
        crumbs={[{ label: "About" }]}
      />

      <section className="px-4 pb-10 sm:px-6 sm:pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          <SculptedStage3D
            float={false}
            vignette
            innerClassName="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-surface-subtle)]"
          >
            <Image
              src={resolvePharmacyCover(
                pharmacy.coverImageUrl,
                pharmacy.slug || pharmacy.name || 0,
              )}
              alt={`${pharmacy.name} interior`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 50vw"
              priority
            />
          </SculptedStage3D>

          <EditorialReveal delay={60}>
            <div className="min-w-0 max-w-[60ch]">
              <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--accent-warm)]">
                Our story
              </p>
              <h2
                className="mt-2 break-words text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.022em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                {content.about.storyHeading}
              </h2>
              <div className="mt-4 space-y-3.5 break-words text-base leading-relaxed text-[var(--text-secondary)]">
                <p>{aboutCopy}</p>
                {pharmacy.address.full && <p>Find us at {pharmacy.address.full}.</p>}
                <p>{content.about.closingNote}</p>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Tenant values as crisp hairline list */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <li
                key={v.title}
                className="min-w-0 border-t border-[var(--border-strong)] pt-4"
              >
                <h3 className="break-words text-base font-semibold leading-snug text-[var(--text-primary)]">
                  {v.title}
                </h3>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                  {v.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {content.about.showTeam && content.team.length > 0 && (
        <section className="px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <h2
              className="text-2xl font-medium leading-tight text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              The people at the counter
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {content.team.map((m) => (
                <article
                  key={m.id}
                  className={`${solidCard} min-w-0 overflow-hidden`}
                >
                  {m.photo && (
                    <div className="afyvia-media-plate relative aspect-[4/5] bg-[var(--bg-surface-subtle)]">
                      <Image
                        src={m.photo}
                        alt={m.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 240px"
                      />
                    </div>
                  )}
                  <div className="min-w-0 p-4">
                    <p className="break-words text-base font-semibold leading-tight text-[var(--text-primary)]">
                      {m.name}
                    </p>
                    <p className="mt-1 break-words text-xs font-medium leading-snug text-[var(--brand-primary)]">
                      {m.role}
                    </p>
                    {m.bio && (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {m.bio}
                      </p>
                    )}
                    {m.qualifications && (
                      <p className="mt-2 break-words text-xs font-medium leading-snug text-[var(--text-tertiary)]">
                        {m.qualifications}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {content.sections.insuranceStrip && content.certifications.length > 0 && (
        <section className="px-4 pb-8 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div
              className={`${solidCard} flex flex-col items-start gap-3 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:p-6`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-warm)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Credentials
              </span>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                {content.certifications.map((c) => (
                  <span
                    key={c}
                    className="max-w-full break-words rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {content.about.showGallery && content.gallery.length > 0 && (
        <section className="px-4 pb-8 sm:px-6">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.gallery.slice(0, 6).map((g) => (
              <div
                key={g.src}
                className="afyvia-media-plate relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
              >
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) calc(100vw - 32px), 33vw"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <CtaBanner
        title={`Visit ${pharmacy.name}`}
        description="Call, WhatsApp, or send a message — we are here to help."
        primaryHref="/contact"
        primaryLabel="Contact us"
        secondaryHref="/refill"
        secondaryLabel="Request a refill"
      />
      </div>
    </div>
  );
}
