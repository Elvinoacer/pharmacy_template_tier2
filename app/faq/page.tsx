import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Phone, Store } from "lucide-react";
import {
  AtmosphericCanvas,
  EditorialReveal,
  GlimmerCard,
  ScrollProgressRail,
} from "@/app/components/motion";
import FaqAccordion from "../components/FaqAccordion";
import PageHero from "../components/PageHero";
import { platform } from "../lib/data";
import StorefrontUnavailable from "@/app/components/StorefrontUnavailable";
import { getStorefrontView } from "@/app/lib/services/storefront-content";
import { STOREFRONT_TEMPLATE } from "@/app/lib/storefront-template";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: `Answers about prescriptions, refills, delivery, insurance, and clinical pharmacy services at ${platform.name}.`,
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const view = await getStorefrontView().catch(() => null);
  if (view && view.status === "unavailable") {
    return <StorefrontUnavailable slug={view.slug} next="/faq" />;
  }

  const pharmacy = view?.status === "active" ? view.resolved : null;
  const isTenant = Boolean(pharmacy);
  const faqItems =
    view?.status === "active" ? view.content.faq : STOREFRONT_TEMPLATE.faq;

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
        <PageHero
          eyebrow="FAQ"
          title={
            pharmacy
              ? `Questions & Answers — ${pharmacy.name}`
              : "Frequently Asked Questions"
          }
          description="Quick answers on prescriptions, refills, M-Pesa, and delivery."
          crumbs={[{ label: "FAQ" }]}
        />

        <section className="px-4 pb-10 sm:px-6 sm:pb-16">
          <EditorialReveal className="mx-auto w-full max-w-3xl space-y-5">
            {!isTenant && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm shadow-[var(--elev-1)]">
                <span className="text-[var(--text-secondary)]">
                  Looking for policies specific to a local pharmacy branch?
                </span>
                <Link
                  href="/pharmacies"
                  className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  Find your pharmacy
                </Link>
              </div>
            )}

            <GlimmerCard>
              <div className="p-3.5 sm:p-6">
                <FaqAccordion items={faqItems} />
              </div>
            </GlimmerCard>

            <GlimmerCard>
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[var(--text-primary)]">
                    Still have a question?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pharmacy
                      ? `Send ${pharmacy.name} a message or call directly and our team will assist you.`
                      : "Reach out to our support team or connect with any community pharmacy in the network."}
                  </p>
                </div>

                <div className="inline-flex shrink-0 flex-wrap items-center gap-2.5">
                  <Link
                    href={pharmacy ? `/p/${pharmacy.slug}/contact` : "/contact"}
                    className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[var(--brand-primary)]"
                      aria-hidden="true"
                    />
                    Send message
                  </Link>
                  <a
                    href={pharmacy ? pharmacy.phoneHref : `tel:${platform.phone}`}
                    className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call {pharmacy ? pharmacy.phone : platform.phone}
                  </a>
                </div>
              </div>
            </GlimmerCard>
          </EditorialReveal>
        </section>
      </div>
    </div>
  );
}
