# Bug & Defect Tracking Report — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-053` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Active QA Governance Process |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & Engineering Lead, Ontor Event Management Bangladesh |
| **Tracking Tool** | GitHub Issues (Labels: `bug`, `sev-1`..`sev-4`, `p0`..`p3`, `qa-verified`, `i18n-bn`, `security`, `a11y`) |

---

## 1. Purpose

This document establishes the defect severity classification, resolution SLAs, triage cadence, lifecycle workflow, and defect log template for Ontor Event Management so every functional, visual, bilingual, security, and performance issue is tracked transparently from discovery to verified closure.

---

## 2. Severity & Priority SLA Matrix

| Severity | Label | Definition & Ontor Business Impact | Examples | Triage SLA | Fix & Verify SLA | Release Impact |
| :---: | :---: | :--- | :--- | :---: | :---: | :--- |
| **Sev-1** | `sev-1: critical` | System outage, data loss, security breach, or complete failure of a core revenue/auth flow with no workaround. | Enquiry form returns 500; Auth.js login broken; IDOR exposing another client's guest list; wrong BDT quotation total. | **1 hour** (BST business hours) / Immediate on-call if Prod | **4–8 hours** | **Hard Release Blocker** |
| **Sev-2** | `sev-2: high` | Major feature degraded or broken for a significant user segment; awkward workaround exists. | Venue search fails on iOS Safari; Bengali toggle fails on `/services`; `/admin` quote email fails to dispatch; WCAG A blocker. | **4 hours** | **1–2 business days** | **Release Blocker** (requires Lead waiver only if non-critical) |
| **Sev-3** | `sev-3: medium` | Moderate UI, localization, validation, or non-critical workflow defect; core task still completable. | Cookie toast overlaps WhatsApp FAB on `360px` screen (`COMPAT-01`); iOS input zoom (`COMPAT-02`); missing Bengali translation on 1 FAQ. | **1 business day** | **Next Sprint (<= 5 business days)** | Allowed with documented owner & milestone |
| **Sev-4** | `sev-4: low` | Cosmetic polish, minor spacing, typo, or non-blocking enhancement. | Subtle icon misalignment, non-critical console warning in dev mode, minor hover state tweak. | **2 business days** | **Backlog / Best Effort** | Non-blocking |

### Priority vs Severity Rule
* **Severity** reflects technical/user impact (`Sev-1`–`Sev-4`).
* **Priority** (`P0`–`P3`) reflects business urgency. Example: A typo in the homepage hero headline or wrong Banani office phone number is technically `Sev-4` (text) but elevated to **`P0`** before a major Dhaka wedding campaign launch.

---

## 3. Defect Lifecycle Workflow

```mermaid
stateDiagram-v2
    [*] --> New: QA / User reports bug
    New --> Triaged: QA + Eng assign Sev/Priority & Owner
    New --> Duplicate_or_Invalid: Cannot reproduce / Duplicate / By design
    Triaged --> In_Progress: Developer branches & fixes
    In_Progress --> Ready_for_QA: PR merged & deployed to Staging
    Ready_for_QA --> Verified_Closed: QA verifies fix + regression test added
    Ready_for_QA --> Reopened: Verification fails or regression found
    Reopened --> In_Progress: Developer re-investigates
    Verified_Closed --> [*]
    Duplicate_or_Invalid --> [*]
```

### Mandatory Closure Rules
1. **No Self-Closure:** The developer who authored the fix cannot mark a `Sev-1` or `Sev-2` bug as `Verified Closed`; QA Lead (or peer verifier) must confirm on Staging.
2. **Regression Test Requirement:** Every `Sev-1` and `Sev-2` bug fix must include an accompanying automated Vitest or Playwright regression test preventing recurrence.
3. **Root Cause Tagging:** At closure, tag the root cause (`rc:frontend`, `rc:backend`, `rc:db-migration`, `rc:i18n`, `rc:infra`, `rc:requirements`) to feed retrospective metrics.

---

## 4. Triage Rules & Cadence

* **Daily Triage (10:30 AM BST, Sun–Thu):** QA Lead and Engineering Lead review all `New` defects created in the past 24 hours, assign severity/owner, and unblock `Reopened` tickets.
* **Pre-Release Freeze Triage (48h before deploy):** Zero `Sev-1` / `Sev-2` open defects allowed; review all `Sev-3` items for defer-vs-fix decision with Product/Operations Lead.
* **Production Hotfix Escalation:** Any production `Sev-1` triggers the incident runbook (`72-monitoring-incident-response-plan.md`) and rollback assessment (`68-rollback-plan.md`).

---

## 5. Standard Defect Report Template

Use this exact structure when logging a defect in GitHub Issues:

```markdown
### Bug Summary
[Module] Concise description of the unexpected behavior

### Metadata
- **Defect ID:** BUG-XXX
- **Severity / Priority:** Sev-2 (High) / P1
- **Environment:** Staging (`https://staging.ontorevents.com`) / Build SHA `xxxxxxx`
- **Locale:** `en` / `bn`
- **Device & Browser:** Android 14 · Chrome 131 (`390×844`)
- **Test Case Ref:** TC-08

### Steps to Reproduce
1. Navigate to `/#planner` and switch locale to `bn`.
2. Select Event type `"বিয়ে ও রিসেপশন"`, Guests `400`, Venue `"Sheraton Dhaka"`.
3. Click `"আমার পরিকল্পনা পাঠিয়ে ফ্রি কোটেশন নিন"`.

### Expected Result
Enquiry modal opens with pre-filled event type, guests `400`, and venue preference cleanly readable in Bengali.

### Actual Result
[Exact observed failure, HTTP status code, or UI clipping]

### Evidence
- Screenshot / Playwright trace link
- Console / Network error snippet (redacted of PII)
```

---

## 6. Baseline Defect Log (v0.1.0 Pre-Integration Audit — 2026-12-22)

Initial findings recorded from static, accessibility, security, and compatibility reviews of the v0.1.0 Next.js scaffold:

| Defect ID | Title | Module | Sev | Priority | Source Ref | Owner | Status | Target Fix |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| **BUG-001** | `<html lang>` attribute does not update to `"bn"` when switching to Bengali | i18n / A11y | Sev-2 | P1 | `A11Y-01` | Frontend | Open | Sprint 1 |
| **BUG-002** | Form `<label>` elements lack `htmlFor`/`id` bindings across Planner, Modal & `/my` | A11y | Sev-2 | P1 | `A11Y-02` | Frontend | Open | Sprint 1 |
| **BUG-003** | `EnquiryModal` missing `Escape` close handler, focus trap & trigger focus return | A11y / UX | Sev-2 | P1 | `A11Y-03` | Frontend | Open | Sprint 1 |
| **BUG-004** | Venue accordion trigger missing `aria-expanded` & `aria-controls` | A11y | Sev-3 | P2 | `A11Y-04` | Frontend | Open | Sprint 1 |
| **BUG-005** | Cookie consent toast crowds bottom-right WhatsApp FAB on `360px` viewports | Responsive UI | Sev-3 | P2 | `COMPAT-01` | Frontend | Open | Sprint 1 |
| **BUG-006** | `14px` (`text-sm`) modal/planner inputs trigger auto-zoom on iOS Safari | Mobile Safari | Sev-3 | P2 | `COMPAT-02` | Frontend | Open | Sprint 1 |
| **BUG-007** | Unguarded `window.localStorage` access may throw in strict private WebViews | Resilience | Sev-4 | P3 | `COMPAT-03` | Frontend | Open | Sprint 1 |
| **BUG-008** | Placeholder phone `+880 1700-000000` must be replaced with live Dhaka number before launch | Content / Config | Sev-2 | P0 | `SEC-F04` | Operations | Open | Pre-Launch |

---

## 7. QA Health Metrics (Tracked Per Release)

| Metric | Target | Formula |
| :--- | :---: | :--- |
| **Defect Escape Rate (Production)** | `< 2%` (0 Sev-1) | `(Prod Defects / Total Release Defects) × 100` |
| **Fix Reopen Rate** | `< 10%` | `(Reopened Defects / Total Verified Defects) × 100` |
| **Mean Time to Resolve (MTTR) Sev-1** | `<= 6 hours` | Average elapsed hours from `New` to `Verified Closed` |
| **Automated Regression Coverage of Closed Sev-1/2** | `100%` | Closed Sev-1/2 issues linked to a Vitest/Playwright test |
