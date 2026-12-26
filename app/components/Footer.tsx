"use client";

import { useActionState } from "react";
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

  return (
    <footer
      className={`relative border-t border-[#25332e] bg-[#0b1311] text-[#c8d6d0] ${
        clearMobileActionBar
          ? "pb-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] lg:pb-12"
          : "pb-[calc(env(safe-area-inset-bottom,0px)+2.5rem)] lg:pb-12"
      }`}
    >
      {/* Calm high-contrast Emergency Guidance Strip (AAA contrast) */}
      <div className="border-b border-[#991b1b] bg-[#7f1d1d] text-[#fef2f2]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:px-6 lg:px-8">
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
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <Link
              href={storefront ? `/p/${slug}` : "/"}
              className="inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2f453d] bg-[#14231f] p-1.5">
                <BrandMark size={36} />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span
                  className="break-words text-2xl font-semibold tracking-tight text-[#f1f6f4]"
                  style={{ fontFamily: "var(--font-display), serif" }}
                >
                  {displayName}
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5eead4]">
                  {displaySubtitle}
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#c8d6d0]">
              {tagline}
            </p>

            {/* Honest PPB Verification Explanation */}
            <div className="mt-5 flex max-w-sm items-start gap-2.5 rounded-xl border border-[#4a3e1c] bg-[#1e1b10] p-3.5 text-xs leading-relaxed text-[#f5e7be]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ecc968]" aria-hidden="true" />
              <p>
                Partner pharmacies are checked against the{" "}
                <strong className="font-semibold text-[#ecc968]">
                  Pharmacy and Poisons Board (PPB)
                </strong>{" "}
                premise register before appearing on Afyvia.
              </p>
            </div>

            {/* Social Links — >=44px touch targets */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {platform.social.facebook ? (
                <a
                  href={platform.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2c3f38] bg-[#121d1a] text-[#c8d6d0] transition-colors hover:border-[#5eead4] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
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
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2c3f38] bg-[#121d1a] text-[#c8d6d0] transition-colors hover:border-[#5eead4] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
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
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2c3f38] bg-[#121d1a] text-[#c8d6d0] transition-colors hover:border-[#5eead4] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              <a
                href="https://wa.me/254790670542?text=Hello%20Afyvia%20Healthcare,%20I%20have%20an%20inquiry."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2c3f38] bg-[#121d1a] text-[#c8d6d0] transition-colors hover:border-[#5eead4] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Explore Column */}
          <div className="min-w-0 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
              Explore
            </h2>
            <ul className="mt-3 space-y-0.5">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={withBase(item.href)}
                    className="inline-flex min-h-11 items-center py-1 text-sm text-[#c8d6d0] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] lg:min-h-9"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get Started Column */}
          <div className="min-w-0 lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
              Get Started
            </h2>
            <ul className="mt-3 space-y-0.5">
              {actions.map((item) => (
                <li key={item.href}>
                  <Link
                    href={withBase(item.href)}
                    className="inline-flex min-h-11 items-center py-1 text-sm text-[#c8d6d0] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] lg:min-h-9"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter Column */}
          <div className="min-w-0 space-y-6 sm:col-span-2 lg:col-span-4">
            <div className="rounded-2xl border border-[#25332e] bg-[#121d1a] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
                Health updates
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#c8d6d0]">
                Practical pharmacist-reviewed tips and network availability updates.
              </p>

              {newsState?.success ? (
                <div className="mt-4 rounded-xl border border-[#23694e] bg-[#0e2d22] p-4 text-center">
                  <p className="text-sm font-semibold text-[#86efac]">Subscribed</p>
                  <p className="mt-1 text-xs text-[#c8d6d0]">
                    {newsState.message || "We will keep you updated."}
                  </p>
                </div>
              ) : (
                <form action={newsAction} className="mt-4 space-y-3">
                  {slug ? <input type="hidden" name="pharmacySlug" value={slug} /> : null}
                  {newsState?.error ? (
                    <p className="text-xs font-medium text-[#fecaca]" role="alert">
                      {newsState.error}
                    </p>
                  ) : null}
                  <div className="relative">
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
                      className="min-h-12 w-full rounded-xl border border-[#5d736a] bg-[#0b1311] px-4 pr-11 text-base text-[#f1f6f4] placeholder:text-[#9eb3aa] outline-none transition-colors focus:border-[#5eead4] focus:ring-2 focus:ring-[#34d3bf]/30"
                    />
                    <Mail
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9eb3aa]"
                      aria-hidden="true"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={newsPending}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#34d3bf] px-5 text-sm font-semibold text-[#061a16] transition-colors hover:bg-[#5eead4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{newsPending ? "Subscribing…" : "Subscribe"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}

              <p className="mt-3 flex items-center gap-1.5 text-xs text-[#9eb3aa]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Kenya Data Protection Act 2019 compliant.</span>
              </p>
            </div>

            <div className="space-y-2.5 text-sm text-[#c8d6d0]">
              <p className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#5eead4]" aria-hidden="true" />
                <span className="min-w-0 break-words">{address}</span>
              </p>
              <a
                href={phoneHref}
                className="clinical-num flex min-h-11 items-center gap-2.5 transition-colors hover:text-white lg:min-h-8"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#5eead4]" aria-hidden="true" />
                <span className="break-words font-medium">{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex min-h-11 items-center gap-2.5 transition-colors hover:text-white lg:min-h-8"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#5eead4]" aria-hidden="true" />
                <span className="min-w-0 [overflow-wrap:anywhere] font-medium">
                  {email}
                </span>
              </a>
              <p className="flex items-center gap-2.5 text-[#9eb3aa]">
                <Clock className="h-4 w-4 shrink-0 text-[#5eead4]" aria-hidden="true" />
                <span>Mon–Sat: 8:00 AM – 8:00 PM EAT</span>
              </p>
            </div>
          </div>
        </div>

        {/* 4-Pillar Trust Row */}
        <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-[#25332e] bg-[#121d1a] p-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#25332e]">
          <div className="flex min-w-0 items-center gap-3 lg:pr-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16332c] text-[#5eead4]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f6f4]">PPB-Verified</p>
              <p className="text-xs text-[#9eb3aa]">Licensed partner pharmacies</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16332c] text-[#5eead4]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f6f4]">Pickup &amp; Delivery</p>
              <p className="text-xs text-[#9eb3aa]">Clear KES &amp; M-Pesa options</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:px-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16332c] text-[#5eead4]">
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f6f4]">Pharmacist Support</p>
              <p className="text-xs text-[#9eb3aa]">Call or WhatsApp a dispensary</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-3 lg:pl-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16332c] text-[#5eead4]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f1f6f4]">Private by Default</p>
              <p className="text-xs text-[#9eb3aa]">Protected health records</p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#25332e] pt-6 text-center text-xs text-[#9eb3aa] sm:flex-row sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} Afyvia Pharmacy Network. All rights reserved.
          </p>
          <nav
            aria-label="Legal and support"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:justify-end"
          >
            <Link
              href={withBase("/privacy")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-8"
            >
              Privacy Policy
            </Link>
            <Link
              href={withBase("/terms")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-8"
            >
              Terms of Service
            </Link>
            <Link
              href={withBase("/contact")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-8"
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
