# UX Workflow Audit — All Roles, All Routes

Scope: every route in `app/` (164 pages across 40+ sections), evaluated per role.
Method: each workflow is scored against four questions —

1. **Orientation** — does the user always know where they are and what this screen wants from them?
2. **Goal clarity** — is the end state explicit (what happens after I tap)?
3. **Path length** — is this the shortest sensible path to the goal?
4. **Feedback** — does every action acknowledge, explain, and suggest the next step?

The journeys that needed the deepest work in this pass were **search and
ordering** (the front door for every role) plus **date entry and empty
states** in refill. Earlier passes already rebuilt the admin workspace,
portal shell, onboarding journey, caregiver console, and self-care triage.

---

## 1. Public / visitor (46 routes)

| Journey | Route(s) | Verdict & what this pass did |
| --- | --- | --- |
| Find a medicine by name or brand | `/medicines`, `/search`, `/p/*/medicines` | **Rewritten.** Kenya brand↔generic dictionary (Panadol→paracetamol, Brufen→ibuprofen, ~120 groups) + typo-tolerant ranking (exact > prefix > contains > subsequence > fuzzy). Search for "panadole", "amoxilin", or "brufeb" still lands. Zero-result screens now offer *Did you mean…*, a plain-language brand/generic explainer, and intent shortcuts. |
| Keyboard power use | all listing surfaces | New global `/` shortcut focuses the page's search box (collapsed bars auto-expand). `Esc` clears. |
| Re-run a past search | `/search` | New recent-searches chips (local, private, dismissible per item or all at once). |
| Understand why a result matched | `/search` | Matched text is highlighted in results; fuzzy matches are labelled "matched by close spelling" so users trust them. |
| Get an answer from FAQs | `/faq`, `/search#faq-…` | FAQ questions are now deep-linkable (`/faq#faq-<slug>`, auto-open + scroll), searchable with the same fuzzy engine, and FAQ answers surface inside `/search` results. |
| Order without an account | `/order`, `/p/*/order` | **Rewritten as a 5-step card flow**: fuzzy product picker cards (price + stock badge), −/+ quantity stepper clamped to live stock, reason chips instead of a dropdown, collect/deliver segmented control, live order summary on the submit button ("Reserve only — KES 240"). Server action and all field names unchanged. |
| Refill a recurring medicine | `/refill` | Pickup date can no longer be set in the past (`min=today`) and gains Today / Tomorrow one-tap chips. |
| Upload a prescription | `/prescription` | Finder flow retained; now entered from search intent shortcuts as well. |
| Self-triage a symptom | `/how-do-you-feel` | Existing rebuilt surface (previous pass) — unchanged. |
| Book a vaccination | `/vaccinations/book` | Existing 4-step stepper with live screening evaluation — verified sound this pass. |
| Choose a pharmacy | `/pharmacies`, `/pharmacies/[slug]` | Directory + intent navigation from previous passes; search page now deep-links here via intent chips. |
| Legal / info pages | `/about`, `/privacy`, `/terms`, `/contact`, `/careers`, `/delivery`, `/locations` | Content pages, verified reachable from footer; no changes needed. |

## 2. Patient portal (24 routes)

| Journey | Route(s) | Verdict |
| --- | --- | --- |
| "What do I do today?" | `/portal` | PortalShell + TodayStrip + dose reminders from earlier passes — sound. |
| Track my dose | `/portal/medications`, calendar views | Dose board + adherence tracker already rebuilt. |
| Order / refill as a signed-in user | `/portal/orders`, refills | Portal refill form + refill radar (predictive restock) exist; benefits automatically from the synonym-aware catalogue search now powering order placement. |
| Vaccination record | `/portal/vaccinations` | Existing view; reachable from booking success screen. |
| Caregiver handoff | `/caregiver` (9 routes) | Caregiver console rebuilt earlier (permissions, dose confirm, refill). |

## 3. Pharmacy staff / admin (60 routes)

| Journey | Route(s) | Verdict |
| --- | --- | --- |
| "What needs me right now?" | `/admin` | AdminToday + ContextualTaskSurface + CommandCenter (earlier passes) define a task-first cockpit. |
| Review a prescription | inbox + review cockpits | PrescriptionReviewCockpit with substitution modal — exists. |
| Refill queue | refill management views | RefillManagementView, radar, schedules tables — exist. |
| Counter sale / dispensing | dispensing register | Exists; guest order card flow now feeds it with clearer reason labels. |
| Stock + catalogue | inventory ops, medication forms | Exists; medication picker benefits from the same fuzzy client search used in the guest flow. |
| Storefront + growth | storefront customizer, campaigns, segments | Exists from previous passes. |

*Deliberately not re-touched this pass: the admin surface had the deepest
previous investment (workspace shell, command center, task surfaces). The
audit found no structural regressions; remaining gaps are cosmetic.*

## 4. Platform operator (25 routes)

| Journey | Route(s) | Verdict |
| --- | --- | --- |
| Verify a pharmacy | `/platform/pharmacies/[id]` | Verification checklist + decision forms exist. |
| Review submitted medication | `/platform/medications/review` | PlatformReviewFlow exists. |
| Billing / subscriptions / plans | `/platform/billing…` | Adaptive surfaces exist. |
| Security, audit, compliance | `/platform/security`, `/platform/audit` | Exist; verified reachable from PlatformNav. |

## 5. Pharmacy onboarding (3 routes + wizard)

`/onboard` journey: 10-step wizard + cinematic mode + verification dossier
from previous passes — verified intact.

---

## What this pass added, in one list

1. `app/lib/search/fuzzy.ts` — Levenshtein with early-exit, length-scaled typo budget, subsequence matching, quality ranking, did-you-mean, highlight ranges. 44 unit tests.
2. `app/lib/search/synonyms.ts` — Kenya brand↔generic dictionary (~120 groups), query expansion, haystack injection, `expandSearchTerms` for DB clauses.
3. `app/lib/search/catalog-search.ts` — shared ranking glue + recent searches + intent shortcuts + brand insights + FAQ anchors.
4. `app/components/SearchPanel.tsx` — fuzzy/synonym search, recent searches, did-you-mean, highlight, intent shortcuts, brand/generic education, FAQ deep links.
5. `app/components/FaqAccordion.tsx` — deep-linkable anchors, hash-open, fuzzy search, highlights.
6. `app/components/GuestOrderForm.tsx` — card-based 5-step order flow with stepper, chips, segmented pickup control, live totals.
7. `app/components/AppChrome.tsx` + `ListingChrome.tsx` — global `/` shortcut with auto-expanding search bars.
8. `app/medicines/MedicinesDirectory.tsx` — relevance (Best match) sort that auto-engages during search, did-you-mean empty state, brand education.
9. `app/lib/services/public-medication-visibility.ts` + `app/search/page.tsx` — server-side synonym-expanded inventory search (every consumer of the builder benefits: guest order search, medicines directory, local discovery, assist lookup).
10. `app/components/RefillForm.tsx` — no past pickup dates; Today/Tomorrow chips.

## Deliberate non-changes (risk management)

- All server actions, form field names, DB queries' safety filters
  (`active`, `publicListing`, verified pharmacy, active master) untouched —
  the synonym expansion only widens the *search text* OR clause.
- `tests/` suite extended, not replaced; the pre-existing
  `platform-foundation` DB test failure (missing `DATABASE_URL` in CI) is
  environmental, not a regression.
