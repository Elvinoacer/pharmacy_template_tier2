"use client";

import ThemeToggle from "@/app/components/ThemeProvider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Briefcase,
  Building2,
  Camera,
  ChevronDown,
  ChevronRight,
  HeartPulse,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  Pill,
  RotateCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Syringe,
  Truck,
  User,
  Users,
  X,
} from "lucide-react";
import { resolvePortalCta, type PortalSessionHint } from "@/app/lib/portal-dest";
import BrandMark from "@/app/components/BrandMark";
import type { PublicBrand } from "@/app/lib/brand";

interface NavSubItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ElementType;
}

interface NavMenu {
  key: string;
  label: string;
  href?: string;
  items: NavSubItem[];
}

const PLATFORM_MENUS: NavMenu[] = [
  {
    key: "services",
    label: "Services",
    href: "/services",
    items: [
      {
        href: "/prescription",
        label: "Upload prescription",
        desc: "Send a clear photo to check pharmacy stock",
        icon: Camera,
      },
      {
        href: "/refill",
        label: "Request a refill",
        desc: "Check availability for your next refill",
        icon: RotateCw,
      },
      {
        href: "/services",
        label: "Pharmacy services",
        desc: "Consultations, vitals & clinic support",
        icon: Stethoscope,
      },
      {
        href: "/vaccinations",
        label: "Vaccinations",
        desc: "Book flu, travel & adult vaccines",
        icon: Syringe,
      },
      {
        href: "/screenings",
        label: "Screenings & vitals",
        desc: "Blood pressure, glucose & BMI checks",
        icon: Activity,
      },
      {
        href: "/how-do-you-feel",
        label: "Symptom check-in",
        desc: "Guided self-care vs clinic triage",
        icon: HeartPulse,
      },
    ],
  },
  {
    key: "health",
    label: "Health Guides",
    href: "/health",
    items: [
      {
        href: "/health",
        label: "Health library",
        desc: "Practical guides reviewed by pharmacists",
        icon: HeartPulse,
      },
      {
        href: "/health/self-care-guide",
        label: "Self-care vs doctor",
        desc: "When to treat at home or visit a clinic",
        icon: ShieldCheck,
      },
      {
        href: "/health/counselling",
        label: "Medication counselling",
        desc: "How to take common medicines safely",
        icon: BookOpen,
      },
      {
        href: "/delivery",
        label: "Delivery coverage",
        desc: "Pickup and doorstep courier options",
        icon: Truck,
      },
      {
        href: "/faq",
        label: "FAQ & help",
        desc: "Answers on stock, orders & M-Pesa",
        icon: HelpCircle,
      },
    ],
  },
];

const STOREFRONT_MENUS: NavMenu[] = [
  {
    key: "services",
    label: "Services",
    href: "/services",
    items: [
      {
        href: "/refill",
        label: "Request a refill",
        desc: "Fast prescription refill & status updates",
        icon: RotateCw,
      },
      {
        href: "/order",
        label: "Order OTC direct",
        desc: "Quick cart for everyday essentials",
        icon: ShoppingBag,
      },
      {
        href: "/medicines?photo=1",
        label: "Photo medicine search",
        desc: "Match a pack photo against live stock",
        icon: Camera,
      },
      {
        href: "/vaccinations",
        label: "Vaccinations",
        desc: "Book flu, travel & adult vaccines",
        icon: Syringe,
      },
      {
        href: "/services",
        label: "Clinic services",
        desc: "Screenings & pharmacist consultations",
        icon: Stethoscope,
      },
      {
        href: "/delivery",
        label: "Home delivery",
        desc: "Same-day local courier options",
        icon: Truck,
      },
    ],
  },
  {
    key: "health",
    label: "Health Guides",
    href: "/health",
    items: [
      {
        href: "/how-do-you-feel",
        label: "Symptom check-in",
        desc: "Guided self-care vs clinic triage",
        icon: HeartPulse,
      },
      {
        href: "/health/self-care-guide",
        label: "Self-care vs doctor",
        desc: "When to treat at home or visit a clinic",
        icon: ShieldCheck,
      },
      {
        href: "/health",
        label: "Health library",
        desc: "Medication guides & wellness tips",
        icon: BookOpen,
      },
      {
        href: "/health/counselling",
        label: "Medication counselling",
        desc: "Safe-use guides for common medicines",
        icon: BookOpen,
      },
      {
        href: "/screenings",
        label: "Screenings & vitals",
        desc: "BP, glucose & BMI checks",
        icon: Activity,
      },
      {
        href: "/preventive",
        label: "Preventive care",
        desc: "Ongoing wellness & education",
        icon: HeartPulse,
      },
    ],
  },
];

const PLATFORM_MOBILE_FIND_CARE: NavSubItem[] = [
  { href: "/medicines", label: "Medicines", desc: "Search live stock & KES prices", icon: Pill },
  { href: "/pharmacies?focus=search", label: "Find a pharmacy", desc: "Browse PPB-verified pharmacies", icon: Building2 },
  { href: "/prescription", label: "Upload prescription", desc: "Send a photo to check availability", icon: Camera },
  { href: "/refill", label: "Request a refill", desc: "Start your next medication refill", icon: RotateCw },
  { href: "/services", label: "Services & vaccines", desc: "Screenings, immunisations & consults", icon: Stethoscope },
  { href: "/health", label: "Health Guides", desc: "Pharmacist-reviewed advice", icon: HeartPulse },
];

const PLATFORM_MOBILE_PARTNERS: NavSubItem[] = [
  { href: "/for-pharmacies", label: "For pharmacies", desc: "Launch your verified storefront", icon: Building2 },
  { href: "/onboard", label: "Apply to join", desc: "KES 100 verification, free launch plan", icon: ShieldCheck },
  { href: "/login?next=/admin", label: "Staff sign in", desc: "Refills, stock & pharmacy workspace", icon: LayoutDashboard },
];

const PLATFORM_MOBILE_SUPPORT: NavSubItem[] = [
  { href: "/about", label: "About Afyvia", desc: "Our mission & network standards", icon: Info },
  { href: "/delivery", label: "Delivery coverage", desc: "Pickup & courier options", icon: Truck },
  { href: "/contact", label: "Contact support", desc: "Reach the Afyvia team", icon: Mail },
  { href: "/faq", label: "FAQ", desc: "Common questions & help", icon: HelpCircle },
  { href: "/careers", label: "Careers", desc: "Open roles at Afyvia", icon: Briefcase },
];

const STOREFRONT_MOBILE_SUPPORT: NavSubItem[] = [
  { href: "/about", label: "About this pharmacy", desc: "Story, team & neighbourhood care", icon: Info },
  { href: "/contact", label: "Contact dispensary", desc: "Call, message or visit", icon: Mail },
  { href: "/faq", label: "FAQ & help", desc: "Answers to common Rx questions", icon: HelpCircle },
  { href: "/careers", label: "Careers", desc: "Join this pharmacy’s team", icon: Briefcase },
];

const CTA_ICON = {
  guest: LogIn,
  customer: User,
  caregiver: Users,
  admin: LayoutDashboard,
} as const;

export default function Navbar({
  sessionUser = null,
  pharmacySlug = null,
  surface = "platform",
  brand,
}: {
  sessionUser?: PortalSessionHint | null;
  pharmacySlug?: string | null;
  surface?: "platform" | "storefront";
  brand: PublicBrand;
}) {
  const pathname = usePathname() || "/";
  const fromPath = pathname.match(/^\/p\/([^/]+)/);
  const slug = pharmacySlug || fromPath?.[1] || brand.slug || null;
  const isPlatform = surface === "platform";
  const menus = isPlatform ? PLATFORM_MENUS : STOREFRONT_MENUS;

  const withBase = (href: string) => {
    if (isPlatform || !slug) return href;
    if (href.startsWith("http") || href.startsWith("tel") || href.startsWith("mailto")) return href;
    const [path, q] = href.split("?");
    const prefixed = path === "/" ? `/p/${slug}` : `/p/${slug}${path}`;
    return q ? `${prefixed}?${q}` : prefixed;
  };

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const portalCta = resolvePortalCta(sessionUser);
  const PortalIcon = CTA_ICON[portalCta.kind];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setActiveDropdown(null);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveDropdown(null);
        setMenuOpen(false);
      }
    };
    const onCloseNav = () => {
      setActiveDropdown(null);
      setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("afyvia:close-nav", onCloseNav);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("afyvia:close-nav", onCloseNav);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleMouseEnter = (key: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveDropdown(key);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveDropdown(null), 160);
  };

  const isActive = (href: string) => {
    const clean = href.split("?")[0] || "/";
    const target = withBase(clean);
    if (target === "/") return pathname === "/";
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  const isMenuActive = (menu: NavMenu) =>
    (menu.href ? isActive(menu.href) : false) || menu.items.some((item) => isActive(item.href));

  const brandLabel = isPlatform ? "Afyvia" : brand.name.replace(/ Pharmacy$/i, "") || "Afyvia";
  const brandMeta = isPlatform ? "Network" : slug || "Pharmacy";
  const searchHref = isPlatform ? "/medicines" : withBase("/search");
  const mobileSupportLinks = isPlatform ? PLATFORM_MOBILE_SUPPORT : STOREFRONT_MOBILE_SUPPORT;

  return (
    <header
      className={`fixed inset-x-0 top-0 ${menuOpen ? "z-[120]" : "z-50"}`}
      data-menu-open={menuOpen ? "true" : "false"}
    >
      {/* Calm top utility bar (desktop/tablet only, collapses on scroll) */}
      <div
        className={`hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] transition-[max-height,opacity,padding] duration-200 sm:block ${
          scrolled ? "max-h-0 overflow-hidden border-b-0 py-0 opacity-0" : "max-h-10 py-1.5 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 text-xs font-medium sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <a
              href={brand.phoneHref}
              className="clinical-num inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[var(--brand-primary)]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{brand.phone}</span>
            </a>
            <a
              href={`mailto:${brand.email}`}
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[var(--brand-primary)] md:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{brand.email}</span>
            </a>
            <span className="hidden min-w-0 items-center gap-1.5 truncate text-[var(--text-tertiary)] lg:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span className="truncate">{brand.addressShort}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {sessionUser?.fullName ? (
              <span className="hidden truncate text-[var(--text-secondary)] xl:inline">
                Signed in as{" "}
                <span className="font-semibold text-[var(--text-primary)]">{sessionUser.fullName}</span>
              </span>
            ) : (
              <a
                href="tel:999"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[var(--text-secondary)] transition-colors hover:text-[var(--status-danger)]"
              >
                <span className="font-semibold text-[var(--text-primary)]">Emergency:</span>
                <span className="clinical-num font-semibold">999 / 112</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation bar — warm translucent porcelain on scroll */}
      <div
        data-care-header-surface
        data-scrolled={scrolled ? "true" : "false"}
        className={`border-b text-[var(--text-primary)] transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? "border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--elev-1)]"
            : "border-[var(--border-subtle)]/75 bg-[var(--bg-surface)] shadow-none"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-7xl min-w-0 items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
          {/* Brand mark */}
          <Link
            href={isPlatform ? "/" : `/p/${slug}`}
            className="flex min-h-[44px] min-w-0 shrink items-center gap-2.5 rounded-xl pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus,var(--brand-primary))] sm:gap-3 lg:shrink-0"
            aria-label={`${brandLabel} home`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] p-1.5 sm:h-11 sm:w-11">
              <BrandMark size={32} />
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span
                className="truncate text-[17px] font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl"
                style={{ fontFamily: "var(--font-display), serif" }}
                title={brandLabel}
              >
                {brandLabel}
              </span>
              <span
                className="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-warm)] sm:text-[11px]"
                title={brandMeta}
              >
                {brandMeta}
              </span>
            </span>
          </Link>

          {/* Desktop primary navigation — patient-first hierarchy */}
          <nav
            className="ml-4 hidden min-w-0 flex-1 items-center gap-0.5 lg:flex xl:ml-8"
            aria-label="Main navigation"
          >
            <Link
              href={withBase("/medicines")}
              className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13.5px] transition-colors ${
                isActive("/medicines")
                  ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                  : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--brand-primary)]"
              }`}
            >
              Medicines
            </Link>

            {isPlatform ? (
              <Link
                href="/pharmacies"
                className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13.5px] transition-colors ${
                  isActive("/pharmacies")
                    ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                    : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--brand-primary)]"
                }`}
              >
                Pharmacies
              </Link>
            ) : null}

            {menus.map((menu) => {
              const menuActive = isMenuActive(menu);
              const isOpen = activeDropdown === menu.key;

              return (
                <div
                  key={menu.key}
                  className="relative shrink-0"
                  onMouseEnter={() => handleMouseEnter(menu.key)}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveDropdown(isOpen ? null : menu.key)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[13.5px] transition-colors ${
                      menuActive || isOpen
                        ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                        : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--brand-primary)]"
                    }`}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    aria-controls={`desktop-nav-menu-${menu.key}`}
                  >
                    <span>{menu.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen ? (
                    <div
                      id={`desktop-nav-menu-${menu.key}`}
                      role="menu"
                      className="absolute left-0 top-full z-50 w-80 pt-2"
                      onMouseEnter={() => handleMouseEnter(menu.key)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2 shadow-[var(--elev-3)]">
                        <div className="space-y-0.5">
                          {menu.items.map((sub) => {
                            const SubIcon = sub.icon;
                            const subActive = isActive(sub.href);

                            return (
                              <Link
                                key={sub.href}
                                href={withBase(sub.href)}
                                role="menuitem"
                                onClick={() => setActiveDropdown(null)}
                                className={`flex min-h-12 items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                  subActive
                                    ? "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                                    : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                                }`}
                              >
                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                                  <SubIcon className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-semibold leading-snug text-[var(--text-primary)]">
                                    {sub.label}
                                  </span>
                                  <span className="mt-0.5 block text-xs leading-snug text-[var(--text-secondary)]">
                                    {sub.desc}
                                  </span>
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}

            {isPlatform ? (
              <Link
                href="/for-pharmacies"
                className={`ml-1 inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13.5px] transition-colors ${
                  isActive("/for-pharmacies")
                    ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                    : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                For pharmacies
              </Link>
            ) : (
              <Link
                href={withBase("/about")}
                className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13.5px] transition-colors ${
                  isActive("/about")
                    ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                    : "font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--brand-primary)]"
                }`}
              >
                About
              </Link>
            )}
          </nav>

          {/* Right actions — non-wrapping, >=44px touch targets */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href={searchHref}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)] xl:w-auto xl:gap-2 xl:px-3.5"
              aria-label={isPlatform ? "Search medicines" : "Search medications"}
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden text-sm font-semibold xl:inline">Search</span>
            </Link>

            <div className="hidden sm:flex [&_.theme-toggle]:inline-flex [&_.theme-toggle]:h-11 [&_.theme-toggle]:w-11 [&_.theme-toggle]:items-center [&_.theme-toggle]:justify-center [&_.theme-toggle]:rounded-xl [&_.theme-toggle]:border [&_.theme-toggle]:border-[var(--border-subtle)] [&_.theme-toggle]:bg-[var(--bg-surface)] [&_.theme-toggle]:text-[var(--text-primary)] hover:[&_.theme-toggle]:bg-[var(--bg-surface-subtle)]">
              <ThemeToggle />
            </div>

            <Link
              href={portalCta.href}
              className={`hidden min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors sm:inline-flex ${
                portalCta.kind === "guest"
                  ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)] hover:bg-[var(--brand-primary-hover)]"
                  : "border border-[var(--border-subtle)] bg-[var(--brand-soft)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)]"
              }`}
              title={portalCta.label}
              aria-label={portalCta.label}
            >
              <PortalIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{portalCta.shortLabel}</span>
            </Link>

            <button
              type="button"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-control,var(--border-strong))] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)] lg:hidden"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-site-navigation"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-down drawer — solid opaque high-contrast surface */}
      {menuOpen ? (
        <>
          <button
            type="button"
            data-lenis-prevent
            className="fixed inset-0 top-14 z-40 cursor-default bg-[var(--bg-overlay,rgba(11,15,20,0.56))] sm:top-16 lg:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          />

          <nav
            id="mobile-site-navigation"
            data-lenis-prevent
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5 text-[var(--text-primary)] shadow-[var(--elev-3)] sm:max-h-[calc(100dvh-4rem)] sm:px-6 sm:pt-3.5 lg:hidden"
          >
            {/* Primary quick actions */}
            <div className="mb-3 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2">
              {isPlatform ? (
                <>
                  <Link
                    href="/medicines"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3 py-2 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)]"
                  >
                    <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Search stock</span>
                  </Link>
                  <Link
                    href="/prescription"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-control,var(--border-strong))] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)]"
                  >
                    <Camera className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Upload Rx</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href={withBase("/refill")}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-3 py-2 text-sm font-semibold text-[var(--brand-on-primary)]"
                  >
                    <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Request refill</span>
                  </Link>
                  <Link
                    href={withBase("/order")}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border-control,var(--border-strong))] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)]"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Order OTC</span>
                  </Link>
                </>
              )}
            </div>

            {/* Theme switcher row on compact phones */}
            <div className="mb-3 flex min-h-10 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 sm:hidden">
              <span className="text-sm font-medium text-[var(--text-primary)]">Appearance</span>
              <div className="[&_.theme-toggle]:inline-flex [&_.theme-toggle]:h-10 [&_.theme-toggle]:w-10 [&_.theme-toggle]:items-center [&_.theme-toggle]:justify-center [&_.theme-toggle]:rounded-xl [&_.theme-toggle]:border [&_.theme-toggle]:border-[var(--border-control,var(--border-strong))] [&_.theme-toggle]:bg-[var(--bg-surface)] [&_.theme-toggle]:text-[var(--text-primary)]">
                <ThemeToggle compact />
              </div>
            </div>

            <div className="space-y-3.5">
              {/* Find care */}
              <section className="space-y-0.5">
                <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  Find care
                </h2>
                <div className="space-y-0.5">
                  {(isPlatform
                    ? PLATFORM_MOBILE_FIND_CARE
                    : [
                        { href: "/medicines", label: "Medicines", desc: "Browse pharmacy stock", icon: Pill },
                        ...STOREFRONT_MENUS[0].items,
                        ...STOREFRONT_MENUS[1].items.slice(0, 3),
                      ]
                  ).map((sub) => {
                    const SubIcon = sub.icon;
                    const active = isActive(sub.href);
                    return (
                      <Link
                        key={sub.href}
                        href={withBase(sub.href)}
                        onClick={() => setMenuOpen(false)}
                        className={`flex min-h-10 min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                          active
                            ? "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                            : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                        }`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                          <SubIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold leading-tight">{sub.label}</span>
                          <span className="block truncate text-xs text-[var(--text-secondary)]">
                            {sub.desc}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </section>

              {/* My account */}
              <section className="space-y-0.5 border-t border-[var(--border-subtle)] pt-3">
                <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  My account
                </h2>
                <Link
                  href={portalCta.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-10 items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                      <PortalIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="truncate">{portalCta.label}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                </Link>
                {portalCta.kind === "guest" ? (
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span>Create patient account</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                  </Link>
                ) : null}
              </section>

              {/* For pharmacy owners (platform only) */}
              {isPlatform ? (
                <section className="space-y-0.5 border-t border-[var(--border-subtle)] pt-3">
                  <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                    For pharmacy owners
                  </h2>
                  <div className="space-y-0.5">
                    {PLATFORM_MOBILE_PARTNERS.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-10 min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-subtle)]"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]">
                            <SubIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold leading-tight">{sub.label}</span>
                            <span className="block truncate text-xs text-[var(--text-secondary)]">
                              {sub.desc}
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* Support & legal */}
              <section className="space-y-0.5 border-t border-[var(--border-subtle)] pt-3">
                <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  Support &amp; legal
                </h2>
                <div className="grid grid-cols-1 gap-0.5 min-[360px]:grid-cols-2">
                  {mobileSupportLinks.map((sub) => (
                    <Link
                      key={sub.href}
                      href={withBase(sub.href)}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-10 items-center rounded-xl px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                    >
                      {sub.label}
                    </Link>
                  ))}
                  <Link
                    href={withBase("/privacy")}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center rounded-xl px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                  >
                    Privacy
                  </Link>
                  <Link
                    href={withBase("/terms")}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center rounded-xl px-2.5 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                  >
                    Terms
                  </Link>
                </div>
              </section>
            </div>

            {/* Emergency & direct phone strip */}
            <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
              <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Need help with a prescription?
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Emergency:{" "}
                    <a href="tel:999" className="clinical-num font-semibold text-[var(--status-danger)] underline underline-offset-2">
                      999
                    </a>{" "}
                    or{" "}
                    <a href="tel:112" className="clinical-num font-semibold text-[var(--status-danger)] underline underline-offset-2">
                      112
                    </a>
                  </p>
                </div>
                <a
                  href={brand.phoneHref}
                  className="clinical-num inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-on-primary)]"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          </nav>
        </>
      ) : null}
    </header>
  );
}
