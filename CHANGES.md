# Changes

## Refill Radar + One-Trip Planner (patient-side, original feature)

Research basis: the 7/3/1-day refill reminder sequence is the industry-standard automation
pattern (patients lose ~1 in 4 refills without it); Instacart-style per-item store availability
and store-switching set the bar for multi-store shopping UX; pharmacist-grade equivalence is
"same active ingredient + strength". No pharmacy platform combines all three patient-side —
this builds that composite.

### Refill Radar (`app/lib/services/refill-radar.ts`)
- Computes days-of-supply remaining per active prescription, triangulated conservatively
  (earliest signal wins): fill-based (`lastFilledAt + daysSupply`), usage-based
  (`quantity − logged doses × units ÷ daily units` via `parseDosageFormula`), then
  `nextRefillDue`. Unknown estimates are reported honestly, never guessed.
- Risk bands: out (≤0) / critical (≤3) / soon (≤7) / watch (≤14) / ok, each with a
  plain-language label and action; sorted by urgency, unknown estimates sink within their band.
- Portal dashboard gained a "Refill radar" panel: headline ("1 medicine has likely run out…"),
  per-medicine chips ("6 days left · runs out within a week — Based on the pack you last
  collected."), and one-tap actions — "Request refill" per item and "Plan one trip for these".

### One-Trip Planner (`app/lib/services/trip-planner.ts` + `app/portal/trip/page.tsx`)
- Solves the multi-prescription patient's real problem: "where can I get ALL my medicines in
  one trip?" — without calling pharmacies one by one.
- Ranks pharmacies by how many of the patient's selected medicines are publicly in stock
  (coverage first, then distance, then total price); free-text prescriptions resolve to the
  catalogue by medicine/generic name; same active ingredient (brand ↔ generic) counts as a
  clearly-labelled substitute — exactly how pharmacists dispense it.
- When no single pharmacy covers everything: greedy two-stop plan ("Near Pharmacy covers 2,
  Mid Pharmacy covers 2 more"), honest "not covered" leftovers with call-to-order guidance,
  and per-item "Request refill" deep links.
- Server-rendered GET form (works without JavaScript); at-risk medicines arrive pre-selected
  via `?auto=1`; unverified pharmacies are excluded using the same trust filter as public
  inventory search.
- Added "One-trip planner" to the portal workspace navigation.

### Dashboard + emergency guidance
- Portal dashboard now carries a subtle, persistent emergency strip (call 999/112 — portal is
  not for urgent care), completing the footer-only guidance from the UX audit.
- Caregiver dashboard: the "0/0" dose stat now reads "None due / All logged / N of M", and the
  empty dose checklist explains why it's empty and offers adherence history as the next step.

### Verification
- New test suites `tests/refill-radar.test.ts` (12 tests: risk bands, conservative estimates,
  sorting, actionability, headlines) and `tests/trip-planner.test.ts` (9 tests: coverage
  ranking, same-generic substitution, exact-over-substitute preference, missing-item honesty,
  two-stop greedy pairing) — both registered in `npm test` (now 230 tests, 222 pass; the single
  failure is the pre-existing DATABASE_URL-env health check, not a regression).
- `tsc --noEmit` clean; ESLint clean on all new/edited files.
- Live DOM verification against the local seeded DB: radar bands, auto-selection, ranked
  options, totals, substitutes labelling, honest leftovers all render correctly.

## Storefront template + multi-tenant /p/* rooms

### Template layer (shared baseline)
- New `app/lib/storefront-template.ts` — a typed `STOREFRONT_TEMPLATE` holding all the polished static copy that previously lived inline in pages or `app/lib/data.ts` (hero, quick-action labels, why-choose bullets, values, team, gallery, FAQ, delivery steps, careers, health-library labels, CTA banner, social links, insurance/certifications). This is what every `/p/{slug}` room inherits on day one.
- New merge engine `app/lib/services/storefront-content.ts` — `getStorefrontView()` resolves each request through layers: template → tenant profile (`Pharmacy` + `PharmacySettings` identity columns) → per-tenant `storefront` JSON override document → legacy dedicated CMS columns (`brandPrimary/Accent`, `social`, `team`, `faq`, `insurance`, `certifications`). Merge semantics: objects deep-merge, arrays/scalars replace, unknown keys ignored.
- `{name}`, `{phone}`, `{city}`, `{description}` tokens interpolate against live tenant facts; the `__DELIVERY__` bullet token renders the pharmacy's real delivery promise.

### Dynamic pages
- `/storefront` (home), `/about`, `/faq`, `/delivery`, `/careers` now render from `getStorefrontView()` instead of hard-coded imports. The `/about` team section no longer gates on `slug === "afyvia"` — any tenant that customises its roster shows it; otherwise template content shows as designed.
- New "room unavailable" state: an explicit `/p/{slug}` pointing at nothing live now renders a glassmorphic `StorefrontUnavailable` screen with marketplace links, instead of silently swapping to the network chooser. Chooser behaviour stays for generic (non-`/p/`) contexts.
- `FaqAccordion` accepts an `items` prop (default remains the shared corpus), so network surfaces are untouched while storefronts pass tenant FAQs.
- `CtaBanner` gained an `eyebrow` prop wired to template content.

### Glassmorphism uplift
- New light-glass utilities in `globals.css`: `.glass-chip`, `.glass-tile`, `.glass-tile-strong`, `.glass-panel`, `.glass-panel-strong` — matching the landing page's translucency/blur/hairline-border language.
- Tenant accent theming: layout injects `--tenant-brand-primary/--tenant-brand-accent` on `<body data-tenant-theme>` when set; CSS re-tints buttons, gradient text and the trust band via scoped rules with `color-mix()` fallbacks to network teal. Colours are hex-validated before touching CSS variables.

### Storefront Studio (admin)
- `/admin/settings/storefront` — tabbed editor (Basics · Hero · Home sections · Team & photos · FAQ · Careers & delivery · Brand & CTA) writing only personalisation deltas: blank fields keep inheriting the template, per-section "Customise"/"Restore template" toggles, list editors for team/gallery/FAQ/jobs/values/steps/insurance/certifications, colour pickers, social links.
- Server action `saveStorefrontAction` validates the whole document with zod (bounded strings/arrays, http(s)-only URLs, strict root shape), prunes empties, writes the `storefront` JSONB column plus identity columns via `upsertPharmacySettings`, writes an audit log entry and revalidates affected public routes.
- Nav entry added in AdminShell under Intelligence & Settings.

### Data & SEO
- `PharmacySettings.storefront Json @default("{}")` added with migration `20260827090000_storefront_template_overrides`.
- Seed gives Coast Care an override document (coastal hero line, ocean-amber theme, custom bullets/delivery steps) so multi-tenancy is visible out of the box; Afyvia demonstrates pure-template rendering.
- `sitemap.xml` now emits `/p/{slug}` entries for every active, listed pharmacy.

### Validation
- `tsc --noEmit` clean; production `next build` passes (101 routes); ESLint clean on all touched files. Full-site dynamic rendering preserved; DB-touching paths remain fail-closed/catch-wrapped so builds without a database still succeed.

## Caregiver action flows

### Fixed: caregiver refill request entry point
- `/caregiver/refills/new` no longer redirects back to `/caregiver/refills` merely because no `customerId` query parameter was supplied.
- When the caregiver has exactly one patient with refill permission, the page opens that patient's refill form automatically.
- When the caregiver has multiple eligible patients, the page now presents a patient selector containing only patients for whom refill permission is active.
- When the caregiver has no eligible patients, the existing safe return to `/caregiver/refills` remains in place.

### Fixed: prescription selection from patient context
- Refill links that include `prescriptionId` now preselect that prescription in the refill form instead of silently defaulting to the first prescription.
- Server-side authorization and prescription ownership checks remain enforced; the UI changes do not weaken caregiver permissions.

### Authorization preserved
- Caregiver refill submission still requires an active caregiver relationship and `canRequestRefills` permission.
- The API still verifies that the selected prescription belongs to the selected patient and is active, and that refills remain available.
- Caregivers still cannot approve or prepare refills themselves.

## Validation
- Reviewed caregiver refill, adherence, patient-detail, notification, and caregiver API flows for the same authorization/entry-point pattern.
- The caregiver adherence API already enforces `canLogAdherence` and prescription ownership.
- Pickup notifications are correctly restricted to linked patients with `canReceivePickupNotifications`.
- Full lint/build could not be executed in the supplied archive because `node_modules` is not present in the project and package installation was not performed.

## Today's Medicines board + Adherence Insights (patient-side, original feature)

Research basis: the daily "did I take it?" moment is the most-used part of any
adherence app (Medisafe/MyTherapy pattern); MEDSReM studies (PMC11883899)
show per-medication bar summaries are correctly interpreted by older adults
and preferred over blended percentages (63% bar vs ring); gamification
literature (JMIR 2022; Octalysis) shows visible streaks + weekly progress
drive adherence — but honest patterns beat pseudo-scoring, so traffic-light
moralising is avoided and "hardest time of day" is only claimed when both
buckets have >= 4 logged doses and a >= 15pp gap.

### Today's dose board (`app/lib/services/dose-board.ts` + `/portal/today`)
- Pure `buildTodayBoard()` derives today's doses from MedicationSchedule rows
  (with `parseDosageFormula` fallback), grouped into Morning/Afternoon/
  Evening/Bedtime buckets, each with an honest status: logged (taken/late/
  missed/skipped/unknown), `pending` (future), or `due` (past but still
  loggable — never "missed" before the day is over).
- One-tap logging via the existing AdherenceTracker client component;
  logging animates the progress bar and "all clear" state without a page
  refresh. Streak flame (>= 2 days) from the adherence stats service.
- Honesty extras: yesterday's unlogged doses are counted and gently surfaced
  ("that's okay — it happens"), never punished; empty boards explain why
  and offer next steps (prescriptions / calendar).
- Portal dashboard gained a "Today's medicines" strip answering the daily
  question at a glance (headline, X of Y logged, next dose, progress bar).
- Calendar page actions now link to today's board and the insights page.

### Adherence Insights (`app/lib/services/adherence-insights.ts` + `/portal/adherence`)
- 30-day window over both adherence layers (DoseLog per-dose +
  PrescriptionAdherence daily), adherent = taken + late (platform-wide rule).
- Per-medicine bar rows (worst first), weekday pattern columns, time-of-day
  pattern cards, and a "For your pharmacist" summary to show at the next
  visit. Patterns unlock only with >= 5 logged doses (honest empty state).
- Insight call-outs ("Evening doses are your hardest — 25% vs 100%
  mornings") appear only when the data supports them; weekday/TODO gaps below
  threshold stay silent.
- Both pages added to the portal workspace navigation ("Today's medicines",
  "Adherence insights").

### Verification
- New suites: `tests/dose-board.test.ts` (13 tests: bucketing, due/pending
  status derivation, log status reuse, all-clear, honest headlines,
  prescription windows, yesterday honesty, dosage-formula fallback, bucket
  aggregation) and `tests/adherence-insights.test.ts` (9 tests: rates,
  layer blending, worst-first med sorting, weekday mapping, time-of-day
  bucketing, pattern-gap thresholds, insufficient-history honesty) — both
  registered in `npm test`.
- `tsc --noEmit` clean; ESLint clean on all new/edited files. The one
  failing test in `npm test` remains the pre-existing DATABASE_URL env
  check (no local DB in the sandbox), not a regression.

## 2026-12-16 — Search that understands Kenya + friction-free ordering

### Fuzzy + synonym search engine (`app/lib/search/`)
- `fuzzy.ts`: Levenshtein with early-exit ceiling; typo budget scales with
  term length (0/1/2/3 by 3/5/9/10+ chars, measured on the longer term so
  "amoxilin" → "amoxicillin" matches); subsequence matching ("amox" →
  "amoxicillin"); quality ladder exact > prefix > contains > subsequence >
  fuzzy; `byMatchQuality` stable ranking; `bestSuggestion` did-you-mean;
  `highlightRange`/`splitHighlight` for in-place highlighting.
- `synonyms.ts`: ~120 Kenya brand↔generic groups (Panadol↔paracetamol,
  Brufen↔ibuprofen, Ventolin↔salbutamol, Coartem↔artemether/lumefantrine,
  ARV regimens, malaria first-line, …). Term-level query expansion, haystack
  injection, brand→generic and generic→brands helpers for UI education,
  stop-word-guarded `expandSearchTerms` for DB clauses.
- `catalog-search.ts`: shared glue — `scoreCatalogItem`/`rankCatalog` for
  client-side catalogues, `didYouMean` (titles first, dictionary fallback),
  `brandInsight`, `intentShortcuts` (refill / upload / vaccinate / deliver /
  triage), FAQ anchor slugs, recent-search memory (localStorage).

### Server-side wiring
- `buildPublicInventoryWhere` now expands the search text with the
  brand↔generic dictionary: every consumer (guest OTC search, medicines
  directory, local discovery, assist live lookup, /search) finds
  "Paracetamol 500mg" when the customer types "Panadol" — and vice versa.
- `/search` medicine query switched to the shared builder; corpus now also
  carries FAQs and health articles (previously always empty).

### Search & browse UX
- `SearchPanel`: fuzzy+synonym search across all sections; recent searches;
  did-you-mean on zero results; "Panadol is the brand name for paracetamol"
  education chips (both states); matched-text highlighting; per-card match
  quality labels; intent shortcut cards ("Do this next"); FAQ results deep
  link to the exact answer.
- `FaqAccordion`: stable anchors (`/faq#faq-…`) that auto-open + scroll,
  fuzzy search, highlighted matches.
- `MedicinesDirectory`: "Best match" relevance sort that auto-engages while
  searching (user override respected), fuzzy+synonym filtering, did-you-mean
  and brand education in the empty state.
- Global `/` keyboard shortcut focuses the page's search box (collapsed
  listing bars auto-expand); Esc clears.
- `GuestOrderForm`: rewritten as a numbered 5-step flow — fuzzy product
  cards with price + stock badges, −/+ quantity stepper clamped to live
  stock, reason chips instead of a dropdown, collect/deliver segmented
  control, live total on the submit button. Same server action, same field
  names.
- `RefillForm`: pickup date can no longer be in the past; Today / Tomorrow
  one-tap chips.

### Documentation & verification
- `UX_WORKFLOW_AUDIT.md`: full 164-route, all-role workflow evaluation
  (visitor, patient portal, caregiver, pharmacy admin, platform, onboarding)
  with per-journey verdicts and the four-question audit method.
- New suite `tests/fuzzy-search.test.ts` (54 tests: distances, budgets,
  ladders, ranking, suggestions, highlights, dictionary expansion, catalog
  glue) registered in `npm test`.
- `tsc --noEmit` clean; ESLint 0 errors; 306 tests / 298 pass — the one
  failure remains the pre-existing DATABASE_URL env check, not a regression.
