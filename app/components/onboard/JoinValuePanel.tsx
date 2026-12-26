"use client";

import { useEffect, useState } from "react";
import { Building2, CheckCircle2, ChevronDown, ChevronUp, ShieldCheck, Smartphone } from "lucide-react";
import { AtmosphericCanvas, GlimmerCard } from "@/app/components/motion";
import StorefrontPreview from "./StorefrontPreview";
import styles from "./OnboardSurface.module.css";

export default function JoinValuePanel({
  initialName = "Your pharmacy",
  initialCity = "Nearby",
}: {
  initialName?: string;
  initialCity?: string;
}) {
  const [pharmacyName, setPharmacyName] = useState(initialName);
  const [city, setCity] = useState(initialCity);
  const [slug, setSlug] = useState("");
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  // Synchronize live with typed input from AccountStep / OnboardWizard
  useEffect(() => {
    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<{ name?: string; city?: string; slug?: string }>;
      if (custom.detail?.name !== undefined) {
        setPharmacyName(custom.detail.name || "Your pharmacy");
      }
      if (custom.detail?.city !== undefined) {
        setCity(custom.detail.city || "Nearby");
      }
      if (custom.detail?.slug !== undefined) {
        setSlug(custom.detail.slug || "");
      }
    };

    window.addEventListener("afyvia-onboard-sync", handleSync);
    return () => window.removeEventListener("afyvia-onboard-sync", handleSync);
  }, []);

  return (
    <aside className={styles.value} aria-label="Why join Afyvia">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={styles.kicker}>
          <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          For licensed pharmacies
        </p>
        <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
          KES 100 once · launch free
        </span>
      </div>

      <h1 className={styles.display}>
        Bring your pharmacy online. <em>Keep patients coming back.</em>
      </h1>
      <p className={styles.lead}>
        Get a PPB-verified storefront, manage repeat refills, and serve patients with clear KES pricing and M-Pesa checkout.
      </p>

      <ul className="mt-4 hidden space-y-2.5 lg:block">
        {[
          "KES 100 one-time regulatory check to protect against duplicate listings",
          "Free launch plan: 5 medicine listings, 2 services & 10 referrals/month",
          "Optional Premium at KES 500/month when you are ready to expand",
        ].map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      {/* Mobile collapsible storefront preview (<1024px) keeps form above the fold */}
      <div className="mt-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePreviewOpen((prev) => !prev)}
          aria-expanded={mobilePreviewOpen}
          className="flex min-h-10 w-full items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] sm:min-h-11"
        >
          <span className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{mobilePreviewOpen ? "Hide storefront preview" : "Preview your storefront"}</span>
          </span>
          {mobilePreviewOpen ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </button>

        {mobilePreviewOpen ? (
          <div className="mt-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <StorefrontPreview
              name={pharmacyName}
              city={city}
              slug={slug}
              flush
              mode="reactive-card"
              defaultAutoPlay={false}
              showControls={false}
            />
          </div>
        ) : null}
      </div>

      {/* Desktop obsidian beacon highlight + live storefront preview */}
      <div className="mt-5 hidden space-y-4 lg:block">
        <GlimmerCard
          featured
          className="rounded-[var(--radius-xl)] border-[#273140] bg-[#0b0f14] text-[#f1f5f9] shadow-[var(--elev-2)]"
        >
          <div className="relative isolate overflow-hidden rounded-[calc(var(--radius-xl)-1px)]">
            <AtmosphericCanvas variant="vault" twinkle className="z-0 opacity-85" />
            <figure className="relative z-[1]">
              <img
                src="/images/studio/conduit-3d-beacon.webp"
                alt="Sculptural light conduit representing verified pharmacy onboarding, M-Pesa payouts, and live patient referrals"
                className="aspect-[16/9] w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,15,20,0.12) 0%, rgba(11,15,20,0.22) 52%, rgba(11,15,20,0.9) 100%)",
                }}
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#ebb387]">
                  Verified care conduit
                </p>
                <p className="mt-0.5 text-sm font-medium leading-snug text-[#f1f5f9]">
                  PPB review, M-Pesa payouts &amp; live refills in one calm workspace.
                </p>
              </figcaption>
            </figure>
          </div>
        </GlimmerCard>

        <GlimmerCard className={`${styles.joinPreview} rounded-[var(--radius-xl)] border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3`}>
          <StorefrontPreview
            name={pharmacyName}
            city={city}
            slug={slug}
            flush
            mode="reactive-card"
            defaultAutoPlay={false}
            showControls={false}
          />
          <p className="mt-2 text-center text-xs text-[var(--text-tertiary)]">
            Live preview updates as you enter your pharmacy name
          </p>
        </GlimmerCard>
      </div>

      <p className={styles.trust}>
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Private until reviewed and published</span>
      </p>
    </aside>
  );
}
