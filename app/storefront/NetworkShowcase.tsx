import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  MapPin,
  Pill,
  RotateCw,
  Store,
  Syringe,
} from "lucide-react";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";

type NetworkPharmacy = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  city: string | null;
  county: string | null;
  coverImageUrl: string | null;
  logoUrl: string | null;
};

type NetworkService = {
  id: string;
  slug: string;
  title: string;
  short: string;
  imageUrl?: string | null;
};

export default function NetworkStorefrontShowcase({
  pharmacies,
}: {
  pharmacies: NetworkPharmacy[];
  services: NetworkService[];
}) {
  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)]">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-32">
        <AtmosphericCanvas variant="hero" />
        <div className="relative z-10 mx-auto max-w-6xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-warm)] shadow-[var(--elev-1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-warm)]" aria-hidden />
            Kenya&apos;s Verified Pharmacy &amp; Care Network
          </div>

          <h1
            className="mx-auto max-w-4xl text-4xl font-bold leading-[1.12] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display), serif" }}
          >
            Local pharmacy care,{" "}
            <span className="italic text-[var(--brand-primary)]">close to home.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:mt-5 sm:text-lg">
            Discover PPB-registered neighbourhood dispensaries, compare live in-stock medications,
            request prescription refills, and receive rapid door-to-door delivery.
          </p>

          {/* Quick Action CTAs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3">
            <Link
              href="/pharmacies"
              className="inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-[var(--background)] shadow-sm transition-colors hover:bg-[var(--brand-deep)] active:scale-95 sm:min-h-11 sm:px-5"
            >
              <Store size={15} aria-hidden />
              Browse Pharmacies
            </Link>
            <Link
              href="/medicines"
              className="inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-elev)] px-4 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--brand-primary)] active:scale-95 sm:min-h-11 sm:px-5"
            >
              <Pill size={15} aria-hidden />
              Search Medicines
            </Link>
            <Link
              href="/refill"
              className="inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-elev)] px-4 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--brand-primary)] active:scale-95 sm:min-h-11 sm:px-5"
            >
              <RotateCw size={15} aria-hidden />
              Request Refill
            </Link>
          </div>
        </div>
      </section>

      {/* ── Core Service Tiles ────────────────────────────────────────────── */}
      <section className="px-4 pb-10 sm:px-6 sm:pb-12">
        <div className="mx-auto grid max-w-6xl gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <GlimmerCard className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--brand-primary)]">
            <Link
              href="/pharmacies"
              className="group flex h-full flex-col justify-between p-4 sm:p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Store size={20} aria-hidden />
                </div>
                <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                  Verified Directory
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Explore licensed community pharmacies in your town or neighbourhood.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                Find branches <ArrowUpRight size={14} aria-hidden />
              </span>
            </Link>
          </GlimmerCard>

          <GlimmerCard className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--brand-primary)]">
            <Link
              href="/medicines"
              className="group flex h-full flex-col justify-between p-4 sm:p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Pill size={20} aria-hidden />
                </div>
                <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                  Medication Catalog
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Search authentic prescription and over-the-counter essentials.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                Browse medicines <ArrowUpRight size={14} aria-hidden />
              </span>
            </Link>
          </GlimmerCard>

          <GlimmerCard className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--brand-primary)]">
            <Link
              href="/screenings"
              className="group flex h-full flex-col justify-between p-4 sm:p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Activity size={20} aria-hidden />
                </div>
                <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                  Health Screenings
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Blood pressure, blood glucose, BMI and point-of-care vital checks.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                Explore screenings <ArrowUpRight size={14} aria-hidden />
              </span>
            </Link>
          </GlimmerCard>

          <GlimmerCard className="h-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--brand-primary)]">
            <Link
              href="/vaccinations"
              className="group flex h-full flex-col justify-between p-4 sm:p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                  <Syringe size={20} aria-hidden />
                </div>
                <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                  Vaccines &amp; Prevention
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Seasonal flu, travel vaccines, hepatitis B, and immunisation guidance.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)]">
                Book a vaccine <ArrowUpRight size={14} aria-hidden />
              </span>
            </Link>
          </GlimmerCard>
        </div>
      </section>

      {/* ── Partner Pharmacies Showcase ─────────────────────────────────── */}
      <section className="px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-primary)]">
                NETWORK DIRECTORY
              </p>
              <h2
                className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
                style={{ fontFamily: "var(--font-display), serif" }}
              >
                Featured Community Pharmacies
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                Each pharmacy operates independently under certified pharmacists with verified PPB licenses.
              </p>
            </div>
            <Link
              href="/pharmacies"
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline sm:text-sm"
            >
              View all pharmacies
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {pharmacies.map((pharmacy, index) => {
              const cover = pharmacy.coverImageUrl || "/images/studio/partner-pharmacy.webp";
              const locationStr = [pharmacy.city, pharmacy.county, "Kenya"]
                .filter(Boolean)
                .join(", ");

              return (
                <GlimmerCard
                  key={pharmacy.id}
                  featured={index === 0}
                  className="h-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--brand-primary)]"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden bg-[var(--brand-soft)]">
                        <Image
                          src={cover}
                          alt={pharmacy.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                          {pharmacy.logoUrl && (
                            <div className="h-9 w-9 overflow-hidden rounded-xl bg-white p-1 shadow">
                              <Image
                                src={pharmacy.logoUrl}
                                alt=""
                                width={36}
                                height={36}
                                className="object-contain"
                              />
                            </div>
                          )}
                          <p className="truncate text-sm font-semibold text-white drop-shadow">
                            {pharmacy.name}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5">
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                          <MapPin size={13} className="text-[var(--brand-primary)]" aria-hidden />
                          {locationStr}
                        </span>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {pharmacy.tagline || "Trusted community care, certified dispensing, and delivery."}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)] p-3.5 pt-3 sm:p-4 sm:pt-3">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/p/${pharmacy.slug}`}
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-[var(--brand)] px-3 text-xs font-semibold text-[var(--background)] shadow-sm transition-colors hover:bg-[var(--brand-deep)]"
                        >
                          <Store size={13} aria-hidden />
                          Storefront
                        </Link>
                        <Link
                          href={`/pharmacies/${pharmacy.slug}`}
                          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-elev)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-primary)]"
                        >
                          Profile &amp; Map
                        </Link>
                      </div>
                    </div>
                  </div>
                </GlimmerCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Network Trust Facts (Dark Vault Showcase Band) ──────────────── */}
      <section className="px-4 py-10 sm:px-6 sm:py-12">
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[var(--surface-dark-band)] p-6 text-[#f1f5f9] shadow-[var(--elev-2)] sm:p-10">
          <AtmosphericCanvas variant="vault" twinkle />
          <div className="relative z-10 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
            <div>
              <p className="text-3xl font-bold text-[#96c6fc] sm:text-4xl">100%</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#ebb387]">
                Licensed Pharmacies
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#c8d2de]">
                Verified with the Pharmacy and Poisons Board of Kenya.
              </p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#96c6fc] sm:text-4xl">Cold-Chain</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#ebb387]">
                Prescription Safety
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#c8d2de]">
                Temperature-controlled logistics for insulins and vaccines.
              </p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#96c6fc] sm:text-4xl">Fast</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#ebb387]">
                Doorstep Delivery
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#c8d2de]">
                Same-day rider dispatch directly from your chosen counter.
              </p>
            </div>
            <div>
              <p className="text-3xl font-bold text-[#96c6fc] sm:text-4xl">1:1</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#ebb387]">
                Clinical Consultations
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#c8d2de]">
                Direct phone, WhatsApp and in-person pharmacist access.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
