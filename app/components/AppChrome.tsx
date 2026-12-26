"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import NavbarNavigationFix from "./NavbarNavigationFix";
import MobileCareDock, {
  shouldShowMobileCareDock,
} from "./landing/LandingMobileActionBar";
import type { PortalSessionHint } from "@/app/lib/portal-dest";
import { publicSurface, unscopedPublicBrand, type PublicBrand } from "@/app/lib/brand";
import { TenantBrandProvider } from "@/app/components/TenantBrand";
import { platform } from "@/app/lib/data";
import CareMobileNav from "./care/CareMobileNav";
import careStyles from "./care/CareExperience.module.css";
import publicChromeStyles from "./landing/PublicChromeTheme.module.css";
import contrastStyles from "./landing/PublicChromeContrast.module.css";
import { SmoothScrollProvider } from "@/app/components/motion";

const AiChatbot = dynamic(() => import("./AiChatbot"), { ssr: false });
const LiveAlertCenter = dynamic(
  () => import("./LiveAlertCenter").then((mod) => mod.LiveAlertCenter),
  { ssr: false },
);
const QuickPageAssist = dynamic(() => import("./assist/QuickPageAssist"), { ssr: false });
const VerificationStatusModal = dynamic(() => import("./VerificationStatusModal"), {
  ssr: false,
});

const BARE_PREFIXES = [
  "/p", // Explicit storefront routes provide their own pharmacy-only chrome.
  "/portal",
  "/admin",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/caregiver",
  "/platform",
  "/onboard",
];

export default function AppChrome({
  children,
  sessionUser = null,
  pharmacySlug = null,
  storefrontBrand = null,
  platformBrand,
}: {
  children: React.ReactNode;
  sessionUser?: PortalSessionHint | null;
  pharmacySlug?: string | null;
  storefrontBrand?: PublicBrand | null;
  platformBrand: PublicBrand;
}) {
  const pathname = usePathname() || "/";
  const bare = BARE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // Global "/" shortcut: jump into the page's search box from anywhere.
  // Falls back to a custom event so collapsed search bars (ListingChrome on
  // mobile) can open themselves; if nothing listens, nothing happens.
  useEffect(() => {
    const SEARCH_INPUT_SELECTOR = 'input[type="search"]:not([disabled]):not([readonly])';
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName))) return;
      const inputs = Array.from(document.querySelectorAll<HTMLInputElement>(SEARCH_INPUT_SELECTOR));
      const visible = inputs.find((input) => input.getClientRects().length > 0);
      event.preventDefault();
      if (visible) {
        visible.focus();
        visible.select();
        return;
      }
      window.dispatchEvent(new CustomEvent("afyvia:focus-search"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (bare) return <>{children}</>;

  const surface = publicSurface(pathname, pharmacySlug);
  const brand =
    surface === "storefront"
      ? storefrontBrand ?? unscopedPublicBrand()
      : platformBrand;
  const isLandingPage = pathname === "/";
  const isSymptomCheckIn = pathname === "/how-do-you-feel";
  const isPharmacyRoute =
    pathname === "/pharmacies" ||
    pathname.startsWith("/pharmacies/") ||
    pathname === "/for-pharmacies" ||
    pathname.startsWith("/for-pharmacies/");
  const isCarePage = true;
  const hasMobileCareDock = shouldShowMobileCareDock(pathname);

  return (
    <SmoothScrollProvider>
      <TenantBrandProvider
        value={{
          name: brand.name,
          network: platform.legalName,
          slug: brand.slug,
        }}
      >
        <div
          className={`relative flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] ${isCarePage ? careStyles.experience : ""} ${publicChromeStyles.publicChrome} ${
            isLandingPage
              ? `${publicChromeStyles.landingChrome} ${contrastStyles.landingContrast}`
              : ""
          }`}
        >
          <NavbarNavigationFix />
          <Navbar
            sessionUser={sessionUser}
            pharmacySlug={surface === "storefront" ? brand.slug : null}
            surface={surface}
            brand={brand}
          />
          <a href="#main-content" className="skip-link">Skip to content</a>
          <main
            id="main-content"
            tabIndex={-1}
            className="public-main min-w-0 flex-1"
          >
            <div key={pathname} className={isCarePage ? careStyles.enter : undefined}>
              {children}
            </div>
          </main>
          <div id="site-footer" className="shrink-0">
            <Footer surface={surface} brand={brand} clearMobileActionBar={hasMobileCareDock} />
          </div>
          {surface === "storefront" ? <AiChatbot /> : null}
          {surface === "storefront" ? <LiveAlertCenter audience="public" /> : null}
          {!isSymptomCheckIn && !isPharmacyRoute ? <QuickPageAssist /> : null}
          {!isLandingPage && isCarePage ? <CareMobileNav /> : !isLandingPage && hasMobileCareDock ? <MobileCareDock /> : null}
          {sessionUser ? <VerificationStatusModal /> : null}
        </div>
      </TenantBrandProvider>
    </SmoothScrollProvider>
  );
}
