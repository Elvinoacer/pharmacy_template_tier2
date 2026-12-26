# Public Motion, Craft & Compact Mobile UX Specification

> **Status:** Wave 1 Research & Architecture Contract  
> **Repo baseline:** `45400b8` (`fix(ui): portal medicine filter panel across viewports`)  
> **Smooth scroll runtime:** `lenis@1.3.32` (installed in `package.json`, exports `.`, `./react`, `./snap`, `./dist/*`)  
> **Palette invariant:** Strictly preserve **Alabaster & Midnight Sapphire** (light) and **Architectural Obsidian** (dark) from [tokens.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/styles/tokens.css). Zero neon-green/cyberpunk/violet drift.

---

## 1. Repository Baseline & Portal Preservation Contract

### 1.1 Pulled Commit & Installed Dependency
- `main` fast-forwarded to **`45400b8`** (`fix(ui): portal medicine filter panel across viewports`), updating [ListingChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/ListingChrome.tsx) and [listing.module.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/listing.module.css).
- `lenis` **`^1.3.32`** installed (`node_modules/lenis/package.json` version `1.3.32`). Available entry points include `lenis`, `lenis/react` (`ReactLenis`, `useLenis`, `LenisRef`), `lenis/snap`, and `lenis/dist/lenis.css`.

### 1.2 [ListingChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/ListingChrome.tsx) Portal Contract (MUST Stay 100% Intact)
Commit `45400b8` moved the Refine filter drawer/popover out of the transformed/overflow-clipped listing bar using `createPortal(..., document.body)` gated by `sheetOpen && portalReady`:

- **Backdrop:** `<button className={styles.backdrop} ... />` — `position: fixed; inset: 0; z-index: 260;` (scrim on mobile `<840px`, transparent click-catcher on desktop `>=840px`).
- **Panel:** `<div ref={sheetRef} id={sheetId} className={styles.sheet} role="dialog" aria-modal="true" tabIndex={-1} ...>` — `position: fixed; z-index: 261; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;`.
- **Responsive switch (`840px` media query):**
  - `<840px` (mobile bottom sheet): locks `document.body.style.overflow = "hidden"`, max height `min(78dvh, 640px)`, drag handle visible.
  - `>=840px` (desktop anchored popover): restores body overflow, positions via `desktopPosition` (`top`, `left`, `width <= 320px`, `maxHeight <= min(70vh, 540px)`) recalculated on `resize` and capture-phase `scroll` (`window.addEventListener("scroll", syncLayout, true)`), Escape dismissal, Tab focus trap, and focus restoration to trigger.

**Required minimal Lenis integration hooks (do NOT refactor the portal, z-index, positioning, or focus trap):**
1. Add `data-lenis-prevent` to `.sheet` (lines ~300–318 of [ListingChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/ListingChrome.tsx)) so wheel/touch/keyboard scrolling inside the Refine panel uses native scrolling and never leaks into Lenis.
2. Add `data-lenis-prevent` to `.backdrop` (lines ~294–299) so wheel events hovering over the dimmed backdrop on mobile (or transparent click-catcher on desktop) do not scroll the page underneath while the dialog is open.
3. Add `data-lenis-prevent-horizontal` to horizontal scroll-snap rails in [listing.module.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/listing.module.css) consumers: `.chips` toolbar (`ListingChrome.tsx` line ~252) and `.rail`, `.posterRail`, `.windowRail` carousels, because Lenis explicitly does not support native CSS `scroll-snap-type: x mandatory`.
4. Note on capture-phase `scroll` listener: Lenis emits native scroll positions, so `syncLayout` continues to reposition the desktop popover smoothly during scroll; test that desktop popover stays glued to `triggerRef` under inertial scroll.
5. **Other overlays needing `data-lenis-prevent`:**
   - [Modal.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/Modal.tsx): add `data-lenis-prevent` on `.modal-backdrop` and the scrollable body container (`overflow-y-auto overscroll-contain`), and pause/resume Lenis while `open === true` (since `Modal` locks `document.body.style.overflow = "hidden"`).
   - [QuickPageAssist.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/assist/QuickPageAssist.tsx): add `data-lenis-prevent` on the drawer/dialog scroll region and backdrop since it sets `document.body.style.overflow = "hidden"` on open.

---

## 2. Canonical Palette Mapping (Zero Palette Drift)

All motion light sources, beams, glimmers, and atmospheric washes **must** derive from existing CSS custom properties in [tokens.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/styles/tokens.css) (respecting tenant overrides via `[data-tenant-theme="true"]`):

| Visual Role | Light (*Alabaster & Midnight Sapphire*) | Dark (*Architectural Obsidian*) | Notes |
| --- | --- | --- | --- |
| Primary canvas | `--bg-canvas` (`#faf8f4`) | `--bg-canvas` (`#0b0f14`) | Never hardcode pure `#fff` / `#000` |
| Card surface | `--bg-surface` (`#ffffff`) | `--bg-surface` (`#161d27`) | Solid backing beneath text |
| Elevated surface | `--bg-surface-elevated` (`#ffffff`) | `--bg-surface-elevated` (`#212c3b`) | Interactive cards, pills |
| Dark editorial band | `--surface-dark-band` (`#0d1624`) | `--surface-dark-band` (`#111a28`) | Host for starfield & brighter beams |
| Primary light/beam | `--brand-primary` (`#1b3a63`) | `--brand-primary` (`#96c6fc`) | Conduit fill, border glimmer core |
| Beam highlight / spark | `--brand-primary-hover` (`#132947`) | `--brand-primary-hover` (`#b8d9fd`) | Active node ring, glint peak |
| Warm accent glint | `--accent-warm` (`#8f4224`) | `--accent-warm` (`#ebb387`) | Secondary beam tail, warm micro-glint |
| Cool soft pool | `--brand-soft` (`#e8eff7`) | `--brand-soft` (`#16263b`) | Atmospheric aurora pool A |
| Warm soft pool | `--accent-warm-soft` (`#f7ebe4`) | `--accent-warm-soft` (`#2c2019`) | Atmospheric aurora pool B |
| Base hairline | `--border-subtle` (`#e2dcd0`) | `--border-subtle` (`#273140`) | Inactive border track |
| Interactive ring | `--border-focus` (`#1b3a63`) | `--border-focus` (`#96c6fc`) | `:focus-visible` `2px` outline, `>=3:1` |

---

## 3. Neon-Inspired Motion Craft (`neon.com` Aesthetic)

Neon's signature polish pairs crisp architectural dark/light layout discipline with **measured, scroll-tied light energy**: a hairline vertical conduit that draws itself as you read, nodes that illuminate when the beam crosses them, and soft atmospheric pools behind hero/story bands.

### 3.1 Scroll-Drawn Vertical Conduit / Light Beam (`scaleY`)
Use on `StickyStorySection` (desktop `>=1024px` narrative rail) and editorial step timelines—never animate `height` or `top`.

- **Track:** `position: absolute; top: 0; bottom: 0; left: ...; width: 1px;` using `var(--border-subtle)`.
- **Fill beam:** `width: 100%; height: 100%; transform-origin: top center; transform: scaleY(var(--beam-progress, 0)); will-change: transform;`
- **Beam gradient:**
  - Light mode: `linear-gradient(to bottom, var(--brand-primary) 0%, var(--brand-primary) 72%, var(--accent-warm) 100%)`
  - Dark mode: `linear-gradient(to bottom, var(--brand-primary) 0%, var(--brand-primary-hover) 78%, var(--accent-warm) 100%)`
- **Leading spark tip (optional):** A tiny `6px × 24px` blurred/soft radial pseudo-element riding the bottom edge, or a separate `translate3d(0, calc(var(--beam-progress, 0) * var(--track-h)), 0)` node using opacity + transform only (avoid animated `box-shadow`!).
- **Dual-engine driver (matches existing [ScrollProgressRail.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/motion/ScrollProgressRail.tsx) pattern):**
  1. **Native CSS Scroll-Driven Animation** when `CSS.supports("animation-timeline", "view()")` (progressive enhancement in Chromium/Safari 26+; Firefox fallback below):
     ```css
     @supports (animation-timeline: view()) {
       @media (prefers-reduced-motion: no-preference) {
         .conduitFill {
           animation: afyvia-conduit-draw linear both;
           animation-timeline: --story-timeline; /* named view-timeline on section */
           animation-range: entry 20% exit 80%;
         }
       }
     }
     @keyframes afyvia-conduit-draw {
       from { transform: scaleY(0); }
       to { transform: scaleY(1); }
     }
     ```
  2. **JS fallback:** When unsupported, update `--beam-progress` via a single passive `rAF` callback (or `useLenis` scroll callback writing directly to `el.style.setProperty(...)` with **zero React state updates per frame**).
  3. **Reduced motion:** Show conduit fully drawn (`scaleY(1)`) or matched to active step with `transition: none`.

### 3.2 Glowing Node Activations
Each chapter dot / milestone node along the conduit shifts from recessed hairline to crisp illuminated beacon:
- **DOM structure:** Two stacked GPU layers inside a `12px × 12px` relative node:
  - Core dot: `border: 1.5px solid var(--border-strong); background: var(--bg-canvas);` → active uses `border-color: var(--brand-primary); background: var(--brand-primary);`.
  - Outer halo: `::after` pseudo-element with pre-painted `radial-gradient(circle, color-mix(in srgb, var(--brand-primary) 42%, transparent) 0%, transparent 70%)`, `inset: -8px`, animated purely via `opacity` (`0 → 1`) and `transform` (`scale(0.6) → scale(1)`), `duration: var(--dur-base)` (`260ms`), `var(--ease-out-ui)`.
- **No continuous pulsing:** Once lit, a node holds calmly. Avoid animating `box-shadow` spread.
- **Accessibility:** Active chapter carries `aria-current="step"`. Visual activation must always be paired with bold/high-contrast label or step index change (never color alone).

### 3.3 Calibrated Atmospheric Aurora Pools
Soft, static (or ultra-slow drifting `translate3d` ≤24px) radial pools restore subtle depth *without* reviving the retired heavy full-page blurred aurora mesh in [aurora.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/styles/aurora.css):
- **Placement:** Hero backdrop and `--surface-dark-band` editorial sections only (`isolation: isolate; overflow: clip;` on parent; pool layer is `position: absolute; inset: 0; pointer-events: none; z-index: -1;` with `aria-hidden="true"`).
- **No runtime CSS `filter: blur()` on huge animating layers.** Bake softness directly into wide multi-stop `radial-gradient()` stops terminating at `transparent 65–72%`:
  - **Light canvas (*Alabaster*):** Max peak alpha `0.38–0.55` of `--brand-soft` (`#e8eff7`) or `--accent-warm-soft` (`#f7ebe4`) — or `0.06–0.09` alpha of `--brand-primary` (`#1b3a63`) / `--accent-warm` (`#8f4224`). Reads as warm architectural sunlight through frosted glass.
  - **Dark canvas (*Obsidian*):** Max peak alpha `0.14–0.18` of `--brand-primary` (`#96c6fc`) and `0.08–0.11` of `--accent-warm` (`#ebb387`) over `#0b0f14` / `#111a28`.
- **Optional drift:** If animated, use a single compositor-only `transform: translate3d(...)` loop ≥20s under `@media (prefers-reduced-motion: no-preference)`, paused off-screen / when `document.hidden`. Static by default on mobile (`<768px`) to protect battery and fill rate.

---

## 4. Resend-Inspired Craft (`resend.com` Aesthetic)

Resend balances near-monochrome restraint with tactile physical cues: floating 3D focal geometry, quiet twinkling micro-glints on dark surfaces, and crisp 1px specular borders that respond to cursor proximity.

### 4.1 Floating 3D Sculptural Tilt (Focal Hero / Showcase Cards Only)
Limit to **1 hero sculptural centerpiece** (or 1–2 showcase cards per viewport — never entire dense catalogs).
- **Perspective & depth:**
  - Apply `perspective(1000px)` directly inside the element's `transform` string (binds each element's vanishing point independently without cross-card distortion):
    `transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0);`
  - Add `transform-style: preserve-3d` on the stage wrapper; give inner foreground chip/badge/preview layers subtle `translateZ(18px–28px)` separation.
- **Clamped angles (editorial calm):**
  - Derive from pointer offset relative to card center `[-0.5, 0.5]`.
  - Cap tilt at **`±6deg` on Y and `±4.5deg` on X** (calmer than marketing demos at `±9–16deg`).
  - Smooth pointer updates via rAF lerp (write CSS vars `--rx`, `--ry` directly to `el.style`, zero React re-renders).
  - On `pointerleave`, reset smoothly with `transition: transform 320ms var(--ease-out-ui)`.
- **Idle float (hero centerpiece only):** Subtle `translate3d(0, -6px, 0)` sine bob over `7s ease-in-out infinite`, paused under `prefers-reduced-motion: reduce` and when off-screen.
- **Input & reduced-motion gate:** Enable pointer tilt strictly inside `@media (hover: hover) and (pointer: fine)` and `(prefers-reduced-motion: no-preference)`. Touch devices render completely flat with zero stuck hover tilt.

### 4.2 Subtle Twinkling Starfield / Micro-Glint Field (Dark Bands Only)
Reserved exclusively for `--surface-dark-band` (`#0d1624` / `#111a28`) and `--surface-footer` (`#0a0f18`) — never on light alabaster canvases.
- **Separate depth from twinkle:** Do not run one synchronized opacity keyframe across all dots or animate shadows.
- **Budget:** **18–32 total micro-glints** (1px–2px circular dots + max 2–3 tiny 4-point CSS/SVG specular glints) across 2–3 staggered CSS groups (`.glintA`, `.glintB`, `.glintC`) with prime-ratio durations (`4.3s`, `5.9s`, `7.1s`) and staggered negative `animation-delay`.
- **Implementation:** Pure `opacity` keyframes oscillating gently between `0.15` and `0.55` (never flashing `0 → 1`) in `--brand-primary` (`#96c6fc`) / `#f1f5f9` / faint `--accent-warm` (`#ebb387`). Use `aria-hidden="true"` and `pointer-events: none`.
- **Reduced motion & hidden tabs:** Freeze at calm rest opacity (`0.28`) under `prefers-reduced-motion: reduce`.

### 4.3 1px Pointer-Tracking Border Glimmer / Specular Sweep
Upgrade path for [SpotlightCard.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/landing/SpotlightCard.tsx) (currently a pass-through stub) or a sibling `GlimmerCard` primitive for high-value landing/pricing/feature cards.

- **Technique (`mask-composite: exclude` on `::before`):** Keeps rounded corners razor sharp and works over any solid or translucent card surface without nested wrapper bloat.
  ```css
  .glimmerCard {
    position: relative;
    isolation: isolate;
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface);
  }

  .glimmerCard::before {
    content: "";
    position: absolute;
    inset: -1px; /* align directly over the 1px base border */
    border-radius: inherit;
    padding: 1px;
    pointer-events: none;
    background: radial-gradient(
      260px circle at var(--mx, 50%) var(--my, 50%),
      color-mix(in srgb, var(--brand-primary) 72%, transparent),
      color-mix(in srgb, var(--accent-warm) 36%, transparent) 38%,
      transparent 72%
    );
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity var(--dur-fast) var(--ease-out-ui);
  }

  /* Optional faint interior specular wash (<= 8% light, <= 12% dark) */
  .glimmerCard::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(
      340px circle at var(--mx, 50%) var(--my, 50%),
      color-mix(in srgb, var(--brand-primary) 7%, transparent),
      transparent 65%
    );
    opacity: 0;
    transition: opacity var(--dur-fast) var(--ease-out-ui);
  }
  ```
- **Grid-level shared light source:** Listen to `pointermove` once on the parent card grid (not per card) with a `requestAnimationFrame` throttle; update `--mx` / `--my` relative to each card's cached `getBoundingClientRect()` (refreshed on scroll/resize/enter) so neighboring card edges subtly catch the light as the cursor nears them.
- **Sticky-glow prevention:** Toggle `opacity: 1` via `[data-hovering="true"]` (cleared on `pointerleave` + `pointercancel`), never leave the radial mask visible after pointer exit.
- **Keyboard parity & focus:** Any card containing focusable controls shows the glimmer ring on `:focus-within` / `:focus-visible` centered on the focused element (hover without focus is half a component).
- **Touch & reduced motion:** Wrap pointer tracking in `(hover: hover) and (pointer: fine)`. Under `prefers-reduced-motion: reduce`, remove transitions and skip continuous tracking (allow static `:focus-visible` ring).
- **Forced colors:** Inside `@media (forced-colors: active)`, hide `::before`/`::after` and keep `border: 1px solid CanvasText`.

---

## 5. Lenis Smooth Scroll + Next.js 16 App Router Integration

### 5.1 Provider Placement & Route Scoping
- Create a dedicated client component (e.g., `app/components/motion/SmoothScrollProvider.tsx`) mounted inside [AppChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/AppChrome.tsx) — **not** in [layout.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/layout.tsx) above `AppChrome`'s bare-route early return!
  - Reason: `AppChrome` already excludes `/admin`, `/portal`, `/caregiver`, `/platform`, `/login`, `/register`, `/onboard`, `/p/*` operational shells via `BARE_PREFIXES` (lines 31–42). Public marketing, listing, and care routes get silky inertial scroll while dense operational dashboards keep crisp native scroll and zero overhead.
  - Note: Also check [layout.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/layout.tsx) line 203 — `<html data-scroll-behavior="smooth">` triggers native CSS smooth scrolling which **fights Lenis** during `scrollTo` and router navigation. When Lenis is active on public routes, add `lenis/dist/lenis.css` (which sets `html.lenis, html.lenis body { height: auto; }` and `.lenis.lenis-smooth { scroll-behavior: auto !important; }`) so CSS smooth-scroll is overridden cleanly whenever Lenis owns the viewport.

### 5.2 Recommended Lenis v1.3.32 Configuration
```tsx
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

function LenisRouteReset() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    // Stop in-flight inertia and sync Lenis's internal target to Next.js scroll restoration.
    lenis.reset();
    // Ensure fresh route starts at top when no hash fragment is present.
    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }
    lenis.resize();
  }, [pathname, lenis]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,           // Keep native iOS/Android touch momentum (no lag/jank)
        anchors: { offset: -128 },  // Respect --public-header-offset (8rem)
        stopInertiaOnNavigate: true,
        respectReducedMotion: true, // Native Lenis 1.3.x: forces lerp=1 & instant scrolls live
        autoResize: true,
        overscroll: true,
        autoToggle: true,           // Auto-stops when body overflow becomes hidden (modals/sheets)
      }}
    >
      <LenisRouteReset />
      {children}
    </ReactLenis>
  );
}
```

### 5.3 Critical Integration Gotchas (Verified Against Lenis 1.3.32 Docs)
1. **`autoToggle: true` + modal body locks:** Lenis v1.3.32 supports automatically calling `stop()`/`start()` when the wrapper's `overflow` becomes `hidden` (Safari > 17.3, Chrome > 116, Firefox > 128). Still add an explicit helper hook or `data-lenis-prevent` on portaled overlays (`ListingChrome`, `Modal`, `QuickPageAssist`) for 100% browser coverage (including older Safari/WebView).
2. **Do NOT enable `allowNestedScroll: true` globally:** Per Lenis README, it walks the DOM tree on every scroll event and hurts performance. Prefer targeted `data-lenis-prevent` attributes on known scrollable overlays/containers.
3. **Horizontal scroll-snap rails:** Lenis does not support CSS `scroll-snap`. Keep `data-lenis-prevent-horizontal` on `.chips`, `.rail`, `.posterRail`, `.windowRail`, and any horizontal mobile pill strip.
4. **`usePathname()` + `stopInertiaOnNavigate: true`:** Without both, scrolling and clicking a Next.js `<Link>` mid-inertia can land the user halfway down the next route. Also call `lenis.resize()` if lazy-loaded images or tabbed panels change document height (`StickyStorySection` mobile tabs!).
5. **Respect `prefers-reduced-motion`:** With `respectReducedMotion: true` (default in v1.3.32), Lenis dynamically monitors the OS media query without reload, forces `lerp: 1` (1:1 native tracking), and makes programmatic scrolls instant while keeping `useLenis` scroll hooks alive for any DOM sync.
6. **Zero React re-renders on scroll:** In any `useLenis((lenis) => ...)` consumer, mutate refs / CSS custom properties directly — never call `setState`.
7. **Syncing `StickyStorySection` jump clicks:** When `StickyStorySection`'s `jumpToChapter()` runs while Lenis is mounted, prefer `lenis.scrollTo(target, { offset: -96 })` (falling back to native `scrollIntoView` when Lenis isn't present or on reduced motion).

---

## 6. Compact Mobile UX Sizing Contract (`<640px` & `<1024px`)

Mobile pharmacy users are often one-handed and searching under urgency. Avoid oversized "chunky desktop" padding and multi-card vertical sprawl while staying WCAG compliant.

### 6.1 Button & Control Height Scale
Per WCAG 2.2 Level AA (SC 2.5.8) the hard floor is `24×24px`; WCAG AAA / Apple HIG recommends `44pt` (`48dp` Android Material 3). We balance sleek visual compactness with generous hit regions:

| Control Tier | Visual Height | Effective Hit Area | Spacing | Usage |
| --- | --- | --- | --- | --- |
| Primary CTA / Submit | `40–44px` | `>=44px` tall | `>=8px` gap | Hero search button, Booking, Upload Rx |
| Compact Pill / Chip / Tab | `36–40px` | `>=40–44px` (via padding or `::after` hit-slop) | `>=6–8px` gap | Quick-intent chips, story tab pills, filter chips |
| Inline Icon Action | `36–40px` visual | `44×44px` button box | `>=8px` gap | Scan pack icon, search clear, close `X` |
| Desktop Density (`>=640px`) | `36–40px` | `36–44px` | `>=6px` | Secondary pills, nav chips |

> **Target-size technique:** For sleek `36px` visual pills inside compact bars, expand the interactive hit area invisibly with `min-height: 44px` transparent wrapper or `::after { content: ""; position: absolute; inset: -4px 0; }` ensuring zero overlap with neighboring targets.
> **iOS zoom guard:** All `<input type="search">` / `<input type="text">` / `<select>` MUST remain **`font-size: 16px` (`text-base`)** on mobile to prevent Safari auto-zoom.

### 6.2 Single-Row Inline Mobile Search Capsule
Targets [HeroSearchBar.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/landing/HeroSearchBar.tsx), which currently stacks two full rows on mobile (`grid-cols-1` input row + `grid-cols-2` Scan/Search buttons at `min-h-12` = ~120px tall).

**New mobile contract (`<640px`):**
- Single horizontal rounded-full capsule: **`height: 48px–52px` total** (down from ~120px!), `padding: 4px 4px 4px 12px`, `display: flex; align-items: center; gap: 6px;`.
- Slot order left → right:
  1. Subtle `Search` icon (`16px`, `aria-hidden`).
  2. `<input type="search">` (`flex: 1; min-width: 0; font-size: 16px; height: 40px;`) with short placeholder (`"Search medicine or symptom"`).
  3. Compact icon-only Scan button (`<Link href="/medicines?photo=1">`, `h-10 w-10` visual, `aria-label="Scan a medicine pack"`).
  4. Compact Submit button (`h-10`, icon-only `ArrowRight` on `<380px` or sleek `px-3.5` `"Go"`/`"Search"` pill on `380–639px`).
- Quick-intent pills below: **single horizontal swipe row** (`flex-nowrap overflow-x-auto no-scrollbar data-lenis-prevent-horizontal`), sleek `36px` visual height (`min-h-[36px]`), `gap-1.5` (`6px`), instead of wrapping into 2 vertical rows.

### 6.3 Tabbed Mobile Story Switcher (Eliminates 3-Card Vertical Elongation)
Targets [StickyStorySection.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/motion/StickyStorySection.tsx), which currently renders all 3 chapters stacked in `storyMobileList` (~1,600–2,000px vertical height on mobile).

**New mobile/tablet contract (`<1024px`):**
- Replace the 3 stacked cards with a **single-panel tabbed switcher** (~480–580px total height — ~65% shorter scroll!):
  - **Compact tablist** (`role="tablist"`, single horizontal row, `gap: 6px`, `padding: 4px`, rounded pill track in `--bg-surface-subtle` with `1px solid var(--border-subtle)`):
    - Each tab (`role="tab"`, `aria-selected`, `aria-controls`): `36–40px` visual height (≥44px hit slop), displays tabular index `01` / `02` / `03` + concise 1–2 word label.
    - Active tab gets a crisp sliding or solid pill indicator (`--bg-surface` + `--elev-1` + `--brand-primary` text, plus `aria-selected="true"`).
    - Full keyboard support (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
  - **Single active panel** (`role="tabpanel"`, `aria-labelledby`): renders the active chapter's `16/10` (or `4/3` compact max-height) image, index kicker, heading, 2–3 line description, preview slot, and action CTA.
  - **Transition:** GPU-only cross-fade + subtle `translate3d(0, 6px, 0)` enter (`220ms var(--ease-out-ui)`) gated behind `prefers-reduced-motion: no-preference`. Preload adjacent images (`loading="eager"` on active, `loading="lazy"` or background prefetch for siblings) to prevent layout shift; call `lenis?.resize()` when panel height changes.
  - **Non-JS / SSR safety:** Default `activeIndex = 0`; server-rendered HTML displays chapter 01 immediately with zero blank flash.

### 6.4 Scroll-Threshold FAB Reveal
Targets [QuickPageAssist.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/assist/QuickPageAssist.tsx) (which already hides when `#site-footer` intersects via `IntersectionObserver`).

**Added reveal choreography:**
- **Initial threshold:** Hide the floating Ask/Assist FAB above the fold (`scrollY < 280px` on mobile, `< 360px` on desktop) so it never competes with the hero search capsule or primary CTA.
- **Scroll-direction polish (optional, calm):** On mobile, stay visible after passing the threshold when stationary or scrolling up; optionally collapse extended label to icon-only compact `44–48px` circle when scrolling down. Never jitter every pixel — apply hysteresis (`>= 24px` delta) and passive scroll / `useLenis` subscription.
- **Positioning:** Bottom-right above mobile safe area (`calc(16px + env(safe-area-inset-bottom))`, or clearing `CareMobileNav` / `MobileCareDock` when present), keeping `44–48px` circular tap target.
- **Animation:** GPU-only `transform: translate3d(0, 12px, 0) scale(0.92)` + `opacity: 0` → `translate3d(0, 0, 0) scale(1)` + `opacity: 1` (`220ms var(--ease-out-ui)`), plus `pointer-events: none; visibility: hidden` when hidden so screen readers/keyboard focus don't trap on an invisible button!

---

## 7. GPU Performance Guardrails & Motion Budget

1. **Compositor-only properties:** Animate ONLY `transform` (`translate3d`, `scale`, `scaleX`, `scaleY`, `rotateX`, `rotateY`) and `opacity`. Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, `filter: blur()`, or `box-shadow`.
2. **Pre-painted glow layers:** Instead of animating `box-shadow` or `filter`, render soft radial glow/bloom on a pseudo-element and animate its `opacity` (and tiny `scale`).
3. **`will-change` hygiene:** Apply `will-change: transform` / `opacity` strictly on actively scrubbed elements (`.conduitFill`, `.railFill`, tilt stage during hover). Do **not** spray `will-change` across repeating catalog cards or static sections.
4. **Zero React state in scroll/pointer loops:** Write `--scroll-progress`, `--beam-progress`, `--mx`, `--my`, `--rx`, `--ry` directly to DOM refs inside `requestAnimationFrame`.
5. **No `allowNestedScroll` DOM walks:** Use explicit `data-lenis-prevent` / `data-lenis-prevent-horizontal`.
6. **Respect `content-visibility: auto`:** [performance-overrides.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/performance-overrides.css) applies `content-visibility: auto; contain-intrinsic-size: 800px;` to `[data-defer-paint="true"]`. Do not place scroll-linked `view()` timelines or sticky positioning inside a `content-visibility: auto` container if accurate entry offsets are needed before paint.
7. **Pause off-screen & hidden-tab loops:** Gate idle float/twinkle/drift animations off when `document.hidden` (`visibilitychange`) or outside viewport (`IntersectionObserver`).
8. **Accessibility media queries (mandatory on every new CSS animation):**
   - `@media (prefers-reduced-motion: reduce)` → disable idle drift, twinkle, 3D tilt, and continuous fades; show final visible state immediately (`opacity: 1; transform: none;`).
   - `@media (forced-colors: active)` → disable decorative masked borders/washes and enforce `1px solid CanvasText` boundaries.
   - `@media (hover: hover) and (pointer: fine)` → gate all cursor-tracking glimmer and 3D tilt effects.
9. **Mobile hardware sanity:** Disable continuous aurora drift on `<768px` and limit simultaneous twinkling dots to `<= 32`.

---

## 8. WCAG 2.2 AA+ Contrast Safety Over Atmospheric Washes

Every text/background pair must remain compliant at the **brightest frame** of any aurora pool, spotlight wash, or twinkle pulse — never audit only the calm rest frame:

- **Body text (`<18px` normal, `<14px` bold):** `>= 4.5:1` contrast ratio (AA).
- **Large display headings (`>=18px` / `24px`):** `>= 3.0:1` contrast ratio (AA).
- **Control borders & `:focus-visible` outlines:** `>= 3.0:1` against adjacent ground (use `--border-control` and `--border-focus`).
- **Surface wash opacity caps:**
  - Pointer-tracking interior card wash (`::after`): **`<= 8%` (`0.08`)** of `--brand-primary` in light mode, **`<= 12–14%` (`0.12–0.14`)** in dark mode.
  - Hero aurora radial pool behind text:
    - Light canvas: use `--brand-soft` (`#e8eff7`) / `--accent-warm-soft` (`#f7ebe4`) at `<= 55%` alpha (or `--brand-primary` at `<= 9%` alpha). `#14181f` text retains `> 13:1` contrast; `#404652` retains `> 7.5:1`.
    - Dark canvas: use `--brand-primary` (`#96c6fc`) at `<= 16%` alpha, `--accent-warm` (`#ebb387`) at `<= 10%` alpha over `#0b0f14` / `#111a28`. `#f1f5f9` text retains `> 11:1` contrast; `#c8d2de` retains `> 7.8:1`.
- **Edge scrim safety:** Keep dark editorial media overlays opaque enough (`>= 0.72` at caption bottom edge) so white titles always clear `4.5:1`.
- **Decorative isolation:** All aurora pools, conduits, sparks, and micro-glints must carry `aria-hidden="true"` and `pointer-events: none`.
- **Non-color state signals:** Active story chapters, active filter pills, and focus states must combine border/icon/weight/`aria-current` or `aria-selected` — never glow or color alone.

---

## 9. Wave 2 / Wave 3 Implementation Handoff Checklist

| Area | Target File(s) | Exact Change |
| --- | --- | --- |
| Lenis Provider | `app/components/motion/SmoothScrollProvider.tsx` (new) + [AppChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/AppChrome.tsx) | Wrap non-bare public routes with `<ReactLenis root>`, `usePathname()` `reset()`/`scrollTo(0, { immediate: true })`/`resize()`, `respectReducedMotion: true`, `stopInertiaOnNavigate: true`, `autoToggle: true`. |
| Filter Portal Safety | [ListingChrome.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/listing/ListingChrome.tsx) | Preserve `45400b8` portal (`z-index: 260/261`, focus trap, positioning) 100% intact. Add `data-lenis-prevent` on `.sheet` & `.backdrop`; `data-lenis-prevent-horizontal` on `.chips` and horizontal rails. |
| Overlay Safety | [Modal.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/Modal.tsx), [QuickPageAssist.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/assist/QuickPageAssist.tsx) | Add `data-lenis-prevent` on backdrop + scrollable body containers. |
| Neon Conduit & Nodes | [StickyStorySection.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/motion/StickyStorySection.tsx), [motion.module.css](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/motion/motion.module.css) | Add `scaleY` scroll-drawn vertical beam (`view()` + rAF/Lenis fallback) + dual-layer glowing node halo (`opacity`/`scale`). Switch mobile `<1024px` to compact tabbed switcher (`role="tablist"` + single panel). Use `lenis.scrollTo` for chapter jumps when available. |
| Aurora & Starfield | `app/styles/aurora.css` or `motion.module.css` | Add subtle radial atmospheric pools (light/dark token-calibrated, zero animated blur) + dark-band micro-glint starfield (`<= 32` dots, staggered `opacity`). |
| 3D Tilt & Glimmer | [SpotlightCard.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/landing/SpotlightCard.tsx) + new `TiltStage` primitive | Upgrade with `mask-composite: exclude` 1px pointer-tracking border glimmer (grid-level rAF listener, `:focus-within` parity, fine-pointer gate, reduced-motion safe) and optional clamped `±6°/±4.5°` 3D tilt for hero focal element. |
| Compact Hero Search | [HeroSearchBar.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/landing/HeroSearchBar.tsx) | Collapse mobile `<640px` into single-row inline capsule (`48–52px` total height, `16px` input, compact icon scan + submit) + single-row scrollable quick-intent strip (`36px` visual pills). |
| Scroll-Threshold FAB | [QuickPageAssist.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/assist/QuickPageAssist.tsx) | Reveal FAB only after scroll threshold (`280px` mobile / `360px` desktop), keep footer-avoidance `IntersectionObserver`, use GPU transform/opacity + `pointer-events: none; visibility: hidden` when hidden. |

---

## 10. Verification Results & Release Summary

### 10.1 Base Commit Preserved
- Base commit **`45400b8`** (`fix(ui): portal medicine filter panel across viewports`) is preserved intact on `main`.
- `git diff 45400b8 -- app/components/listing/ListingChrome.tsx` strictly adds only 3 `data-lenis-prevent*` attributes (`data-lenis-prevent-horizontal` on the chips toolbar, `data-lenis-prevent` on the backdrop button, and `data-lenis-prevent` on the sheet container). `createPortal`, `z-index: 260/261`, focus trap, and responsive popover/bottom-sheet logic remain untouched.

### 10.2 New Package & 3D Studio Assets
- **`lenis@1.3.32`** (`"lenis": "^1.3.32"` in `package.json` / `package-lock.json`).
- **`public/images/studio/hero-3d-prism.webp`** — `31.3 KB` (`32,088` bytes).
- **`public/images/studio/conduit-3d-beacon.webp`** — `82.9 KB` (`84,924` bytes).

### 10.3 Automated Checks
- **Wave 4 full build & test suite (#94):**
  - `npm run lint`: exit `0` (`505 problems (0 errors, 505 warnings)`).
  - `npm run typecheck`: exit `0` (`tsc --noEmit` clean).
  - 19 DB-free unit + contract test files: **252/252 pass**, 0 fail, 0 skipped (61 suites).
  - `npx prisma generate && npx next build --webpack`: exit `0` — **126/126 static pages**, **292 routes**.
- **Final post-#97 verification:**
  - `npm run lint`: exit `0` (`505 problems (0 errors, 505 warnings)`).
  - `npm run typecheck`: exit `0`.
  - 8 targeted unit + contract suites (`theme-system`, `seo-discovery`, `workspace-navigation`, `care-browsing-experience`, `pharmacy-onboarding-cinema`, `security-regressions`, `tenant-brand-contrast`, `fuzzy-search`): **139/139 pass**, 0 fail, 0 skipped (34 suites).

### 10.4 Live Playwright Chromium Audit (#95)
- **Matrix:** 13 routes × `320px` / `375px` / `1440px` × Light / Dark = **78/78 HTTP 200**.
- **Hygiene:** 0 `pageerror`, 0 visible broken images, 0 horizontal overflows, 0 `<16px` mobile inputs.
- **WCAG contrast spot-checks:** **34/34 PASS** (17 pairs × 2 themes; lowest ratio **6.65:1** light / **9.16:1** dark).
- **Smooth scroll (`Lenis`):** active on `/` desktop (`html.lenis`), disabled under `prefers-reduced-motion: reduce` and on `/login`.
- **`ScrollStoryConduit`:** desktop beam progress verified (`0.1454 → 0.4997 → 0.8541`, nodes `1 → 2 → 3`, `aria-current="step"`); mobile compact `role="tablist"` (`636px` section height) with live tab swaps verified.
- **`GuidedReadingStatement`:** progressive word illumination verified (`0.439/0.24/0.24 → 1/1/0.24 → 1/1/1`).
- **`HeroSearchBar`:** single-row mobile capsule verified at both `320×568` and `375×812`.
- **`Ask Afyvia` FAB:** hidden at `scrollY=0` (`opacity: 0; visibility: hidden; pointer-events: none`) and revealed at `scrollY=500`.
- **`/medicines` filter portal (`45400b8`):** verified on both desktop (`1440×900`) and mobile (`375×812`) — `parentElement === BODY`, `z-index: 261` (backdrop `260`), `data-lenis-prevent`, unclipped, closes on Escape and backdrop click.
- **Visual inspection:** 18 screenshots reviewed.

### 10.5 Final Mobile Polish (#97)
- [ScrollStoryConduit.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/motion/ScrollStoryConduit.tsx): `shortTabLabel()` strips trailing connectors (`&`, `and`, `or`, `of`, `to`), fixing `"Checkout & dispatch"` → `"Checkout"` on mobile tab 03.
- [HeroSearchBar.tsx](file:///home/antigravity/Elvinoacer/pharmacy_template_tier2/app/components/landing/HeroSearchBar.tsx): shortened placeholder from `"Search medicine or symptom"` to `"Search meds"` for clean fit at `320px`.

### 10.6 Strict Scope Integrity
- **0 edits** to `app/portal`, `app/caregiver`, `app/admin`, `app/platform`, `app/components/workspace`, `app/components/admin`, `app/components/portal`, `app/components/caregiver`, `prisma/`, `app/api/`, `app/lib/`, `app/actions/`, `next.config.*`, `tsconfig.*`, `proxy.*`, or `.env*`.

