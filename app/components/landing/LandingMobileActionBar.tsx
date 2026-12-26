"use client";

import Link from "next/link";
import { HeartPulse, Layers3, Pill, Store, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const CARE_DOCK_PREFIXES = [
  "/pharmacies",
  "/health",
  "/refill",
  "/order",
  "/medicines",
  "/services",
  "/vaccinations",
  "/preventive",
  "/screenings",
  "/delivery",
  "/search",
  "/how-do-you-feel",
  "/storefront",
] as const;

export function shouldShowMobileCareDock(pathname: string): boolean {
  // The landing page is brand/impression space. Discovery gets dedicated pages.
  if (!pathname || pathname === "/") return false;
  if (/^\/p\/[a-z0-9][a-z0-9-]{1,60}(\/|$)/i.test(pathname)) return true;
  return CARE_DOCK_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

const ACTIONS = [
  {
    key: "pharmacies",
    href: "/pharmacies",
    label: "Pharmacies",
    icon: Store,
    active: (pathname: string) =>
      pathname === "/pharmacies" || pathname.startsWith("/pharmacies/"),
  },
  {
    key: "medicines",
    href: "/medicines",
    label: "Medicines",
    icon: Pill,
    active: (pathname: string) =>
      pathname === "/medicines" || pathname.startsWith("/medicines/"),
  },
  {
    key: "services",
    href: "/services",
    label: "Services",
    icon: Layers3,
    active: (pathname: string) =>
      pathname === "/services" ||
      pathname.startsWith("/services/") ||
      pathname === "/vaccinations" ||
      pathname.startsWith("/vaccinations/") ||
      pathname === "/screenings" ||
      pathname.startsWith("/screenings/") ||
      pathname === "/preventive" ||
      pathname.startsWith("/preventive/"),
  },
  {
    key: "health",
    href: "/health",
    label: "Health",
    icon: HeartPulse,
    active: (pathname: string) =>
      pathname === "/health" || pathname.startsWith("/health/"),
  },
  {
    key: "care",
    href: "/portal",
    label: "My care",
    icon: UserRound,
    active: (pathname: string) =>
      pathname === "/portal" || pathname.startsWith("/portal/"),
  },
] as const;

function keyboardIsOpenOnFormControl(): boolean {
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  return (
    active.tagName === "INPUT" ||
    active.tagName === "TEXTAREA" ||
    active.tagName === "SELECT" ||
    active.isContentEditable
  );
}

/**
 * Shared mobile discovery/navigation dock for public care surfaces.
 *
 * Discovery is network-first: pharmacy, medicine and service browsing are peers.
 * Transactional actions such as refill/order stay inside the page or selected
 * pharmacy journey instead of consuming a permanent global tab.
 */
export default function LandingMobileActionBar() {
  const pathname = usePathname() || "/";
  const eligible = shouldShowMobileCareDock(pathname);
  const [visible, setVisible] = useState(false);
  const lastScrollY = useRef(0);
  const footerNear = useRef(false);
  const idleTimer = useRef<number | null>(null);
  const animationFrame = useRef<number | null>(null);

  useEffect(() => {
    if (!eligible) return;

    const revealAfter = 120;
    lastScrollY.current = window.scrollY;

    const clearIdleTimer = () => {
      if (idleTimer.current !== null) {
        window.clearTimeout(idleTimer.current);
        idleTimer.current = null;
      }
    };

    const canShow = () =>
      window.scrollY >= revealAfter &&
      !footerNear.current &&
      !keyboardIsOpenOnFormControl();

    const settleVisible = () => setVisible(canShow());

    const evaluateScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      lastScrollY.current = currentY;

      if (!canShow()) {
        setVisible(false);
      } else if (delta < -5) {
        setVisible(true);
      } else if (delta > 9) {
        setVisible(false);
      }

      clearIdleTimer();
      idleTimer.current = window.setTimeout(settleVisible, 280);
    };

    const onScroll = () => {
      if (animationFrame.current !== null) return;
      animationFrame.current = window.requestAnimationFrame(() => {
        animationFrame.current = null;
        evaluateScroll();
      });
    };

    const onFocusIn = () => {
      if (keyboardIsOpenOnFormControl()) setVisible(false);
    };

    const onFocusOut = () => {
      clearIdleTimer();
      idleTimer.current = window.setTimeout(settleVisible, 180);
    };

    const footer = document.getElementById("site-footer");
    const observer = footer
      ? new IntersectionObserver(
          ([entry]) => {
            footerNear.current = Boolean(entry?.isIntersecting);
            if (footerNear.current) setVisible(false);
            else settleVisible();
          },
          { rootMargin: "0px 0px 96px 0px", threshold: 0 },
        )
      : null;

    if (footer && observer) observer.observe(footer);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    settleVisible();

    return () => {
      observer?.disconnect();
      clearIdleTimer();
      if (animationFrame.current !== null) {
        window.cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, [eligible, pathname]);

  if (!eligible) return null;
  const isVisible = eligible && visible;

  return (
    <nav
      data-mobile-care-dock="true"
      aria-label="Browse Afyvia"
      aria-hidden={!isVisible}
      className={`fixed inset-x-2 z-50 grid grid-cols-5 gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/95 p-1.5 shadow-[var(--elev-3)] backdrop-blur-md transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none lg:hidden ${
        isVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-[calc(100%+1rem)] opacity-0"
      }`}
      style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        const active = action.active(pathname);

        return (
          <Link
            key={action.key}
            href={action.href}
            aria-current={active ? "page" : undefined}
            tabIndex={isVisible ? undefined : -1}
            className={`group relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-center text-[11px] font-semibold leading-tight transition-[transform,background-color,color] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus,var(--brand-primary))] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface-elevated)] ${
              active
                ? "bg-[var(--brand-primary)] text-[var(--brand-on-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
            }`}
          >
            <Icon className="h-[1.15rem] w-[1.15rem] shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span className="max-w-full truncate">{action.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
