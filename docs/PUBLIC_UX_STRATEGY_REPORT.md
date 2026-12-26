# Afyvia Public UX Strategy & Friction Elimination Report

**Status:** Wave 1 Strategy Specification (Research + Codebase Diagnosis)  
**Scope:** All 7 public workflows across discovery, onboarding, authentication, clinical requests, bookings, storefronts, and M-Pesa checkout  
**Repo:** `Elvinoacer/pharmacy_template_tier2`  
**Date:** December 26, 2026  

> **Executive Thesis:** Afyvia's public surfaces already have strong visual taste and motion craft (committed in `2748f77`) and several forward-looking engineering foundations (account-level email verification polling, visibility-aware payment status polling, hub chips, and server-action foundations). The remaining abandonment and frustration stem from **structural UX friction**: nested sub-step mazes inside onboarding steps, inconsistent step numbering (`Step 1 of 5` → `Step 2` → `Step 2 of 5` → `Step 3 of 5` → `Step 5` → `Step 6`), wiped user inputs on server-action validation errors, missing Kenya phone normalization (`07XX` / `01XX` / `7XX` / `2547XX` / `+2547XX`), an M-Pesa STK flow without a 60-second countdown or explicit timeout retry UX, missing <400ms typeahead in the hero search bar, brittle DB-offline behavior on `/locations`, and sensory clutter (`cinematicAudio` beeps and emoji-heavy banners) that undermines clinical trust.

---

## 1. Research Foundation & UX Laws (Cited Benchmarks)

Every design recommendation in this report maps to published empirical research, government healthcare standards, Kenya-specific M-Pesa production data, or foundational cognitive UX laws.

### 1.1 Regulated B2B Merchant Onboarding & Progressive Disclosure

| Source | Key Empirical Insight / Pattern | Application to Afyvia |
| --- | --- | --- |
| [Stripe — Onboarding for Stripe Apps](https://docs.stripe.com/stripe-apps/patterns/onboarding-experience) | Ideal onboarding is **effortless** (ask only for information needed right now), **customizable** (skip steps that do not apply), and **relevant** (complete the most important tasks first). Deep links pass context params (`envParams` / query params) to resume setup at the exact task instead of restarting. | Remove forced optional sub-steps (`3. Bio (Optional)` in Premises; regulatory number fields across two sub-steps in Verification). Pass safe context (`?pharmacyId=`, `?next=`, `?stage=`) so owners always resume cleanly. |
| [Stripe Connect — Choose your onboarding configuration](https://docs.stripe.com/connect/onboarding) & [API onboarding](https://docs.stripe.com/connect/api-onboarding) | Organize required compliance parameters into logical single-purpose sections, keep users inside the branded flow where possible, and let merchants finish high-priority blockers without re-entering previously captured data. | Keep required verification evidence (1 uploaded document + authority declaration) front and center; collapse secondary PPB/BRS/KRA metadata behind an optional accordion ("Add details now to speed up review"). |
| [Paystack — How to activate your business](https://support.paystack.com/en/articles/2125506) & [Starter business types](https://support.paystack.com/en/articles/2128898) | Separate **immediate account creation / exploration** from heavy regulatory KYC activation. Use progressive KYC tiers so merchants feel forward momentum before collecting exhaustive corporate documents. | Explicitly position Afyvia's onboarding into clear, truthful phases: **Account & Email → Premises → Evidence & Verification Fee → Submit for Review**, deferring storefront polish (tagline, description, public email) to post-approval setup or optional disclosure. |
| [Shopify Partners — Progressive Disclosure](https://www.shopify.com/partners/blog/progressive-disclosure) | Merchants do not want to learn the tool — they want to finish a task quickly. Show only essential controls first; reveal secondary/optional controls on demand to reduce cognitive load. | Replace both nested `Part 1 of 3 → Part 2 of 3 → Part 3 of 3` mini-wizards inside `PharmacyDetailsStep` and `VerificationInformationStep` with **one scannable vertical card** containing required essentials + collapsed optional drawers. |
| [Erik Eng — Anatomy of a Verify-Email Flow](https://erikeng.se/post/self-serve-email-verification-recipe.html) | Verification links must **never require an existing session** and must be **idempotent** (surviving corporate link scanners such as Safe Links/Proofpoint). Original tabs should **poll only while focused** (Page Visibility API), **back off** between polls, resume immediately on focus, and treat transient poll errors as silent retries. Pair magic link + code when feasible. | Preserve Afyvia's session-independent verification and visibility-aware polling in `EmailVerificationStep.tsx`, upgrade fixed `2800ms` polling to gentle exponential backoff (`2.5s → 4s → 7s → 12s`), reset on window focus, and keep error feedback non-alarming. |

### 1.2 Consumer Healthcare & E-Commerce Form / Checkout Benchmarks

| Source | Key Empirical Insight / Benchmark | Application to Afyvia |
| --- | --- | --- |
| [Baymard — Checkout Optimization: Minimize Form Fields](https://baymard.com/research-articles/checkout-flow-average-form-fields) | Average checkout has **5.1 steps** and **11.3 form fields**, yet ideal flows need only **~8 fields**. **17% of shoppers abandon** because checkout feels too long or complex. The *number of visible fields* harms usability more than step count (though usability degrades past 8+ steps). Key wins: single "Full Name" field (42% typed full name in First Name when split; 89% of sites still split it), hide Address Line 2 (75% don't), hide promo code behind a link (35% don't), default billing = shipping (24% don't), delay account creation until confirmation (84% don't). | On `GuestOrderForm`, collapse optional delivery notes / promo / account-creation prompts cleanly; use single `Full Name` fields; collapse promo code field in `VerificationPaymentStep` behind `"Have a waiver or promo code?"` link; avoid asking pharmacy owners to fill 10+ visible fields before they can save. |
| [Baymard — Checkout UX Best Practices 2026](https://baymard.com/research-articles/current-state-of-checkout-ux) | **59% of desktop/mobile sites** and **60% of apps** have mediocre-or-worse checkout UX. Key rules: (1) save account creation for confirmation (56% don't), (2) collapse completed steps into summaries (72% don't), (3) mark **both** required and optional fields explicitly (50% don't; 32% skip required fields when only optional are marked), (4) explain *why* phone number is required (**68% of surveyed users** are reluctant to share phone numbers; 47% of sites don't explain why), (5) use `+/-` stepper buttons for quantity (95% don't), (6) show all fulfillment options (pickup vs. delivery) in one selector (53% don't). | Explicitly label optional vs. required fields across every Afyvia form. Beneath every phone input, state the exact reason (`"Used for M-Pesa PIN prompt & order pickup updates — never shared for marketing"`). Preserve `+/-` quantity steppers in `GuestOrderForm` and allow effortless pickup/delivery switching without losing form state. |
| [Baymard — Usability Testing of Inline Form Validation](https://baymard.com/research-articles/inline-form-validation) | **31% of sites lack inline validation** and **4% implement it poorly**. Three mandatory rules: (1) **Avoid premature validation** (validate on `blur` or length completion, never on initial focus/first keystroke), (2) **Remove errors immediately on keystroke correction** (do not wait for `blur` to clear a fixed error), (3) Use restrained **positive inline validation** only on complex inputs (passwords, M-Pesa phone normalization preview, email format). | Add non-premature inline validation (`onBlur` to show error, `onChange` to clear immediately once fixed) across onboarding, auth, checkout, refills, and bookings. Show live Kenya phone normalization confirmation (`→ +254 712 345 678`) instead of rejecting formats. |
| [Baymard — Adaptive Validation Error Messages](https://baymard.com/research-articles/adaptive-validation-error-messages) | **98% of sites show generic catch-all errors** (e.g., `"Provide a valid phone number"`), turning recoverable typos into dead ends. Provide **4–7 distinct sub-rule messages** for high-friction fields (email, phone, password, upload, license code) — e.g., `"Missing @ symbol"`, `"Phone number is too short (expected 9 digits after +254)"`. | Return structured `{ error, field, code, values }` from server actions so the UI renders exact, constructive fixes next to the field while **never wiping already-typed values**. |
| [NN/g — 10 Design Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/) | Keep errors **next to fields** (not only in a top summary banner, which forces working-memory recall), pair **color + icon + plain-language text** (for colorblind accessibility), avoid modals/tooltips for errors, don't validate before input is complete, and provide **extra help after 3 repeated errors**. | Render both a focused top summary (on multi-field submit errors) **and** field-level `aria-invalid` + `aria-describedby` messages paired with icons. Never use `toast`-only validation errors. |
| [GOV.UK Service Manual — Structuring Forms](https://www.gov.uk/service-manual/design/form-structure) | Apply a **question protocol** (know *why* every question is asked, how it is checked, and what happens if omitted). Start with eligibility / easy common questions. Save answers automatically as users go. Use consistent phrasing so users fall into an answering rhythm. | Audit every onboarding and clinical field against the question protocol. Replace `"Uploaded (Private R2) ✓"` infra jargon in `FinalReviewStep.tsx` with plain patient/pharmacist-facing copy (`"Uploaded securely"`). |
| [GOV.UK Design System — Check Answers](https://design-system.service.gov.uk/patterns/check-answers/) | Immediately before irreversible submission, present a clean summary list with per-section **Change** links (with screen-reader context). Editing an answer returns the user directly to **Check Answers** without forcing them to replay the entire flow. Show skipped optional items as `"Not provided"`. | Strengthen `FinalReviewStep.tsx` so every `Edit` link passes `?from=review` / `isReviewEdit=true`, saves straight back to `?stage=review`, and renders skipped optional items cleanly as `"Not provided"` rather than `"Intake optional"`. |
| [NHS Digital Service Manual — Get the Questions into Order](https://service-manual.nhs.uk/content/how-to-write-good-questions-for-forms/get-the-questions-into-order) | Prototype with 1 clear focus per screen/section; avoid double-barrelled questions; place filter/eligibility questions early; ask essential, common, easy questions before sensitive or hard-to-find ones (such as regulatory serial numbers or expiry dates). | In `VerificationInformationStep`, place the effortless **document photo upload** first (something pharmacists have on hand), defer optional serial/expiry/KRA numbers behind progressive disclosure, and put the single authority confirmation right above the primary submit button. |

### 1.3 Kenya M-Pesa STK Push UX Best Practices

| Source | Key Production Finding | Application to Afyvia |
| --- | --- | --- |
| [paybillke.com — M-Pesa STK Push Integration 2026](https://paybillke.com/guides/mpesa-stk-push-integration-2026) | Daraja expects `2547XXXXXXXX` or `2541XXXXXXXX` (**no `+`, no leading `0`, no spaces**); always normalize server-side. Use **idempotency keys** to avoid duplicate prompts (`ResultCode 2006`). Poll STK Query at **~5s intervals** (stop after ~120s). Surface a **manual Retry CTA after 60 seconds** — *never auto-retry* because the customer may still be deciding. On `500.001.1001` (locked subscriber / open prompt), wait **30 seconds** and advise the user to clear the prior prompt. | Build shared `app/lib/phone.ts` accepting `07XX`, `01XX`, `7XX`, `1XX`, `2547XX`, `+2547XX`, spaces/hyphens, outputting canonical `+254...` (display/E.164) and `254...` (Daraja/IntaSend). Map Safaricom result codes (`0`, `1`, `1001`, `1019`, `1032`, `1037`, `2001`, `500.001.1001`, `2006`) to actionable, plain-language recovery copy. |
| [Kolonell — M-Pesa STK Push: Timeout, Callback & Retry 2026](https://kolonell.com/en/blog/mpesa-stk-push-timeout-retry-handling-nairobi-2026) | Approximately **14% of customers abandon before entering their PIN**; prompts expire in **60–90 seconds**, and callbacks can be delayed or dropped. Estimated failure breakdown: `0` Success (~82%), `1037` Timeout/unreachable (~8%), `1032` Cancelled (~4%), `1` Insufficient funds (~3%), `2001` Wrong PIN (~2%), `1019` Expired (~1%). Treating timeout `1037` as a hard failure loses recoverable orders; pairing status query polling with clear retry recovery lifts completed payments dramatically. | Upgrade `MpesaStkPanel.tsx` with a **visible 60-second countdown bar**, explicit 3-step phone guidance (`1. Unlock phone → 2. Enter M-Pesa PIN → 3. Wait for SMS receipt`), automatic **backoff polling** (`3s → 4s → 5s → 8s`), visibility-API pause/resume, explicit `"Do not pay again until confirmed"` anti-double-charge reassurance, and a **1-tap Retry / Change M-Pesa Number** action after timeout/cancel without wiping cart or order state. |

### 1.4 Search, Autocomplete & Instant Discovery

| Source | Key Empirical Insight | Application to Afyvia |
| --- | --- | --- |
| [Baymard — 9 UX Best Practice Design Patterns for Autocomplete Suggestions](https://baymard.com/research-articles/autocomplete-design) | **80% of sites offer autocomplete, yet only 19% get it right.** Mandatory rules: (1) Cap suggestions (**max 10 desktop / 4–8 mobile**), (2) Style **category/scope suggestions differently** from query suggestions, (3) **Bold the suggested completion text** (not the already-typed prefix), (4) **Avoid scrollbars** inside dropdowns, (5) Lower visual noise, (6) Highlight active item + support **↑/↓/Enter/Escape keyboard nav** and **copy active suggestion into input**, (7) Give dropdown **visual depth / backdrop separation**, (8) On mobile, reduce competition from sticky elements, (9) Provide **generous tap targets (≥44px) and title case**. | Implement instant client-side typeahead in `HeroSearchBar.tsx` obeying all 9 Baymard rules: ≤6 suggestions on mobile / ≤8 on desktop, separate visual badge for `Medicine` / `Symptom` / `Service` / `Pharmacy`, bold predicted suffix, full keyboard navigation + `aria-activedescendant`, `≥44px` tap height, zero inner scrollbar, and brand↔generic synonym hints (e.g., typing `"Panadol"` shows `Paracetamol (Panadol)`). |
| [Baymard — Ecommerce Search Query Types](https://baymard.com/research-articles/ecommerce-search-query-types) | Users frequently search by generic symptom or brand synonym rather than exact SKU title. Poor synonym handling yields dead-end "no results" pages. | Power client-side typeahead and directory filtering with a lightweight brand↔generic + symptom synonym map (reusing existing `app/lib/search/catalog-search.ts` / `rankCatalog` wherever available) so `Panadol ↔ Paracetamol`, `Brufen ↔ Ibuprofen`, `Augmentin ↔ Amoxicillin/Clavulanate`, `Ventolin ↔ Salbutamol`, `Plasil ↔ Metoclopramide`, etc. match instantaneously. |

### 1.5 Core Cognitive & Interaction UX Laws

- **[Postel's Law (Robustness Principle)](https://lawsofux.com/postels-law/):** *"Be liberal in what you accept, and conservative in what you send."* Accept any Kenyan phone representation (`0712 345 678`, `+254712345678`, `254110...`, `712345678`), trim accidental whitespace around emails/codes/slugs, uppercase KRA PINs automatically, and output strictly normalized values to DB and payment APIs.
- **[Hick's Law](https://lawsofux.com/hicks-law/):** Decision time grows logarithmically with the number and complexity of choices. Reduce simultaneous buttons/tabs/sub-steps — e.g., replace 3 competing sub-step tabs + 4 action buttons in `PharmacyDetailsStep` with one clear primary CTA (`Save & continue`) and collapsed optional extras.
- **[Tesler's Law (Conservation of Complexity)](https://lawsofux.com/teslers-law/):** Every workflow has irreducible complexity; shift it from the **user** to the **system**. Auto-derive slugs, auto-extract city/county from GPS, auto-normalize phone numbers, auto-poll email & payment status, prefill owner name/email/phone from context or query params, and fall back gracefully when the DB is offline.
- **[Goal-Gradient Effect](https://lawsofux.com/goal-gradient-effect/):** Motivation accelerates as users perceive proximity to completion. Honest, monotonic progress (`Step 1 of 4` → `Step 2 of 4` → `Step 3 of 4` → `Step 4 of 4`, never jumping backwards or inventing `"Step 6"` inside an `"of 5"` flow) plus a realistic upfront time estimate (`"About 4 minutes to submit"`) sustains completion momentum.
- **[Doherty Threshold](https://lawsofux.com/doherty-threshold/):** Keep interactive feedback under **400ms** so the interface feels directly responsive. Client-side typeahead (`<50ms` local match), immediate keystroke error clearing, optimistic/instant chip selection, and immediate upload progress feedback prevent cognitive stalling.

---

## 2. Afyvia Current-State Diagnosis (Verified in Code)

Direct inspection of Afyvia's source files revealed both strong assets worth keeping and concrete friction defects to eliminate:

### 2.1 Verified Assets to Preserve
- **`app/components/onboard/journey/EmailVerificationStep.tsx`**: Already polls `/api/onboard/email-status` every `2800ms` only when `document.visibilityState === "visible"`, checks on window `focus`, provides a `60s` resend cooldown, and explains that verification is tied to the account (cross-tab/cross-device safe).
- **`app/components/onboard/PaymentStatusRefresh.tsx`**: Already polls `/api/payments/billing/status` every `4000ms` when visible and displays explicit anti-double-charge copy when provider reports success while receipt verification is pending.
- **`app/components/onboard/journey/PharmacyDetailsStep.tsx`**: Already has 1-tap `KENYA_HUBS` quick-pick buttons and a `Same as phone` WhatsApp sync helper.
- **`app/components/onboard/journey/VerificationInformationStep.tsx`**: Already accepts **at least 1 document** (PPB Licence *or* Business Reg/CR12) and lets intake reviewers extract missing numbers, plus has an `"I am the Superintendent"` 1-click prefill.
- **`app/components/GuestOrderForm.tsx`**: Already imports `rankCatalog` from `@/app/lib/search/catalog-search` and uses `lucide-react` icons for `+/-` quantity and pickup/delivery choices.
- **`app/components/AuthForm.tsx`**: Already bootstraps CSRF token cleanly from `/api/csrf` and renders inline shield/DPA 2019 trust framing.

### 2.2 Confirmed High-Friction Defects (Exact Paths & Lines)

| File | Exact Defect Observed | Research Principle Violated |
| --- | --- | --- |
| `app/components/onboard/journey/AccountStep.tsx:108` | Promises `"Takes about 2 minutes"` even though the full flow spans account, email verification, premises GPS + phone, document upload + authority declaration, KES 100 payment, final review, admin review, and post-approval setup (`app/onboard/page.tsx:79-105`). | Goal-Gradient Effect / Trust calibration |
| `app/components/onboard/journey/AccountStep.tsx:136-156` | `fullName` and `email` inputs are uncontrolled (`no value / defaultValue`). When `createPharmacyDraftAction` returns a server validation error, React 19 resets the form and **wipes what the user typed**. | Baymard Error Recovery / Preserve User Input |
| **Step Numbering Contradiction** across 6 files | `AccountStep.tsx:102` (`Step 1 of 5`), `EmailVerificationStep.tsx:132` (`Step 2 · Verify Owner Email`), `PharmacyDetailsStep.tsx:165` (`Step 2 of 5`), `VerificationInformationStep.tsx:229` (`Step 3 of 5`), `VerificationPaymentStep.tsx:77` (`Step 5 · Verification Fee` — skips Step 4!), `FinalReviewStep.tsx:49` (`Step 6 · Final Review` — exceeds 5!). Compare `OnboardingJourneyShell.tsx:55-76`, which groups stages into **5 chapters** (`Account`, `Premises`, `Verification`, `Review`, `Launch`). | Goal-Gradient Effect / Mental Model |
| `app/components/onboard/journey/PharmacyDetailsStep.tsx:102, 187-243, 280-566` | **Nested 3-part sub-step maze** (`Part 1 of 3 → Part 2 of 3 → Part 3 of 3`) inside an already multi-step wizard. Forces users to click tabs/next to reach contact fields, and dedicates an entire sub-step (`3. Bio (Optional)`) to optional storefront copy. | Hick's Law / Shopify Progressive Disclosure / Baymard Minimize Visible Fields |
| `app/components/onboard/journey/VerificationInformationStep.tsx:158, 251-307, 350-839` | **Second nested 3-part sub-step maze** (`1. Documents → 2. Pharmacist & Org → 3. Authority Sign-off`). Spreads optional PPB/BRS/KRA fields across two hidden tabs even though only 1 document + authority checkbox are actually required to proceed. | Hick's Law / NHS Question Ordering |
| `PharmacyDetailsStep.tsx` (`:152,158,206,218,232,356,441,453,520,547`) & `VerificationInformationStep.tsx` (`:188,206,270,282,296,510,571,660,697,722,788,806`) | Calls `cinematicAudio.playClick()` / `playSuccess()` on routine form controls — jarring/unprofessional in clinical pharmacy onboarding (especially on shared dispensary counters or mobile speakers). | Clinical calm / Jakob's Law |
| `PharmacyDetailsStep.tsx:137-144, 286` & `VerificationInformationStep.tsx:214-223` | Emoji-heavy banners (`✨`, `📍`, `📞`, `🏪`, `⚡`, `📄`, `👨‍⚕️`, `🚀`, `🛡️`) clash with Afyvia's serene Alabaster/Sapphire clinical aesthetic and `lucide-react` iconography. | Aesthetic-Usability Effect / Consistency |
| `app/components/onboard/journey/FinalReviewStep.tsx:168, 174` | Leaks internal cloud-storage jargon to pharmacy owners: `"Uploaded (Private R2) ✓"`. Also uses `href` without `?from=review` context (relies solely on server-side `resolveActiveJourneyView` heuristic). | GOV.UK Plain Language / Check Answers pattern |
| **Missing `app/lib/phone.ts`** (verified via `ls`/`rg`) | No shared Kenya phone normalizer exists in `app/lib/`. Forms treat `07XX`, `01XX`, `7XX`, `2547XX`, `+2547XX` inconsistently or pass raw unformatted strings. | Postel's Law / M-Pesa Integration Spec |
| `app/components/payments/MpesaStkPanel.tsx:144-165, 219-225` | Fixed `3000ms` polling for 50 ticks (`150s`) with **no visible 60-second countdown timer**, no step-by-step PIN instructions, no `visibilitychange` pause/resume, no backoff, no live phone-normalization preview, and no clear 60s `"Did not receive prompt?"` retry trigger preserving state. | Paybillke & Kolonell M-Pesa UX Benchmarks |
| `app/components/landing/HeroSearchBar.tsx:56-102` | Pure `<form action="/medicines" method="GET">` with **zero instant client-side typeahead**, no brand↔generic synonym preview, and no keyboard suggestion navigation. Violates `<400ms` Doherty expectation on landing page discovery. | Doherty Threshold / Baymard 9 Autocomplete Rules |
| `app/lib/services/local-discovery.ts:7-36` | Neither `listDiscoveryLocations` nor `getLocalDiscovery` catches database errors — if Postgres is offline/unreachable during SSR or preview, `/locations` crashes with an unhandled 500 instead of rendering a graceful offline/empty discovery fallback. | Tesler's Law / Graceful Degradation |
| `app/components/onboard/journey/EmailVerificationStep.tsx:103` | Polls at fixed `2800ms` forever without backoff when tab stays open; `newEmail` change form lacks inline email validation; resend cooldown resets to `60s` on page reload (client-only state). | Erik Eng Verify-Email Recipe |

---

## 3. Friction Elimination Scorecard (All 7 Public Workflows)

Severity scale: **P0** (hard blocker / data loss / crash / payment drop-off), **P1** (high abandonment / cognitive overload), **P2** (moderate friction / polish).

| # | Public Workflow | Severity | Key Current Friction | Root UX Law Violated | Target Experience | Primary Success Metric | Wave Owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **1** | **Pharmacy Onboarding** (`/onboard`, `onboard/journey/*`) | **P0** | Nested 3-part sub-step mazes inside Step 2 & Step 3; contradictory step labels (`1 of 5`, `2`, `2 of 5`, `3 of 5`, `5`, `6`); uncontrolled `AccountStep` inputs wiped on error; `cinematicAudio` beeps & emoji banners; `"Private R2"` jargon; false `"2 minutes"` copy; fixed `2.8s` email polling; non-collapsed promo code. | Hick's Law, Goal-Gradient Effect, Postel's Law, Progressive Disclosure, GOV.UK Plain Language | Flat, scannable **single-scroll stage cards** (no nested sub-step tabs); honest 5-chapter numbering (`Chapter X of 5`) with realistic time copy (`"~4 min to submit"`); zero audio/emojis; 1-doc fast path with collapsed optional metadata accordion; `"Uploaded securely"`; full error value retention; backoff polling. | Onboarding start → submit completion rate; zero input wipes on validation error | **Wave 2:** `onboard-ux-overhaul` + `public-server-ux` |
| **2** | **Auth & Return Paths** (`/login`, `/register`, `AuthForm`, `RegisterPanel`, `UnifiedAuthSurface`, `PasswordField`) | **P1** | Uncontrolled/resetting inputs on failed login/register; inconsistent `?next=` safe internal return-path preservation across login/register/Google OAuth/profile setup; generic auth error messaging; no inline email format hint before submit; password rules hidden until after failure. | Baymard Adaptive Errors, NN/g Error Guidelines, Stripe Deep-Link Continuity | Controlled/echoed `values` (email/name preserved; password cleared only when appropriate or kept inline-safe); strict same-origin `?next=` preserved across tabs & Google flow; live password rule checklist; non-premature inline email validation; clear CSRF retry button instead of forcing manual browser reload. | Sign-in / registration error recovery rate; return-to-intent rate after auth | **Wave 2:** `public-server-ux` · **Wave 3:** `ux-auth-support-funnels` |
| **3** | **Discovery & Search** (`/`, `HeroSearchBar`, `/medicines`, `/pharmacies`, `/services`, `/for-pharmacies`) | **P1** | `HeroSearchBar` has zero instant typeahead (full page nav to see any result); brand↔generic queries (`Panadol`, `Brufen`, `Augmentin`, `Ventolin`) lack instant synonym feedback; search queries & intent filters not always persisted cleanly across directory transitions. | Doherty Threshold (<400ms), Baymard 9 Autocomplete Rules | Instant client-side typeahead (`<50ms`) with ≤6 mobile / ≤8 desktop grouped suggestions (Medicines, Symptoms, Services, Pharmacies), bold predictive completion, brand↔generic synonym tags, full ↑/↓/Enter/Esc keyboard support, ≥44px tap rows, zero inner scrollbars, and seamless `?q=` persistence + zero-result helpful alternatives. | Time-to-first-relevant-result (<400ms); search → product/pharmacy click-through rate | **Wave 2:** `public-server-ux` (synonym/search helpers) · **Wave 3:** `ux-discovery-funnels` |
| **4** | **Locations & Storefronts** (`/locations`, `/locations/[city]`, `/p/[slug]`, `local-discovery.ts`) | **P0** | `local-discovery.ts` throws unhandled DB errors when Postgres is offline, crashing `/locations`; storefront links to ordering/booking/refills can drop `?pharmacy=`/`?medicine=`/`?service=` intent context. | Tesler's Law (Graceful Fallback), Context Continuity | Safe DB error handling returning typed offline state (`status: "offline" | "empty" | "ok"`) with helpful Kenya hub quick links & retry/browse-directory CTAs — zero 500 crashes. Storefront CTAs consistently propagate `?pharmacy=`, `?medicine=`, `?service=`, `?name=` so downstream forms arrive prefilled. | 0 unhandled 500s on `/locations` when DB is unavailable; storefront → checkout/booking context retention 100% | **Wave 2:** `public-server-ux` · **Wave 3:** `ux-discovery-funnels` |
| **5** | **Prescriptions & Refills** (`/prescription`, `PrescriptionFinder`, `/refill`, `RefillForm`) | **P1** | Multi-field forms risk wiping typed inputs on `useActionState` failure; unnormalized Kenyan phone numbers rejected or stored inconsistently; missing `?pharmacy=` / `?medicine=` / `?name=` prefill when entering from a medicine page or storefront; generic `"Invalid input"` errors. | Postel's Law, Baymard Field Preservation, Baymard Phone Explanation (68% reluctant) | Liberal Kenya phone normalization with live formatted preview (`+254 7XX XXX XXX`) + privacy microcopy (`"For pharmacist confirmation & pickup SMS only"`); automatic prefill from URL params (`?pharmacy=`, `?medicine=`, `?name=`); preserved form values + adaptive field-level error recovery; inline upload status preview with instant retry on upload fail. | Rx/Refill submission completion rate; phone-validation error rate | **Wave 2:** `public-server-ux` · **Wave 3:** `ux-clinical-funnels` |
| **6** | **Guest Orders & M-Pesa** (`GuestOrderForm`, `MpesaStkPanel`, `guest-order.ts`, `/api/payments/mobile/*`) | **P0** | `MpesaStkPanel` lacks a visible **60-second PIN countdown**, clear 3-step prompt instructions, backoff/visibility-aware polling, live Kenya phone normalization preview, and a 1-tap `Did not receive prompt?` retry after timeout without wiping cart/order state. `GuestOrderForm` risks wiping fields on validation failure; optional fields compete visually with core checkout. | Paybillke & Kolonell M-Pesa Standards, Postel's Law, Baymard Checkout 2026 | Guided STK panel: live normalized number badge (`Sending to +254 7XX XXX XXX`), **60s countdown bar**, 3-step PIN guide, visibility-aware backoff polling (`3s → 4s → 5s → 8s`), explicit anti-double-charge banner, Daraja code-mapped copy (`1032`, `1037`, `1001`, `1019`, `500.001.1001`, `1`), and 1-tap **Resend prompt / Change number** preserving cart & order ID. `GuestOrderForm` keeps required fields tight, explains phone usage, preserves values on error, and keeps `+/-` steppers & pickup/delivery toggle side-by-side. | STK completion rate (target ≥90%); timeout recovery rate; 0 accidental double-charges | **Wave 2:** `public-server-ux` · **Wave 3:** `ux-clinical-funnels` |
| **7** | **Bookings & Symptom Triage** (`ServiceBookingForm`, `VaccinationBookingForm`, `HowDoYouFeelStableClient`, `/careers`, `/newsletter`) | **P1** | Unnormalized phone numbers; wiped inputs on validation error; dropped `?service=`, `?pharmacy=`, `?name=` context when coming from `/services`, `/how-do-you-feel`, or a pharmacy storefront; triage results need 1-tap prefilled handoff into medicine search, service booking, or nearby pharmacy without re-typing symptoms/names. | Hick's Law, Postel's Law, Tesler's Law, Context Continuity | Prefill service/pharmacy/medicine name from URL params (`?service=`, `?pharmacy=`, `?name=`); live Kenya phone normalization + privacy hint; adaptive inline validation + error value echo; symptom triage results emit clean deep links carrying `?q=` / `?service=` / `?pharmacy=` and urgent red-flag guidance stays unmistakably clear. Support forms (`careers`, `newsletter`) retain typed input on error and give clear inline confirmation. | Triage → action handoff CTR; booking form error recovery rate | **Wave 2:** `public-server-ux` · **Wave 3:** `ux-clinical-funnels` + `ux-auth-support-funnels` |

---

## 4. Detailed Specifications for Wave 2

### 4.1 Wave 2 Agent: `public-server-ux` (Shared Utilities & Server Contracts)

**Primary objective:** Implement the reusable server-safe / isomorphic primitives that eliminate friction across *every* Wave 2 and Wave 3 UI without breaking existing security, CSRF, or tenant-isolation contracts.

1. **Create `app/lib/phone.ts` (Isomorphic Kenya Phone Normalizer — Postel's Law)**
   - Export pure, DB-free functions usable on both client and server:
     - `normalizeKenyaPhone(raw: string): { ok: true; e164: string; daraja: string; local: string; formatted: string } | { ok: false; code: "empty" | "too_short" | "too_long" | "invalid_prefix" | "invalid_chars"; message: string }`
       - Accepts liberally: `0712345678`, `0110123456`, `712345678`, `110123456`, `254712345678`, `254110123456`, `+254712345678`, `+254 712 345 678`, `0712-345-678`, `00254712345678`.
       - Strips spaces, dashes, dots, parentheses.
       - Validates Kenyan mobile prefixes (`7XX` or `1XX`, 9 national digits after country code / leading `0`). Also export an optional `allowLandline` flag (e.g. `020`/`041`/etc.) for pharmacy **public telephone lines** (`PharmacyDetailsStep`), while keeping M-Pesa STK strictly mobile (`7XX`/`1XX`).
       - Outputs: `e164: "+254712345678"`, `daraja: "254712345678"`, `local: "0712345678"`, `formatted: "+254 712 345 678"`.
       - Adaptive error messages (per Baymard):
         - `empty`: `"Enter your phone number (e.g. 0712 345 678)."`
         - `too_short`: `"This phone number looks too short. Enter 10 digits starting with 07 or 01 (e.g. 0712 345 678)."`
         - `too_long`: `"This phone number has too many digits. Check for extra numbers after 07XX or +254."`
         - `invalid_prefix`: `"M-Pesa requires a Kenyan mobile number starting with 07, 01, or +254 7/+254 1."`
         - `invalid_chars`: `"Use digits only (spaces and + are fine)."`
     - `formatKenyaPhoneHint(raw: string): string | null` for non-intrusive live UI preview (`"Will use +254 712 345 678"`).
   - Add unit tests covering every accepted format, landline vs. mobile mode, and each adaptive error code.

2. **Server Action Value Echo + Adaptive Error Contracts**
   - Standardize non-sensitive input retention on validation failure across public server actions (`onboard.ts`, `pharmacy-verification.ts`, `auth.ts`, `guest-order.ts`, `storefront.ts`, `service-booking.ts`, `vaccination.ts`, `screening.ts`, `careers.ts`, `newsletter.ts`):
     - Return `values?: Record<string, string>` (NEVER echo passwords, tokens, or secrets!) alongside `{ error, field, errorCode }`.
     - Normalize phone inputs via `normalizeKenyaPhone()` before persistence and surface the adaptive message with `field: "phone"` / `"whatsapp"` / `"mpesaPhone"` on failure.
     - Trim accidental whitespace on `email`, `fullName`, `name`, `slug`, `ppbPremisesNumber`, `kraPin` (uppercase KRA PIN).
     - Keep every existing return property backward-compatible so existing integration/unit tests pass untouched.

3. **DB-Offline Resilience in `app/lib/services/local-discovery.ts`**
   - Wrap both `listDiscoveryLocations` and `getLocalDiscovery` DB queries so transient connection / offline-build failures do **not** throw unhandled 500s.
   - Add a companion helper (e.g., `listDiscoveryLocationsSafe()` / `getLocalDiscoverySafe(city)` or status wrapper while preserving existing signatures if any tests expect `string[]` / `null` — check all callers first!):
     - Return `{ status: "ok", locations }` / `{ status: "offline", locations: [] }` (or catch and return safe fallback) and log a single concise warning without leaking stack traces or DB URLs.
   - Provide a static fallback list of Afyvia's major Kenya service hubs (`Nairobi`, `Mombasa`, `Kisumu`, `Nakuru`, `Eldoret`, `Kilifi`, `Kiambu`, `Machakos`) for UI graceful degradation clearly marked as `"Directory temporarily unavailable — browse hubs or retry"`.

4. **Shared M-Pesa Error-Code Mapper (`app/lib/payments/mpesa-error-ux.ts` or in existing payment error helper)**
   - Reuse/extend `app/lib/public-error.ts` so Daraja / IntaSend failure reasons map to plain, actionable recovery states:
     - `1032` / `500.001.1032` (cancelled): `"You cancelled the M-Pesa prompt on your phone. Tap Retry to send a new prompt when you're ready."` (`retryDelaySec: 0`)
     - `1037` (DS timeout / unreachable): `"We couldn't reach your phone in time. Make sure your screen is unlocked and signal is steady, then tap Retry."` (`retryDelaySec: 0`)
     - `1019` (expired): `"The 60-second M-Pesa prompt expired. No money was deducted — tap Retry to try again."` (`retryDelaySec: 0`)
     - `1` (insufficient funds): `"Insufficient M-Pesa balance. Top up or switch to another M-Pesa number below."` (`retryDelaySec: 0`, highlight phone edit)
     - `1001` / `2001` (wrong PIN): `"Wrong M-Pesa PIN entered. Check your PIN carefully and tap Retry."` (`retryDelaySec: 0`)
     - `500.001.1001` (locked subscriber / prompt already open): `"Another M-Pesa prompt is still open on this phone. Complete or cancel it, then wait 30 seconds before retrying."` (`retryDelaySec: 30`)
     - `2006` (duplicate within 60s): `"A prompt was already sent to this phone. Check your phone screen first — don't pay twice."` (`retryDelaySec: 30`)
   - Ensure server status endpoint never leaks raw stack traces or credentials.

5. **Brand ↔ Generic & Symptom Synonym Helper for Instant Typeahead**
   - Build on `app/lib/search/catalog-search.ts` to expose a lightweight, pure client-safe synonym index (common Kenya pharmacy mappings, e.g., `Panadol ↔ Paracetamol`, `Brufen ↔ Ibuprofen`, `Augmentin ↔ Amoxicillin + Clavulanic Acid`, `Ventolin ↔ Salbutamol`, `Piriton ↔ Chlorpheniramine`, `Flagyl ↔ Metronidazole`, `Coartem ↔ Artemether/Lumefantrine`, `Calpol ↔ Paracetamol`, `Strepsils`, `ORS`, `Blood pressure`, `Malaria`, `Cough`, `Allergy`, `Diabetes`, `Vaccination`) for `<50ms` client-side suggestions inside `HeroSearchBar.tsx`.

6. **Safe Internal Return-Path Helper Audit**
   - Verify/reuse existing `safeNext` / return-URL sanitizer (do NOT duplicate if already in `app/lib/auth*` or `app/lib/urls*`). Enforce strict same-origin relative paths (`startsWith("/") && !startsWith("//")`) so `?next=/guest-order?pharmacy=...&medicine=...` survives auth round-trips safely.

---

### 4.2 Wave 2 Agent: `onboard-ux-overhaul` (`/onboard` & `app/components/onboard/journey/*`)

**Primary objective:** Turn Afyvia's onboarding into a serene, Stripe/GOV.UK-caliber regulated merchant journey with **zero nested sub-step mazes, zero audio beeps, zero emoji clutter, truthful progress numbering, and instant error recovery**.

1. **Unify Chapter/Step Numbering & Time Expectations (Goal-Gradient Effect)**
   - Align *every* step pill with `OnboardingJourneyShell.tsx`'s 5 chapters (`Account`, `Premises`, `Verification`, `Review`, `Launch`) instead of contradicting numbers:
     - `AccountStep.tsx`: `Step 1 of 5 · Account & Pharmacy` + truthful time copy: `"About 4 min to submit for review"` (replacing `"Takes about 2 minutes"`).
     - `EmailVerificationStep.tsx`: `Step 1 of 5 · Verify Owner Email` (fixes clash with PharmacyDetailsStep).
     - `PharmacyDetailsStep.tsx`: `Step 2 of 5 · Premises & Contact`.
     - `VerificationInformationStep.tsx`: `Step 3 of 5 · Verification Evidence`.
     - `VerificationPaymentStep.tsx`: `Step 3 of 5 · Verification Fee` (no longer skips `"Step 4"`!).
     - `FinalReviewStep.tsx`: `Step 3 of 5 · Check & Submit` (matches `verification` chapter; no longer `"Step 6"` inside `"of 5"`!).
     - `AdminReviewStatusStep.tsx`: `Step 4 of 5 · Review Status`.
     - `PharmacySetupStep.tsx` / `ServiceActivationStep.tsx` / `ReadyToLaunchStep.tsx`: `Step 5 of 5 · Launch`.
   - Keep `OnboardingJourneyShell.tsx` chapter stepper labels/structure intact so `pharmacy-onboarding-journey.test.ts` remains green.

2. **Strip `cinematicAudio` Beeps & Emojis from Form Workflows**
   - Remove all `cinematicAudio.playClick()` / `playSuccess()` calls from `PharmacyDetailsStep.tsx` and `VerificationInformationStep.tsx` (and check other `journey/*` steps). Use clean visual feedback (`CheckCircle2`, subtle CSS transition, `role="status"`).
   - Replace every emoji (`✨`, `📍`, `📞`, `🏪`, `⚡`, `📄`, `👨‍⚕️`, `🚀`, `🛡️`) in form banners and labels with crisp `lucide-react` icons.
   - *Important contract check:* Verify `tests/pharmacy-onboarding-cinema.test.ts` before deleting or modifying `CinematicAudio.ts` itself — **only remove calls inside `journey/*` form steps**, leaving any cinema helper module intact if a contract test asserts its export.

3. **Flatten Nested Sub-Step Mazes (Hick's Law + Progressive Disclosure)**
   - **`PharmacyDetailsStep.tsx`**: Eliminate the `subStep: 1 | 2 | 3` tab bar and `Part X of 3` progress tracker completely. Present **one calm vertical form** with three clear sections:
     1. **Premises location (Required):** `KENYA_HUBS` quick-pick chips + `PharmacyLocationCapture` GPS + inline toggle `"Enter town manually"` (collapsed unless clicked or no GPS).
     2. **Patient contact lines (Required phone, optional WhatsApp):** `Public telephone line` (using `normalizeKenyaPhone(..., { allowLandline: true })` with live preview + privacy hint) + `WhatsApp line (Optional)` with 1-tap `Same as phone` button.
     3. **Storefront bio (Optional — collapsed accordion):** `<details>` or collapsible button `"Add tagline, email & description (optional — you can edit later)"` holding `publicEmail`, `tagline` + chips, and `description`.
     - **One primary submit CTA** at bottom: `"Save & continue to verification"` (or `"Save & return to review"` when `isReviewEdit`). Never block users behind a fake `"Add Bio"` tab!
   - **`VerificationInformationStep.tsx`**: Eliminate the `subStep: 1 | 2 | 3` tab bar and `Part X of 3` progress tracker completely. Present **one calm vertical form**:
     1. **Upload at least 1 official document (Required):** Dual dropzones side-by-side (`PPB Licence` OR `Business Registration / CR12`) with clear thumbnail preview, file-type/size hint, replace button, and accessible upload progress/retry.
     2. **Optional regulatory & business details (Collapsed accordion by default, auto-expanded if draft already has values):** `"Add license number, superintendent & KRA PIN (optional — speeds up review)"`. Keeps `I am the Superintendent` 1-tap prefill, `FACILITY_TYPES`, `OWNERSHIP_TYPES`, and auto-uppercased `KRA PIN` right inside.
     3. **Applicant Authority Declaration (Required):** Clean highlighted checkbox directly above the single primary submit button (`Save & continue to payment` / `Save & return to review`) plus a quiet secondary `Save draft` action.

4. **Preserve Every Typed Input on Error & Add Non-Premature Inline Validation**
   - **`AccountStep.tsx`**: Bind `fullName` and `email` to controlled state (seeded from `state.values?.fullName` / `state.values?.email` fallback or preserved client state so React 19 form reset never wipes them!). Add inline `onBlur` validation for email and clear immediately on keystroke correction. Show a subtle password strength / min-length indicator on `PasswordField`. Keep custom slug collapsed behind `"Customize URL"`.
   - **Focus & Accessibility**: Tie field errors to `aria-invalid="true"` + `aria-describedby` pointing at the inline error span; move focus cleanly to the first invalid field on submit failure.

5. **Upgrade `EmailVerificationStep.tsx` Polling & Resend Resilience**
   - Upgrade fixed `2800ms` polling to gentle backoff (`2.5s → 4s → 7s → 12s`, capped at `12s`), pausing when `document.visibilityState !== "visible"` and checking immediately when tab regains focus.
   - Persist resend cooldown timestamp in `sessionStorage` keyed by `ownerEmail` so refreshing the tab doesn't unexpectedly reset/enable spam resends.
   - Add inline validation & value preservation to the `"Change email address"` inline form.
   - Keep `"I've verified my email"` manual check button calm and honest, showing last-checked status subtly (`"Checked just now"`).

6. **Upgrade `VerificationPaymentStep.tsx` & `FinalReviewStep.tsx`**
   - **`VerificationPaymentStep.tsx`**: Collapse the promo/waiver code input behind a Baymard-compliant `"Have a promo or waiver code?"` toggle link (do not distract 95% of applicants with an open promo box). Keep `PaymentStatusRefresh` visible on return, add backoff (`4s → 6s → 10s`), and keep the clear anti-double-charge reassurance.
   - **`FinalReviewStep.tsx`**: Replace `"Uploaded (Private R2) ✓"` with `"Uploaded securely"`. Replace `"Intake optional"` with `"Not provided"` (GOV.UK Check Answers convention). Pass `?from=review` (in addition to `pharmacyId`) on `Edit` links, add descriptive `aria-label`s (`"Edit pharmacy identity and premises"`), and display an honest summary of next step expectations (`"Reviewed within 1 business day; we'll email you immediately."`).

7. **Audit Remaining `journey/*` Steps (`AdminReviewStatusStep`, `PharmacySetupStep`, `ServiceActivationStep`, `ReadyToLaunchStep`)**
   - Remove any stray emojis or `cinematicAudio` calls, align step pills to `Step 4 of 5` / `Step 5 of 5`, ensure `"Private R2"` or internal terms never appear, and verify all forms preserve values on validation error.

---

## 5. Detailed Specifications for Wave 3

### 5.1 Wave 3 Agent: `ux-discovery-funnels`

**Scope:** `app/components/landing/HeroSearchBar.tsx`, `app/medicines/MedicinesDirectory.tsx`, `app/pharmacies/PharmacyDirectory.tsx`, `app/services/ServicesDirectory.tsx`, `app/locations/page.tsx`, `app/locations/[city]/page.tsx` (if present), `app/for-pharmacies/page.tsx`.

1. **`HeroSearchBar.tsx` — Instant `<400ms` Client-Side Typeahead (Baymard's 9 Autocomplete Rules)**
   - Keep the existing `<form action="/medicines" method="GET">` progressive-enhancement contract intact (works with JS disabled / Enter submit).
   - Add an accessible combobox (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`).
   - Cap suggestions at **6 on mobile / 8 on desktop**; **no internal scrollbars**.
   - **Bold the predictive completion portion** (not the already-typed prefix).
   - Visually separate **scope/category badges** (`Medicine`, `Generic ↔ Brand`, `Symptom`, `Service`, `Pharmacy`) from query text.
   - Highlight active item on hover and keyboard (`ArrowDown`/`ArrowUp` loops cleanly, copies active text into input for refinement; `Escape` dismisses; `Enter` navigates to selected suggestion or submits form).
   - Add visual depth (elevated surface + subtle border/shadow separating from hero imagery) and **≥44px** tap height per row on mobile.
   - Use brand↔generic synonym index from `public-server-ux` so typing `"Panadol"` instantly offers `Panadol · Paracetamol`, `"Brufen"` offers `Brufen · Ibuprofen`, etc.
   - Persist submitted query cleanly into `/medicines?q=...` so users can refine without retyping.

2. **`/locations` & Storefront Offline Resilience + Intent Continuity**
   - Consume the DB-offline-safe `local-discovery.ts` helper: when Postgres is offline, render a serene fallback card (`"Live pharmacy directory is temporarily offline"`) with clickable **Kenya Hub quick links** (linking to `/pharmacies?city=Nairobi`, etc.), `/medicines`, and `/how-do-you-feel` instead of crashing with HTTP 500.
   - Ensure every storefront CTA (`Order OTC`, `Request refill`, `Upload prescription`, `Book service`, `Book vaccination`) propagates `?pharmacy=<slug>&medicine=<slug>&service=<slug>&name=<displayName>` so downstream forms arrive prefilled (Tesler's Law).

3. **Directory Pages (`MedicinesDirectory`, `PharmacyDirectory`, `ServicesDirectory`, `/for-pharmacies`)**
   - Always retain active `?q=` / city / filter query in the input field (Baymard: 33–37% of sites wipe queries on results!).
   - Provide actionable **"No results"** states suggesting closest synonym matches, clearing one filter at a time, or jumping to `/prescription` / `/how-do-you-feel`.
   - On `/for-pharmacies`, pass truthful time expectation (`"~4 min application"`) and clean CTA into `/onboard` (plus optional `?name=` prefill if a user enters their pharmacy name).

### 5.2 Wave 3 Agent: `ux-clinical-funnels`

**Scope:** `app/components/payments/MpesaStkPanel.tsx`, `app/components/GuestOrderForm.tsx`, `app/components/RefillForm.tsx`, `app/prescription/PrescriptionFinder.tsx`, `app/components/ServiceBookingForm.tsx`, `app/components/VaccinationBookingForm.tsx`, `app/components/HowDoYouFeelStableClient.tsx` (verify exact paths before editing).

1. **`MpesaStkPanel.tsx` — Production-Grade Kenya STK Push UX**
   - Normalize input using `normalizeKenyaPhone()` (accepting `07XX`/`01XX`/`7XX`/`1XX`/`2547XX`/`+2547XX`), showing a live inline confirmation chip (`"Prompt will be sent to +254 712 345 678"`). Never reject leading `0` or `+254`!
   - Add concise phone-privacy microcopy underneath (`"Used only for this M-Pesa PIN prompt and receipt SMS."`).
   - When `phase === "waiting"`:
     - Show a **live 60-second countdown timer** with progress bar (`"Enter your M-Pesa PIN on your phone · 0:54 left"`).
     - Show compact **3-step guidance**: `1. Unlock your phone` → `2. Enter M-Pesa PIN` → `3. Keep this page open`.
     - Display clear anti-double-charge note (`"Do not send a second payment while this prompt is active."`).
     - Upgrade polling from fixed `3000ms` to **backoff** (`3s → 4s → 5s → 8s`), pausing when `document.visibilityState !== "visible"` and checking immediately on `focus`/`visibilitychange`.
     - **At 60 seconds** (without auto-retrying!), smoothly surface a **`"Didn't get the prompt? Retry"`** button and a **`"Use a different number"`** toggle — keeping `orderId`, cart, and entered phone intact!
   - Map all Daraja / IntaSend error codes via the shared Wave 2 mapper (`1032`, `1037`, `1019`, `1`, `1001`, `2001`, `500.001.1001`, `2006`), enforcing the `30s` cooldown countdown specifically on `500.001.1001` / `2006`.

2. **`GuestOrderForm.tsx` — Low-Friction Guest Checkout**
   - Preserve *all* non-password inputs across `useActionState` errors (use controlled state or `state.values` fallback).
   - Normalize phone via `normalizeKenyaPhone()` + show live preview + Baymard phone-purpose microcopy (`"For M-Pesa prompt & pickup/delivery updates — never shared for marketing"`).
   - Explicitly label required vs. optional fields (`(optional)` on email/notes/reason).
   - Keep `Pickup` vs. `Delivery` toggle unified at the fulfillment selector; preserve `+/-` quantity steppers; collapse optional notes/reason smoothly so mobile checkout feels effortless.
   - Keep account-creation nudge **non-blocking** (and prominently surface it *after* order confirmation rather than interrupting checkout, per Baymard's #1 checkout recommendation).
   - Respect `?medicine=` / `?name=` / `?pharmacy=` deep-link prefills.

3. **`RefillForm.tsx` & `PrescriptionFinder.tsx`**
   - Prefill pharmacy, medicine, and name from URL params (`?pharmacy=`, `?medicine=`, `?name=`).
   - Normalize phone via `normalizeKenyaPhone()` with live preview + purpose copy.
   - Retain all typed inputs on validation error; render inline field-level adaptive messages (`aria-invalid` + `aria-describedby`).
   - Provide clear upload status, file preview, size/format hint before upload, and 1-tap retry without resetting other form fields.

4. **`ServiceBookingForm.tsx`, `VaccinationBookingForm.tsx`, & `HowDoYouFeelStableClient.tsx`**
   - Prefill `?service=`, `?pharmacy=`, `?name=` automatically.
   - Apply `normalizeKenyaPhone()` + purpose hint + input preservation + non-premature inline validation (`onBlur` show / `onChange` clear).
   - In `HowDoYouFeelStableClient.tsx`, ensure every triage recommendation links forward with clean URL context (`?q=`, `?service=`, `?pharmacy=`) so patients never re-type what they just selected. Keep emergency/red-flag care warnings crystal clear and accessible.

### 5.3 Wave 3 Agent: `ux-auth-support-funnels`

**Scope:** `app/components/AuthForm.tsx`, `app/components/RegisterPanel.tsx`, `app/components/UnifiedAuthSurface.tsx`, `app/components/PasswordField.tsx`, careers & newsletter forms.

1. **Bulletproof `?next=` Return-Path Continuity**
   - Preserve sanitized internal `?next=` query param seamlessly when toggling between Sign In and Create Account, on Google OAuth sign-in, and through customer profile setup (consistent with `docs/USER_FLOWS.md`).
   - Display a subtle context chip when arriving with `?next=` (e.g., `"Sign in to continue to your prescription"` / `"Continue to checkout"`) so users know their intent wasn't lost.

2. **Input Preservation & Adaptive Validation**
   - Retain `email` and `fullName` on failed submit (`state.values` + controlled inputs); never echo password back from server.
   - Add non-premature `onBlur` email validation (adaptive message for missing `@` vs missing domain) that clears live as the user types.
   - In `PasswordField.tsx`, show calm, clear live requirements when `autoComplete="new-password"` (avoid showing strict creation rules on sign-in!).
   - In `AuthForm.tsx`, when CSRF bootstrap fails, offer an inline **Retry security check** button instead of instructing the user to manually refresh the whole browser tab (which risks wiping typed text).
   - Ensure Google OAuth and email/password forms maintain accessible keyboard order and `≥44px` tap targets on mobile.

3. **Support Forms (`careers`, `newsletter`)**
   - Apply `normalizeKenyaPhone()` (careers), preserve typed values on error, show inline field errors + clear success confirmations, and mark optional fields explicitly.

---

## 6. Preserved Contracts & Non-Regression Rules (Waves 2 & 3)

Every Wave 2 and Wave 3 agent **MUST** obey these strict boundaries:
1. **Security & Isolation**: Do NOT weaken CSRF checks, session checks, role guards, `withPlatformBypass` boundaries, tenant scoping, or safe internal `?next=` validation. Never echo passwords/tokens in `state.values`.
2. **Existing Test Contracts**: Keep these suites green (run targeted tests after edits):
   - `tests/pharmacy-onboarding-journey.test.ts`
   - `tests/pharmacy-onboarding-form-ux.test.ts`
   - `tests/pharmacy-onboarding-cinema.test.ts` (do not delete `CinematicAudio.ts` or cinema exports if asserted by this suite — remove only the calls from `journey/*` form components)
   - `tests/security-regressions.test.ts`
   - `tests/fuzzy-search.test.ts`
   - `tests/care-browsing-experience.test.ts`
   - `tests/seo-discovery.test.ts`
3. **Motion & Visual System**: Preserve Alabaster & Midnight Sapphire / Architectural Obsidian tokens, `lucide-react` iconography, and Lenis smooth-scroll `data-lenis-prevent*` attributes. Do **not** re-introduce emojis or audio beeps in transactional forms.
4. **Payment Safety**: Never mark an order paid on synchronous STK initiation; never auto-retry an STK push; preserve idempotency keys and `"do not pay again while confirming"` copy.
5. **No Database Schema Migrations**: All improvements in this report are achievable with pure frontend + server-action + service-layer UX refinements.

---

## 7. Verification & Acceptance Criteria Matrix

| Check | Concrete Pass Criteria |
| --- | --- |
| **Phone Normalization (`app/lib/phone.ts`)** | `0712345678`, `0110123456`, `712345678`, `254712345678`, `+254 712 345 678` all normalize to `+254712345678` / `254712345678`; invalid inputs return specific adaptive error codes; landlines allowed only when `allowLandline: true`. |
| **Zero Input Wipe** | Submitting invalid values on Account, Premises, Verification, Login, Register, Guest Order, Refill, Service Booking, Vaccination, Careers, and Newsletter keeps every non-secret field populated. |
| **Onboarding Simplicity** | Zero `subStep` tabs inside `PharmacyDetailsStep` and `VerificationInformationStep`; zero `cinematicAudio` calls inside `app/components/onboard/journey/*`; zero emojis inside onboarding banners/labels; zero `"Private R2"` text visible to users; consistent `Step X of 5` chapter numbering across all stages. |
| **Email & Payment Polling** | `EmailVerificationStep` and `PaymentStatusRefresh` pause when tab is hidden, resume immediately on focus, and use gentle backoff. `MpesaStkPanel` shows a live **60s countdown**, 3-step PIN instructions, Daraja-mapped failure copy, and surfaces a 1-tap Retry CTA after 60s without wiping state. |
| **Instant Discovery** | `HeroSearchBar` renders keyboard-navigable autocomplete in `<50ms` client-side (≤6 mobile / ≤8 desktop, bold predictive text, badge scope styling, zero scrollbars, ≥44px mobile tap rows, brand↔generic synonyms). |
| **DB-Offline Resilience** | With DB unavailable, `/locations` renders a clean offline state with Kenya hub links and returns HTTP 200 (or graceful UI fallback) with zero unhandled runtime crash. |
| **Context Continuity** | `?next=`, `?pharmacy=`, `?medicine=`, `?service=`, `?name=`, and `?q=` survive navigation through auth, discovery, storefronts, bookings, refills, and guest checkout. |
| **Build & Quality Gates** | `npm run lint` (0 errors), `npm run typecheck` (exit 0), unit/contract suites green, and Playwright desktop + mobile smoke verification confirming no layout regressions or clipped modals/dropdowns. |

---

## 8. Verification Results & Release Summary

**Release Status:** Verified & Ready for `main` (above `2748f77`)  
**Verification Date:** December 26, 2026

### 8.1 Automated Checks (#119 + Post-Polish)

| Gate | Result | Exact Summary |
| --- | --- | --- |
| `npm run lint` | **PASS** | Exit 0 (`513 problems`: `0 errors, 513 warnings`; `HeroSearchBar.tsx` & `PharmacyQuickStart.tsx` 0 errors / 0 warnings) |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** | Exit 0 (0 TypeScript errors) |
| 20 DB-free unit / journey / contract suites (#119) | **PASS** | **261/261 pass**, 0 fail, 0 cancelled, 0 skipped, 0 todo (`66 suites`, `9991.8ms`) |
| Post-#121 targeted 11-suite re-check | **PASS** | **172/172 pass**, 0 fail, 0 cancelled, 0 skipped, 0 todo (`43 suites`, `2107.0ms`) |
| Production Build (`npx prisma generate && npx next build --webpack`) | **PASS** | Exit 0 — Prisma Client `7.9.1`, **126/126 static pages** compiled cleanly (placeholder `DATABASE_URL`, no migrations or `.env.local`) |

### 8.2 Live Playwright Chromium Interactive UX Verification (#118 + #123)

- **`/` Instant Search Typeahead (`"pan"`):** Kenya brand↔generic matches (`Panadol` / `Generic: Paracetamol`, `Fever & pain relief`), `role="combobox"` / `listbox` / `option`, full `ArrowDown` / `Escape` keyboard nav, portaled to `document.body` (`position: fixed`, `z-index: 240`, `data-lenis-prevent`), unclipped on `1440×900` (desktop 8 options, scrollable portal clamping cleanly above viewport bottom) and `375×812` (mobile 6 options, zero clipping/scroll), crisp rounded capsule outer focus ring (`outlineStyle: "none"` on input), and option click navigates cleanly to `/medicines?q=Panadol%20Extra`.
- **`/for-pharmacies` `PharmacyQuickStart` → `/onboard?name=Afya%20Care`:** Live slug bridge renders `afyvia.gtss.software/p/afya-care` with crisp `#96c6fc` outer capsule focus ring (no inner outline cutting into the `Store` icon). `/onboard?name=Afya%20Care` returns HTTP 200 with prefilled `name` (`"Afya Care"`) and `slug` (`"afya-care"`), collapsed optional `legalName` disclosure, 0 `pageerror`, and 0 overflow.
- **`/locations` & `/locations/nairobi`:** HTTP 200 graceful Kenya hub fallback (8 hub links → `/pharmacies?city=...`, zero error boundary crash).
- **`/medicines` Filter Portal (`45400b8`):** Intact across `1440×900` and `375×812` (`parentElement === BODY`, `z-index: 261`, backdrop `z-index: 260`, `data-lenis-prevent`, unclipped, closes on `Escape` and backdrop click).
- **`/login?next=/onboard&email=test%40example.com` ↔ `/register?next=/onboard`:** Return-path context chip (*"Sign in to continue pharmacy onboarding"*), `email` prefill preserved across tab switches, `?next=/onboard` preserved across Google OAuth and Forgot Password links, single-line mobile tabs (`36px`).
- **9-Route Sweep** (`/refill?medicine=Amoxicillin`, `/prescription`, `/order`, `/vaccinations/book`, `/how-do-you-feel`, `/services`, `/pharmacies`, `/contact`, `/delivery`): **27/27 HTTP 200** across `1440×900`, `375×812`, and `320×568`; 0 `pageerror`; 0 horizontal overflow; all mobile inputs `≥16px`; `/refill?medicine=Amoxicillin` prefills `#prescription-names` cleanly.

### 8.3 Final Visual Polish (#121)

- **`app/components/landing/HeroSearchBar.tsx`:** Portaled the instant typeahead listbox to `document.body` (`z-index: 240`, `position: fixed`, `data-lenis-prevent`, viewport-clamped height/position) to eliminate clipping behind `.heroSection { overflow: hidden; isolation: isolate; }`, updated click-outside and `aria-controls` handling, and added crisp rounded capsule `focus-within` ring with `outline: none` on `#care-medicine`.
- **`app/for-pharmacies/PharmacyQuickStart.tsx`:** Suppressed unlayered `app/globals.css:2678` UA rectangular focus outline on the inner `<input>` and applied a crisp rounded outer capsule ring (`#96c6fc` on the dark Midnight Vault hero surface; `--border-focus` on light surface).

### 8.4 Strict Scope Integrity

- **0 edits** to `prisma/`, `app/api/`, `app/portal/`, `app/caregiver/`, `app/admin/`, `app/platform/`, `app/components/workspace/`, `app/components/admin/`, `app/components/portal/`, `app/components/caregiver/`, `next.config.*`, `tsconfig.*`, `proxy.*`, or `.env*`.
- `45400b8` medicine filter portal preserved intact (`app/components/listing/ListingChrome.tsx` `createPortal`).
- `next-env.d.ts` restored to clean committed state (dev-server route-type import change excluded).
- Zero untracked scratch, temp, screenshot, or `.env` files.

