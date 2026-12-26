"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Facebook,
  Globe,
  Headphones,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import BrandMark from "@/app/components/BrandMark";
import { platform } from "@/app/lib/data";
import type { PublicBrand } from "@/app/lib/brand";
import { tenantHref } from "@/app/lib/public-storefront";
import {
  subscribeNewsletterAction,
  type NewsletterState,
} from "@/app/actions/newsletter";

interface FooterProps {
  surface?: "platform" | "storefront";
  brand?: PublicBrand | null;
  clearMobileActionBar?: boolean;
}

const PLATFORM_EXPLORE = [
  { href: "/medicines", label: "Browse medicines" },
  { href: "/pharmacies", label: "Pharmacy directory" },
  { href: "/locations", label: "Care by location" },
  { href: "/health", label: "Health library" },
  { href: "/health/self-care-guide", label: "Self-care vs doctor" },
  { href: "/health/counselling", label: "Medication counselling" },
  { href: "/about", label: "About Afyvia" },
];

const PLATFORM_ACTIONS = [
  { href: "/prescription", label: "Upload prescription" },
  { href: "/refill", label: "Request a refill" },
  { href: "/register", label: "Create patient account" },
  { href: "/login", label: "Sign in" },
  { href: "/for-pharmacies", label: "For pharmacies" },
  { href: "/onboard", label: "List your pharmacy" },
];

const STOREFRONT_EXPLORE = [
  { href: "/medicines", label: "Browse medicines" },
  { href: "/services", label: "Pharmacy services" },
  { href: "/vaccinations", label: "Vaccinations" },
  { href: "/health", label: "Health library" },
  { href: "/health/self-care-guide", label: "Self-care vs doctor" },
  { href: "/about", label: "About this pharmacy" },
];

const STOREFRONT_ACTIONS = [
  { href: "/refill", label: "Request a refill" },
  { href: "/order", label: "Order OTC medicines" },
  { href: "/how-do-you-feel", label: "Symptom check-in" },
  { href: "/delivery", label: "Delivery coverage" },
  { href: "/contact", label: "Contact dispensary" },
];

export default function Footer({
  surface = "platform",
  brand,
  clearMobileActionBar = false,
}: FooterProps) {
  const storefront = surface === "storefront" && Boolean(brand?.slug);
  const slug = brand?.slug ?? null;
  const withBase = (href: string) =>
    storefront && slug ? tenantHref(slug, href) : href;

  const explore = storefront ? STOREFRONT_EXPLORE : PLATFORM_EXPLORE;
  const actions = storefront ? STOREFRONT_ACTIONS : PLATFORM_ACTIONS;

  const displayName = storefront && brand ? brand.name : "Afyvia";
  const displaySubtitle = storefront ? slug || "Pharmacy" : "Network";
  const tagline =
    storefront && brand
      ? brand.tagline
      : "Kenya’s connected pharmacy network. Real local stock, clear KES pricing, and licensed care every day.";

  const phone = storefront && brand?.phone ? brand.phone : "+254 790 670 542";
  const phoneHref =
    storefront && brand?.phoneHref ? brand.phoneHref : "tel:+254790670542";
  const email =
    storefront && brand?.email ? brand.email : "support@gtss.software";
  const address =
    storefront && brand?.addressFull
      ? brand.addressFull
      : "PPB-licensed pharmacies across Kenya";

  const [newsState, newsAction, newsPending] = useActionState(
    subscribeNewsletterAction,
    {} as NewsletterState,
  );
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [lastNewsState, setLastNewsState] = useState(newsState);
  if (newsState !== lastNewsState) {
    setLastNewsState(newsState);
    if (newsState?.values?.email !== undefined) {
      setNewsletterEmail(newsState.values.email);
    }
  }

  return (
    <footer
      className={`relative border-t border-[#273140] bg-[var(--surface-footer,#0a0f18)] text-[#c8d2de] ${
        clearMobileActionBar
          ? "pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] lg:pb-12"
          : "pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] lg:pb-12"
      }`}
    >
      {/* Calm high-contrast Emergency Guidance Strip (AAA contrast) */}
      <div className="border-b border-[#991b1b] bg-[#7f1d1d] text-[#fef2f2]">
        <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-2.5 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:px-6 lg:px-8">
          <p className="flex items-start gap-2 font-semibold sm:items-center">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#fecaca] sm:mt-0" aria-hidden="true" />
            <span>Medical emergency? Do not wait for an online reply.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span>
              Call{" "}
              <a
                href="tel:999"
                className="clinical-num inline-flex min-h-8 items-center font-bold text-white underline underline-offset-4 hover:text-[#fecaca]"
              >
                999
              </a>{" "}
              or{" "}
              <a
                href="tel:112"
                className="clinical-num inline-flex min-h-8 items-center font-bold text-white underline underline-offset-4 hover:text-[#fecaca]"
              >
                112
              </a>
            </span>
            <span className="text-[#fecaca]" aria-hidden="true">
              ·
            </span>
            <span>
              Poison Info:{" "}
              <a
                href="tel:0800723253"
                className="clinical-num inline-flex min-h-8 items-center font-bold text-white underline underline-offset-4 hover:text-[#fecaca]"
              >
                0800 723 253
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 pt-9 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <Link
              href={storefront ? `/p/${slug}` : "/"}
              className="inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#273140] bg-[#11161e] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <BrandMark size={36} />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span
                  className="break-words text-2xl font-medium tracking-[-0.02em] text-[#f1f5f9]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {displayName}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ebb387]">
                  {displaySubtitle}
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#c8d2de]">
              {tagline}
            </p>

            {/* Honest PPB Verification Explanation */}
            <div className="mt-6 flex max-w-sm items-start gap-2.5 rounded-xl border border-[#4a3222] bg-[#1c1410] p-3.5 text-xs leading-relaxed text-[#f2dfd0]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ebb387]" aria-hidden="true" />
              <p>
                Partner pharmacies are checked against the{" "}
                <strong className="font-semibold text-[#ebb387]">
                  Pharmacy and Poisons Board (PPB)
                </strong>{" "}
                premise register before appearing on Afyvia.
              </p>
            </div>

            {/* Social Links — >=44px touch targets */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {platform.social.facebook ? (
                <a
                  href={platform.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#273140] bg-[#11161e] text-[#c8d2de] transition-colors hover:border-[#96c6fc] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc]"
                >
                  <Facebook className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              {platform.social.instagram ? (
                <a
                  href={platform.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#273140] bg-[#11161e] text-[#c8d2de] transition-colors hover:border-[#96c6fc] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc]"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              {platform.social.linkedin ? (
                <a
                  href={platform.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#273140] bg-[#11161e] text-[#c8d2de] transition-colors hover:border-[#96c6fc] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc]"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              <a
                href="https://wa.me/254790670542?text=Hello%20Afyvia%20Healthcare,%20I%20have%20an%20inquiry."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#273140] bg-[#11161e] text-[#c8d2de] transition-colors hover:border-[#96c6fc] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Explore Column */}
          <div className="min-w-0 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#96c6fc]">
              Explore
            </h2>
            <ul className="mt-4 space-y-1">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={withBase(item.href)}
                    className="inline-flex min-h-10 items-center py-1 text-sm text-[#c8d2de] transition-colors hover:text-[#96c6fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] lg:min-h-9"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get Started Column */}
          <div className="min-w-0 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#96c6fc]">
              Get Started
            </h2>
            <ul className="mt-4 space-y-1">
              {actions.map((item) => (
                <li key={item.href}>
                  <Link
                    href={withBase(item.href)}
                    className="inline-flex min-h-10 items-center py-1 text-sm text-[#c8d2de] transition-colors hover:text-[#96c6fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] lg:min-h-9"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter Column */}
          <div className="min-w-0 space-y-5 sm:col-span-2 lg:col-span-4">
            <div className="rounded-2xl border border-[#273140] bg-[#11161e] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#96c6fc]">
                Health updates
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#c8d2de]">
                Practical pharmacist-reviewed tips and network availability updates.
              </p>

              {newsState?.success ? (
                <div className="mt-3.5 rounded-xl border border-[#1f5c43] bg-[#122620] p-3.5 text-center">
                  <p className="text-sm font-semibold text-[#6ed1a4]">Subscribed</p>
                  <p className="mt-1 text-xs text-[#c8d2de]">
                    {newsState.message || "We will keep you updated."}
                  </p>
                </div>
              ) : (
                <form action={newsAction} className="mt-3.5 space-y-2">
                  {slug ? <input type="hidden" name="pharmacySlug" value={slug} /> : null}
                  {newsState?.error ? (
                    <p className="text-xs font-medium text-[#f9adad]" role="alert">
                      {newsState.error}
                    </p>
                  ) : null}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative min-w-0 flex-1">
                      <label htmlFor="footer-newsletter-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        id="footer-newsletter-email"
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        aria-invalid={newsState?.field === "email" && Boolean(newsState?.error) ? true : undefined}
                        className="min-h-10 w-full rounded-xl border border-[#73839b] bg-[#0a0f18] px-3.5 pr-9 text-base text-[#f1f5f9] placeholder:text-[#aab9cb] outline-none transition-colors focus:border-[#96c6fc] focus:ring-2 focus:ring-[#96c6fc]/25"
                      />
                      <Mail
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aab9cb]"
                        aria-hidden="true"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={newsPending}
                      className="inline-flex min-h-10 w-auto shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-xl bg-[#96c6fc] px-4 text-sm font-semibold text-[#0b1524] transition-colors hover:bg-[#b8d9fd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
                    >
                      <span>{newsPending ? "Joining…" : "Subscribe"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}

              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#aab9cb]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Kenya Data Protection Act 2019 compliant.</span>
              </p>
            </div>

            <div className="space-y-2 text-sm text-[#c8d2de]">
              <p className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#96c6fc]" aria-hidden="true" />
                <span className="min-w-0 break-words">{address}</span>
              </p>
              <a
                href={phoneHref}
                className="clinical-num flex min-h-10 items-center gap-2.5 transition-colors hover:text-[#96c6fc] lg:min-h-8"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#96c6fc]" aria-hidden="true" />
                <span className="break-words font-medium">{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex min-h-10 items-center gap-2.5 transition-colors hover:text-[#96c6fc] lg:min-h-8"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#96c6fc]" aria-hidden="true" />
                <span className="min-w-0 [overflow-wrap:anywhere] font-medium">
                  {email}
                </span>
              </a>
              <p className="flex items-center gap-2.5 text-[#aab9cb]">
                <Clock className="h-4 w-4 shrink-0 text-[#96c6fc]" aria-hidden="true" />
                <span>Mon–Sat: 8:00 AM – 8:00 PM EAT</span>
              </p>
            </div>
          </div>
        </div>

        {/* 4-Pillar Trust Row */}
        <div className="mt-9 grid grid-cols-1 gap-3.5 rounded-2xl border border-[#273140] bg-[#11161e] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:grid-cols-2 sm:gap-4 sm:p-5 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#273140]">
          <div className="flex min-w-0 items-center gap-3 lg:pr-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2c2019] text-[#ebb387]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f5f9]">PPB-Verified</p>
              <p className="text-xs text-[#aab9cb]">Licensed partner pharmacies</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16263b] text-[#96c6fc]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f5f9]">Pickup &amp; Delivery</p>
              <p className="text-xs text-[#aab9cb]">Clear KES &amp; M-Pesa options</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16263b] text-[#96c6fc]">
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f5f9]">Pharmacist Support</p>
              <p className="text-xs text-[#aab9cb]">Call or WhatsApp a dispensary</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:pl-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16263b] text-[#96c6fc]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f5f9]">Private by Default</p>
              <p className="text-xs text-[#aab9cb]">Protected health records</p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2.5 border-t border-[#273140] pt-5 text-center text-xs text-[#aab9cb] sm:flex-row sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} Afyvia Pharmacy Network. All rights reserved.
          </p>
          <nav
            aria-label="Legal and support"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:justify-end"
          >
            <Link
              href={withBase("/privacy")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-[#f1f5f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] sm:min-h-8"
            >
              Privacy Policy
            </Link>
            <Link
              href={withBase("/terms")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-[#f1f5f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] sm:min-h-8"
            >
              Terms of Service
            </Link>
            <Link
              href={withBase("/contact")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-[#f1f5f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#96c6fc] sm:min-h-8"
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
