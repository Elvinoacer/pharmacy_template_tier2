# Afyvia UI Taste, Color Psychology & Visual Storytelling Specification

**Status:** Canonical Art-Direction & Interaction Spec (Waves 2–4 Blueprint)  
**Brand Direction:** *Alabaster & Midnight Sapphire* (Light) · *Architectural Obsidian* (Dark)  
**Replacing:** Sterile hospital teal (`#0a6350`) and murky dark-green (`#0b1110`)

> **Why this reset exists:** Our prior pass achieved clean structure, WCAG safety, and zero layout bugs, but read as **flat, copy-heavy, and visually generic** because of its hospital-green palette and card-grid repetition. This specification elevates Afyvia to **editorial luxury + clinical authority** — combining warm architectural materials, psychology-backed trust color theory, radical copy compression, studio/3D art direction, and calm scroll-driven choreography — while keeping 100% compatibility with Afyvia's repository test contracts (`tests/theme-system.test.ts`, `tests/tenant-brand-contrast.test.ts`, `tests/seo-discovery.test.ts`).

---

## 1. Research Foundation & Cited Sources

Every aesthetic and interaction decision in this spec is grounded in published design benchmarks, peer-reviewed color psychology, and cognitive UX research.

### 1.1 Awwwards & Luxury Digital Health / Editorial Benchmarks

| Reference | Observed Craft Pattern | Rule Adopted for Afyvia |
| --- | --- | --- |
| **Oura Ring** (Instrument redesign; Awwwards Honorable Mention & E-commerce Honors, Apr 2025) — [Toimi 2026 Benchmark](https://toimi.pro/blog/best-healthcare-website-designs/), [Awwwards](https://www.awwwards.com/sites/oura-ring) | Warm cream (`#F7F1E8`) + deep ink-navy (`#1D2C38`), rejecting sterile medical white; blends CGI/studio renders, in-app UI, and lifestyle photography; progressive disclosure; reported **+130% mobile performance** and **+42% daily sales**. | Replace hospital white/sage with **Warm Alabaster (`#faf8f4`)** + **Midnight Sapphire (`#1b3a63`)** + **Architectural Obsidian (`#0b0f14`)** bands. Use `light → obsidian → light → obsidian` emotional rhythm on long editorial pages. |
| **Function Health** — [CharacterQuilt Brand Snapshot](https://www.characterquilt.com/branding/function-health), [Lapa Ninja](https://www.lapa.ninja/post/functionhealth/) | Warm ivory canvas (`#FEF9EF`), terracotta/burnt-sienna editorial accent (`#B05A36`), authoritative serif display headlines (*Financier Display*) paired with calm grotesque sans body. | Keep Afyvia's **Fraunces** variable optical serif for editorial display headlines + **Plus Jakarta Sans** for clean UI prose + **JetBrains Mono** strictly for tabular KES prices, PPB IDs, and clinical counts. Introduce **Burnished Terracotta (`#8f4224` light / `#ebb387` dark)** as our warm apothecary accent. |
| **One Medical, Tia & Oscar Health** — [Toimi 2026 Benchmark](https://toimi.pro/blog/best-healthcare-website-designs/) | Editorial serif + humanist/grotesque sans pairings; custom photography over stock clichés; warm non-clinical accents (coral/terracotta) anchored against deep ink; accessibility built as a *design primitive*. | Treat PPB verification, KES transparency, and Kenya Data Protection Act 2019 assurances as calm **editorial badges and visual artifacts** — never buried legal footnotes or loud alert banners. |
| **Abridge & Flatiron Health** — [Toimi 2026 Benchmark](https://toimi.pro/blog/best-healthcare-website-designs/) | Dual-audience IA (patients/providers or pharma/clinical buyers), product UI presented *in workflow context* rather than isolated dashboard dumps, restrained publishing-house typography. | Keep `/` **100% patient-first**, show tactile **show-don't-tell interactive UI fragments** inside story chapters, and give B2B pharmacy owners a dedicated dark-obsidian/editorial flagship on `/for-pharmacies`. |
| **Aesop & Stripe Press** — [PageProofer Editorial Breakdown](https://pageproofer.com/inspiration/warm-editorial/stripe-press/), [Huashu Design Styles](https://github.com/alchaincyf/huashu-design/blob/master/references/design-styles.md) | Tactile apothecary restraint, amber glass warmth, crisp hairline rules, full-bleed color chapters, generous negative space where photography/objects provide the chroma and UI chrome recedes. | Reserve **>=35–45% open breathing room** per desktop band, use **1px architectural hairlines** instead of stacked heavy drop shadows, and blend bespoke studio imagery directly onto matching canvas backgrounds. |
| **Linear** — [Linear Design Analysis](https://www.wwebcustomizer.com/blog/how-to-make-whatsapp-web-look-like-linear-2026) | Ultra-disciplined dark surface ladder (never pure `#000000`), perceptually uniform luminance steps, desaturated luminous accent used **sparingly** (active states, links, primary CTAs only). | Align dark mode directly with `workspace.css`: `#0b0f14` canvas → `#11161e` panel → `#161d27` card → `#1b2430` subtle → `#212c3b` elevated. Reserve `#96c6fc` sapphire and `#ebb387` copper for focal moments (<10% of viewport area). |
| **Neko Health** (14islands; Awwwards HM, FWA SOTD, SiteInspire) — [Toimi 2026 Benchmark](https://toimi.pro/blog/best-healthcare-website-designs/) | Disciplined IA (`problem → scan → clinic → book`), calm scroll-linked visual progression serving *comprehension* over spectacle, graceful mobile fallback. | Every scroll animation must explain a care step or create tactile depth — zero gratuitous WebGL gimmicks, zero lag on Kenyan mid-range Android phones. |

### 1.2 Color Psychology (Peer-Reviewed Evidence)

- **Trust, Competence & Calm Authority — Deep Sapphire over Generic Green:**
  - **Labrecque & Milne (2012)** (*"Exciting Red and Competent Blue"*, referenced via [ImpactBrains](https://www.impactbrains.com/blog/blog-2/the-color-psychology-chart-every-brand-needs-in-2026-24) and [Annual Review of Psychology](https://www.annualreviews.org/doi/pdf/10.1146/annurev-psych-010213-115035)) demonstrate blue drives statistically higher perceived **competence and reliability**, strongest when hue/saturation fits brand category.
  - **Su, Cui & Walsh (2019)** (*"Trustworthy Blue or Untrustworthy Red: The Influence of Colors on Trust"*, *Journal of Marketing Theory and Practice*, DOI `10.1080/10696679.2019.1616560`, [Semantic Scholar](https://www.semanticscholar.org/paper/Trustworthy-Blue-or-Untrustworthy-Red%3A-The-of-on-Su-Cui/7f48e13ae70a961cbac2a35d237813b929b908b9)) document blue's advantage in institutional trust contexts.
  - **Healthcare Environment Reviews** ([Brieflands Systematic Review 2024](https://brieflands.com/journals/semj/articles/146676); [Color Institute 2025](https://colorinstitute.com/color-psychology-and-wellness-the-healing-power-of-color/)) link cool blues to reduced perceived stress and steady attention, while **Elliot & Maier (2014)** (*Color-in-Context Theory*, [Annual Review of Psychology](https://www.annualreviews.org/doi/pdf/10.1146/annurev-psych-010213-115035)) emphasize that **lightness and chroma** matter as much as hue — explaining why murky `#0b1110` dark-green feels stagnant and cheap whereas deep architectural Midnight Sapphire (`#1b3a63`) + crisp Obsidian Slate (`#0b0f14` / `#161d27`) feels prestigious and calm.
- **Human Warmth & Luxury Craft — Burnished Terracotta / Amber-Copper:**
  - Cool blue alone risks feeling cold or corporate-hospital. Grounding it against **Warm Alabaster (`#faf8f4`)** and **Burnished Terracotta (`#8f4224` light / `#ebb387` dark)** echoes amber apothecary bottles, sunlit stone, and Kenyan warm terracotta earth — evoking tactile craft, vitality, and human hospitality. Green is **demoted strictly to clinical status** (`In stock`, `Verified`, `Delivered` — never wallpaper!).
- **Valdez & Mehrabian (1994) Brightness/Saturation Balance** (summarized at [Matchstick Social](https://matchsticksocial.com/best-colors-for-email-marketing/)): Avoid muddy low-value colored dark modes (`#0b1110`) and over-saturated neons. Use near-neutral architectural obsidian with restrained, high-clarity accent luminance.

### 1.3 Cognitive UX & Visual Storytelling Psychology

| Principle | Source | Practical Rule for Afyvia |
| --- | --- | --- |
| **Aesthetic-Usability Effect** | [NN/G (Moran, 2024/2026)](https://www.nngroup.com/articles/aesthetic-usability-effect/), [Laws of UX](https://lawsofux.com/aesthetic-usability-effect/) | Users perceive refined, balanced interfaces as *more trustworthy and usable*. Stanford's Persuasive Technology Lab notes **75%** of users judge credibility by visual design ([Toimi 2026](https://toimi.pro/blog/best-healthcare-website-designs/)). Craft elevates trust, *never* obscures core actions (search, upload Rx, order). |
| **Picture Superiority Effect (Dual-Coding Theory)** | [NN/G (2024)](https://www.nngroup.com/articles/picture-superiority-effect/) | Concrete, literal visuals are stored in *both* visual and verbal memory (Paivio). Replace paragraphs explaining pharmacy search, Rx upload, and M-Pesa delivery with **3 concrete, studio-lit visual chapters** + minimal captions. |
| **Cognitive / Processing Fluency** | [Royal Society *Phil. Trans. B* (2023)](https://royalsocietypublishing.org/rstb/article/379/1895/20230326/42749/Fluency-prediction-and-motivation-how-processing), [HEC Montréal](https://digital.hec.ca/en/blog/cognitive-biases-neuromarketing-boosting-conversion/) | Effortless visual scanning yields higher perceived truth (Reber & Schwarz, 1999). Enforce crisp contrast, short line lengths (`<=56ch`), predictable grids, generous whitespace, and clear visual hierarchy. |
| **Hick's Law** | [Laws of UX](https://lawsofux.com/hicks-law/) | Decision time grows with choice count. Cap hero CTAs to **1 search bar + 1 subtle secondary link**, task pathways to **4 visual tiles**, story chapters to **3 steps**, and card text to **2 lines max**. |
| **Peak-End Rule** | [NN/G (Kane, 2018)](https://www.nngroup.com/articles/peak-end-rule/), [Laws of UX](https://lawsofux.com/peak-end-rule/) | Users judge a journey by its emotional peak (finding live stock / verifying a prescription) and its ending (closing CTA / order confirmation / onboarding success). Design our **Midnight Vault closing band**, **footer**, and **confirmation states** with unmistakable calm polish. |
| **Scrollytelling Research** | [Hoke Designs Summary of ACM & Journalism Studies (2026)](https://hokedesigns.com/scrollytelling-landing-pages-horizontal-scroll-galleries/) | Sequential reveal lowers perceived cognitive load and stops "power scrolling" even on dense regulatory content. Use **calm sticky chapter reveals** — never scroll-jacking. |

### 1.4 Contrast Standard References
- **WCAG 2.2** AA (`>=4.5:1` normal text, `>=3:1` UI components/borders/focus rings) and AAA (`>=7:1` primary body text).
- **APCA-W3 (`0.0.98G-4g`)** ([Myndex `apca-w3`](https://github.com/Myndex/apca-w3), [APCA Documentation](https://git.apcacontrast.com/documentation/README.html)) for polarity-aware perceptual readability (`|Lc| >= 90` primary display/body, `|Lc| >= 75` secondary prose, `|Lc| >= 60` small labels & dark-mode accents).

---

## 2. Canonical Color Palette & Verified Contrast Tokens

### 2.1 Alignment With Existing Test Contracts (Non-Negotiable)

1. **`tests/theme-system.test.ts`** asserts exact strings in `app/components/workspace/workspace.css`:
   - `--admin-panel: #11161e`
   - `--admin-card: #161d27`
   - `--admin-text: #f1f5f9`
   - `html[data-theme="light"] .afyvia-workspace-root` and `html[data-theme="dark"] .afyvia-workspace-root`
   - `color-scheme: dark`, `.afyvia-command-dialog`, `.afyvia-mobile-sheet`, `.afyvia-workspace-root .theme-toggle` (`width: 36px !important`, `height: 36px !important`, `border-radius: 12px !important`).
   - **Result:** Our new public dark mode adopts `#0b0f14` / `#11161e` / `#161d27` / `#f1f5f9` verbatim — **public and workspace dark modes become ONE unified Architectural Obsidian system.**
2. **`tests/tenant-brand-contrast.test.ts`** tests `tenantBrandCssVars()` against legacy arrays (`#f4f7f4`, `#193027`, `#ffffff`). All our new brand tokens clear `>=6.5:1` WCAG and `|Lc| >= 65` even against those legacy surfaces (verified below). Do **not** break those assertions; Wave 2 may keep `LIGHT_SURFACES`/`DARK_SURFACES` intact or leave `tenant-brand-contrast.ts` untouched.
3. **`tests/seo-discovery.test.ts`** asserts `"Afyvia Pharmacy Network:"` inside `CareFirstHero.tsx` H1 (`sr-only` span), brand keywords and `afyvia.gtss.software` in `app/layout.tsx`, and `"· Afyvia"` / `"on the Afyvia Network"` in `app/pharmacies/[slug]/page.tsx`.
4. **Update `app/layout.tsx` `viewport.themeColor`:**
   - Light: `#faf8f4` (was `#f4f6f5`)
   - Dark: `#0b0f14` (was `#0b1110`)

### 2.2 Canonical Light Mode Tokens — *Alabaster & Midnight Sapphire*

| Token | Hex | Semantic Role | Material Metaphor |
| --- | --- | --- | --- |
| `--bg-canvas` | `#faf8f4` | Page background canvas | Sunlit warm alabaster |
| `--bg-surface` | `#ffffff` | Primary cards, modals, search capsule | Crisp architectural porcelain |
| `--bg-surface-subtle` | `#f2ede4` | Alternating editorial bands, table stripes | Warm raw linen |
| `--bg-surface-elevated` | `#ffffff` | Popovers, floating sheets, drawers | Lifted porcelain |
| `--bg-overlay` | `rgba(11, 15, 20, 0.56)` | Backdrop scrim | Soft obsidian veil |
| `--surface-footer` | `#0a0f18` | Global footer anchor (light & dark) | Obsidian night |
| `--surface-dark-band` | `#0d1624` | Cinematic contrast chapters & closing CTA | Midnight vault |
| `--border-subtle` | `#e2dcd0` | 1px card hairlines & dividers | Fine limestone rule |
| `--border-strong` | `#c4bbb0` | Hover border / active hairline | Architectural stone |
| `--border-control` | `#767066` | Inputs, outline buttons, selects (`>=3:1`) | Grounded taupe-slate |
| `--border-focus` | `#1b3a63` | Keyboard focus ring | Midnight sapphire |
| `--text-primary` | `#14181f` | Headings & primary body | Deep obsidian ink |
| `--text-secondary` | `#404652` | Supporting prose & subheads | Warm charcoal-slate |
| `--text-tertiary` | `#545961` | Metadata, kickers, timestamps | Muted graphite |
| `--brand-primary` | `#1b3a63` | Primary CTAs, links, active nav | **Midnight Sapphire** |
| `--brand-primary-hover` | `#132947` | CTA hover/pressed | Abyssal sapphire |
| `--brand-soft` | `#e8eff7` | Active pill tint, focus halo | Pale mist blue |
| `--brand-soft-strong` | `#d0dfef` | Selected chip / table active row | Soft Aegean wash |
| `--brand-on-primary` | `#ffffff` | Text/icons on `--brand-primary` | Pure porcelain |
| `--accent-warm` | `#8f4224` | PPB seal text, editorial kicker, warmth | **Burnished Terracotta** |
| `--accent-warm-hover` | `#74331a` | Warm accent hover | Deep kiln copper |
| `--accent-warm-icon` | `#a85230` | Decorative/UI icons (`>=3:1`) | Apothecary copper |
| `--accent-warm-soft` | `#f7ebe4` | PPB/editorial warm pill fill | Soft clay blush |
| `--status-success` | `#176042` | In stock, verified, delivered (status only) | Botanical pine |
| `--status-success-soft` | `#e7f3ed` | Success badge fill | Mint wash |
| `--status-warning` | `#8a4b08` | Low stock, pending review | Amber ochre |
| `--status-warning-soft` | `#faf0e0` | Warning badge fill | Warm parchment |
| `--status-danger` | `#a62424` | Out of stock, error, urgent Rx | Clinical crimson |
| `--status-danger-soft` | `#fbeaea` | Danger badge fill | Soft rose tint |
| `--status-danger-solid` | `#8f1d1d` | Destructive solid CTA | Deep crimson |
| `--status-info` | `#1d4f91` | Clinical guidance, info callout | Cerulean info |
| `--status-info-soft` | `#e8f0fa` | Info badge fill | Soft sky wash |

### 2.3 Canonical Dark Mode Tokens — *Architectural Obsidian*

| Token | Hex | Semantic Role | Workspace Parity (`workspace.css`) |
| --- | --- | --- | --- |
| `--bg-canvas` | `#0b0f14` | Page background canvas | Matches `--admin-bg: #0b0f14` |
| `--bg-panel` | `#11161e` | Side rails, drawers, chrome bands | **EXACT** `--admin-panel: #11161e` |
| `--bg-surface` | `#161d27` | Cards, panels, input wells | **EXACT** `--admin-card: #161d27` |
| `--bg-surface-subtle` | `#1b2430` | Alternating bands, recessed slots | Matches `--admin-card-2: #1b2430` |
| `--bg-surface-elevated` | `#212c3b` | Modals, command dialog, popovers | Lifted obsidian slate |
| `--bg-overlay` | `rgba(3, 6, 10, 0.74)` | Backdrop scrim | Deep obsidian veil |
| `--surface-footer` | `#080b10` | Global footer | Deepest obsidian |
| `--surface-dark-band` | `#111a28` | Elevated cinema band | Midnight vault slate |
| `--border-subtle` | `#273140` | 1px card hairlines & dividers | Quiet slate rule |
| `--border-strong` | `#425066` | Hover hairline / card edge | Defined slate rule |
| `--border-control` | `#73839b` | Inputs, outline buttons (`>=3:1`) | Crisp slate control |
| `--border-focus` | `#96c6fc` | Keyboard focus ring | Luminous sapphire |
| `--text-primary` | `#f1f5f9` | Headings & primary body | **EXACT** `--admin-text: #f1f5f9` |
| `--text-secondary` | `#c8d2de` | Supporting prose & subheads | Silver-slate mist |
| `--text-tertiary` | `#aab9cb` | Metadata, kickers, timestamps | Calm pewter (`|Lc| >= 61`) |
| `--brand-primary` | `#96c6fc` | Primary CTAs, links, active nav | **Luminous Aegean Sapphire** |
| `--brand-primary-hover` | `#b8d9fd` | CTA hover | Mist sapphire |
| `--brand-soft` | `#16263b` | Active pill tint | Deep sapphire wash |
| `--brand-soft-strong` | `#1e3452` | Selected chip / row | Sapphire pill strong |
| `--brand-on-primary` | `#0b1524` | Text/icons on `--brand-primary` | Abyssal ink |
| `--accent-warm` | `#ebb387` | PPB seal, editorial kicker, warmth | **Luminous Amber-Copper** |
| `--accent-warm-hover` | `#f4cba9` | Warm accent hover | Champagne copper |
| `--accent-warm-icon` | `#ebb387` | Warm UI icons | Luminous amber-copper |
| `--accent-warm-soft` | `#2c2019` | Warm pill fill | Smoked terracotta |
| `--status-success` | `#6ed1a4` | In stock, verified, delivered | Soft botanical mint |
| `--status-success-soft` | `#122620` | Success badge fill | Deep pine wash |
| `--status-warning` | `#f2c679` | Low stock, pending | Warm amber |
| `--status-warning-soft` | `#2b2214` | Warning badge fill | Smoked ochre |
| `--status-danger` | `#f9adad` | Out of stock, error, urgent Rx | Crisp coral-rose |
| `--status-danger-soft` | `#30191c` | Danger badge fill | Deep rose wash |
| `--status-danger-solid` | `#991b1b` | Destructive solid CTA | Crimson solid |
| `--status-info` | `#9fc9fd` | Info callout | Soft cerulean |
| `--status-info-soft` | `#14243b` | Info badge fill | Deep cerulean wash |

> **Workspace `workspace.css` alignment note:** Keep `--admin-panel: #11161e`, `--admin-card: #161d27`, `--admin-text: #f1f5f9` exact. Migrate `--admin-accent` / `--admin-nav-active-bar` / `--admin-stat-bar` / `--admin-btn-fg` from teal (`#0a6350` / `#34d3bf`) to Midnight/Luminous Sapphire (`#1b3a63` light / `#96c6fc` dark; `--admin-btn-fg: #ffffff` light / `#0b1524` dark), `--admin-gold` to Burnished Terracotta (`#8f4224` light / `#ebb387` dark), and light workspace surfaces to Warm Alabaster (`#faf8f4` / `#f2ede4`).

### 2.4 Python-Verified WCAG 2.2 & APCA-W3 (`0.0.98G-4g`) Matrix

All ratios computed in Python using sRGB linearization + APCA-W3 `0.0.98G-4g` constants (`blkThrs=0.022`, `blkClmp=1.414`, `normBG=0.56`, `normTXT=0.57`, `revTXT=0.62`, `revBG=0.65`, `scale=1.14`, `offset=0.027`). **0 failures.**

**Light Mode Verification**

| Foreground / Background Pair | FG | BG | WCAG 2.2 | APCA `Lc` | Result |
| --- | --- | --- | --- | --- | --- |
| `text-primary / bg-canvas` | `#14181f` | `#faf8f4` | **16.78** | **+100.5** | AAA |
| `text-primary / bg-surface` | `#14181f` | `#ffffff` | **17.79** | **+104.6** | AAA |
| `text-primary / bg-surface-subtle` | `#14181f` | `#f2ede4` | **15.26** | **+94.2** | AAA |
| `text-secondary / bg-canvas` | `#404652` | `#faf8f4` | **8.93** | **+87.8** | AAA |
| `text-secondary / bg-surface` | `#404652` | `#ffffff` | **9.48** | **+91.9** | AAA |
| `text-secondary / bg-surface-subtle` | `#404652` | `#f2ede4` | **8.13** | **+81.5** | AAA |
| `text-tertiary / bg-canvas` | `#545961` | `#faf8f4` | **6.65** | **+80.4** | AA+ |
| `text-tertiary / bg-surface` | `#545961` | `#ffffff` | **7.05** | **+84.5** | AAA |
| `text-tertiary / bg-surface-subtle` | `#545961` | `#f2ede4` | **6.05** | **+74.0** | AA+ |
| `brand-primary / bg-canvas` | `#1b3a63` | `#faf8f4` | **10.81** | **+92.1** | AAA |
| `brand-primary / bg-surface` | `#1b3a63` | `#ffffff` | **11.46** | **+96.2** | AAA |
| `brand-primary / brand-soft` | `#1b3a63` | `#e8eff7` | **9.89** | **+86.2** | AAA |
| `brand-primary / brand-soft-strong` | `#1b3a63` | `#d0dfef` | **8.45** | **+76.3** | AAA |
| `brand-on-primary / brand-primary` | `#ffffff` | `#1b3a63` | **11.46** | **-99.9** | AAA |
| `brand-on-primary / brand-primary-hover` | `#ffffff` | `#132947` | **14.63** | **-104.2** | AAA |
| `accent-warm / bg-canvas` | `#8f4224` | `#faf8f4` | **6.66** | **+79.9** | AA+ |
| `accent-warm / bg-surface` | `#8f4224` | `#ffffff` | **7.06** | **+84.0** | AAA |
| `accent-warm / accent-warm-soft` | `#8f4224` | `#f7ebe4` | **6.04** | **+73.4** | AA+ |
| `#ffffff / accent-warm` | `#ffffff` | `#8f4224` | **7.06** | **-88.9** | AAA |
| `accent-warm-icon / bg-surface` (UI) | `#a85230` | `#ffffff` | **5.36** | **+76.2** | Pass 3:1 |
| `border-control / bg-canvas` (UI) | `#767066` | `#faf8f4` | **4.63** | **+69.9** | Pass 3:1 |
| `border-control / bg-surface` (UI) | `#767066` | `#ffffff` | **4.91** | **+74.0** | Pass 3:1 |
| `border-control / bg-surface-subtle` (UI) | `#767066` | `#f2ede4` | **4.21** | **+63.6** | Pass 3:1 |
| `border-focus / bg-canvas` (UI) | `#1b3a63` | `#faf8f4` | **10.81** | **+92.1** | Pass 3:1 |
| `status-success / surface` & `/ soft` | `#176042` | `#fff` / `#e7f3ed` | **7.53 / 6.61** | **+85.8 / +77.0** | AAA/AA+ |
| `status-warning / surface` & `/ soft` | `#8a4b08` | `#fff` / `#faf0e0` | **6.79 / 6.02** | **+83.0 / +74.7** | AA+ |
| `status-danger / surface` & `/ soft` | `#a62424` | `#fff` / `#fbeaea` | **7.24 / 6.23** | **+83.7 / +73.5** | AAA/AA+ |
| `#ffffff / status-danger-solid` | `#ffffff` | `#8f1d1d` | **8.89** | **-93.5** | AAA |
| `status-info / surface` & `/ soft` | `#1d4f91` | `#fff` / `#e8f0fa` | **8.14 / 7.08** | **+87.8 / +78.3** | AAA |
| `dark-band text / #0d1624` | `#f1f5f9` | `#0d1624` | **16.56** | **-100.0** | AAA |
| `dark-band secondary / #0d1624` | `#c8d2de` | `#0d1624` | **11.86** | **-77.7** | AAA |
| `dark-band accent-warm / #0d1624` | `#ebb387` | `#0d1624` | **9.79** | **-66.8** | AAA |
| `dark-band brand-cta / #0d1624` | `#96c6fc` | `#0d1624` | **10.18** | **-68.9** | AAA |
| `footer primary / #0a0f18` | `#f1f5f9` | `#0a0f18` | **17.52** | **-100.6** | AAA |
| `footer secondary / #0a0f18` | `#c8d2de` | `#0a0f18` | **12.54** | **-78.2** | AAA |

**Dark Mode Verification (*Architectural Obsidian*)**

| Foreground / Background Pair | FG | BG | WCAG 2.2 | APCA `Lc` | Result |
| --- | --- | --- | --- | --- | --- |
| `text-primary / bg-canvas` | `#f1f5f9` | `#0b0f14` | **17.54** | **-100.6** | AAA |
| `text-primary / bg-panel` | `#f1f5f9` | `#11161e` | **16.56** | **-100.0** | AAA |
| `text-primary / bg-surface` | `#f1f5f9` | `#161d27` | **15.47** | **-99.3** | AAA |
| `text-primary / bg-surface-subtle` | `#f1f5f9` | `#1b2430` | **14.29** | **-98.3** | AAA |
| `text-primary / bg-surface-elevated` | `#f1f5f9` | `#212c3b` | **12.88** | **-96.8** | AAA |
| `text-secondary / bg-canvas` | `#c8d2de` | `#0b0f14` | **12.57** | **-78.2** | AAA |
| `text-secondary / bg-surface` | `#c8d2de` | `#161d27` | **11.08** | **-76.9** | AAA |
| `text-secondary / bg-surface-subtle` | `#c8d2de` | `#1b2430` | **10.23** | **-75.9** | AAA |
| `text-tertiary / bg-canvas` | `#aab9cb` | `#0b0f14` | **9.62** | **-63.3** | AAA |
| `text-tertiary / bg-surface` | `#aab9cb` | `#161d27` | **8.48** | **-62.0** | AAA |
| `text-tertiary / bg-surface-subtle` | `#aab9cb` | `#1b2430` | **7.83** | **-61.0** | AAA |
| `brand-primary / bg-canvas` | `#96c6fc` | `#0b0f14` | **10.78** | **-69.5** | AAA |
| `brand-primary / bg-surface` | `#96c6fc` | `#161d27` | **9.51** | **-68.2** | AAA |
| `brand-primary / bg-surface-subtle` | `#96c6fc` | `#1b2430` | **8.78** | **-67.2** | AAA |
| `brand-primary / brand-soft` | `#96c6fc` | `#16263b` | **8.57** | **-66.8** | AAA |
| `brand-primary / brand-soft-strong` | `#96c6fc` | `#1e3452` | **7.06** | **-63.8** | AAA |
| `brand-on-primary / brand-primary` | `#0b1524` | `#96c6fc` | **10.27** | **+69.9** | AAA |
| `brand-on-primary / brand-primary-hover` | `#0b1524` | `#b8d9fd` | **12.54** | **+80.8** | AAA |
| `accent-warm / bg-canvas` | `#ebb387` | `#0b0f14` | **10.37** | **-67.4** | AAA |
| `accent-warm / bg-surface` | `#ebb387` | `#161d27` | **9.14** | **-66.1** | AAA |
| `accent-warm / accent-warm-soft` | `#ebb387` | `#2c2019` | **8.53** | **-65.2** | AAA |
| `border-control / bg-canvas` (UI) | `#73839b` | `#0b0f14` | **4.99** | **-35.3** | Pass 3:1 |
| `border-control / bg-surface` (UI) | `#73839b` | `#161d27` | **4.40** | **-34.0** | Pass 3:1 |
| `border-control / bg-surface-subtle` (UI) | `#73839b` | `#1b2430` | **4.06** | **-33.0** | Pass 3:1 |
| `border-focus / bg-surface` (UI) | `#96c6fc` | `#161d27` | **9.51** | **-68.2** | Pass 3:1 |
| `status-success / surface` & `/ soft` | `#6ed1a4` | `#161d27` / `#122620` | **9.13 / 8.55** | **-66.1 / -65.3** | AAA |
| `status-warning / surface` & `/ soft` | `#f2c679` | `#161d27` / `#2b2214` | **10.60 / 9.79** | **-74.4 / -73.4** | AAA |
| `status-danger / surface` & `/ soft` | `#f9adad` | `#161d27` / `#30191c` | **9.37 / 9.06** | **-67.4 / -66.9** | AAA |
| `#ffffff / status-danger-solid` | `#ffffff` | `#991b1b` | **8.31** | **-91.8** | AAA |
| `status-info / surface` & `/ soft` | `#9fc9fd` | `#161d27` / `#14243b` | **9.88 / 9.10** | **-70.3 / -69.2** | AAA |
| `brand-primary / #111a28` (dark band) | `#96c6fc` | `#111a28` | **9.80** | **-68.5** | AAA |

**Legacy `tenant-brand-contrast.ts` Cross-Check**
- Light `#1b3a63` on `#f4f7f4`: **10.62** (`Lc +90.9`) · Light `#8f4224` on `#f4f7f4`: **6.55** (`Lc +78.7`)
- Dark `#96c6fc` on `#193027`: **7.89** (`Lc -65.6`) · Dark `#ebb387` on `#193027`: **7.59** (`Lc -63.5`)

---

## 3. Typography & Elevation Craft Rules

### 3.1 Existing Fonts (`next/font/google` — zero extra bundle cost)
- **Display Serif:** `Fraunces` (`--font-display`) — normal **and italic** optical elegance! Use italic *sparingly* on one emotionally charged word per hero/chapter headline (e.g., *"Care, **found** before you leave home."*).
  - Hero H1: `clamp(2.35rem, 5.4vw, 4.25rem)`, `line-height: 1.04`, `letter-spacing: -0.032em`, `font-weight: 500–600`.
  - Chapter H2: `clamp(1.75rem, 3.6vw, 2.75rem)`, `line-height: 1.08`, `letter-spacing: -0.026em`.
  - Card H3: `1.125rem` (`18px`), `font-family: var(--font-sans)`, `font-weight: 600`, `letter-spacing: -0.015em`.
- **UI & Body Sans:** `Plus Jakarta Sans` (`--font-sans`) — `15–17px` body, `line-height: 1.55`, max reading measure **`52ch`** on marketing copy (`62ch` on clinical guides).
- **Clinical Numerals:** `JetBrains Mono` (`--font-mono`, `.clinical-num`) — `tabular-nums` strictly for KES prices, stock counts, dosages, PPB licence IDs, step indices, and KPI readouts.

### 3.2 Tactile Depth & Surface Layering (Fixing "Too Flat")
- **Tonal Canvas Alternation:** Never render two adjacent sections on the same flat color. Alternate `--bg-canvas` (`#faf8f4`) → `--bg-surface-subtle` (`#f2ede4`) → `--bg-surface` (`#ffffff`) → `--surface-dark-band` (`#0d1624`) so the page has architectural *light → shadow → warmth* rhythm.
- **Architectural Shadows (warm-tinted ink in light mode, ambient depth in dark mode):**
  - `--elev-1`: `0 1px 2px rgba(20, 24, 31, 0.04), 0 4px 12px -4px rgba(20, 24, 31, 0.06)` (light) / `0 1px 2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04)` (dark — subtle *Linear-style* top specular hairline!).
  - `--elev-2`: `0 8px 24px -6px rgba(20, 24, 31, 0.10), 0 2px 6px -2px rgba(20, 24, 31, 0.04)` (light) / `0 12px 32px -8px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.06)` (dark).
  - `--elev-3`: `0 24px 56px -12px rgba(20, 24, 31, 0.18), 0 6px 16px -4px rgba(20, 24, 31, 0.06)` (light) / `0 28px 64px -12px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.08)` (dark).
- **Zero Slop:** Still strictly NO aurora blobs, NO SVG grain overlays, NO cursor spotlight glows, NO infinite logo marquees, NO pulsing-dot eyebrow pills, and NO glassmorphism cards over chaotic full-page photos.

---

## 4. Art-Direction Brief — 7 Bespoke Studio / 3D / Editorial Assets

Store under `/public/images/studio/` as optimized `.webp` (`quality: 82–86`, target `<=180KB` hero, `<=120KB` secondary). Every asset must satisfy:
1. **Color Harmony:** Shot/rendered specifically for `#faf8f4` Alabaster, `#f2ede4` Linen, `#1b3a63` Midnight Sapphire, `#8f4224` Burnished Terracotta / amber glass, brushed brass/travertine, and `#0b0f14` / `#11161e` Architectural Obsidian (dark mode).
2. **Seamless Blending:** Generous edge breathing room matching the parent canvas hex so images sit *inside* the page like museum plates — using soft edge framing or `object-cover` inside rounded architectural frames (`--radius-xl`), **never floating hard-cut white stickers on dark surfaces**.
3. **Global Negative Prompt:** `ZERO text, zero letters, zero numbers, zero logos, zero watermarks, zero pill labels, zero UI screenshots baked into the image, no neon green or cyan hospital glow, no cartoon clichés, no sterile blue hospital fluorescence.`

| # | Filename | Ratio & Size | Target Slot | Lighting & Palette Harmony | Exact Art-Direction Prompt |
| --- | --- | --- | --- | --- | --- |
| 1 | `hero-apothecary.webp` | `4:5` or `16:10` (recommend **`4:3`** `1440×1080` for crisp responsive crop on mobile & desktop split hero) | `/` Hero right editorial plate (also subtle dark-mode vignette mask) | Soft directional morning window light from top-left casting architectural shadows across honed **warm travertine (`#f2ede4`)** and **alabaster (`#faf8f4`)** pedestal. Hero objects: sculpted fluted **amber apothecary glass** bottle (`#8f4224` / `#b05a36` warm glow), matte **midnight sapphire (`#1b3a63`)** ceramic mortar vessel & sleek frosted glass capsule jar, single fresh botanical eucalyptus/rosemary stem, brushed brass measuring spoon. | *"Ultra-refined luxury apothecary editorial still life photography, Aesop meets Oura Ring studio craft. On a honed warm alabaster travertine plinth (#f2ede4) against a clean sunlit warm off-white plaster backdrop (#faf8f4), arrange a fluted amber glass medicine bottle catching warm copper sunlight, a sculptural matte midnight-sapphire (#1b3a63) ceramic apothecary jar, a sleek frosted glass vessel, and a single brushed brass cap. Soft directional morning side-light, crisp natural contact shadows, serene museum negative space on the edges for seamless web blending. Shot on Hasselblad medium format, 90mm lens, f/5.6, shallow architectural depth of field, tack-sharp glass refraction. Zero text, zero labels, zero logos, zero watermarks."* |
| 2 | `story-search-stock.webp` | **`4:3`** (`1200×900`) | `/` Sticky Scrollytelling Chapter 1 — *Find real local stock* | Warm daylight architectural studio with `#f2ede4` linen base, `#1b3a63` sapphire ceramic trays, frosted glass vials, and warm oak shelving out of focus. | *"Minimalist architectural 3D studio product render and editorial still life illustrating calm pharmacy organization. Neatly aligned translucent frosted glass apothecary vials, matte ceramic cream boxes, and two deep midnight-sapphire (#1b3a63) trays resting on a smooth warm linen stone shelf (#f2ede4), softly illuminated by diffused skylight with a subtle amber brass accent ring (#a85230) highlighting one central vial. Ultra-clean geometric rhythm, serene negative space, tactile matte porcelain and frosted glass materials, zero text, zero numbers, zero labels, zero logos."* |
| 3 | `story-rx-verify.webp` | **`4:3`** (`1200×900`) | `/` Sticky Scrollytelling Chapter 2 — *Licensed pharmacist review* | Natural daylight inside a serene modern Nairobi flagship apothecary; warm oak counter, matte navy/white pharmacist attire, amber glass shelves, rich realistic skin tones, human warmth. | *"Editorial documentary photography of a Kenyan licensed pharmacist's hands gently inspecting a crisp folded cream cotton prescription card beside a fluted amber apothecary bottle and a subtle brass seal stamp on a warm oak and alabaster counter. Soft natural daylight through architectural vertical louvers, shallow depth of field, midnight-sapphire (#1b3a63) sleeve cuff, calm dignified luxury clinical aesthetic reminiscent of One Medical and Aesop interiors. Natural film grain, true-to-life warmth. Zero legible text, zero logos, zero watermarks, zero stock-photo smiles."* |
| 4 | `story-mpesa-delivery.webp` | **`4:3`** (`1200×900`) | `/` Sticky Scrollytelling Chapter 3 — *M-Pesa checkout & doorstep care* | Sunlit cream plaster threshold / linen bench, matte midnight-sapphire rigid care parcel box tied with warm terracotta cotton ribbon and subtle brass seal, morning light. | *"High-craft luxury DTC studio photography of a minimal rigid matte cream-alabaster pharmacy care box (#faf8f4) sealed with a deep midnight-sapphire (#1b3a63) paper belly band and delicate burnished terracotta (#8f4224) wax seal, resting on a warm travertine doorstep ledge in golden morning Nairobi sunlight. Beside it, a sleek unbranded matte charcoal smartphone face-down showing clean architectural edges. Airy editorial composition, soft architectural shadow stripes, Kinfolk meets Apple product photography. Zero text, zero logos, zero QR codes, zero brand marks."* |
| 5 | `care-preventive.webp` | **`4:3`** (`1200×900`) | `/services`, `/health`, `/how-do-you-feel`, and `/` care spotlight | Calm warm studio light, alabaster & linen tones, subtle sapphire & brushed copper medical instrument aesthetic (minimalist glass dropper, ceramic wellness cup, smooth stethoscope silhouette). | *"Editorial wellness and preventive-care still life inspired by Oura Ring and Function Health art direction. On a smooth warm sand-linen stone surface (#f2ede4), compose a sculptural brushed-steel and midnight-sapphire (#1b3a63) minimalist clinical thermometer/vessel silhouette, a clear glass carafe with crisp sunlight caustics, a small amber glass vitamin dropper (#a85230), and a ceramic matte porcelain cup. Serene daylight, generous open space, calm reassuring emotional mood, medium-format photography. Zero text, zero screens, zero logos."* |
| 6 | `partner-pharmacy.webp` | **`16:10`** (`1600×1000`) | `/for-pharmacies` hero & `/` subtle B2B partner preview | Architectural dusk-to-evening interior photography of a flagship apothecary: dark slate & warm oak cabinetry, backlit amber glass bottles, calm midnight-blue architectural twilight outside. | *"Architectural interior photography of a luxury independent modern pharmacy flagship at blue-hour dusk. Custom fluted warm walnut oak apothecary shelves softly backlit in warm amber (#ebb387), neatly curated unlabelled amber glass bottles and matte alabaster vessels, monolithic honed dark-slate dispensing island (#161d27) with a subtle midnight-sapphire accent chair, warm brass pendant lights glowing calmly. Serene Architectural Digest editorial aesthetic, symmetrical wide composition, refined quiet luxury. Zero signage, zero text, zero brand logos, zero neon green."* |
| 7 | `auth-obsidian-art.webp` | **`4:5`** (`1080×1350`) | `/login`, `/register`, `/onboard` Obsidian visual panel (also usable as dark anchor artwork on `/for-pharmacies` or `/` closing band) | Deep **Architectural Obsidian (`#0b0f14` → `#11161e`)** studio void with sculptural refractive sapphire glass & warm copper rim light — dramatic, calm, blends seamlessly with dark panel edges! | *"Ultra-luxury 3D sculptural abstract studio render on a pure seamless deep obsidian-slate background (#0b0f14 fading to #11161e at all edges). A calm balanced composition of two interlocking translucent architectural smoked-glass apothecary vessels and a delicate curved frosted midnight-sapphire prism (#1b3a63 / #96c6fc faint internal refraction), touched along one quiet edge by a razor-thin warm burnished amber-copper rim light (#ebb387). Minimal museum lighting, Linear meets Apple hardware keynote aesthetic, vast negative space in deep obsidian. Zero text, zero numbers, zero floating particles, zero neon sci-fi glow, zero logos."* |

> **Seamless Dark-Mode Blending Tip for Waves 2–3:** For light-canvas photos (`hero-apothecary.webp`, `story-*.webp`, `care-preventive.webp`) rendered inside dark mode (`[data-theme="dark"]`), apply a subtle CSS edge treatment — `border: 1px solid var(--border-strong)`, `filter: brightness(0.92) contrast(1.03)`, and a soft inner vignette `box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06)` — so bright alabaster photographs feel like **framed gallery plates illuminated inside an obsidian room**, never glaring white boxes.

---

## 5. Copy-Reduction & Visual-Storytelling Rules (Strict Word Budgets)

To eliminate "wall-of-text" fatigue and harness **Cognitive Fluency + Picture Superiority + Hick's Law**:

| Element | Hard Maximum | Example (Before → After) |
| --- | --- | --- |
| **Hero H1** | **5–8 words** (1 italic accent word optional) | Before: *"Find real medicine stock at licensed pharmacies near you."* (9w) → After: *"Real medicine, **found** nearby."* (4w; keep `sr-only` `"Afyvia Pharmacy Network: "` for SEO test!) |
| **Hero Lead** | **<= 16 words** | *"Search stock, upload a prescription, pay with M-Pesa — every pharmacy PPB-licensed."* (12w) |
| **Hero Trust Line** | **<= 3 crisp tags** (2–3 words each) | `PPB-licensed` · `Live KES prices` · `Pickup or delivery` |
| **Section Eyebrow** | **2–3 words** (static hairline, NO pulsing dot) | `Care pathways` / `How it works` / `For pharmacies` |
| **Section H2** | **4–7 words** | *"Three calm steps to care."* / *"What do you need?"* |
| **Section Lead** | **<= 14 words** (or omit entirely when the image speaks!) | *"Pick a task. We match nearby licensed shelves."* |
| **Card Title** | **2–3 words** | `Upload prescription` · `Request refill` · `Screenings & vaccines` · `Symptom check` |
| **Card Description** | **<= 11 words** (max 2 lines on desktop) | *"Snap a photo. Licensed pharmacists verify and quote."* |
| **Story Chapter Copy** | **<= 18 words** per chapter + 1 compact visual UI artifact | Pair `story-search-stock.webp` with a tiny real-looking stock pill strip (`Panadol 500mg · KES 120 · In stock`) instead of a 40-word paragraph! |
| **Total `/` Visible Words** | **<= 240–280 words** (down from ~480+ words!) | Let studio photography, interactive previews, and open alabaster whitespace do 60% of the explaining. |

### Plain-Language Voice
- Ban internal jargon (`"multi-tenant storefront"`, `"triage escalation matrix"`, `"connected commerce architecture"`).
- Always speak in **concrete Kenyan patient reality**: *PPB-licensed*, *M-Pesa*, *KES*, *WhatsApp pharmacist*, *pickup or doorstep delivery*.

---

## 6. Calm Scroll-Choreography & Micro-Interaction Spec

Inspired by **Apple Product Stories, Oura Ring, and Neko Health** — calm, weighted, never bouncy or gimmicky.

### 6.1 Motion Curves & Timing Tokens (update `app/styles/tokens.css`)
```css
--ease-out-ui: cubic-bezier(0.22, 1, 0.36, 1);        /* Primary UI settle */
--ease-editorial: cubic-bezier(0.16, 1, 0.3, 1);      /* Slower, silkier chapter reveals */
--ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);         /* Drawers & bottom sheets */
--dur-instant: 100ms;                                 /* Press compression */
--dur-fast: 180ms;                                    /* Hover, borders, chip toggles */
--dur-base: 260ms;                                    /* Focus expansion, tab switch */
--dur-editorial: 520ms;                               /* Scroll reveal fade + 14px rise (once!) */
--dur-media: 700ms;                                   /* Subtle image scale settle 1.04 → 1.0 */
```
*(No spring overshoots, no `ease-in`, no infinite loops except genuine loading states.)*

### 6.2 Five Signature Choreography Primitives (Lightweight Pure CSS + Tiny IntersectionObserver/Scroll Hook — NO Heavy 3D/GSAP Bundle!)

1. **Top Hairline Scroll Progress (`ScrollProgressRail`)**
   - `2px` fixed bar right under the navbar (`scaleX` driven by CSS `animation-timeline: scroll(root)` with `@supports` fallback to passive `rAF` scroll listener).
   - Color: `linear-gradient(90deg, var(--brand-primary), var(--accent-warm))`. Silent, tactile reading orientation on long pages (`/`, `/for-pharmacies`, `/about`).
2. **Hero Entrance Settle (Above-the-fold, zero layout shift)**
   - Headline + search capsule render immediately legible (`opacity: 1` initial frame safe for LCP; optional subtle `translateY(10px) → 0` within `280ms` on non-LCP sub-elements). Hero image uses subtle `scale(1.03) → 1` settle on load. Never hide the H1 at `opacity: 0`.
3. **Sticky Visual Story Chapters (`StoryChapters` on `/` and `/for-pharmacies`)**
   - **Desktop (`>=1024px`):** Asymmetric 12-col split: left 5 cols = 3 vertically spaced narrative chapters (`min-height: 46vh` each, concise copy + tactile mini-UI preview card); right 7 cols = `position: sticky; top: 6.5rem` gallery plate that **smoothly cross-fades & subtle-scales (`0.985 → 1`, `opacity`, `420ms --ease-editorial`)** between `story-search-stock.webp`, `story-rx-verify.webp`, and `story-mpesa-delivery.webp` as each chapter crosses the viewport midpoint (`IntersectionObserver`, `rootMargin: "-40% 0px -40% 0px"`).
   - Interactive chapter index pills (`01 · 02 · 03` hairline rail) highlight the active chapter and allow clicking to jump smoothly.
   - **Mobile (`<1024px`):** Gracefully collapses into **3 stacked visual editorial cards** — full-bleed `4:3` image on top, crisp chapter number + headline + `<=16w` caption + mini-UI strip below. Zero awkward nested sticky containers!
4. **Subtle Image Parallax Depth (`data-parallax`)**
   - Strictly GPU-composited `transform: translate3d(0, var(--py), 0)` clamped to `±16px` across full scroll range using native CSS `view-timeline` / `animation-timeline: view()` (inside `@supports (animation-timeline: view())` so older browsers simply show crisp static plates — zero JS overhead!).
5. **Tactile Micro-Interactions**
   - **Buttons:** `active:scale(0.975)` (`100ms`), arrow icon nudges `+3px` on hover (`@media (hover: hover)` only!).
   - **Pathway / Product Cards:** `-2px` lift, border shifts `--border-subtle` → `--border-strong`, warm/sapphire icon plate gently shifts scale `1.04`, image gently scales `1.025`.
   - **Search Capsule:** Focus-within shifts border to `--brand-primary`, adds crisp `0 0 0 3px var(--brand-soft)` halo and lifts to `--elev-2`.
   - **Show-Don't-Tell Interactive Mini-Previews:** On `/` and `/for-pharmacies`, let users *tap* 2–3 realistic mini tabs (e.g. `Panadol` / `Insulin` / `Flu vaccine`) to preview instant live KES price + stock comparison right inside the editorial story frame — zero backend call needed, instant comprehension.
   - **Reveal Primitive (`Reveal.tsx`):** Upgrade from instant mount-only fade to IntersectionObserver once-only reveal (`translateY(14px) → 0`, `opacity: 0 → 1`, `520ms --ease-editorial`, `viewport amount: 0.15`, immediate fallback if element is already visible).

### 6.3 `prefers-reduced-motion: reduce` Contract
- Disable all parallax, scroll-linked scale/translate, image zoom, and card lifts (`transform: none !important`).
- Preserve instant clarity cross-fade (`opacity` `120ms` max) on `StoryChapters` tab/step switching so state changes remain obvious without vestibular motion.
- Keep `ScrollProgressRail` static or hidden gracefully.

---

## 7. Front-Page-First Overhaul Blueprint (All Routes)

### Phase A — Priority Public Front Pages (Wave 2–3 Visual Flagship)

| Route | Mood & Band Cadence | Hero Visual & Core Story | Key Copy & Interactive Upgrade |
| --- | --- | --- | --- |
| **`/`** (Flagship Patient Home) | Alabaster → Linen → Porcelain → **Midnight Vault Band** → Alabaster → Obsidian Footer | Split editorial hero: Left = 4-word Fraunces italic H1 + 12w lead + tactile search capsule + 3 minimal tags. Right = **`hero-apothecary.webp`** framed with thin architectural rule & subtle dark-mode vignette. **Keep `sr-only` `"Afyvia Pharmacy Network: "`.** | 1) Calm 1-line hairline trust strip (4 icon+2-word items, zero box soup). 2) **Interactive Sticky 3-Chapter Story** (`story-search-stock.webp` → `story-rx-verify.webp` → `story-mpesa-delivery.webp`) with tappable live-preview UI chip strip (`KES` + stock + M-Pesa). 3) **4 Minimal Care Pathway Tiles** (icon + 2-3 word title + <=10w line + diagonal arrow). 4) Quiet Linen B2B Partner Strip linking to `/for-pharmacies` with mini thumbnail of `partner-pharmacy.webp`. 5) **Midnight Vault (`#0d1624`) Closing Band** (Peak-End Rule!): luminous sapphire primary CTA + calm hairline secondary CTA. |
| **`/for-pharmacies`** (B2B Flagship) | **Midnight Vault Hero** → Alabaster → Linen → Porcelain → **Midnight Vault CTA** | Dramatic architectural dark-obsidian hero paired with **`partner-pharmacy.webp`** (`16:10`), Fraunces display headline (*"Your pharmacy, **trusted** online."*), dual CTAs (`Start application`, `Interactive walkthrough`). | Replace text-heavy feature blocks with 3 visual editorial chapters showing **Live storefront**, **Refill & Rx queue**, and **M-Pesa reconciliation** (clean CSS mock-UI artifacts in workflow context, inspired by Flatiron/Linear). Keep honest pricing preview and PPB verification timeline. |
| **`/medicines`** | Alabaster canvas, Porcelain search & product cards | Slim editorial header (no giant banner blocking search!), instant pill category filters, crisp product grid. | Hide clutter; price (`KES` in `.clinical-num`) & availability status badge (`In stock` / `Low stock`) appear *immediately* under medicine name (DTC precision rule). Maintain zero-horizontal-scroll filter chips on 320px. |
| **`/pharmacies`** | Alabaster canvas, Linen assistant strip | Editorial directory header + clean `DirectoryAssistant` bar on solid Porcelain card + verified pharmacy grid. | Each card shows name, town, open/verified status pill, distance/delivery badge, PPB seal in `--accent-warm`. Keep `"· Afyvia"` & `"on the Afyvia Network"` in `/pharmacies/[slug]/page.tsx` metadata! |
| **`/services`** | Alabaster hero band with **`care-preventive.webp`** (`4:3`) → Porcelain service grid | Calm preventive-care editorial split hero (*"Screenings, vaccines, **everyday** care."*). | Visual category cards (BP checks, Vaccines, Consultations) with concise <=10-word descriptions, clear duration/booking hints, and direct action arrows. |
| **`/prescription`** | Calm Porcelain guided focus flow (minimal distraction!) | Focused 2-col desktop / single-col mobile: Left = crisp tactile upload dropzone + photo guidance thumbnails (3 visual check icons); Right = compact trust note paired with **`story-rx-verify.webp`** thumbnail. | Reduce anxiety (Peak-End Rule): clear 3-step visual tracker (`Photo → Confirm → Match stock`), warm terracotta PPB reassurance, zero dense legal wall (expandable drawer for details). |
| **`/refill`** | Alabaster header + Porcelain focus card | Fast patient utility: *"Reorder in **seconds**."* | Big `48px` touch targets, crisp `.clinical-num` last-filled/KES summary, clear pharmacy stock match confirmation. |
| **`/health`** | Editorial magazine hub (Alabaster → Linen → Porcelain) | Featured clinical guide split with **`care-preventive.webp`**, serif titles (*New Yorker / Mayo Clinic* register). | Standardized scannable guide cards with reading-time chip and strict `58ch` article measure. |
| **`/how-do-you-feel`** | Calm Alabaster triage sanctuary (Hick's Law!) | Generous breathing room, soft warm header, stepped single-question feel. | Visual symptom chips (`min-h-12`), calm progress bar, clear red-flag escalation card (`--status-danger-soft`) paired with instant pharmacist handoff. |
| **`/about`** | Editorial manifesto (Alabaster → **Midnight Vault** → Linen → Porcelain) | Strong Fraunces statement (*"Built for **real** Kenyan care."*) + **`hero-apothecary.webp`** / **`partner-pharmacy.webp`** gallery plates. | Short narrative chapters, PPB verification philosophy, Kenya Data Protection Act 2019 trust card styled as an editorial artifact. |
| **`/login` & `/register`** | **Split Obsidian Showcase** (`auth-obsidian-art.webp`!) + Porcelain / Obsidian form card | Desktop: 50/50 split — Left = full-bleed **`auth-obsidian-art.webp`** framed inside `#0b0f14` Architectural Obsidian with 1 calm Fraunces quote & 2 minimal trust lines; Right = ultra-clean form card (`16px` mobile inputs, `48px` submit CTA). Mobile: compact obsidian header accent + clean form. | Preserve `.segmentButton` single-line `320px` fix (`white-space: nowrap`). Zero busy background blur behind form inputs. |
| **`/onboard`** | Calm Obsidian-accented step studio (progressive disclosure!) | Top minimal step rail + split desktop form + live storefront preview card (re-themed to Midnight Sapphire / Alabaster defaults!). | `44–48px` chips/buttons, clear `afyvia.gtss.software/p/` preview URL, smooth step transitions (`220ms`), calm Peak-End submission confirmation screen. |
| **`/p/[slug]`** (Tenant Storefront) | Warm Alabaster / Architectural Obsidian base + **dynamic tenant hue** strictly scoped via `[data-tenant-theme="true"]` | Pharmacy's custom brand tint stays accessible on buttons, links & active pills (verified by `tenantBrandCssVars()`), while *canvas, typography, shadows, radii, and layout polish* inherit Afyvia's new luxury design system! | Every independent pharmacy automatically looks bespoke and high-craft even if they only picked 1 hex color. Never hardcode green or sapphire over tenant `--brand-primary`! |

### Phase B — Authenticated Portal, Caregiver, Pharmacy Admin & Platform Harmonization

*Same tokens, calmer operational density (zero editorial bloat inside daily work tools):*

| Surface | Harmonization Plan |
| --- | --- |
| **Patient Portal (`/portal/*`)** | Inherits `--bg-canvas` (`#faf8f4` / `#0b0f14`), `--bg-surface` (`#ffffff` / `#161d27`), Midnight/Luminous Sapphire primary actions, Burnished Terracotta refill/loyalty highlights, and `JetBrains Mono` for dosages/refill countdowns/KES receipts. Retire all leftover teal/green surfaces in `PortalSurface.module.css` & `PortalAdaptiveSurface.module.css`. |
| **Caregiver Workspace (`/caregiver/*`)** | Warm, low-stress family care aesthetic using Alabaster/Obsidian surfaces, subtle avatar/dependent pills, crisp status badges (`--status-success` *only* for adherence/taken confirmation). Harmonize `CaregiverSurface.module.css`. |
| **Pharmacy Admin (`/admin/*`)** | Unified **Architectural Obsidian (`#0b0f14` / `#11161e` / `#161d27` / `#f1f5f9`)** in dark mode & **Warm Alabaster (`#faf8f4` / `#ffffff`)** in light mode inside `workspace.css`. **Preserve all `tests/theme-system.test.ts` asserted tokens & selectors verbatim.** Replace teal `--admin-accent` (`#0a6350` / `#34d3bf`) with Sapphire (`#1b3a63` / `#96c6fc`) and gold with Burnished Terracotta (`#8f4224` / `#ebb387`). Linear-inspired hairline density + `inset 0 1px 0 rgba(255,255,255,0.04)` specular depth on dark cards. |
| **Platform Super-Admin (`/platform/*`)** | Harmonize `AdaptivePlatformSurface.module.css` with the exact same obsidian/alabaster token bridge so switching from `/admin` to `/platform` feels like one seamless flagship SaaS suite. |

---

## 8. Implementation Guardrails for Waves 2–4

1. **Wave 2 (Foundation Tokens + Asset Generation):**
   - Generate and optimize all **7 `.webp` studio assets** into `public/images/studio/` matching Section 4 verbatim (verify zero baked-in text by visually inspecting each!).
   - Update `app/styles/tokens.css`, `app/styles/base.css`, `app/layout.tsx` (`viewport.themeColor`), and `app/components/workspace/workspace.css` to the exact hex table in Sections 2.2–2.3.
   - Audit & remove residual hardcoded teal/forest hexes (`#0a6350`, `#074d3e`, `#0b1110`, `#0c2620`, `#0b1311`, `#34d3bf`, `#5eead4`, `#12322d`, `#e3f1ed`, `#cce5de`, `#061a16`, `#f4f6f5`, `#eaf0ed`, `#0c1914`, `#ecc968`) across `app/` CSS modules & components — **except** inside `app/lib/accessibility/tenant-brand-contrast.ts` if untouched for legacy test parity.
   - Build reusable lightweight motion primitives in `app/components/landing/`: `ScrollProgressRail.tsx`, upgraded `Reveal.tsx` (IntersectionObserver once-only + reduced motion), and `StoryChapters.tsx` (sticky desktop scrollytelling + mobile stacked cards + tappable mini-UI preview).
2. **Wave 3 (Front Pages Overhaul — Visual Flagship First):**
   - Rewrite `/` (`app/page.tsx`, `CareFirstHero.tsx`, `LandingEditorial.module.css`) strictly honoring Section 5 word budgets and Section 7 visual cadence. **Keep `"Afyvia Pharmacy Network:"` in hero H1.**
   - Overhaul `/for-pharmacies`, `/services`, `/prescription`, `/refill`, `/health`, `/how-do-you-feel`, `/about`, `/medicines`, `/pharmacies`, `/login`, `/register`, `/onboard`, `/p/[slug]`.
   - Harmonize `Navbar`, `Footer`, `LandingMobileActionBar`, and `UnifiedAuthSurface.module.css` to Obsidian/Alabaster/Sapphire/Terracotta.
3. **Wave 4 (Portals + QA Verification):**
   - Harmonize `PortalSurface.module.css`, `PortalAdaptiveSurface.module.css`, `CaregiverSurface.module.css`, `AdaptivePlatformSurface.module.css`.
   - Verify automated suites stay green:
     - `tests/theme-system.test.ts`
     - `tests/tenant-brand-contrast.test.ts`
     - `tests/seo-discovery.test.ts`
     - `npm run lint`, `npm run typecheck`, `npx next build --webpack`
   - Capture live Playwright screenshots in **Light AND Dark** modes at `375px` mobile and `1440px` desktop across `/`, `/for-pharmacies`, `/services`, `/prescription`, `/login`, `/onboard`, `/medicines`, `/pharmacies` — verifying zero horizontal overflow (`scrollWidth <= innerWidth`), zero contrast regressions, seamless image blending, crisp mobile typography, and unmistakable luxury craft elevation.

### Hard Test-Contract Reminders
- `app/components/workspace/workspace.css`: MUST keep `--admin-panel: #11161e`, `--admin-card: #161d27`, `--admin-text: #f1f5f9`, `html[data-theme="light"] .afyvia-workspace-root`, `html[data-theme="dark"] .afyvia-workspace-root`, `.afyvia-command-dialog`, `.afyvia-mobile-sheet`, `color-scheme: dark`, `.afyvia-workspace-root .theme-toggle` (`width: 36px !important`, `height: 36px !important`, `border-radius: 12px !important`).
- `app/components/landing/CareFirstHero.tsx`: MUST keep `"Afyvia Pharmacy Network:"` inside H1 (`<span className="sr-only">`).
- `app/layout.tsx`: MUST keep `"Afyvia"`, `"Afyvia Kenya"`, `"Afyvia Pharmacy Network"`, `"afyvia.gtss.software"`, `googleBot:`, `"max-image-preview": "large"`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, and NO `"afyvia.health"`.
- `app/pharmacies/[slug]/page.tsx`: MUST keep `"· Afyvia"` and `"on the Afyvia Network"`.

---

## 9. Verification Results & Release Summary

**Release Direction:** *Alabaster & Midnight Sapphire* (Light) · *Architectural Obsidian* (Dark)  
**Branch:** `main` (pushed to `origin/main`)

### 9.1 Automated Verification (#69 + Post-#72 Sanity Check)
- **Lint (`npm run lint`):** **PASS** (exit `0` — `0 errors`, `510 warnings`, unchanged pre-#72 and post-#72).
- **Typecheck (`npm run typecheck`):** **PASS** (exit `0` — `tsc --noEmit` clean pre-#72 and post-#72).
- **DB-free Unit & UI Contract Tests (19 files, #69):** **PASS** (`61 suites`, **252/252 pass**, `0 fail`, `0 cancelled`, `0 skipped`, `0 todo`).
- **Post-#72 Contract Sanity Run (7 files):** **PASS** (`24 suites`, **85/85 pass**, `0 fail`, `0 cancelled`, `0 skipped`, `0 todo` — `theme-system`, `seo-discovery`, `workspace-navigation`, `care-browsing-experience`, `pharmacy-onboarding-cinema`, `security-regressions`, `tenant-brand-contrast`).
- **Production Build (`npx prisma generate && npx next build --webpack`, #69):** **PASS** (exit `0` — Prisma Client `7.9.1`, Next.js `16.2.12 (webpack)`, **126/126 static pages** compiled cleanly).

### 9.2 Live Playwright Chromium Visual & Screenshot Taste Audit (#70)
- **Coverage:** 13 routes × 3 viewports (`320×568`, `375×812`, `1440×900`) × 2 themes (`light`, `dark`) = **78 runs**.
- **Runtime & Integrity:** **78/78 HTTP 200**, `0` uncaught `pageerror`, `0` visible broken images, **7/7 bespoke `public/images/studio/*.webp` assets** decoded and visible (`naturalWidth > 0`).
- **Responsive & Input Hygiene:** `0` horizontal overflows (`scrollWidth <= innerWidth`), `0` mobile inputs under `16px`.
- **Palette & WCAG Contrast:** Light `#faf8f4` (`h1` **16.78:1**, eyebrow **6.66:1**, primary CTA **11.46:1**, footer **12.54:1**) and Dark `#0b0f14` (`h1` **17.54:1**, eyebrow **10.37:1**, primary CTA **10.27:1**, footer **12.88:1**) — all AAA on primary text/CTAs.
- **Interactive Storytelling:** `<StickyStorySection />` scroll + `aria-current="step"` rail sync **PASS** (light & dark); `InteractivePricePreview` 3-tab switching (`Panadol 500mg` / `BP & Glucose Check` / `Prescription Refill`) **PASS**.
- **Visual Inspection:** 15 screenshots inspected across desktop and mobile in both themes — confirmed Warm Alabaster / Midnight Sapphire / Architectural Obsidian craft elevation across `/`, `/for-pharmacies`, `/login`, `/health`, and `/how-do-you-feel`.

### 9.3 Final Polish Sweep (#72)
- `app/components/AiChatbot.tsx`: replaced leftover `#5eead4` fills with `#96c6fc` (luminous obsidian sapphire).
- `app/admin/medications/library/LibrarySearchFlow.tsx` & `app/components/admin/MedicationCatalog.tsx`: replaced `/images/care/medicine-still-life.png` fallbacks with `/images/studio/story-search-stock.webp`.
- `/prescription` (`app/components/care/CarePages.module.css`): stacked `.crumb` cleanly above `.kicker` to eliminate the breadcrumb/eyebrow horizontal rule collision.
- `/medicines` (`MedicinesDirectory.tsx`, `page.tsx`, `listing.module.css`): shortened search placeholder (`"Medicine or town"`), upgraded `"Upload a prescription"` to bordered `.ghost` pill, and switched active filter pill to `var(--brand-primary)` / `var(--brand-on-primary)`.
- `/health` (`HealthSurface.module.css`): tightened chip padding/gap so all 10 category chips sit on one row at `1440px` while retaining `44px` (`min-height: 2.75rem`) mobile touch targets.
- Sticky header (`Navbar.tsx`, `PublicChromeTheme.module.css`): raised scrolled header background to solid `var(--bg-surface)` so scrolled headings do not bleed behind brand text.
- `app/components/landing/InteractivePricePreview.tsx`: bumped tab targets from `min-h-10` to `min-h-11` (`44px`).
- Dark-mode hero vignette (`app/styles/base.css`, `app/components/motion/motion.module.css`): deepened radial edge vignette (`rgba(11, 15, 20, 0.36)`) so `hero-apothecary.webp` blends into `#0b0f14`.
- `.gitignore`: added `!public/images/studio/` alongside `!public/images/care/` so all 7 bespoke studio `.webp` assets are version-controlled.

### 9.4 Scope Integrity
- **0 edits** to `prisma/`, `app/api/`, `app/lib/`, `app/actions/`, `next.config.*`, `package.json`, `tsconfig.*`, `proxy.*`, or `.env*`.

### 9.5 Optional Follow-Ups Outside Frontend Scope
- `app/lib/media-fallbacks.ts:43` still points to the R2 `medicine-still-life.png` URL (inside read-only `app/lib/`).
- Legacy `public/images/care/*.png` duplicates and `public/images/afyvia_bg_*` / `public/register/reg-bg-*` files remain on disk.
- Global legacy mint/teal `Afyvia` logo PNG could optionally be recolored to Midnight Sapphire / Burnished Terracotta to match the new system mark.

