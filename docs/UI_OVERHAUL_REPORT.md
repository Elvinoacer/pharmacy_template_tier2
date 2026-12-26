# Afyvia UI/UX Overhaul Report & Canonical Design Specification

**Date:** December 25, 2026  
**Scope:** Full multi-tenant platform (`/` marketplace, `/p/[slug]` storefronts, discovery & clinical flows, auth & onboarding, `/portal`, `/caregiver`, `/admin`, `/platform`)  
**Status:** Strategic specification for Wave 2 (foundation/tokens/chrome) and Wave 3 (surface-by-surface overhaul)  
**Target Direction:** **Clinical Daylight & Calm Slate** — replacing "Quiet Clinical Luxury" aurora/grain/full-bleed background photography with solid high-contrast clinical surfaces, framed editorial photography, plain-language two-sided storytelling, and Android-first Kenyan mobile ergonomics.

---

## 1. Executive Diagnosis

Inspection of the current application code (`app/page.tsx`, `app/components/landing/*`, `app/components/EditorialBackdrop.tsx`, `app/afyvia-backgrounds.css`, `app/styles/tokens.css`, `app/styles/aurora.css`, `app/globals.css`, `app/for-pharmacies/page.tsx`, `app/components/Navbar.tsx`, `app/components/Footer.tsx`, `app/layout.tsx`, `UX_AUDIT_FINDINGS.md`, `UNRESOLVED_UI_ISSUES.md`) reveals **five systemic defects** that undermine trust, accessibility, responsiveness, and conversion.

### 1.1 "AI Slop" Visual Chrome Masquerading as Clinical Polish
The flagship landing page (`/`) and B2B pages layer multiple decorative clichés that erode healthcare credibility and slow mid-range Android devices:
- **Animated aurora radial blobs** (`app/components/landing/CareFirstHero.tsx:38`, `LandingEditorial.module.css:27-58` — `auroraCanvas` drifting 28s infinite; duplicated in `app/styles/aurora.css:11-28` as `.afyvia-aurora-mesh`).
- **Architectural dot-grid veil** (`CareFirstHero.tsx:39`, `LandingEditorial.module.css:61-83` — `gridVeil` masked 26px dot grid).
- **SVG fractal noise grain overlay** (`CareFirstHero.tsx:40`, `LandingEditorial.module.css:86-95` — `grainVeil` with `feTurbulence` and `mix-blend-mode: soft-light` at `z-index: 2` over the hero).
- **Infinite trust marquee ticker** (`app/page.tsx:136`, `app/components/landing/TrustMarquee.tsx:1-45`, `LandingEditorial.module.css:304-350`) — hides claims from assistive tech (`aria-hidden="true"`) while forcing users to wait or chase moving text instead of scanning static trust facts.
- **Pointer-tracked cursor spotlight glows** (`app/page.tsx:167`, `app/components/landing/SpotlightCard.tsx:1-36`, `LandingEditorial.module.css:403-420`) — irrelevant on touch screens (94.65% of Kenyan mobile OS share is Android) and visually gimmicky on healthcare task cards.
- **Levitating pill & pulsing green dot** (`CareFirstHero.tsx:143-150`, `LandingEditorial.module.css:254-298` — `floatChip` 7.5s bobbing + `liveDot` infinite ping ring; also `animate-pulse` dot in `app/for-pharmacies/page.tsx:32`). A pulsing green dot falsely implies real-time telemetry when depicting static regulatory licensing.
- **Numbered `01–04` bento clichés & ghost display watermark** (`app/page.tsx:32-77, 185-187, 452-457`) — sequential numbering (`01 Upload`, `02 Refill`, `03 Screenings`, `04 Symptoms`) wrongly implies a sequence on parallel choices; stroked ghost word `afyvia` adds noise.
- **Line-mask entrance & decorative sweeping gold italic underline** (`CareFirstHero.tsx:69-79`, `LandingEditorial.module.css:108-186`) — delays reading of the hero H1 and decorates a single italic word (*chase.*) with a gradient underline.
- **"Fake glass" & conflicting backdrops** (`UNRESOLVED_UI_ISSUES.md` #2, #6): `bg-white/40 backdrop-blur-xl` applied inside solid `#f3f6f4` `<AdminPanel>` wrappers creates flat, mismatched boxes while `.input-admin` remains boxy and legacy; `/for-pharmacies` wraps plain tables and text cards in `liquid-glass care-glass backdrop-blur-xl` with heavy `border-[color-mix(in_srgb,var(--foreground)_55%,var(--card-elev))]` dark borders.

### 1.2 Global Background Photograph & Surface-Stripping Overrides
- `app/layout.tsx:218` mounts `<EditorialBackdrop />` above a fixed full-viewport `<picture>` (`/images/afyvia_bg_pc.webp` / `/images/afyvia_bg_mobile.jpg`) on `/`, `/about`, `/for-pharmacies`, and `/p/*` (`app/components/EditorialBackdrop.tsx:8-11`).
- Worse, `app/afyvia-backgrounds.css` **globally forces `background-color: transparent !important`** on `body`, `.afyvia-app-layer`, `.mesh-bg`, `.shell-grid`, `.shell-grid-admin`, `.platform-shell`, `main#main-content`, `main#main-content > div`, and **even `.afyvia-app-layer main .min-h-screen[class*="bg-"]`** (lines 63, 113, 117-135)!
- In **dark mode**, the readability veil opacity drops to `0.48–0.62` (`afyvia-backgrounds.css:20-52`), and on **login/auth routes** it drops to `0.28–0.42` (`afyvia-backgrounds.css:141-160`), letting unpredictable photo luminance bleed directly behind text and form chrome.
- Auth requires ~90 lines of brittle `!important` specificity hacks (`afyvia-backgrounds.css:177-275`), including rewriting Tailwind text utility classes (`[class~="text-teal-50"]`, `[class~="text-white"]`) to `#0c2b1e` in light mode just to stay readable over the photo.
- **Note:** `EditorialBackdrop.tsx` already admits in its own docblock that *"Operational screens stay on a solid canvas."* Yet `afyvia-backgrounds.css` still strips their backgrounds via `.shell-grid`, `.shell-grid-admin`, `.platform-shell`, and `main#main-content > div`!

### 1.3 Fragmented Token Systems & Verified Contrast Failures
Three overlapping CSS custom-property systems coexist and disagree on base colors:
1. `app/styles/tokens.css`: `--bg-canvas: #f6f8f7`, `--brand-primary: #0a6b56`, `--accent-warm: #b88e1a`.
2. `app/globals.css` (public): `--background: #f4f7f4`, `--brand: #0d6e5a`, `--muted: #5a6b62`, `--muted-2: #8a9a92`.
3. `app/globals.css` (admin): `--admin-bg: #f3f6f4`, dark `--admin-bg: #0b0f14` (cool blue-charcoal, mismatched against public dark `--bg-canvas: #080d0c`).

Mathematically verified WCAG 2.2 contrast failures in the current tokens:
| Current Token Pair | Hex Values | WCAG 2.2 Ratio | APCA `Lc` | Result |
| --- | --- | --- | --- | --- |
| Light `--muted-2` on `#ffffff` | `#8a9a92` on `#ffffff` | **2.95:1** | `Lc 56.0` | **FAIL** (below 3:1 UI & 4.5:1 text) |
| Light `--admin-text-soft` on `#ffffff` | `#8a9a92` on `#ffffff` | **2.95:1** | `Lc 56.0` | **FAIL** |
| Light `--accent-warm` on `#ffffff` | `#b88e1a` on `#ffffff` | **3.03:1** | `Lc 56.9` | **FAIL for normal text** (flags `UX_AUDIT_FINDINGS.md` X7) |
| Light `--status-warning` on `#ffffff` | `#d97706` on `#ffffff` | **3.19:1** | `Lc 58.5` | **FAIL for normal text** |
| Dark `--admin-text-soft` on `#161d27` | `#64748b` on `#161d27` | **3.56:1** | `Lc -27.0` | **FAIL for normal text** |
| Light `--status-success` on `#ffffff` | `#059669` on `#ffffff` | **3.77:1** | `Lc 64.6` | **FAIL for normal text** |
| Light `--text-tertiary` on `#eef3f0` | `#65786f` on `#eef3f0` | **4.19:1** | `Lc 64.7` | **FAIL for normal text** |

### 1.4 Two-Sided Storytelling & Copy Clarity Failures
- **Internal architecture jargon in patient headlines:** `app/page.tsx:151-154` reads *"Start with your need. Not a pharmacy."* — this describes our multi-tenant database routing model ("tenant selection at the action boundary"), not patient value. Similarly, `CareFirstHero.tsx:70-77` *"Pharmacy care, without the chase."* is poetic but vague inside a 5-second test — a first-time Kenyan visitor should immediately understand *search real stock, compare KES prices, upload a prescription, pay with M-Pesa, pick up or get delivery from PPB-licensed pharmacies*.
- **Mixed-audience tension on `/`:** While `UI_DESIGN.md` states *"P3: Pharmacy acquisition — Desktop/mobile menu only; does not compete with patient discovery actions"*, `app/page.tsx:392-442` still embeds a high-contrast dark emerald B2B billboard (`#07261e` with bright `#2dd4bf` CTA button) *above* the patient closing band, visually shouting louder than every patient CTA on the page!
- **Jargon & inconsistent voice across routes:** `app/for-pharmacies/page.tsx:102` uses emoji (`⚡ Live demo:`) and casual café metaphor (`☕ Paid once. Less than chai & mandazi...`, line 175) inside a regulatory trust explanation. `UX_AUDIT_FINDINGS.md` records legacy leftovers to verify gone: *"The shelf"*, *"Seeded directory"*, *"0/0 doses"*, dead-end arrows, missing emergency numbers (999 / Poison line), contradictory refill statuses.
- **Overloaded mega-menu navigation:** `Navbar.tsx:95-134` puts 9 items under *For patients*, 4 under *For pharmacies*, and 7 under *Company* (20 links in 3 dropdowns), increasing cognitive load and obscuring direct primary destinations (*Medicines*, *Pharmacies*, *Prescriptions*, *Services*).

### 1.5 Functional & Structural UI Gaps Still Open
From `UNRESOLVED_UI_ISSUES.md`, six concrete product flaws remain:
1. `adminCreateMedicationAction` (`app/actions/admin.ts`) does not redirect after creating a medication on `/admin/medications/new`.
2. Broken glassmorphism inside solid `<AdminPanel>` (`app/admin/medications/page.tsx`).
3. Mutually exclusive `overTheCounter` and `prescriptionRequired` checkboxes lack UI/backend exclusion (`app/components/admin/MedicationForm.tsx`).
4. Auto-slug uses `defaultValue={slug}` instead of controlled sync (`app/components/admin/MedicationForm.tsx`).
5. Edit page (`app/admin/medications/[id]/page.tsx`) uses legacy unstyled UI vs catalog/new pages.
6. `.input-admin` conflicts visually with newer card styling inside `MedicationForm.tsx`.

---

## 2. Research-Backed Criteria Matrix

Every design rule in this report is grounded in authoritative, live-researched sources (not generic intuition).

| Domain | Authoritative Source & URL | Verified Finding | Afyvia Design Mandate |
| --- | --- | --- | --- |
| **Healthcare Design Principles** | NHS Digital Service Manual — [Design Principles](https://service-manual.nhs.uk/design-system/design-principles) | *"Put people at the heart"*, *"Design for trust"*, *"Do the hard work to make it simple — do not push complexity onto the people using what you are designing"*. | Remove internal jargon (*"Not a pharmacy"*, *"tenant boundary"*). Surface PPB verification, KES prices, and emergency escalation plainly. |
| **Clinical Surfaces & Contrast** | NHS Digital Service Manual — [Colour](https://service-manual.nhs.uk/design-system/styles/colour) | Uses a soft tinted page background (`#f0f4f5`) *to reduce page glare and make white callout cards stand out*, plus strong `#4c6272` input borders (not faint `#d8dde0` card borders). Targets **WCAG 2.2 AA minimum (4.5:1 text, 3:1 UI)** and **AAA (7:1 text, 4.5:1 large/UI)** where possible. | Replace pure-white glare and busy backdrop photos with tinted **Clinical Daylight (`#f4f6f5`)** canvas + `#ffffff` cards + **`--border-control` (`>=3:1`)** strictly on inputs/controls. |
| **Healthcare Patient Journeys** | Nielsen Norman Group — [Digital Interactions in Healthcare Customer Journeys](https://www.nngroup.com/articles/healthcare-customer-journeys/) | **78 of 93** logged healthcare interactions occurred on **smartphones**, yet **2/3 of digital journeys hit pain points** (vs 1/3 traditional) due to broken mobile widgets, buried features, and clunky intake forms causing users to abandon mobile for laptops. Asynchronous chat/refill requests were strongly preferred over phone tag. | True mobile-first parity across *all* intake, upload, booking, and portal flows. Keep asynchronous pharmacist chat / WhatsApp handoff prominent; never trap users in broken mobile calendars or dense multi-step desktop tables. |
| **WCAG 2.2 & Contrast Over Images** | W3C — [WCAG 2.2](https://www.w3.org/TR/WCAG22/) & [Understanding SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html); UGA Accessibility — [Color Contrast](https://dash.uga.edu/accessibility-techniques/color-contrast/) | Normal text requires ≥4.5:1 (AA) / ≥7:1 (AAA); large text (≥24px or ≥18.7px bold) and UI components/icons require ≥3:1 (AA) / ≥4.5:1 (AAA). Text placed over photographs must pass against *every pixel region behind it*, not just average brightness. | Ban full-viewport background photographs behind UI text. Keep photography strictly inside framed editorial media containers; if a badge/caption touches an image, enforce a solid opaque or ≥85% dark scrim plate. |
| **Dark Mode Perceptual Readability** | Andrew Somers / Myndex — [APCA in a Nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html) & [APCA Contrast Calculator](https://apcacontrast.com/) | WCAG 2.x luminance ratio can overestimate readability in **dark polarity** (light text on dark surfaces). APCA accounts for polarity, font size, and weight (`Lc`). | Audit dark tokens with *both* WCAG 2.2 and APCA `Lc`. Keep dark tertiary text bright enough (`#9ab0a7`, WCAG 7.70:1, `Lc -55.6` on `#121a18`), enforce `>=12px` text floor, and avoid ultra-thin light text on dark cards. |
| **Kenyan Digital Pharmacy Trust** | [Pharmacy and Poisons Board (PPB)](https://web.pharmacyboardkenya.org/) — [Internet Pharmacy Guidelines](https://web.pharmacyboardkenya.org/download/guidelines-on-internet-pharmacy-services/) & [License Register](https://practice.pharmacyboardkenya.org/LicenseStatus); [MYDAWA](https://mydawa.com/who-we-are); [Goodlife Pharmacy](https://www.goodlife.co.ke/) | Leading Kenyan e-pharmacies lead with explicit **PPB registration numbers** (e.g., `PPB P0940`), LegitScript/verification badges, delivery coverage & hours, pharmacovigilance/safety contacts, direct M-Pesa/cash convenience, and prominent *Speak to a Pharmacist / Upload Prescription* actions. PPB issued *Draft Guidelines for Digital Pharmacy Services in Kenya (Nov 2026)*. | Show structured PPB licence metadata (premise code / verification date / *"Verified by Afyvia"* explanation, never bare *"VERIFIED"*), clear KES pricing, M-Pesa checkout cues, and WhatsApp/phone pharmacist handoff. |
| **Kenyan Mobile Ecosystem** | [StatCounter Kenya Mobile OS Share (Nov 2026)](https://gs.statcounter.com/os-market-share/mobile/kenya) & [Vendor Share](https://gs.statcounter.com/vendor-market-share/mobile/kenya); [DataReportal Digital 2027: Kenya](https://datareportal.com/reports/digital-2027-kenya) | **Android holds 94.65%** of mobile OS share in Kenya (iOS 4.94%); **Samsung (31.6%) and Tecno (15.55%)** lead vendors; Chrome leads web browsers (67.57%), with **85.5M cellular mobile connections**. Budget/mid-range Android devices mean GPU-heavy blur layers, huge SVGs, and heavy parallax directly degrade scroll smoothness and battery. | Design **Android-first** for 360×800 and 320px viewports on mid-tier hardware. Replace `backdrop-blur-xl` soup and `feTurbulence` SVG noise filters with crisp solid surfaces and lightweight CSS. |
| **Touch Targets & Mobile Forms** | NN/g — [Touch Targets on Touchscreens](https://www.nngroup.com/articles/touch-target-size/); [Android Accessibility Help (48dp)](https://support.google.com/accessibility/android/answer/7101858?hl=en); [UXArmy Mobile UX Best Practices](https://uxarmy.com/blog/mobile-ux-best-practices/) | Physical targets should be ~7–10mm (**48×48 CSS px** per Material/Android, **44×44px** minimum per iOS) with **≥8px gap** to avoid slips ("view–tap asymmetry"). **16px+ font size** on inputs prevents unwanted viewport zoom. 53% of mobile users abandon pages loading >3s. | Enforce **48px** primary CTAs / mobile nav / form fields (44px absolute floor for secondary icon buttons) with `>=8px` gap, `>=16px` input font size, proper `inputMode` / `enterKeyHint` / `autocomplete`, and thumb-zone primary actions. |
| **Responsive Data Tables** | NN/g — [Mobile Tables: Comparisons and Other Data Tables](https://www.nngroup.com/articles/mobile-tables/) | Never force phone rotation. Prefer **card/list transformation** on narrow screens; when horizontal scroll is unavoidable for multi-column comparisons, **lock the left header column**, use sticky column headers, and show a clear visual cut-off cue. Use accordions/filters to let users narrow data first. | Convert `/portal`, `/admin`, `/platform` tables into stacked **summary cards `<768px`**; for genuine comparison tables (e.g., `/for-pharmacies` agency vs Afyvia, `/admin/analytics/*`), use `.afyvia-scroll-x` with sticky first column and visible scroll-fade hint. |
| **Anti-"AI Slop" UI Craft** | SmoothUI — [AI Slop UI: Why Generic AI Design Happens](https://smoothui.dev/blog/ai-design-slop); [AntiSlopUI](https://github.com/Vanszs/AntiSlopUI); Refactoring UI (Adam Wathan & Steve Schoger) — [Principles Summary](https://howtoes.blog/2025/07/04/refactoring-ui-complete-book-summary-all-key-ideas/) | *"Slop is design with no author"* — repeating purple/aurora gradients, neon glassmorphism, identical bento card grids, bouncing hovers, and missing focus/empty/error states. Refactoring UI dictates hierarchy via **size, weight, and muted tone** (not heavy boxes), generous spacing, constrained color palette, and hairline borders/subtle elevation. | **Delete** `auroraCanvas`, `gridVeil`, `grainVeil`, `TrustMarquee`, `SpotlightCard`, `floatChip`, `liveDot`, `ghostWord`, and gratuitous `backdrop-blur-xl`. Use intentional asymmetric editorial hierarchy, tabular numerals, and clean hairline borders. |
| **Purposeful Motion & Micro-Interactions** | Emil Kowalski — [7 Practical Animation Tips](https://emilkowal.ski/ui/7-practical-animation-tips) & [animations.dev](https://animations.dev/); Josh Comeau spring/reduced-motion practice ([motion reference](https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/references/motion.md)) | Keep standard UI animations **<300ms** (120–240ms ideal). Use **strong custom `ease-out`** for entrances/exits (never `ease-in`). Scale buttons gently (`0.97`) on `:active`. Never animate from `scale(0)` (use `0.93–0.97`). Make popovers origin-aware. **Remove animations on high-frequency operational actions.** Gate hovers with `@media (hover: hover)` and respect `prefers-reduced-motion` without destroying state fades. | Standardize motion tokens (`120ms / 180ms / 260ms`, custom ease-out `cubic-bezier(0.22, 1, 0.36, 1)`). Drop all infinite ambient loops (`auroraDrift`, `marqueeSlide`, `gentleFloat`, `livePing`). Zero entrance stagger delays on `/admin`, `/portal`, or `/platform` lists. |
| **Two-Sided Marketplace Clarity** | Sharetribe — [Two-Sided Marketplace Guide](https://www.sharetribe.com/how-to-build/two-sided-marketplace/); GrowthX / Designbase — [B2B Landing Pages](https://www.designbase.studio/blog/b2b-landing-pages) | A landing page serves **one primary audience and one primary action** (B2C discovery vs B2B partner acquisition). Trying to shout equally to both splits attention and hurts trust on both sides. | `/` is **100% patient & caregiver-first** (5-second clarity: find real medicine stock, compare KES prices, upload Rx, PPB-licensed pharmacies). B2B pharmacy acquisition gets a calm, low-visual-weight referral row near the footer leading to dedicated `/for-pharmacies` and `/onboard`. |

### Anti-"AI Slop" Replacement Matrix (Concrete)
| Remove (Current AI-Slop Pattern) | Found In | Replace With (Timeless Clinical/Editorial Craft) |
| --- | --- | --- |
| Drifting radial `auroraCanvas` blobs | `CareFirstHero.tsx:38`, `LandingEditorial.module.css:27`, `aurora.css:11` | Clean solid **Clinical Daylight (`#f4f6f5`)** / **Calm Slate (`#0b1110`)** canvas; zero background gradients behind text. |
| 26px radial `gridVeil` dots | `CareFirstHero.tsx:39`, `LandingEditorial.module.css:61` | Pure whitespace and 1px hairline section dividers (`--border-subtle`). |
| SVG `feTurbulence` `grainVeil` noise overlay | `CareFirstHero.tsx:40`, `LandingEditorial.module.css:86` | Crisp flat surface rendering; saves GPU compositing on budget Android phones. |
| Infinite scrolling `TrustMarquee` ticker | `app/page.tsx:136`, `TrustMarquee.tsx` | Static, scannable **4-item horizontal Trust Strip** (`PPB-licensed pharmacies`, `Live local stock`, `Clear KES & M-Pesa`, `Pickup or delivery`) — readable instantly by eyes and screen readers. |
| Cursor-tracked `SpotlightCard` radial glow | `app/page.tsx:167`, `SpotlightCard.tsx` | Solid card with calm hover border/elevation shift gated behind `@media (hover: hover)`. |
| Bobbing `floatChip` + pulsing `liveDot` ring | `CareFirstHero.tsx:143-150`, `for-pharmacies/page.tsx:32` | Static, solid PPB verification seal with crisp icon — honest, non-alarmist, dignified. |
| Sequential `01–04` numbers on parallel pathway cards | `app/page.tsx:32-77, 185-187` | Remove numbers from parallel choices (keep numbers *only* for true sequential 1–2–3 "How it works" steps and wizard steppers). |
| Translucent `bg-white/40 backdrop-blur-xl` cards | `admin/medications/page.tsx`, `for-pharmacies/page.tsx` | Opaque `--bg-surface` (`#ffffff` / `#121a18`) cards with 1px hairline `--border-subtle` and subtle `--elev-1` shadow. |
| Ghost stroked watermark word `afyvia` | `app/page.tsx:452-457`, `LandingEditorial.module.css:491` | Clean deep-forest closing card with clear typographic hierarchy and zero background wordmarks. |
| Internal jargon headline *"Start with your need. Not a pharmacy."* | `app/page.tsx:151-154` | Patient-centric copy: **"What do you need today?"** with plain subtitle *"Choose a task below — we'll show licensed pharmacies near you that can help."* |
| Heavy dark B2B billboard screaming above closing CTA | `app/page.tsx:392-442` | Calm, single-band horizontal partner strip on `--bg-surface-subtle` with secondary outline button (`List your pharmacy` → `/for-pharmacies`). |
| Decorative line-mask rise + gradient italic underline | `CareFirstHero.tsx:69-79`, `LandingEditorial.module.css:108-186` | Immediate, crisp frame-0 readable H1 with subtle optional 160ms fade (no clipping risk, no sweeping gradient bar). |

---

## 3. Canonical Visual Direction & Design Token Spec

**Visual Direction Name:** **Clinical Daylight & Calm Slate**  
One single semantic token system in `app/styles/tokens.css`, consumed by **all** public, storefront, portal, caregiver, admin, and platform surfaces. Legacy `--background`, `--foreground`, `--muted`, `--brand`, `--accent`, and `--admin-*` variables in `app/globals.css` must **alias directly** to these canonical tokens (zero duplicate diverging palettes).

> **Contrast Guarantee:** Every single foreground/background ratio below was computed directly with exact WCAG 2.2 relative luminance AND APCA `Lc` (`0.0.98G-4g`). No token pair uses transparency tricks or photo backdrops for contrast.

### 3.1 Light Mode Tokens (`:root`, `[data-theme="light"]`)

| Token | Hex Value | Role | Verified Contrast (Ratio / APCA `Lc`) |
| --- | --- | --- | --- |
| `--bg-canvas` | `#f4f6f5` | Page canvas (soft clinical sage daylight — cuts glare vs `#ffffff`) | Surface foundation |
| `--bg-surface` | `#ffffff` | Primary cards, sheets, dialogs, tables, nav bar | Lifts cleanly off `#f4f6f5` |
| `--bg-surface-subtle` | `#eaf0ed` | Inset callouts, filter bars, partner strip, secondary wells | Hairline-defined inset |
| `--bg-surface-elevated` | `#ffffff` | Popovers, dropdowns, sticky headers, modals (+ `--elev-3`) | Opaque (no glass washout) |
| `--border-subtle` | `#d1dad6` | Card edges, table row dividers, section hairlines (decorative) | `1.43:1` on `#ffffff` |
| `--border-strong` | `#9fb0a8` | Emphasized dividers, focused containers, inactive badges | `2.27:1` on `#ffffff` |
| `--border-control` | `#6b7d75` | **Inputs, selects, textareas, checkboxes, outline toggles** | **`4.36:1`** on `#ffffff`, **`3.78:1`** on `#eaf0ed` (WCAG 2.2 AA UI ≥3:1 PASS) |
| `--text-primary` | `#0c1914` | Headlines, body copy, prices, medication names, table values | **`18.03:1`** (`Lc 104.7`) on `#ffffff`, **`16.61:1`** (`Lc 99.1`) on `#f4f6f5`, **`15.61:1`** on `#eaf0ed` (**AAA**) |
| `--text-secondary` | `#3c4f47` | Descriptions, metadata, supporting copy, nav links | **`8.74:1`** (`Lc 90.0`) on `#ffffff`, **`8.06:1`** (`Lc 84.3`) on `#f4f6f5`, **`7.57:1`** on `#eaf0ed` (**AAA**) |
| `--text-tertiary` | `#51645c` | Timestamps, helper captions, placeholders, micro-labels (≥12px) | **`6.31:1`** (`Lc 81.4`) on `#ffffff`, **`5.81:1`** (`Lc 75.8`) on `#f4f6f5`, **`5.47:1`** on `#eaf0ed` (**AA+**) |
| `--brand-primary` | `#0a6350` | Primary buttons, active links, active nav state, focus ring | **`7.21:1`** (`Lc 84.6`) on `#ffffff`, **`6.64:1`** on `#f4f6f5`, **`6.20:1`** on `#e3f1ed` (**AAA** on white) |
| `--brand-primary-hover` | `#074d3e` | Hover / active primary fill | **`9.81:1`** (`Lc -96.6`) white text on hover (**AAA**) |
| `--brand-on-primary` | `#ffffff` | Text/icons inside `--brand-primary` buttons | **`7.21:1`** (`Lc -89.5`) on `#0a6350` (**AAA**) |
| `--brand-soft` | `#e3f1ed` | Active pill fills, featured icon chips, selected table row | Pair with `#0a6350` (**`6.20:1` AA**) |
| `--accent-warm` | `#7a5804` | **Text/badge** PPB seal & loyalty text (fixes X7 contrast bug!) | **`6.51:1`** (`Lc 82.1`) on `#ffffff`, **`6.00:1`** on `#f4f6f5`, **`5.83:1`** on `#faf2dc` (**AA+**) |
| `--accent-warm-icon` | `#9a7009` | Decorative icons & borders for warm seals (never small text) | **`4.47:1`** on `#ffffff`, **`4.00:1`** on `#faf2dc` (UI ≥3:1 PASS) |
| `--accent-warm-soft` | `#faf2dc` | Warm seal / loyalty badge background | Pair with `#7a5804` (**`5.83:1` AA**) |
| `--status-success` | `#0b6e45` | In-stock, approved, completed text & icons | **`6.31:1`** on `#ffffff`, **`5.60:1`** on `#e6f5ee` (**AA**) |
| `--status-success-soft` | `#e6f5ee` | Success pill / alert background | Pair with `#0b6e45` |
| `--status-warning` | `#924d05` | Low stock, pending review, due soon text & icons | **`6.39:1`** on `#ffffff`, **`5.77:1`** on `#fdf2e2` (**AA**) |
| `--status-warning-soft` | `#fdf2e2` | Warning pill / alert background | Pair with `#924d05` |
| `--status-danger` | `#b42318` | Error, overdue, Rx required warning, out of stock | **`6.57:1`** on `#ffffff`, **`5.75:1`** on `#fdeceb` (**AA**) |
| `--status-danger-soft` | `#fdeceb` | Error / alert background | Pair with `#b42318` |
| `--status-danger-solid` | `#9b1c1c` | Emergency/urgent-care strip (999 / Poison line) background | **`8.15:1`** white text on `#9b1c1c` (**AAA**) |
| `--status-info` | `#1d4ed8` | Informational notices, scheduled status | **`6.70:1`** on `#ffffff`, **`5.85:1`** on `#e8f0fe` (**AA**) |
| `--status-info-soft` | `#e8f0fe` | Info pill / alert background | Pair with `#1d4ed8` |

### 3.2 Dark Mode Tokens (`:root[data-theme="dark"]`, `.dark`, `[data-admin-theme="dark"]`)

*Unifies public and admin dark modes onto one deep calm forest-slate ramp — eliminating the jarring cool-blue-admin vs forest-public split.*

| Token | Hex Value | Role | Verified Contrast (Ratio / APCA `Lc`) |
| --- | --- | --- | --- |
| `--bg-canvas` | `#0b1110` | Deep calm slate-forest canvas (less harsh halation than `#000`/`#080d0c`) | Surface foundation |
| `--bg-surface` | `#121a18` | Primary cards, tables, nav bar, sidebars | Crisp luminance step from canvas |
| `--bg-surface-subtle` | `#182220` | Inset panels, filter wells, code/metadata rows | Clear nesting without heavy shadows |
| `--bg-surface-elevated` | `#1e2a27` | Dropdowns, modals, drawers, popovers | Highest opaque elevation tier |
| `--border-subtle` | `#25332e` | Structural card borders & table dividers (decorative) | `1.34:1` on `#121a18` |
| `--border-strong` | `#445750` | Emphasized dividers, hover card outlines | `2.30:1` on `#121a18` |
| `--border-control` | `#768b82` | **Inputs, selects, checkboxes, outline buttons** | **`4.88:1`** on `#121a18`, **`4.09:1`** on `#1e2a27` (WCAG 2.2 AA UI ≥3:1 PASS) |
| `--text-primary` | `#f1f6f4` | Primary copy, headings, medication names, prices | **`17.45:1`** (`Lc -100.7`) on `#0b1110`, **`16.20:1`** (`Lc -100.0`) on `#121a18`, **`13.58:1`** on `#1e2a27` (**AAA**) |
| `--text-secondary` | `#b3c2bc` | Descriptions, metadata, nav links | **`10.31:1`** on `#0b1110`, **`9.57:1`** (`Lc -66.6`) on `#121a18`, **`8.02:1`** on `#1e2a27` (**AAA**) |
| `--text-tertiary` | `#9ab0a7` | Captions, timestamps, helper copy, placeholders (≥12px) | **`7.70:1`** (`Lc -55.6`) on `#121a18`, **`7.10:1`** (`Lc -54.7`) on `#182220`, **`6.46:1`** on `#1e2a27` (**AA+/AAA**) |
| `--brand-primary` | `#34d3bf` | Primary actions, links, active nav state, focus ring | **`10.18:1`** on `#0b1110`, **`9.45:1`** (`Lc -66.4`) on `#121a18`, **`7.92:1`** on `#1e2a27` (**AAA**) |
| `--brand-primary-hover` | `#5eead4` | Hover/active primary fill | **`12.16:1`** (`Lc 80.0`) `#061a16` text on hover (**AAA**) |
| `--brand-on-primary` | `#061a16` | Text/icons inside `--brand-primary` buttons | **`9.61:1`** (`Lc 67.5`) on `#34d3bf` (**AAA**) |
| `--brand-soft` | `#12322d` | Active pills, selected rows, icon chip fills | Pair with `#5eead4` (**`9.34:1` AAA**) |
| `--accent-warm` | `#ecc968` | PPB seal & loyalty text/icons | **`11.91:1`** on `#0b1110`, **`11.06:1`** on `#121a18`, **`9.62:1`** on `#2b2412` (**AAA**) |
| `--accent-warm-soft` | `#2b2412` | Warm badge background | Pair with `#ecc968` |
| `--status-success` | `#4ade80` | In-stock, approved, completed | **`10.16:1`** on `#121a18` (`#86efac` on `#112b1d` = **`10.78:1` AAA**) |
| `--status-warning` | `#fbbf24` | Low stock, pending review, due soon | **`10.60:1`** on `#121a18` (`#fde68a` on `#2e220e` = **`12.48:1` AAA**) |
| `--status-danger` | `#fca5a5` | Error, overdue, urgent warning | **`9.32:1`** on `#121a18` (`#fecaca` on `#341717` = **`11.33:1` AAA**) |
| `--status-danger-solid` | `#7f1d1d` | Emergency strip background | **`6.93:1`** `#fecaca` text (**AA+**) |
| `--status-info` | `#93c5fd` | Informational notices, scheduled status | **`9.81:1`** on `#121a18` (`#bfdbfe` on `#14243d` = **`10.95:1` AAA**) |
| **Footer Canvas** | `#0b1311` | High-authority anchor footer (both modes) | Body `#c8d6d0` (**`12.54:1` AAA**), muted `#9eb3aa` (**`8.50:1` AAA**), gold `#ecc968` (**`11.76:1` AAA**) |
| **Dark Inset Band** | `#0c2620` | Dedicated editorial closing / storefront banner | Heading `#f1f6f4` (**`14.64:1` AAA**), body `#c4d9d1` (**`10.80:1` AAA**), border `#254f45` |

### 3.3 Legacy Variable Alias Map (Zero-Breakage Migration)
In `app/globals.css`, preserve all variable names referenced by existing CSS modules & `tests/theme-system.test.ts` by aliasing them directly to canonical tokens:
- `--background: var(--bg-canvas);`
- `--foreground: var(--text-primary);`
- `--muted: var(--text-secondary);`
- `--muted-2: var(--text-tertiary);` *(fixes the 2.95:1 fail immediately)*
- `--card: var(--bg-surface); --card-elev: var(--bg-surface-elevated);`
- `--brand: var(--brand-primary); --brand-deep: var(--brand-primary-hover);`
- `--accent: var(--accent-warm); --accent-soft: var(--accent-warm-soft);`
- `--admin-bg: var(--bg-canvas); --admin-panel: var(--bg-surface); --admin-card: var(--bg-surface); --admin-card-2: var(--bg-surface-subtle);`
- `--admin-text: var(--text-primary); --admin-text-muted: var(--text-secondary); --admin-text-soft: var(--text-tertiary);` *(fixes 2.95:1 light / 3.56:1 dark)*
- `--admin-accent: var(--brand-primary); --admin-accent-text: var(--brand-primary); --admin-btn-fg: var(--brand-on-primary);`
- `--admin-input-bg: var(--bg-surface); --admin-border: var(--border-subtle); --admin-border-2: var(--border-strong);`
- Maintain `[data-tenant-theme="true"]` override bridge in `app/styles/tokens.css` so `/p/[slug]` pharmacy brand colors continue passing automated contrast checks.

> [!IMPORTANT]
> **Test-Contract Safeguards (per `#4`):** Do **not** remove these verbatim test-asserted strings/values unless the corresponding test is intentionally updated in the same change:
> - `app/components/landing/CareFirstHero.tsx`: keep `<span className="sr-only">Afyvia Pharmacy Network: </span>` inside `<h1>` (`tests/seo-discovery.test.ts`).
> - `app/components/workspace/workspace.css`: preserve `--admin-panel: #11161e`, `--admin-card: #161d27`, `--admin-text: #f1f5f9`, `color-scheme: dark`, `.afyvia-command-dialog`, `.afyvia-mobile-sheet`, and `.afyvia-workspace-root .theme-toggle` rules (`tests/theme-system.test.ts`).
> - `app/globals.css`: preserve `@custom-variant dark` and `body:has(header .theme-toggle, .shell-grid-admin, .afyvia-workspace-root)` (`tests/theme-system.test.ts`).
> - `app/components/onboard/cinema/cinemaUtils.ts`: preserve exported `CHAPTERS`, `getStageCamera`, `computeConduitProgress`, `clampStageRotation` (`tests/pharmacy-onboarding-cinema.test.ts`).
> - `app/components/platform/ReviewDecisionForm.tsx`: preserve `useActionState(safeReviewPharmacyAction, initial)` (`tests/security-regressions.test.ts`).
> - `app/layout.tsx`: preserve `"Afyvia"`, `"Afyvia Kenya"`, `"Afyvia Pharmacy Network"`, `"afyvia.gtss.software"`, `googleBot`, `"max-image-preview": "large"`, and never introduce `"afyvia.health"` (`tests/seo-discovery.test.ts`).

### 3.4 Typography Scale (Existing Next.js Fonts Kept — Disciplined Application)
Keep the existing variable Google Fonts loaded in `app/layout.tsx` (`Plus Jakarta Sans` → `--font-sans`, `Fraunces` → `--font-display`, `JetBrains Mono` → `--font-mono`). Enforce **fluid `clamp()`** sizing and a strict **`12px` absolute legibility floor** (never `10px`/`11px` low-contrast micro-text for critical clinical info):

| Role | Font Family | Size (`clamp()` / rem) | Weight | Line Height | Tracking | Usage Rule |
| --- | --- | --- | --- | --- | --- | --- |
| **Display Hero (H1)** | `Fraunces` (editorial pages only) | `clamp(2rem, 5.2vw, 3.5rem)` | `600` | `1.08` | `-0.028em` | Landing `/` & `/for-pharmacies` / `/about` only. No line-mask clipping. |
| **Section Title (H2)** | `Fraunces` (public) / `Plus Jakarta Sans` (apps) | `clamp(1.5rem, 3.2vw, 2.25rem)` | `600` | `1.15` | `-0.022em` | Plain, task-oriented headings. |
| **Page Title (Workspace H1)** | `Plus Jakarta Sans` | `clamp(1.375rem, 2.2vw, 1.75rem)` | `700` | `1.2` | `-0.02em` | `/portal`, `/caregiver`, `/admin`, `/platform`, discovery catalogues. |
| **Card / Subheading (H3)** | `Plus Jakarta Sans` | `1.0625rem` (`17px`)–`1.125rem` (`18px`) | `600` | `1.3` | `-0.01em` | Card titles, dialog headers. |
| **Body Default** | `Plus Jakarta Sans` | `1rem` (`16px`) | `400` | `1.55` | `0` | Prose, health guides, empty states; max measure `65ch`. |
| **UI / Table / Dense Copy** | `Plus Jakarta Sans` | `0.875rem` (`14px`) | `400/500` | `1.45` | `0` | Metadata, table cells, secondary descriptions. |
| **Input / Control Floor** | `Plus Jakarta Sans` | **`1rem` (`16px`)** `<768px`, `0.9375rem`–`1rem` `>=768px` | `400/500` | `1.4` | `0` | **Strict 16px floor on mobile prevents iOS/Android auto-zoom.** |
| **Caption / Badge / Eyebrow** | `Plus Jakarta Sans` | `0.75rem` (`12px`) min | `600` | `1.3` | `0.06em` (caps) | Uppercase max 3 words; never `<12px` for clinical/safety labels. |
| **Clinical Numerals** | `JetBrains Mono` (`.clinical-num`) | Matches context | `500/600` | `1.2` | `0` | `tabular-nums` on **KES prices, dosages, quantities, KPI metrics, PPB numbers, order IDs**. |

### 3.5 Spacing, Radii & Elevation (4px Base Grid)
- **Spacing Scale:** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px`.
  - Section vertical rhythm on marketing pages: `py-12 md:py-16 lg:py-20` (replaces bloated `md:py-24`).
  - Card internal padding: `p-4 sm:p-5 lg:p-6`.
  - Minimum gap between adjacent touch controls: **`gap-2` (`8px`)** minimum.
- **Border Radii:**
  - `--radius-xs: 0.375rem` (6px — compact badges/tags)
  - `--radius-sm: 0.5rem` (8px — table pills, inputs in dense admin tables)
  - `--radius-md: 0.75rem` (12px — standard buttons, inputs, inner rows)
  - `--radius-lg: 1rem` (16px — cards, panels, dialogs)
  - `--radius-xl: 1.25rem` (20px — hero media frames, bottom sheets)
  - `--radius-pill: 9999px` (status chips, search capsule, primary editorial CTA pills)
  - *Rule:* Never nest a `rounded-3xl` card inside a `rounded-3xl` card; keep nested radius = `outer - padding`.
- **Elevation (Hairline-First — Calm, Not Blurry):**
  - `--elev-0: none` (flat inset panels on `--bg-surface-subtle` with `--border-subtle`)
  - `--elev-1: 0 1px 2px rgba(12, 25, 20, 0.05)` (standard cards on `#f4f6f5` canvas)
  - `--elev-2: 0 4px 12px -2px rgba(12, 25, 20, 0.08), 0 1px 3px rgba(12, 25, 20, 0.04)` (hover elevation / sticky action bars)
  - `--elev-3: 0 16px 36px -8px rgba(12, 25, 20, 0.14), 0 4px 10px -2px rgba(12, 25, 20, 0.06)` (modals, drawers, popovers)
  - Dark mode shifts border contrast slightly upward (`--border-strong`) and deepens shadow alpha (`0.35–0.55`) instead of glowing neon borders.

### 3.6 Purposeful Motion Tokens (Emil Kowalski & Josh Comeau Standard)
| Token | Value | Use Case |
| --- | --- | --- |
| `--ease-out-ui` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default entrances, exits, dropdowns, state transitions (strong ease-out; **never `ease-in`**). |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | Mobile bottom sheets, side drawers, Vaul-style overlays. |
| `--dur-instant` | `100ms` | Button `:active` press (`scale(0.975)`), toggle flip, checkbox tick. |
| `--dur-fast` | `160ms` | Hover border/color changes, tooltips, popovers (`scale(0.96) → 1`, origin-aware — **never `scale(0)`**). |
| `--dur-base` | `220ms` | Dialogs, tab switches, filter accordion expand/collapse. |
| `--dur-sheet` | `280ms` | Drawers & slide-over panels. **(Hard cap: ≤300ms for standard UI.)** |
- **Strict bans:** Zero infinite ambient loops (`auroraDrift`, `marqueeSlide`, `gentleFloat`, `livePing`, `animate-pulse` on decorative dots). Zero entrance stagger on operational lists (`/admin`, `/portal`, `/platform`).
- **Hover gating:** All hover lifts/color shifts wrapped in `@media (hover: hover)` so Android touch taps never stick in a "ghost hover" state.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` suppresses all `transform` movement while keeping quick `120ms` opacity fades for state comprehension (don't blindly nuke feedback).

---

## 4. Background Photograph Decision & Replacement Spec

### 4.1 Decision: **Retire Global Full-Viewport Background Photography**
Full-viewport photographs placed behind navigation, cards, forms, and text (`EditorialBackdrop.tsx` + `afyvia-backgrounds.css`) are **incompatible with clinical healthcare UX**:
1. **Unpredictable contrast:** Photographic highlights and shadows vary across screen sizes, crops (`50% 18%` vs `50% 45%`), and light/dark themes, making strict WCAG 2.2 AA/AAA verification impossible (proven by `afyvia-backgrounds.css:225-244` needing emergency `!important` text color rewrites).
2. **Cognitive load & clinical fatigue:** Pharmacists processing refill queues and anxious patients reading prescription instructions need calm, predictable figure-ground separation — never blurred foliage or interior shelves behind translucent tables.
3. **Mobile performance & data cost:** Kenya is 94.65% Android with metered mobile data. Downloading an extra full-bleed background image (`afyvia_bg_pc.webp` / `afyvia_bg_mobile.jpg`) on every editorial page hurts LCP and wastes memory/battery alongside `backdrop-filter: blur()`.
4. **Architectural debt:** `afyvia-backgrounds.css` spans 310 lines of `!important` overrides stripping legitimate background colors off Tailwind utilities (`bg-*`) and route shells (`.shell-grid-admin`, `.platform-shell`, `main#main-content > div`).

### 4.2 Exact Removal & Replacement Plan
1. **Remove global mount:** Delete `<EditorialBackdrop />` import and JSX from `app/layout.tsx:8, 218` (keep `app/components/EditorialBackdrop.tsx` returning `null` or remove after confirming zero other imports via `rg`).
2. **Retire `app/afyvia-backgrounds.css` surface-stripping rules:** Remove the import in `app/layout.tsx:17` and delete all `background-color: transparent !important` overrides on `body`, `.afyvia-app-layer`, `.shell-grid*`, `.platform-shell`, `main#main-content*`, and `[data-auth-artwork="true"]`. Replace `body` background with solid `background-color: var(--bg-canvas); color: var(--text-primary);`.
3. **Keep photography strictly inside framed editorial media slots:**
   - **Landing Hero (`/`)**: Framed `aspect-[4/3]` or `aspect-[16/10]` editorial photo (`/images/care/editorial-pharmacy.webp`) inside a crisp `--radius-xl` card with 1px `--border-subtle`. **Caption plate sits cleanly *below* the image on solid `--bg-surface` (never floating translucent text over a human face on mobile or tablet).** On `lg+`, either keep the caption cleanly below the photo or use an opaque bottom footer bar — zero floating pulsing pills.
   - **How It Works (`/`)**: Framed `/images/care/medicine-still-life.webp` (`aspect-[4/3]`) with crisp opaque fulfillment strip underneath (`Pickup or doorstep delivery · KES · M-Pesa`).
   - **Auth (`/login`, `/register`, `/forgot-password`, `/reset-password`)**: Clean **split-panel layout** on desktop (`lg:grid-cols-12`): left panel uses a deep calm `#0c2620` brand panel with crisp `#f1f6f4` value props and an optional framed `16:9` photo card; right panel is a solid opaque `--bg-surface` form card. On mobile (`<1024px`), **hide the decorative photo panel** and show a compact brand header + clean form card immediately above the fold.
   - **Storefronts (`/p/[slug]`)**: Pharmacy-owned hero banner image lives inside a bounded top banner container with a guaranteed dark scrim gradient (`rgba(6,18,14,0.78)` at bottom) behind white title text, while all catalogues, services, and checkout controls sit on solid `--bg-canvas` / `--bg-surface`.
   - **Operational apps (`/portal`, `/caregiver`, `/admin`, `/platform`)**: **Zero background photography anywhere.** Solid `--bg-canvas` + `--bg-surface` cards + `--bg-surface-subtle` wells.

---

## 5. Hyper-Responsive Mobile Contract (320px–1440px+)

Built Android-first (94.65% of Kenyan mobile traffic — Samsung, Tecno, Infinix, Xiaomi on Chrome).

### 5.1 Breakpoint Layout Matrix

| Breakpoint | Typical Device | Grid & Container | Navigation & Chrome | Tables & Forms |
| --- | --- | --- | --- | --- |
| **`320px`** | Compact Android / split-screen / zoomed accessibility mode | Single column; `px-3` (`12px` side padding); `gap-3`. Fluid H1 (`2rem`). Zero horizontal scroll (`scrollWidth <= innerWidth`). | Compact header (`56px`, brand mark + menu trigger + search icon). Mobile care dock at bottom (5 items, `min-h-[56px]`, concise 1-word labels). | Stacked card lists only. All buttons/inputs full-width `w-full`, `min-h-[48px]`, `text-[16px]`. Wrap pill rows (`flex-wrap`, never clipped overflow). |
| **`375px`** | Small standard phone (iPhone SE / older Android) | Single column; `px-4` (`16px`). Hero search capsule stacks input above full-width `Search` + `Scan pack` buttons (`grid-cols-2`). | Same compact header + bottom safe-area dock (`pb-[calc(56px+env(safe-area-inset-bottom))]`). | Card lists + collapsible filter drawer/bottom sheet. Single-column forms. |
| **`430px`** | Modern large phone (Samsung A-series / Tecno Spark / iPhone Pro Max) | Single column; `px-4`; 2-col compact quick-intent chips & small stat tiles (`grid-cols-2`, never squeezing prose cards). | Header fits Brand + Search + Sign in / Account icon + Menu. Thumb-zone bottom dock remains accessible. | Card lists; paired short inputs only where labels fit comfortably (`City` / `Estate` optional). |
| **`768px` (`md`)** | Tablet portrait / iPad / small laptop | `max-w-3xl`–`max-w-5xl`; `px-6`; 2-col card grids (`md:grid-cols-2`). Hero stacks cleanly with spacious photo frame (`aspect-[16/9]`). | Mobile dock retires or compacts; full header nav or collapsible sidebar rail (`drawer` toggle) in `/admin` & `/portal`. | Simple 3–4 column tables allowed with `.afyvia-scroll-x` + sticky first column. Multi-column forms (`md:grid-cols-2`) for paired fields only. |
| **`1024px` (`lg`)** | Small laptop / desktop | `max-w-6xl` (`1152px`) for marketing/discovery; fluid `1fr` workspace with `260px` fixed sidebar (`--portal-sidebar-w` / `--admin-sidebar-w`). Asymmetric 12-col hero (`7 / 5`). | Clean single-row top bar (`h-16`) with **≤5 top-level items** (`Medicines`, `Pharmacies`, `Services`, `Health`, + right `Account` + `Theme`). | Full sortable data tables with sticky headers and compact row actions (`1 primary + overflow menu`). |
| **`1440px+` (`xl`/`2xl`)** | Widescreen desktop | Marketing capped at `max-w-6xl`–`max-w-7xl` (`1280px`) centered with generous daylight margins. Workspaces capped comfortably (`max-w-[1440px]`) so tables/prose don't stretch unreadably. | Same crisp top bar + full left sidebar (with collapse toggle to `76px` icon rail). | Master-detail split views (e.g., `/admin/refills`, `/admin/messages`, `/admin/customers/[id]`). |

### 5.2 Non-Negotiable Mobile Ergonomics Rules
1. **Zero Horizontal Overflow:** `document.documentElement.scrollWidth <= window.innerWidth` at **every** breakpoint (`320, 375, 430, 768, 1024, 1440`). Apply `min-w-0` on every flex/grid child holding text or inputs; `overflow-wrap: anywhere` on URLs, emails, PPB numbers, and medication names.
2. **Touch Target Floor:** Primary CTAs, form fields, bottom-dock tabs, drawer links, and table row actions = **`min-h-[48px]`** (Android Material 48dp standard). Dense inline utility icons (e.g., clear search `×`, close modal) = **`min-h-[44px] min-w-[44px]`** with **`>=8px` spacing** from neighbors.
3. **16px Input Floor:** Every `<input>`, `<textarea>`, and `<select>` uses `font-size: 16px` below `768px` to eliminate forced zoom on iOS Safari and Android browsers.
4. **Native Mobile Input Ergonomics:** Use `type="tel"` + `inputMode="tel"` for Kenyan phone/M-Pesa numbers (`+254 7XX...`), `inputMode="numeric"` for OTPs/quantities/prices, `inputMode="search"` + `enterKeyHint="search"` for search inputs, proper `autoComplete` tokens (`email`, `tel`, `current-password`, `new-password`, `name`).
5. **Safe-Area Insets & Thumb Zone:** Use `100dvh`/`100svh` (never bare `100vh` for full-height overlays/auth), `env(safe-area-inset-top)`, and `env(safe-area-inset-bottom)`. Pages with a fixed mobile care dock or sticky checkout bar **must** reserve bottom padding on `<main>` AND `<footer>` (`pb-[calc(5rem+env(safe-area-inset-bottom))]`) so the last CTA/link is never obscured.
6. **Scrollable Data vs Page Overflow:** Data tables on `<768px` convert to **summary cards** (title + status pill + primary KES/date metric + 1 primary action + *"Details"* expand/drawer). Comparison tables or dense analytics wrap in `.afyvia-scroll-x` with `position: sticky; left: 0` on the identifying column and a right-edge fade hint.
7. **Progressive Disclosure:** On mobile catalogue pages (`/medicines`, `/pharmacies`, `/services`), collapse multi-group filter sidebars into a single sticky **`Filter & sort (N)`** button opening a bottom sheet — keeping live results visible above the fold!
8. **Persistent Emergency Access:** A calm, single-line urgent-care strip in footer + patient portal header/sidebar: **"Medical emergency? Call 999 or 112 · Poison info: 0800 723 253"** (links use `tel:`).

---

## 6. Page-by-Page & Component-by-Component Storytelling & Overhaul Blueprint

### 6.1 Surface 1: Public Landing & Brand
*Routes: `/`, `/about`, `/for-pharmacies`, `/for-pharmacies/walkthrough`, `/careers`, `/contact`, `/faq`, `/delivery`, `/privacy`, `/terms` | Shared Chrome: `Navbar.tsx`, `Footer.tsx`, `CareFirstHero.tsx`, `HeroSearchBar.tsx`*

- **Shared `Navbar.tsx` (Simplify 20-link mega-menu → Scannable clinical navigation):**
  - Desktop (`lg+`): Single clean solid bar (`h-16`, `bg-[var(--bg-surface)]`, `border-b border-[var(--border-subtle)]`, no heavy glass blur). Left: BrandMark + `Afyvia`. Center (≤5 concise top-level items): **Medicines**, **Pharmacies**, **Services**, **Health**, **Upload Rx** (or **For pharmacies** quiet secondary link). Right: ThemeToggle (`44px`), Account/Sign in CTA (single clear destination via `resolvePortalCta`).
  - Mobile (`<lg`): BrandMark + Search icon (`44px`) + Menu drawer button (`48px`). Slide-over drawer organized into clear headed sections (*Find care*, *My account*, *For pharmacy owners*, *Help & legal*) with `48px` rows.
  - Keep existing test-asserted links and `aria-label` contracts (defer to `@contract-mapper` list).

- **Shared `Footer.tsx`:**
  - Anchor on solid `#0b1311` with crisp contrast tokens (`#c8d6d0` body, `#9eb3aa` secondary, `#ecc968` PPB seal text).
  - Add concise **Emergency Care strip** (`Call 999 / 112 · Poison line`) and clear **PPB licensing statement** explaining what verification means.
  - Ensure newsletter input is `16px`, `min-h-[48px]`, with clear inline confirmation/error feedback and `clearMobileActionBar` padding.

- **Landing Page `/` (Patient-First 5-Second Clarity):**
  - **Delete:** `auroraCanvas`, `gridVeil`, `grainVeil`, `TrustMarquee`, `SpotlightCard`, `floatChip`, `liveDot`, `ghostWord`, numbered `01–04` badges on parallel cards, line-mask animation, sweeping italic underline.
  - **Hero (`CareFirstHero.tsx` + `HeroSearchBar.tsx`):**
    - Eyebrow (plain, static): `PPB-LICENSED PHARMACIES IN KENYA`
    - **H1 (5-second clarity):** *"Find real medicine stock at licensed pharmacies near you."* (Or tighter editorial option: *"Real medicine stock. Clear KES prices."*)
    - **Subtitle:** *"Search by medicine name or upload your prescription photo. Compare local prices, pay with M-Pesa, and pick up or arrange delivery."*
    - **Primary Control:** `HeroSearchBar` — solid crisp `--bg-surface` capsule with `--border-control` (`4.36:1`), clear label (`Search medicines or conditions`), `16px` input, `Scan pack` (`48px`), primary `Search` button (`48px`). Below it: max 4 plain quick links (`Upload prescription`, `Request a refill`, `Paracetamol`, `Blood pressure`).
    - **Right Editorial Card (`lg:col-span-5`):** Clean framed `/images/care/editorial-pharmacy.webp` (`aspect-[4/3]`) on `--bg-surface` with **static opaque caption bar *below* the photo** (no floating blur over face): *"Every pharmacy is verified before listing. Compare stock without calling around."*
  - **Static Trust Bar (replaces `TrustMarquee`):** 4 clean, evenly spaced static items with crisp Lucide icons (`PPB-licensed pharmacies`, `Live shelf stock`, `Transparent KES & M-Pesa`, `Pickup or doorstep delivery`). Stacks `grid-cols-2 md:grid-cols-4` on mobile.
  - **Task Pathways (`app/page.tsx` — replaces *"Start with your need. Not a pharmacy."*):**
    - Heading: **"What do you need today?"**
    - Subtitle: *"Choose what you're looking for. We'll connect you with nearby licensed pharmacies that have it ready."*
    - 4 parallel clean cards (equal structure, subtle featured highlight on *Upload prescription*, **NO `01–04` numbers**, **NO cursor spotlight**):
      1. *Upload prescription* → `/prescription` (`Upload photo →`)
      2. *Request a refill* → `/refill` (`Start refill →`)
      3. *Screenings & vaccines* → `/services` (`Browse services →`)
      4. *Symptom check-in* → `/how-do-you-feel` (`Check symptoms →`)
    - Below: clean directory bar (*"Prefer to go straight to a pharmacy?"* → `Browse by town` `/locations` | `View pharmacy directory` `/pharmacies`).
  - **How It Works (3 genuine sequential steps `1 · 2 · 3`):**
    - Framed `/images/care/medicine-still-life.webp` left + vertical numbered steps right (`Search or upload`, `Compare stock & KES prices`, `Reserve, pay with M-Pesa, or deliver`). Primary CTA: `Browse medicines` + Secondary outline: `Find a pharmacy`.
  - **Trust Pillars (3 cards):** `PPB-Verified Pharmacies`, `Real Local Availability`, `Built for Kenyan Care` (M-Pesa, KES, WhatsApp pharmacist handoff, Data Protection Act 2019 note).
  - **Demoted B2B Partner Strip (P3, Calm):** Flat `--bg-surface-subtle` horizontal band (NOT a screaming dark emerald billboard!) with subtle hairline border: *"Run a licensed pharmacy in Kenya? Launch your verified storefront and manage patient refills online."* + quiet outline button `Explore Afyvia for pharmacies` → `/for-pharmacies` (and text link `Start application` → `/onboard`).
  - **Closing Patient Band:** Deep forest solid `#0c2620` card (zero ghost wordmark, zero radial glow) with crisp `#f1f6f4` headline *"Ready to check availability near you?"*, `Browse medicines` primary button + `Find a pharmacy` secondary button.

- **B2B Partner Storytelling (`/for-pharmacies` & `/for-pharmacies/walkthrough`):**
  - **Delete:** `animate-pulse` status dot, `liquid-glass care-glass backdrop-blur-xl` wrappers, dark `color-mix` thick borders, casual emojis (`⚡`, `☕`), *"chai & mandazi"* joke (replace with respectful professional ROI tone suitable for licensed superintendent pharmacists).
  - **Hero:** Clear B2B promise (*"Bring your pharmacy online. Keep chronic patients coming back."*), crisp interactive `PharmacyDemo` preview in a clean solid frame (no fake "3D cinema" chrome), primary CTA `Start pharmacy application` → `/onboard` + secondary `View pricing`.
  - **Transparent Pricing Band (2 clean side-by-side opaque cards):** `Free Launch Plan + KES 100 one-time verification` vs `Optional Premium — KES 500/month`. Explain the *exact* regulatory purpose of KES 100 (premise/license review, duplicate/clone lock, M-Pesa handshake) and clearly explain the 10 free marketplace referrals/mo vs unlimited on Premium.
  - **Agency vs Afyvia Comparison Table:** Clean crisp zebra table inside `.afyvia-scroll-x` with sticky first column on mobile (`<=640px`).
  - **Walkthrough (`/for-pharmacies/walkthrough`):** Clear numbered step stepper matching the real `/onboard` flow.

- **Brand & Info Pages (`/about`, `/careers`, `/contact`, `/faq`, `/delivery`, `/privacy`, `/terms`):**
  - Single-column readable measure (`max-w-[68ch]`) for prose pages (`/privacy`, `/terms`, `/about`).
  - Accordion FAQ (`min-h-[48px]` triggers, keyboard-accessible).
  - `/contact`: Single-column form + direct phone/WhatsApp/email cards with realistic response-time expectation.
  - `/delivery`: Clear coverage areas, fee structure clarity, cold-chain / prescription handover ID rules.

---

### 6.2 Surface 2: Public Discovery & Storefronts
*Routes: `/medicines`, `/medicines/[slug]`, `/medicines/topical-treatments`, `/services`, `/services/[slug]`, `/pharmacies`, `/pharmacies/[slug]`, `/locations`, `/locations/[city]`, `/search`, `/health`, `/health/[slug]`, `/health/counselling`, `/health/self-care-guide`, `/preventive`, `/screenings`, `/vaccinations`, `/p/[slug]/[[...path]]`, `/storefront`*

- **Network-First Discovery Guarantee:** Preserve `UI_DESIGN.md` rule — `/medicines` and `/services` stay network-first (a remembered pharmacy never silently filters results). Every result card clearly displays its **source pharmacy name, town/estate, stock status pill, and KES price** (`.clinical-num`) and links explicitly to `/p/{slug}/...`.
- **`/medicines` & `/medicines/[slug]`:**
  - Replace cryptic eyebrow *"THE SHELF"* and `"Prescription ↗"` ambiguity with clear labels: `Rx required` (amber/danger pill) vs `Over the counter` (emerald/success pill) — **never rely on color alone**.
  - Plain-language filter labels: `All medicines`, `Over the counter (no Rx)`, `Prescription required`, `In stock now` (never bare `All/No Rx`).
  - Show explicit result count + active scope chips with one-tap `Clear all`.
  - Mobile: collapsible `Filters` bottom sheet button so results show immediately on first screen.
  - Empty state standard (NN/g): *What happened* + *Why* + **Primary CTA** (`Clear filters` or `Upload prescription photo`) + **Secondary CTA** (`Browse pharmacies`).
- **`/pharmacies` & `/locations`:**
  - Normalize city/area labels (fix `"Nairobi, Nairobi"` doubling) and category pills (single taxonomy — no `"Digestive"` vs `"Digestive Health"` duplicates).
  - Replace bare `"6 on the shelf"` / `"Medicines | Call | WhatsApp"` pipe links with clear labelled icon buttons (`min-h-[44px]`).
  - Solid surface cards (zero photo backdrop behind `/locations` cards). Add crisp `Use my location` secondary button where supported, plus town search filter.
- **`/services`, `/screenings`, `/vaccinations`, `/preventive`:**
  - Replace ambiguous fake search input with an explicit real search bar OR clearly labelled `Filter by category` chip row.
  - Separate double-label CTAs (`Book · Ask the pharmacy`) into one primary (`Book service`) + one quiet secondary (`Ask via WhatsApp`).
  - Above-the-fold primary CTA on `/vaccinations` (`Book a vaccination`).
- **`/health/*` & `/health/counselling`:**
  - Editorial reading typography (`16px–17px`, `leading-[1.65]`, `max-w-[65ch]`).
  - Explicit **Clinical Review attribution** on each guide (*"Reviewed by a PPB-registered pharmacist · Updated [Date]"*) — replaces vague credentials.
  - Ensure every article card links to a valid guide (zero dead ends) and shows a clear red-flag *"When to seek urgent care"* callout box.
- **`/p/[slug]/[[...path]]` Tenant Storefronts:**
  - Use the pharmacy's validated theme tokens via `[data-tenant-theme="true"]`.
  - **Bounded** storefront hero banner with guaranteed bottom dark scrim (`rgba(6,18,14,0.78)`) for readable white pharmacy name, location, open/closed hours, and explicit PPB licence number badge.
  - All product/service shelves, contact info, WhatsApp CTA, and footer sit on solid `--bg-canvas` / `--bg-surface`.
  - Clear quiet banner indicator: *"Powered by Afyvia Pharmacy Network"* with escape link back to `/` network search.

---

### 6.3 Surface 3: Clinical & Transactional Flows
*Routes: `/prescription`, `/refill`, `/refill/status`, `/order`, `/how-do-you-feel`, `/vaccinations/book`, `/vaccinations/schedule`*

- **Single-column calm focus layout (`max-w-2xl`):** Strip distracting marketing banners so anxious/unwell patients complete tasks cleanly.
- **Explicit progress stepper** at the top of multi-step flows (e.g., `1. Upload photo → 2. Review medicines → 3. Choose pharmacy & submit`).
- **One dominant primary CTA per step**, placed at the bottom of the form and sticky inside the thumb zone on mobile (`safe-area-inset-bottom` aware). Zero `Reset` buttons.
- **`/prescription`:** Direct big camera/gallery upload dropzone (`min-h-[160px]`, clear supported formats JPG/PNG/PDF, max size, privacy reassurance note *right beside the upload box* — Kenya Data Protection Act 2019). Preview thumbnail + replace/retake control before OCR/review.
- **`/refill` & `/refill/status`:** Guide the choice cleanly with tabs or radio cards (*"I have a photo or prescription"* vs *"Type my medicine name"*) rather than two competing equal boxes. Clear single authoritative status pill + expected ETA on `/refill/status` (no contradictory `"Processing"` + `"137d overdue"`).
- **`/order`:** Explain verification trust badge plainly (tooltip/inline: *"PPB premise verified by Afyvia"* instead of bare `"VERIFIED"`). Show transparent KES line-item subtotal, delivery fee estimate, and M-Pesa STK push explanation before final submit.
- **`/how-do-you-feel`:** Calm, supportive triage tone; clear non-diagnostic disclaimer (*"For guidance only — not a medical diagnosis"*); prominent **red-flag emergency stop card** (`Call 999 / 112 immediately if...`) above OTC suggestions.
- **`/vaccinations/book`:** Touch-friendly date/time slot pills (`min-h-[48px]`, `grid-cols-2 sm:grid-cols-3`, never fragile native tiny calendars on mobile).

---

### 6.4 Surface 4: Auth & Onboarding
*Routes: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/onboard`, `/onboard/verification`, `/onboard/billing`, `/(phone-handoff)/onboard/location-handoff`, `/portal/onboarding`*

- **Retire Photo-Backed `afyvia-backgrounds.css` Auth Rules:** Delete lines 137-310 of `afyvia-backgrounds.css`!
- **Unified Clean Split Auth (`UnifiedAuthSurface.tsx`):**
  - Desktop (`lg+`): `grid-cols-12` — Left `lg:col-span-5` calm solid deep-forest panel (`#0c2620`) with brand mark, 3 concise benefits, and privacy/PPB assurance; **NO duplicate inert "Sign in" button** (fixes `UX_AUDIT_FINDINGS.md` X1). Right `lg:col-span-7` solid `--bg-surface` centered form card (`max-w-[440px]`).
  - Mobile (`<lg`): Hide decorative left aside; compact top header with BrandMark + `"Back to Afyvia"` link, then clean opaque form card starting above the fold.
  - Clear `Login` / `Create account` segmented tab toggle (`min-h-[44px]`), single-column fields (`16px`, `min-h-[48px]`), password visibility toggle (`44px`), inline field-level errors preserving typed input, clear Google OAuth button with neutral hairline border.
- **Pharmacy Onboarding Wizard (`/onboard`, `/onboard/verification`, `/onboard/billing`, `location-handoff`):**
  - Persistent **numbered progress stepper** (`1. Pharmacy details → 2. Location & hours → 3. Licence evidence → 4. KES 100 verification`) — visible on desktop and compact *"Step X of 4"* bar on mobile.
  - Clear draft-save reassurance (*"Missing paperwork won't stop your draft — upload later before review"*).
  - `/onboard/location-handoff`: Ultra-minimal single-purpose mobile GPS pin confirmation page with large `48px` `"Use current location"` and `"Confirm pin"` buttons.
  - `/onboard/billing`: Plain, transparent M-Pesa STK prompt preview with exact KES 100 label, phone number format helper (`07XX XXX XXX` or `2547XX...`), and calm polling/retry state (no vague spinner dead ends).
- **Portal Onboarding (`/portal/onboarding`):** Stepper + clear button copy (`"Sign out & use a different account"` instead of ambiguous `"Use a different account"`, fixing X11).

---

### 6.5 Surface 5: Patient Portal & Caregiver
*Routes: `/portal/*` and `/caregiver/*`*

- **Solid Clinical Workspace Canvas:** Remove all background-stripping transparency rules (`PortalAdaptiveSurface.module.css`, `CaregiverSurface.module.css`). Every screen renders cleanly on `--bg-canvas` with opaque `--bg-surface` cards and `--border-subtle` hairlines.
- **Navigation Hygiene (`X5`):** Short, untruncated sidebar & mobile labels (`Home`, `Refills`, `Rx Vault`, `Orders`, `Messages`, `Caregivers`, `Loyalty`, `Profile`). Widen desktop rail to `260px` or use concise labels so zero `"Medic..."` / `"Messa..."` truncation occurs. Persistent subtle emergency line at bottom of sidebar/mobile drawer (`Emergencies: 999`).
- **`/portal` Dashboard:**
  - Remove internal jargon (*"Start with the task, not a pharmacy"*).
  - Hierarchy: **1 clear greeting + active pharmacy switcher pill** → **Action Required Alert** (only if overdue refill / unread pharmacist message / pending order) → **3–4 compact KPI summary cards** (`.clinical-num`, clicking opens list) → **Single primary quick action** (`Request refill`) + secondary links (`Upload Rx`, `Message pharmacy`, `Orders`). Never show broken `"Choose one option..."` placeholder cards.
- **`/portal/refills`:** **Single authoritative status badge per refill** (e.g., `In review · Est. ready today 4:00 PM` or `Due in 5 days` — zero contradicting status + overdue labels). Filter tabs (`All`, `Active`, `Ready`, `History`).
- **`/portal/prescriptions`:** One dominant primary CTA (`Upload prescription`), move secondary utilities into compact overflow/secondary buttons.
- **`/portal/orders` & `/portal/orders/new`:** Fix missing page `<title>` metadata (`"New order · Afyvia"` instead of `"localhost"`). Empty state has direct `Browse medicines` CTA.
- **`/portal/loyalty`:** Show clear `Redeem` button on eligible coupons, remove duplicate tier headers, fix card clipping on `320px–375px`.
- **`/portal/messages`:** Row-level clickable action links (zero dead-end notifications). Unread badge clearly visible in top nav & dashboard.
- **`/caregiver` & `/caregiver/*`:** Replace undefined `"0/0 doses"` stat with plain copy (`"No doses scheduled today"` + primary `Add medication schedule` or `Review patient plan` CTA). Group 4 equal task chips into **1 primary task (`Check today's doses`) + 3 quiet secondary shortcuts**.

---

### 6.6 Surface 6: Pharmacy Admin & Platform Super-Admin
*Routes: `/admin/*` and `/platform/*`*

- **Unified Solid Operational Density:** Calm, fast, Linear/NHS-inspired work surfaces on `--bg-canvas` / `--bg-surface` — **zero glassmorphism, zero background photos, zero entrance stagger animations** (pharmacists open these queues 50–100×/day!).
- **Resolve ALL 6 `UNRESOLVED_UI_ISSUES.md` Medication Management Defects:**
  1. Add redirect (with toast confirmation) after `adminCreateMedicationAction` succeeds on `/admin/medications/new`.
  2. Replace broken `bg-white/40 backdrop-blur-xl` cards on `/admin/medications` with crisp opaque `--bg-surface` cards + `--border-subtle`.
  3. Enforce mutual exclusivity between `overTheCounter` and `prescriptionRequired` via a **radio group / segmented control** (`Over the counter` vs `Prescription required`) in `MedicationForm.tsx` + server-side Zod validation.
  4. Replace `defaultValue={slug}` with controlled auto-slug sync (only auto-updating while user hasn't manually edited the slug).
  5. Bring `/admin/medications/[id]` Edit page onto the exact same redesigned `MedicationForm` layout & visual standard as Catalog and New.
  6. Modernize `.input-admin` in `app/admin/admin.css` to match canonical tokens (`--bg-surface`, `--border-control`, `--radius-md`, `min-h-[44px]` desktop / `min-h-[48px]` mobile, `16px` mobile font, crisp `--brand-primary` focus ring).
- **`/admin` Dashboard:** Put live **Work Queues first** (`Refills awaiting review`, `New prescriptions`, `Unread patient messages`, `Pending orders`). Demote the Premium upsell banner to a quiet footer strip or dismissible side note (never above live patient queues!).
- **`/admin/refills`:** Clean single-status badge per row (not 3×) + **1 primary row action (`Review`)** + compact status menu (`⋯`) — eliminate competing inline `Review + dropdown + Save` triple-controls.
- **`/admin/medications`:** Condense 6 equal-weight header buttons into **`+ Add medicine` (primary)** + secondary `Import/Library` + `More ▾` dropdown (`Scan`, `Categories`, `Incomplete`, `Metrics`). Responsive card view `<768px`, crisp dense table `>=768px`.
- **`/admin/inventory`:** Solid background (zero photo), clear actionable empty state when metrics are zero (`Add stock batch` + `Import from library`).
- **`/admin/analytics/*`:** `.clinical-num` tabular figures on every KPI/table cell; clear chart legends with high-contrast colorblind-safe emerald/blue/amber/slate series (never red-green only!). Mobile card fallback or `.afyvia-scroll-x` with sticky left label column.
- **`/platform` Super-Admin (`app/platform/*`):**
  - Replace jargon (*"View seeded directory"*, `"SUBMITTED"`) with human-readable labels (`Browse pharmacy directory`, `Awaiting review`, `Live`, `Paused`).
  - Make filter application unmistakable (instant change or clear `Apply filters` primary button with active chip count).
  - Unify MFA gate screen (`app/platform/layout.tsx:40-70` and `app/admin/layout.tsx:39-60`) onto the exact same clean opaque centered card token styling (zero raw `dark:bg-zinc-950` vs `bg-slate-50` drift!).
  - Clean `PlatformPage` header hierarchy: breadcrumb → H1 → 1 primary action + concise subtitle.

---

## 7. Implementation Acceptance Bar (For Wave 2 & Wave 3 Workers)

Before any Wave 2 / Wave 3 change is declared complete, verify every box:

- [ ] **Zero global backdrop photo:** `EditorialBackdrop` unmounted from `app/layout.tsx`; `afyvia-backgrounds.css` transparent overrides removed; all shells sit on solid `--bg-canvas`.
- [ ] **Zero AI-slop leftovers:** No `auroraCanvas`, `gridVeil`, `grainVeil`, `TrustMarquee`, `SpotlightCard`, `floatChip`, `liveDot`, `ghostWord`, or `backdrop-blur-xl` inside solid wrappers.
- [ ] **Token harmony & contrast:** One canonical palette in `app/styles/tokens.css`, legacy `--background`/`--admin-*` aliased, every text pair ≥4.5:1 (primary ≥7:1), every input/control border ≥3:1, dark tertiary text ≥`#9ab0a7`.
- [ ] **Mobile-first 320px–1440px:** `scrollWidth <= innerWidth` across `320, 375, 430, 768, 1024, 1440`; `48px` primary touch targets (`44px` secondary icon floor, `>=8px` gap); `16px` input font floor `<768px`; safe-area bottom dock clearance; no forced rotation.
- [ ] **Two-sided clarity:** `/` speaks cleanly to patients/caregivers with zero internal jargon and a demoted B2B strip; `/for-pharmacies` & `/onboard` carry dedicated professional B2B storytelling with transparent KES 100 / KES 500 pricing.
- [ ] **Motion discipline:** All UI transitions `<=300ms` with strong custom `ease-out`, zero infinite decorative loops, hover gated under `@media (hover: hover)`, `prefers-reduced-motion` honored cleanly.
- [ ] **Existing test contracts preserved:** All UI-touching tests (`tests/theme-system.test.ts`, `tests/seo-discovery.test.ts`, `tests/workspace-navigation.test.ts`, `tests/public-guest-journey.test.ts`, `tests/care-browsing-experience.test.ts`, `tests/pharmacy-onboarding-journey.test.ts`) plus `npm run lint` & `npm run typecheck` pass without introducing regressions.
- [ ] **Medication Management fixes landed:** All 6 items in `UNRESOLVED_UI_ISSUES.md` resolved end-to-end.

---

## 8. Primary Online Sources Cited

1. NHS Digital Service Manual — Design Principles: https://service-manual.nhs.uk/design-system/design-principles
2. NHS Digital Service Manual — Colour & Accessibility: https://service-manual.nhs.uk/design-system/styles/colour
3. Nielsen Norman Group — Digital Interactions in Healthcare Customer Journeys: https://www.nngroup.com/articles/healthcare-customer-journeys/
4. Nielsen Norman Group — Touch Targets on Touchscreens: https://www.nngroup.com/articles/touch-target-size/
5. Nielsen Norman Group — Mobile Tables: Comparisons and Other Data Tables: https://www.nngroup.com/articles/mobile-tables/
6. W3C — Web Content Accessibility Guidelines (WCAG) 2.2: https://www.w3.org/TR/WCAG22/
7. W3C WAI — Understanding SC 1.4.3 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
8. UGA Digital Accessibility Hub — Color Contrast Over Images: https://dash.uga.edu/accessibility-techniques/color-contrast/
9. APCA Documentation (Myndex / Andrew Somers) — APCA in a Nutshell & Calculator: https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html and https://apcacontrast.com/
10. Pharmacy and Poisons Board Kenya (PPB) — Portal, Internet Pharmacy Guidelines & License Register: https://web.pharmacyboardkenya.org/, https://web.pharmacyboardkenya.org/download/guidelines-on-internet-pharmacy-services/, https://practice.pharmacyboardkenya.org/LicenseStatus
11. MYDAWA Kenya — Who We Are & Quality/PPB Registration: https://mydawa.com/who-we-are
12. Goodlife Pharmacy Kenya: https://www.goodlife.co.ke/
13. StatCounter Global Stats — Kenya Mobile OS & Vendor Market Share (Nov 2026): https://gs.statcounter.com/os-market-share/mobile/kenya and https://gs.statcounter.com/vendor-market-share/mobile/kenya
14. DataReportal — Digital 2027: Kenya: https://datareportal.com/reports/digital-2027-kenya
15. Android Accessibility Help — Touch Target Size (48×48dp): https://support.google.com/accessibility/android/answer/7101858?hl=en
16. UXArmy — Mobile UX Best Practices: https://uxarmy.com/blog/mobile-ux-best-practices/
17. SmoothUI — AI Slop UI: Why Generic AI Design Happens: https://smoothui.dev/blog/ai-design-slop
18. AntiSlopUI Design Steering Framework: https://github.com/Vanszs/AntiSlopUI
19. Refactoring UI (Adam Wathan & Steve Schoger) — Principles Summary: https://howtoes.blog/2025/07/04/refactoring-ui-complete-book-summary-all-key-ideas/
20. Emil Kowalski — 7 Practical Animation Tips & animations.dev: https://emilkowal.ski/ui/7-practical-animation-tips and https://animations.dev/
21. Purposeful Motion & Reduced-Motion Reference (Josh Comeau / Emil Kowalski synthesis): https://github.com/samber/cc-skills/blob/main/skills/frontend-design-deslop/references/motion.md
22. Sharetribe — Two-Sided Marketplace Strategy: https://www.sharetribe.com/how-to-build/two-sided-marketplace/
23. Designbase — B2B Landing Pages Structure: https://www.designbase.studio/blog/b2b-landing-pages

---

## 9. Verification Results & Push Summary

**Verification Date:** December 25–26, 2026  
**Target Branch:** `main` (`origin/main`)  
**Scope:** Frontend UI/UX overhaul (**Clinical Daylight & Calm Slate**), zero backend/schema/config edits.

### 9.1 Automated Checks
| Check | Result | Details |
| --- | --- | --- |
| `npm run lint` | **PASS** | Exit 0 — **0 errors, 512 warnings** (down **94** from Wave 1 baseline of 606 warnings). Re-verified after post-audit polish fixes. |
| `npm run typecheck` | **PASS** | Exit 0 (`tsc --noEmit`). Re-verified after post-audit polish fixes. |
| UI & Security Contract Tests (6 targeted suites) | **PASS** | **82 pass, 0 fail** (23 suites) across `tests/theme-system.test.ts`, `tests/seo-discovery.test.ts`, `tests/workspace-navigation.test.ts`, `tests/care-browsing-experience.test.ts`, `tests/pharmacy-onboarding-cinema.test.ts`, and `tests/security-regressions.test.ts`. |
| Full DB-Free Unit + UI Contract Sweep (29 files) | **PASS (UI)** | **323 pass, 1 DB-gated fail, 2 skipped** (326 tests, 88 suites in Wave 4). Sole failure is a DB requirement in `tests/platform-foundation.test.ts:229` (`platformOpsSnapshot()` → `DATABASE_URL is not set`). |
| `npx prisma generate && npx next build --webpack` | **PASS** | Prisma Client 7.9.1 generated; production build succeeded after `CareMobileNav.module.css` cleanup — **126/126 static pages** generated, TypeScript clean (`Compiled successfully in 73s`, `Finished TypeScript in 103s`). |

### 9.2 Live Playwright Chromium Visual & DOM Audit
Audited **14 public routes** (`/`, `/medicines`, `/pharmacies`, `/services`, `/prescription`, `/refill`, `/for-pharmacies`, `/login`, `/register`, `/about`, `/health`, `/locations`, `/how-do-you-feel`, `/onboard`) × **3 viewports** (`320×568`, `375×812`, `1440×900`) × **2 themes** (`light`, `dark`) = **84 live runs**:
- **Horizontal overflow (`scrollWidth <= innerWidth`):** 0/84
- **Broken images (`naturalWidth === 0`):** 0/84
- **Banned background photo assets (`afyvia_bg_pc.webp`, `afyvia_bg_mobile.jpg`, `reg-bg-`):** 0 DOM/CSS/network matches
- **Mobile inputs `<16px` (`<768px`):** 0
- **Theme mismatches / persistence issues:** 0
- **HTTP status & runtime errors:** 84/84 HTTP 200, 0 `pageerror`, 0 failed local asset requests

### 9.3 Post-Audit Polish Fixes Completed
- **`app/error.tsx` (Critical dark-mode contrast fix):** Replaced hardcoded `slate`/`amber`/`white` classes (1.14:1 heading contrast in dark mode) with canonical `--bg-canvas`, `--bg-surface`, `--border-subtle`, `--border-control`, `--text-primary`, `--text-secondary`, `--text-tertiary`, and `--brand-primary`/`--brand-on-primary` AAA tokens.
- **`app/components/Navbar.tsx`:** Enforced `min-h-[44px]` on the brand `<Link>` touch target while preserving all required props/IDs/classes.
- **`app/components/care/CareMobileNav.module.css`:** Removed the impure `:global(body:has(input:focus|textarea:focus|select:focus))` selector setting unused `--care-mobile-nav-hidden: 1` (keeping the pure `:global(body:has(...)) .nav` block).
- **`app/globals.css`:** Removed dead `.reg-bg` rules referencing `/register/reg-bg-mobile.png` and `/register/reg-bg-pc.png`.
- **`app/components/onboard/StorefrontPreview.tsx` & `.module.css`:** Updated stale `afyvia.health/p/` preview URL to `afyvia.gtss.software/p/` and retired `.ambientGlow` (`blur(28px)`).
- **`app/components/onboard/OnboardFormPolish.module.css`:** Bumped mobile `.chipBtn` and `.prefillBtn` targets to `min-height: 44px`.
- **`app/components/UnifiedAuthSurface.module.css`:** Kept `"Sign in"` / `"Create account"` segmented tabs single-line down to `320px` (`white-space: nowrap`, fluid font/padding).
- **`app/pharmacies/DirectoryAssistant.tsx` & `app/components/radar/CareRadar.tsx`:** Removed remaining `blur-3xl` decorative glow blobs and migrated `DirectoryAssistant` onto solid canonical tokens with `44px` controls and `16px` mobile search input.
- **`app/components/listing/listing.module.css`:** Bumped mobile filter chips, icon buttons, search controls, and links to `min-height: 44px` (`44×44px` for icon-only controls) on solid `--bg-surface` / `--border-control`.
- **`app/components/landing/HeroSearchBar.tsx`:** Shortened mobile placeholder to `"e.g. Panadol or fever"` to prevent truncation on narrow screens.

### 9.4 Scope Integrity
- **0 edits** to `prisma/`, `app/api/`, `app/lib/`, `app/actions/`, `next.config.*`, `package.json`, `tsconfig.*`, `proxy.*`, or `.env*`.
- Only non-`.tsx`/`.css` modified source file is `app/components/platform/status.ts` (pure `formatStatus()` display-label switch) plus Next.js-generated `next-env.d.ts` route-type import pointer.
- Zero untracked scratch, temp, or `.env.local` files staged.

### 9.5 Remaining Optional Follow-Ups (Out of Strict Frontend Scope)
1. **`app/actions/admin.ts`:** Server-side redirect after full-mode medication creation on `/admin/medications/new?mode=full`.
2. **`app/lib/services/local-discovery.ts`:** Graceful DB-offline fallback for `/locations` when Postgres is unreachable (matching `/medicines` and `/services`).
3. **Unused static assets on disk:** Removal of unreferenced `public/images/afyvia_bg_*` and `public/register/reg-bg-*` image files.

