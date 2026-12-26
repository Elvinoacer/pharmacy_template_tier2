"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const SmoothScrollContext = createContext<Lenis | null>(null);

export interface SmoothScrollProviderProps {
  children: ReactNode;
}

const MODAL_SELECTOR = '[aria-modal="true"], dialog[open]';
const DEFAULT_HEADER_OFFSET = 112;

function getHeaderOffset(): number {
  if (typeof window === "undefined") return DEFAULT_HEADER_OFFSET;
  const raw = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue("--public-header-offset")
    .trim();
  if (!raw) return DEFAULT_HEADER_OFFSET;
  if (raw.endsWith("rem")) {
    const rem = Number.parseFloat(raw);
    const rootFont =
      Number.parseFloat(
        window.getComputedStyle(document.documentElement).fontSize,
      ) || 16;
    return Number.isFinite(rem) ? rem * rootFont : DEFAULT_HEADER_OFFSET;
  }
  const px = Number.parseFloat(raw);
  return Number.isFinite(px) ? px : DEFAULT_HEADER_OFFSET;
}

/**
 * Access the active Lenis smooth-scroll instance on public routes.
 * Returns `null` on bare operational routes or under `prefers-reduced-motion: reduce`.
 */
export function useSmoothScroll(): Lenis | null {
  return useContext(SmoothScrollContext);
}

/**
 * Public-route Lenis smooth-scroll provider tuned for calm editorial feel.
 * - Imports `lenis/dist/lenis.css` here so only public routes bundle it.
 * - Resets scroll cleanly on `usePathname()` transitions (unless hash anchor).
 * - Smoothly intercepts same-page `#anchor` links respecting `--public-header-offset`.
 * - Pauses automatically when `[aria-modal="true"]` or `dialog[open]` exists in DOM.
 * - Honors `data-lenis-prevent` / `data-lenis-prevent-horizontal` natively.
 * - Completely bypasses/destroys Lenis under `prefers-reduced-motion: reduce`.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathnameRef = useRef<string | null>(null);
  const pausedByModalRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: MutationObserver | null = null;
    let modalCheckRaf: number | null = null;
    let activeInstance: Lenis | null = null;

    const syncModalPause = () => {
      modalCheckRaf = null;
      const instance = lenisRef.current;
      if (!instance) return;
      const hasModal = document.querySelector(MODAL_SELECTOR) !== null;
      if (hasModal && !pausedByModalRef.current) {
        pausedByModalRef.current = true;
        instance.stop();
      } else if (!hasModal && pausedByModalRef.current) {
        pausedByModalRef.current = false;
        instance.start();
        instance.resize();
      }
    };

    const scheduleModalSync = () => {
      if (modalCheckRaf === null) {
        modalCheckRaf = window.requestAnimationFrame(syncModalPause);
      }
    };

    const handleAnchorClick = (event: MouseEvent) => {
      const instance = lenisRef.current;
      if (!instance || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const origin = event.target as Element | null;
      const anchor = origin?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || !rawHref.includes("#")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        url.search !== window.location.search
      ) {
        return;
      }

      const hash = url.hash;
      if (!hash || hash === "#") return;

      if (hash === "#top") {
        event.preventDefault();
        instance.scrollTo(0);
        if (window.location.hash !== hash) {
          window.history.pushState(null, "", hash);
        }
        return;
      }

      const id = decodeURIComponent(hash.slice(1));
      const targetEl = document.getElementById(id);
      if (!targetEl) return;

      event.preventDefault();
      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }
      instance.scrollTo(targetEl, { offset: -getHeaderOffset() });
    };

    const teardown = () => {
      document.removeEventListener("click", handleAnchorClick);
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (modalCheckRaf !== null) {
        window.cancelAnimationFrame(modalCheckRaf);
        modalCheckRaf = null;
      }
      if (activeInstance) {
        activeInstance.destroy();
        activeInstance = null;
      }
      lenisRef.current = null;
      pausedByModalRef.current = false;
      setLenis(null);
    };

    const setup = () => {
      teardown();
      if (reducedQuery.matches) {
        return;
      }

      const instance = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.92,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: true,
        autoResize: true,
        autoToggle: true,
        overscroll: true,
        stopInertiaOnNavigate: true,
        respectReducedMotion: true,
      });

      activeInstance = instance;
      lenisRef.current = instance;
      setLenis(instance);

      // Pause cleanly if a modal is already open on mount or opens later.
      scheduleModalSync();
      observer = new MutationObserver(scheduleModalSync);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-modal", "open"],
      });

      document.addEventListener("click", handleAnchorClick);
    };

    setup();

    const onReducedChange = () => {
      setup();
    };

    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", onReducedChange);
    } else {
      reducedQuery.addListener(onReducedChange);
    }

    return () => {
      if (typeof reducedQuery.removeEventListener === "function") {
        reducedQuery.removeEventListener("change", onReducedChange);
      } else {
        reducedQuery.removeListener(onReducedChange);
      }
      teardown();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (prevPathnameRef.current === null) {
      prevPathnameRef.current = pathname;
      return;
    }

    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    const instance = lenisRef.current;
    const hash = window.location.hash;

    if (instance) {
      instance.reset();
      if (pausedByModalRef.current && !document.querySelector(MODAL_SELECTOR)) {
        pausedByModalRef.current = false;
        instance.start();
      }
      if (!hash) {
        instance.scrollTo(0, { immediate: true });
      } else {
        const id = decodeURIComponent(hash.slice(1));
        const target = document.getElementById(id);
        if (target) {
          instance.scrollTo(target, {
            offset: -getHeaderOffset(),
            immediate: true,
          });
        }
      }
      instance.resize();
      return;
    }

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [pathname]);

  return (
    <SmoothScrollContext.Provider value={lenis}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
