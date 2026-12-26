import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, HeartPulse, ShieldCheck } from "lucide-react";
import CtaBanner from "../components/CtaBanner";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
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
  "min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]";

const solidCard =
  "rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]";

const storyPanel =
  "mx-auto grid max-w-6xl gap-6 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:gap-8 sm:p-7 lg:grid-cols-2 lg:items-center lg:gap-10 lg:p-9";

function NetworkAbout() {
  return (
    <div className={pageShell}>
      <PageHero
        eyebrow="About the network"
        title="Independent pharmacies, connected for Kenyan patients."
        description={
          platform.promise +
          " Afyvia gives independent pharmacies shared digital tools while letting every shop keep its identity and clinical records."
        }
        crumbs={[{ label: "About" }]}
      />

      <section className="px-4 pb-10 sm:px-6 sm:pb-14">
        <div className={storyPanel}>
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
              <Image
                src="https://pub-cc07856d657b4a7197710051042b3eda.r2.dev/images/gallery/welcoming_retail_floor.webp"
                alt="Neighbourhood pharmacy interior"
                fill
                className="object-cover"
                sizes="(max-width: 640px) calc(100vw - 32px), (max-width: 1024px) calc(100vw - 48px), 50vw"
                priority
              />
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="min-w-0 max-w-[68ch]">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                Our story
              </p>
              <h2
                className="mt-2 break-words text-[clamp(1.5rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Built so Kenya can find a licensed pharmacist nearby.
              </h2>
              <div className="mt-4 space-y-3.5 text-base leading-relaxed text-[var(--text-secondary)]">
                <p>
                  Afyvia started from a practical observation: families already
                  have a neighbourhood pharmacy they trust, yet finding real
                  stock and clear KES prices online still meant calling multiple
                  counters.
                </p>
                <p>
                  We built a shared network instead. Every live listing undergoes
                  premise and licence review. Every pharmacy keeps its own name,
                  M-Pesa checkout, staff, and clinical record — while patients
                  keep one account that works across Kenya.
                </p>
                <p>
                  Our priority stays simple: safe, understandable pharmacy care
                  backed by licensed professionals.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          <article className={`${solidCard} p-6 sm:p-8`}>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              Mission
            </p>
            <p
              className="mt-2.5 max-w-[46ch] text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              Make safe, transparent pharmacy care easy to reach without erasing
              the independent shops that provide it.
            </p>
          </article>
          <article className={`${solidCard} p-6 sm:p-8`}>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
              Vision
            </p>
            <p
              className="mt-2.5 max-w-[46ch] text-lg font-semibold leading-snug text-[var(--text-primary)] sm:text-xl"
              style={{ fontFamily: "var(--font-display), Georgia, serif" }}
            >
              A Kenya where every neighbourhood pharmacy can be found, trusted,
              and chosen online on its own terms.
            </p>
          </article>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Reviewed before listing",
              body: "PPB premise and licensing review happens before a pharmacy appears in patient search results.",
            },
            {
              icon: Building2,
              title: "Strict record separation",
              body: "Inventory, refills, loyalty balances, and messages stay strictly isolated per pharmacy.",
            },
            {
              icon: HeartPulse,
              title: "One patient account",
              body: "One login works across the network, while clinical records stay with the pharmacy you choose.",
            },
          ].map((c) => (
            <article key={c.title} className={`${solidCard} p-5 sm:p-6`}>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <c.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold leading-snug text-[var(--text-primary)]">
                {c.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {c.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
          <Link
            href="/pharmacies"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] shadow-[var(--elev-1)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
          >
            Find a pharmacy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/for-pharmacies"
            className="afyvia-focus-ring afyvia-tactile inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:w-auto"
          >
            Join as a pharmacy
          </Link>
        </div>
      </section>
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
      <PageHero
        eyebrow="About us"
        title={pharmacy.name}
        description={pharmacy.tagline || aboutCopy}
        crumbs={[{ label: "About" }]}
      />

      <section className="px-4 pb-10 sm:px-6 sm:pb-14">
        <div className={storyPanel}>
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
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
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="min-w-0 max-w-[68ch]">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
                Our story
              </p>
              <h2
                className="mt-2 break-words text-[clamp(1.5rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.022em] text-[var(--text-primary)]"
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
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <article key={v.title} className={`${solidCard} min-w-0 p-5 sm:p-6`}>
              <h3 className="break-words text-base font-semibold leading-snug text-[var(--text-primary)]">
                {v.title}
              </h3>
              <p className="mt-2 break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                {v.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {content.about.showTeam && content.team.length > 0 && (
        <section className="px-4 py-10 sm:px-6 sm:py-12">
          <div className="mx-auto max-w-6xl">
            <h2
              className="text-2xl font-semibold leading-tight text-[var(--text-primary)]"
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
                    <div className="relative aspect-[4/5] bg-[var(--bg-surface-subtle)]">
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
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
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
            {content.gallery.slice(0, 6).map((g, index) => (
              <div
                key={g.src}
                className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
              >
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  className="object-cover"
                  sizes={
                    index === 0
                      ? "(max-width: 640px) calc(100vw - 32px), 33vw"
                      : "(max-width: 640px) calc(100vw - 32px), 33vw"
                  }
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
  );
}
