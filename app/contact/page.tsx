import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, Store } from "lucide-react";
import {
  AtmosphericCanvas,
  GlimmerCard,
  ScrollProgressRail,
} from "@/app/components/motion";
import ContactForm from "../components/ContactForm";
import PageHero from "../components/PageHero";
import StorefrontUnavailable from "@/app/components/StorefrontUnavailable";
import { platform } from "../lib/data";
import { getStorefrontView } from "../lib/services/storefront-content";
import { listMarketplacePharmacies } from "@/app/lib/tenant";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact support or reach a community pharmacy on the ${platform.name} network by phone, WhatsApp, email, or form.`,
  alternates: { canonical: "/contact" },
};

const cardClass =
  "rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]";

const actionCardClass =
  "afyvia-focus-ring group flex min-h-12 min-w-0 items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]";

export default async function ContactPage() {
  const view = await getStorefrontView().catch(() => null);
  if (view && view.status === "unavailable") {
    return <StorefrontUnavailable slug={view.slug} next="/contact" />;
  }

  const isTenant = view?.status === "active";
  const rawPharmacies = !isTenant ? await listMarketplacePharmacies() : [];
  const pharmacies = rawPharmacies.map((p) => ({
    slug: p.slug,
    name: p.name,
    address: p.city ? `${p.city}, ${p.county || "Kenya"}` : undefined,
  }));

  const pharmacy =
    view?.status === "active"
      ? view.resolved
      : {
          name: platform.name,
          slug: null,
          phone: platform.phone,
          phoneHref: `tel:${platform.phone}`,
          email: platform.email,
          whatsapp: platform.whatsapp || null,
          whatsappHref: platform.whatsapp
            ? `https://wa.me/${platform.whatsapp.replace(/\D/g, "")}`
            : null,
          address: {
            full: "Nairobi & nationwide delivery across Kenya",
            street: "",
            city: "Nairobi",
            state: "Kenya",
          },
          mapsDirections: "https://maps.google.com/?q=Nairobi+Kenya",
          mapsEmbed:
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127641.20010839843!2d36.758416!3d-1.286389!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f1172d84d49a7%3A0xf7cf0254b297924c!2sNairobi%2C%20Kenya!5e0!3m2!1sen!2ske!4v1",
          hours: [
            { day: "Monday – Friday", time: "8:00 AM – 8:00 PM" },
            { day: "Saturday", time: "9:00 AM – 6:00 PM" },
            { day: "Sunday & Public Holidays", time: "10:00 AM – 4:00 PM" },
          ],
          latitude: null,
          longitude: null,
        };

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
      <PageHero
        eyebrow="Contact"
        title={isTenant ? `Contact ${pharmacy.name}` : "Get in touch with us"}
        description={
          isTenant
            ? `Reach ${pharmacy.name} by phone, WhatsApp, email, or form below.`
            : "Reach support or any licensed branch. Emergencies: 999 or 112."
        }
        crumbs={[{ label: "Contact" }]}
      />

      <section className="px-4 pb-10 sm:px-6 sm:pb-16">
        <div className="mx-auto w-full max-w-6xl">
          {!isTenant && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm shadow-[var(--elev-1)] sm:mb-6">
              <span className="text-[var(--text-secondary)]">
                Looking for contact details and directions for a specific local pharmacy?
              </span>
              <Link
                href="/pharmacies"
                className="afyvia-focus-ring inline-flex min-h-9 items-center gap-1.5 font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                Browse pharmacy directory
              </Link>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
            <div className="min-w-0 space-y-4 sm:space-y-5">
              <GlimmerCard>
                <div className="p-4 sm:p-6">
                <h2
                  className="text-lg font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                >
                  Direct contact
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  We typically respond within one business day.
                </p>

                <ul className="mt-4 grid gap-2.5 text-sm sm:gap-3">
                  <li className="min-w-0">
                    <a
                      href={pharmacy.mapsDirections}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={actionCardClass}
                      aria-label={`Get directions to ${pharmacy.name}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                          Address
                        </span>
                        <span className="mt-0.5 block break-words font-semibold leading-snug text-[var(--text-primary)]">
                          {pharmacy.address.full}
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-[var(--brand-primary)]">
                          Get directions
                        </span>
                        {pharmacy.latitude != null && pharmacy.longitude != null && (
                          <span className="clinical-num mt-1 block break-all text-xs text-[var(--text-tertiary)]">
                            Pin: {pharmacy.latitude.toFixed(5)}, {pharmacy.longitude.toFixed(5)}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>

                  <li className="min-w-0">
                    <a
                      href={pharmacy.phoneHref}
                      className={actionCardClass}
                      aria-label={`Call ${pharmacy.name} at ${pharmacy.phone}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                        <Phone className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                          Phone
                        </span>
                        <span className="clinical-num mt-0.5 block break-words font-semibold text-[var(--text-primary)]">
                          {pharmacy.phone}
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-[var(--brand-primary)]">
                          Tap to call
                        </span>
                      </span>
                    </a>
                  </li>

                  {pharmacy.whatsappHref && (
                    <li className="min-w-0">
                      <a
                        href={pharmacy.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={actionCardClass}
                        aria-label={`Message ${pharmacy.name} on WhatsApp`}
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                            WhatsApp
                          </span>
                          <span className="mt-0.5 block font-semibold text-[var(--text-primary)]">
                            Chat on WhatsApp
                          </span>
                          <span className="mt-1 block text-xs font-semibold text-[var(--brand-primary)]">
                            Open WhatsApp
                          </span>
                        </span>
                      </a>
                    </li>
                  )}

                  <li className="min-w-0">
                    <a
                      href={`mailto:${pharmacy.email}`}
                      className={actionCardClass}
                      aria-label={`Email ${pharmacy.name} at ${pharmacy.email}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--brand-primary)]">
                          Email
                        </span>
                        <span className="mt-0.5 block break-all font-semibold text-[var(--text-primary)]">
                          {pharmacy.email}
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-[var(--brand-primary)]">
                          Send email
                        </span>
                      </span>
                    </a>
                  </li>
                </ul>
                </div>
              </GlimmerCard>

              <div className={`${cardClass} p-4 sm:p-6`}>
                <h2
                  className="text-lg font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: "var(--font-display), Georgia, serif" }}
                >
                  Opening hours
                </h2>
                <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                  {pharmacy.hours.map((h: { day: string; time: string }) => (
                    <li
                      key={h.day}
                      className="flex min-w-0 items-start justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0"
                    >
                      <span className="min-w-0 text-[var(--text-secondary)]">
                        {h.day}
                      </span>
                      <span className="shrink-0 text-right font-semibold text-[var(--text-primary)]">
                        {h.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`${cardClass} overflow-hidden`}>
                <iframe
                  title={`${pharmacy.name} location map`}
                  src={pharmacy.mapsEmbed}
                  className="h-56 w-full border-0 bg-[var(--bg-surface-subtle)] sm:h-64"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <a
                  href={pharmacy.mapsDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="afyvia-focus-ring flex min-h-13 items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:bg-[var(--bg-surface-subtle)]"
                >
                  <span className="text-xs text-[var(--text-secondary)]">
                    Find us on the map
                  </span>
                  <span className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-on-primary)]">
                    Get directions
                  </span>
                </a>
              </div>
            </div>

            <GlimmerCard featured className="h-fit min-w-0">
              <div className="p-4 sm:p-7 lg:p-8">
              <h2
                className="text-xl font-semibold text-[var(--text-primary)] sm:text-2xl"
                style={{ fontFamily: "var(--font-display), Georgia, serif" }}
              >
                Send a message
              </h2>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                We typically reply within one business day. Fields marked * are
                required. For mild everyday symptoms you can also try our{" "}
                <Link
                  href={
                    isTenant && pharmacy.slug
                      ? `/how-do-you-feel?pharmacy=${encodeURIComponent(pharmacy.slug)}`
                      : "/how-do-you-feel"
                  }
                  className="font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  symptom check-in
                </Link>
                .
              </p>
              <div className="relative mt-5 min-w-0 sm:mt-6">
                <ContactForm
                  pharmacySlug={pharmacy.slug ?? undefined}
                  pharmacies={pharmacies}
                />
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
