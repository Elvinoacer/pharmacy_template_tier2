# Afyvia UX Audit — Compiled Findings (2026-12-16)

**REMEDIATION STATUS (2026-12-16): ALL ITEMS BELOW WERE ADDRESSED IN CODE.**
Cross-cutting X1–X15, public, portal, admin, and caregiver findings were fixed across 35+ files
(see `git status` for the full set). This document is retained as the audit record.

Sources: VLM audits of ~100 captured pages (public, portal, caregiver, admin, platform, auth), NN/g form & empty-state guidelines, patient-portal UX best practices research, DOM/text inspection.

## Cross-cutting (fix in shared components)

| ID | Finding | Surfaces | Fix |
| --- | --- | --- | --- |
| X1 | Two "Sign in" buttons on login page; one is an inert type=button (marketing panel) — clicks do nothing | login | Make marketing "Sign in" a link to the form or remove; keep one submit |
| X2 | Find-a-pharmacy path buried: no primary nav item; only small inline link on home | home, navbar | Add explicit "Find a pharmacy" destination in nav + home task card |
| X3 | Dead-end arrows/labels: "Find your next step →", "Care beyond the counter", "Prescription ↗" (x3 unlabeled) | home, medicines | Replace with verb+object labels |
| X4 | Empty states don't offer the next action (medicines "Nothing on the shelf", orders "No orders yet", caregiver checklist, admin inventory) | all | Standard empty state: what happened + why + primary CTA + secondary |
| X5 | Truncated nav/breadcrumb labels ("Medic…", "Messa…", "Ord… > Orders & purchase …") | portal, admin | Shorten labels / widen rail / use title attr |
| X6 | Background photos behind workspace content reduce contrast | admin inventory, portal pages, locations | Solid surface panels for data-heavy pages |
| X7 | Yellow/cream low-contrast licensing + trust text | footer, medicines | Darken to AA-compliant token |
| X8 | Jargon: "The shelf", "Seeded directory", "on the shelf", "0/0 doses", "Plan a visit" | medicines, platform, pharmacies, caregiver | Plain language pass |
| X9 | Duplicate/inconsistent category pills ("Digestive Health" vs "Digestive", "Allergy Treatments" vs "Allergy") | pharmacies, medicines | Single taxonomy source |
| X10 | Missing step indicators in multi-step flows (portal onboarding, /onboard wizard, admin setup) | onboarding | Add stepper/progress |
| X11 | "Use a different account" ambiguity (account switch vs logout) | portal onboarding | Clarify label + keep as secondary |
| X12 | No emergency/urgent-care guidance anywhere in the patient UI | portal, public | Small persistent "Emergencies: call 999 / Poison line" strip in portal + footer |
| X13 | Notifications are dead ends (no view action links) | portal messages | Row-level actions/links |
| X14 | Refill status contradictions ("Processing" + "137d overdue" on same card) | portal refills | One authoritative status; ETA when in queue |
| X15 | Two searches on home (nav + hero) with unclear scope | home | Label both; nav = "Search medicines & services" |

## Per-surface highlights

### Public
- home: B2B "Join as pharmacy" is strongest CTA on a patient page; hero card decorative with ↗ dead-end; task-card CTAs unlabeled arrows
- medicines: empty state dead-end; "Prescription" appears 3x unlabeled; filter pills cryptic ("All/No Rx" without labels); no result count context; eyebrow "THE SHELF"
- pharmacies: category pills duplicated; "6 on the shelf" jargon; "Nairobi, Nairobi" doubling; bare "Medicines | Call | WhatsApp" links
- refill: no dominant CTA; two parallel entry panels (photo vs name) with no guidance; breadcrumb says "Your care, connected" not the page
- prescription: hero dead-end card; step labels inconsistent with copy
- search: scope note appears before any pharmacy selected
- services: fake search input is actually filter chips; "Book · Ask the pharmacy" double-label CTAs
- vaccinations: no booking CTA above the fold
- locations: text cards without affordance; no "use my location"; low contrast over photo
- order: "VERIFIED" claim without detail; truncated cards
- health: article links dead-ends; review credentials unclear
- for-pharmacies / onboard: fake "3D cinema" chrome distracts; sticky CTA below fold; no stepper

### Portal
- dashboard: two competing top actions; placeholder card "Choose one option…" looks broken; buried unread message count; "Start with the task, not a pharmacy" is internal copy
- refills: contradictory states; no emergency guidance for lapsed meds
- prescriptions: 4 equal toolbar buttons, no dominant CTA
- orders: CTA disconnected from empty state; dead-end copy
- loyalty: no redeem CTA on coupon cards; clipped cards; duplicated tier info
- profile/preferences pages fine structurally; ensure consistent headers
- orders/new: page title is "localhost" (missing metadata)

### Admin
- dashboard: Premium banner leads over actual work queues; 3 competing paths to refill queue
- refills: 3 competing row controls (Review button + dropdown + Save); status shown 3x per row
- medications: list cut off below fold; 6 equal-weight header actions
- inventory: photo background; all-zero metrics page has no next step
- messages: search vs open-CRM compete; weak primary
- platform pharmacies: "View seeded directory" jargon; filter apply ambiguity; "Awaiting review" vs "SUBMITTED" terminology mismatch

### Caregiver
- dashboard: 4 equal task chips; empty dose checklist dead-end; "0/0" undefined stat

## Guidelines applied (research)
- NN/g: labels above fields, single-column forms, no secret validation rules, errors near fields preserving input, one dominant submit, no Reset buttons
- NN/g empty states: status + learning cue + direct pathway
- Patient portal UX: plain language, next-step highlighting, mobile touch targets ≥44px, consistent layout, dashboard summaries with actions
- Healthcare: visible licensing, emergency escalation, privacy notes near data collection
