"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  Clock,
  Facebook,
  FileText,
  Globe,
  Headphones,
  Heart,
  HeartPulse,
  Info,
  Instagram,
  Linkedin,
  Lock,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  PlusSquare,
  ShieldCheck,
  Truck,
  UserPlus,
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
  { href: "/locations", label: "Care by location", icon: MapPin },
  { href: "/about", label: "About the network", icon: Info },
  { href: "/for-pharmacies", label: "For pharmacies", icon: Building2 },
  { href: "/onboard", label: "Join as a pharmacy", icon: PlusSquare },
  { href: "/health", label: "Health library", icon: BookOpen },
  { href: "/health/self-care-guide", label: "Self-care & triage", icon: HeartPulse },
  { href: "/health/counselling", label: "Medication counselling", icon: MessageSquare },
];

const PLATFORM_ACTIONS = [
  { href: "/register", label: "Create a patient account", icon: UserPlus },
  { href: "/login", label: "Sign in", icon: LogIn },
  { href: "/pharmacies", label: "Find a pharmacy", icon: MapPin },
  { href: "/privacy", label: "Privacy", icon: ShieldCheck },
  { href: "/terms", label: "Terms", icon: FileText },
];

const STOREFRONT_EXPLORE = [
  { href: "/about", label: "About this pharmacy", icon: Info },
  { href: "/services", label: "Pharmacy Services", icon: Building2 },
  { href: "/vaccinations", label: "Vaccinations", icon: PlusSquare },
  { href: "/health", label: "Health Library", icon: BookOpen },
  { href: "/health/self-care-guide", label: "Self-Care & Triage", icon: HeartPulse },
  { href: "/health/counselling", label: "Medication Counselling", icon: MessageSquare },
];

const STOREFRONT_ACTIONS = [
  { href: "/refill", label: "Request a Refill", icon: PlusSquare },
  { href: "/how-do-you-feel", label: "How Do You Feel?", icon: HeartPulse },
  { href: "/order", label: "Order OTC Medicines", icon: MapPin },
  { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
  { href: "/terms", label: "Terms of Service", icon: FileText },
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
  const displaySubtitle = storefront ? slug || "Pharmacy" : "NETWORK";
  const tagline =
    storefront && brand
      ? brand.tagline
      : "Kenya's connected pharmacy network. Real local stock, transparent KES pricing, and licensed care every day.";

  const phone = storefront && brand?.phone ? brand.phone : "+254 790 670 542";
  const phoneHref =
    storefront && brand?.phoneHref ? brand.phoneHref : "tel:+254790670542";
  const email =
    storefront && brand?.email ? brand.email : "support@gtss.software";
  const address =
    storefront && brand?.addressFull
      ? brand.addressFull
      : "Licensed pharmacies across Kenya";

  const [newsState, newsAction, newsPending] = useActionState(
    subscribeNewsletterAction,
    {} as NewsletterState,
  );

  return (
    <footer
      className={`relative overflow-hidden border-t border-white/10 bg-[#060d0b] px-3 pt-8 text-slate-100 sm:px-6 sm:pt-14 lg:px-8 ${
        clearMobileActionBar
          ? "pb-[calc(env(safe-area-inset-bottom,0px)+7.5rem)] lg:pb-16"
          : "pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] sm:pb-16"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[var(--radius-xl)] border border-white/10 bg-[#0b1512] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)] min-[390px]:p-5 sm:p-8 lg:p-12">
          {/* Top Grid */}
          <div className="grid grid-cols-1 gap-y-7 min-[390px]:grid-cols-2 min-[390px]:gap-x-6 min-[390px]:gap-y-8 lg:grid-cols-12 lg:gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)_minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1.3fr)]">
            {/* Brand Column */}
            <div className="min-w-0 col-span-1 min-[390px]:col-span-2 lg:col-span-4 xl:col-span-1">
              <Link
                href={storefront ? `/p/${slug}` : "/"}
                className="flex min-w-0 items-center gap-3"
              >
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-1.5 shadow-sm">
                  <BrandMark size={42} />
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span
                    className="break-words text-2xl font-semibold tracking-tight text-white"
                    style={{ fontFamily: "var(--font-display), serif" }}
                  >
                    {displayName}
                  </span>
                  <span className="break-words text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
                    {displaySubtitle}
                  </span>
                </span>
              </Link>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {tagline}
              </p>

              <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#e6c35c]" aria-hidden="true" />
                <span>
                  Licensed by the{" "}
                  <strong className="text-[#e6c35c]">
                    Pharmacy and Poisons Board
                  </strong>
                </span>
              </div>

              {/* Social Links */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {platform.social.facebook && (
                  <a
                    href={platform.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="afyvia-focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white"
                  >
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {platform.social.instagram && (
                  <a
                    href={platform.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="afyvia-focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {platform.social.linkedin && (
                  <a
                    href={platform.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="afyvia-focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <a
                  href="https://wa.me/254790670542?text=Hello%20Afyvia%20Healthcare,%20I%20have%20an%20inquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="afyvia-focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-teal-400/40 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              {/* Partner CTA Card */}
              <Link
                href="/pharmacies"
                className="group mt-6 flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-teal-500/25 bg-teal-950/35 p-3.5 transition-colors hover:border-teal-400/50 hover:bg-teal-950/55"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-snug text-white">
                      Find a licensed pharmacy near you
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Browse verified storefronts across Kenya
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-teal-300 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Explore Column */}
            <div className="min-w-0 col-span-1 lg:col-span-2 xl:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                Explore
              </p>
              <ul className="mt-3 space-y-0.5 sm:mt-4 sm:space-y-2.5">
                {explore.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={withBase(item.href)}
                        className="group flex items-center justify-between py-2 text-[13px] text-slate-300 transition-colors hover:text-white sm:py-1 sm:text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-colors group-hover:text-teal-300" aria-hidden="true" />
                          <span className="break-words">{item.label}</span>
                        </span>
                        <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-slate-500 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 sm:block" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Get Started Column */}
            <div className="min-w-0 col-span-1 lg:col-span-2 xl:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                Get Started
              </p>
              <ul className="mt-3 space-y-0.5 sm:mt-4 sm:space-y-2.5">
                {actions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={withBase(item.href)}
                        className="group flex items-center justify-between py-2 text-[13px] text-slate-300 transition-colors hover:text-white sm:py-1 sm:text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-colors group-hover:text-teal-300" aria-hidden="true" />
                          <span className="break-words">{item.label}</span>
                        </span>
                        <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-slate-500 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 sm:block" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Network & Emergency Column */}
            <div className="min-w-0 col-span-1 min-[390px]:col-span-2 sm:col-span-1 lg:col-span-4 xl:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                Network
              </p>
              <ul className="mt-4 space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                  <span className="min-w-0 break-words">{address}</span>
                </li>
                <li>
                  <a
                    href={phoneHref}
                    className="clinical-num flex items-center gap-2.5 transition-colors hover:text-white"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                    <span className="min-w-0 break-words font-medium">
                      {phone}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="flex min-w-0 items-center gap-2.5 transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                    <span className="min-w-0 break-words font-medium sm:whitespace-nowrap">
                      {email.includes("@") ? (
                        <>
                          {email.split("@")[0]}@<wbr />
                          {email.split("@").slice(1).join("@")}
                        </>
                      ) : (
                        email
                      )}
                    </span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                  <div>
                    <p>Mon - Sat: 8AM - 8PM</p>
                    <p className="mt-0.5 text-xs font-medium text-teal-300">
                      Support available
                    </p>
                  </div>
                </li>
                <li className="rounded-xl border border-rose-500/25 bg-rose-950/30 p-3">
                  <div className="flex items-start gap-2.5 text-rose-200">
                    <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                    <span>
                      <span className="block text-xs font-semibold text-rose-200">
                        Medical emergency?
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-slate-300">
                        Call{" "}
                        <a
                          href="tel:999"
                          className="font-semibold text-white underline underline-offset-2 hover:text-rose-100"
                        >
                          999
                        </a>{" "}
                        or{" "}
                        <a
                          href="tel:112"
                          className="font-semibold text-white underline underline-offset-2 hover:text-rose-100"
                        >
                          112
                        </a>{" "}
                        immediately.
                      </span>
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="min-w-0 col-span-1 min-[390px]:col-span-2 sm:col-span-1 lg:col-span-6 xl:col-span-1">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                  Stay in the loop
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Receive practical health tips and updates from the Afyvia
                  network.
                </p>

                {newsState?.success ? (
                  <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/50 p-4 text-center">
                    <p className="text-xs font-semibold text-emerald-300">
                      Subscribed
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {newsState.message || "We will keep you updated."}
                    </p>
                  </div>
                ) : (
                  <form action={newsAction} className="mt-4 space-y-3">
                    {slug ? (
                      <input type="hidden" name="pharmacySlug" value={slug} />
                    ) : null}
                    {newsState?.error && (
                      <p className="text-xs font-medium text-rose-300" role="alert">
                        {newsState.error}
                      </p>
                    )}
                    <div className="relative">
                      <label htmlFor="footer-newsletter-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        id="footer-newsletter-email"
                        type="email"
                        name="email"
                        required
                        placeholder="Enter your email"
                        className="afyvia-field-control w-full rounded-xl border border-white/20 bg-black/40 px-3.5 py-2.5 pr-10 text-base text-white placeholder:text-slate-400 outline-none transition-colors focus:border-teal-400 sm:text-sm"
                      />
                      <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    </div>

                    <button
                      type="submit"
                      disabled={newsPending}
                      className="afyvia-focus-ring afyvia-tactile flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2dd4bf] px-5 text-sm font-semibold text-[#07110e] hover:bg-[#5eead4] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                    >
                      <span>{newsPending ? "Subscribing..." : "Subscribe"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}

                <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>We respect your privacy.</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Proof Strip */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-4 min-[390px]:mt-10 sm:mt-12 sm:p-5">
            <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
              <div className="flex min-w-0 items-center gap-3 lg:px-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Quality Assured
                  </p>
                  <p className="text-xs text-slate-400">
                    Verified licensed pharmacies
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-center gap-3 lg:px-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Fast &amp; Reliable
                  </p>
                  <p className="text-xs text-slate-400">
                    Pickup or doorstep delivery
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-center gap-3 lg:px-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                  <Headphones className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Dedicated Support
                  </p>
                  <p className="text-xs text-slate-400">
                    Real pharmacists when you need help
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-center gap-3 lg:px-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">
                    Secure &amp; Private
                  </p>
                  <p className="text-xs text-slate-400">
                    Your health records stay protected
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-white/10 pb-2 pt-5 text-center text-xs text-slate-400 sm:mt-8 sm:gap-4 sm:pt-6 sm:flex-row sm:pb-0 sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} Afyvia Pharmacy Network. All
              rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-300 sm:justify-start">
              <Heart className="h-3.5 w-3.5 fill-teal-400/30 text-teal-300" aria-hidden="true" />
              <span>
                Proudly serving communities across{" "}
                <span className="font-semibold text-teal-300">Kenya</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-400 sm:justify-end">
              <Link href="/privacy" className="py-2 transition-colors hover:text-white sm:py-0">
                Privacy Policy
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/terms" className="py-2 transition-colors hover:text-white sm:py-0">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
