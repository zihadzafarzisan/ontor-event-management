# Software Test Plan (STP) — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-047` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Approved for Execution |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & Engineering Lead, Ontor Event Management Bangladesh |
| **Target System** | Ontor Event Management Web Platform (Next.js 15, TypeScript, Tailwind CSS v4, PostgreSQL/Prisma, Auth.js) |

---

## 1. Purpose & Objectives

This Software Test Plan (STP) defines the quality assurance strategy, test pyramid, tooling, environments, entry/exit criteria, and release gates for the **Ontor Event Management** web platform.

Primary objectives:
1. Verify end-to-end reliability of the lead-generation conversion funnel (**Event Design Studio → Pre-filled Enquiry Modal → PostgreSQL persistence → Email/WhatsApp notification → Itemised BDT Quotation**).
2. Guarantee complete bilingual parity (**English `en` / Bengali `bn`**) across public marketing pages, interactive widgets, transactional notifications, and authenticated workspaces.
3. Enforce strict authentication and Role-Based Access Control (RBAC) across the **Client Portal (`/my`)** (quotations, menus, guest/RSVP lists, vendor applications) and **Admin Dashboard (`/admin`)**.
4. Validate performance, security, accessibility (WCAG 2.2 AA), and cross-device compatibility for Dhaka and Bangladesh users on mobile 4G networks and desktop browsers.

---

## 2. Scope of Testing

### 2.1 In-Scope Modules

| Module | Routes / Components | Primary Risk Focus |
| :--- | :--- | :--- |
| **Public Marketing & Discovery** | `/`, `/services`, `/services/[slug]`, `/faq`, `#events`, `#gallery` | SEO metadata, bilingual rendering, image optimization, gallery filters |
| **Event Design Studio (`#planner`)** | `EventPlanner.tsx`, `AREAS`, `VENUES`, `OCCASIONS` | Guest bounds (`1–100000`), venue search/filter accuracy, pre-fill state transfer |
| **Enquiry & Quote Modal** | `EnquiryModal.tsx`, `POST /api/enquiries` | Validation (Zod), BDT budget step (`1000`), rate limiting, spam protection, persistence |
| **Bilingual Localization** | `LocaleContext.tsx`, `ontor-locale` storage, `en`/`bn` dictionaries | Untranslated strings, Bengali conjunct glyph wrapping, `<html lang>` sync |
| **Client Portal (`/my`)** | `/my`, `/my/enquiries`, `/my/quotes`, `/my/guests`, `/my/vendors` | Auth.js session integrity, IDOR isolation, RSVP/guest PII protection |
| **Admin Dashboard (`/admin`)** | `/admin`, `/admin/enquiries`, `/admin/quotes`, `/admin/venues`, `/admin/bookings` | RBAC enforcement (`ADMIN`, `COORDINATOR`, `FINANCE`), BDT quote math, audit logs |
| **Compliance & Consent UI** | `FloatingUI.tsx`, cookie banner (`ontor-cookie-choice`), legal pages | Non-reservation disclaimer visibility, analytics opt-in enforcement |
| **Phase 2 Payment Readiness** | Booking payment status ledger; future SSLCommerz/bKash/Nagad webhooks | Idempotency, webhook signature verification, offline vs online reconciliation |

### 2.2 Out-of-Scope (Phase 1)
* Live third-party payment settlements via SSLCommerz, bKash, or Nagad (deferred to Phase 2; Phase 1 validates offline advance payment recording and status transitions only).
* Native iOS/Android mobile apps (web responsive and PWA shell only).
* Third-party internal infrastructure of Google Maps or WhatsApp servers (tested only up to outbound URL formatting and `rel="noopener noreferrer"` handoff).

---

## 3. Test Pyramid & Automation Strategy

Ontor Event Management follows a risk-weighted, four-tier test pyramid integrated into GitHub Actions CI/CD.

```mermaid
flowchart TB
    L4["Manual Exploratory, UAT & Pen-Test<br/>(5% — Business sign-off, Bengali UX, Edge cases)"]
    L3["Playwright E2E, Visual & Axe A11y<br/>(15% — Critical user journeys, EN/BN, /my & /admin)"]
    L2["API Integration & Security Tests<br/>(30% — Route Handlers, Prisma + Test Postgres, RBAC, Zod)"]
    L1["Vitest Unit & Component Tests<br/>(50% — BDT calculations, filters, schema validators, UI logic)"]
    L1 --> L2 --> L3 --> L4
```

| Test Layer | Tooling | Target Coverage / Threshold | Trigger Cadence |
| :--- | :--- | :--- | :--- |
| **Static Analysis** | TypeScript (`tsc --noEmit`), ESLint (`next lint`) | 0 type errors, 0 ESLint errors | Every push & PR |
| **Unit & Component** | Vitest + React Testing Library + `@testing-library/user-event` | >= 80% line coverage on `src/lib/**` and `src/components/**`; 100% on BDT quotation/cancellation math | Every push & PR |
| **API Integration** | Vitest + Supertest/Next test harness + ephemeral PostgreSQL container (Prisma migrate + seed) | 100% of `/api/**` endpoints (happy path, 400 validation, 401/403 RBAC, 429 rate limit) | Every PR & `main` merge |
| **End-to-End (E2E)** | Playwright (Chromium, WebKit, Mobile Chrome 390×844) | 100% of P0/P1 user journeys (`TC-01`–`TC-35` automated subset) | PR to `main` & nightly staging |
| **Accessibility** | `@axe-core/playwright` + manual NVDA/VoiceOver pass | 0 Critical / 0 Serious WCAG 2.2 AA violations | Every PR & pre-release |
| **Performance & Load** | Lighthouse CI + k6 load scripts | LCP <= 2.5s, INP <= 200ms, CLS <= 0.1, API p95 < 400ms | Pre-release & weekly staging |
| **Security Verification** | OWASP ZAP baseline scan, `npm audit`, Auth/IDOR test suite | 0 Critical/High CVEs; 0 broken access control findings | Pre-release & monthly |

---

## 4. Test Environments & Data Management

| Environment | URL / Runtime | Database | External Integrations | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Local Dev** | `http://localhost:3000` (Node 22) | Local Docker PostgreSQL 16 | Mocked email (Mailpit / console) | Developer unit & integration runs |
| **CI Ephemeral** | GitHub Actions Ubuntu Runner | Service container PostgreSQL 16 | Mocked Resend & R2 storage | Automated PR quality gate |
| **Staging** | `https://staging.ontorevents.com` (Vercel `sin1`) | Isolated Managed Postgres (seeded) | Resend sandbox, staging R2 bucket | Full E2E, k6 load, UAT, security scans |
| **Production** | `https://ontorevents.com` (Vercel `sin1`) | Production Managed Postgres | Live Resend, WhatsApp deep-links | Post-deploy read-only smoke checks only |

### 4.1 Seeded Test Accounts & Fixtures
All staging and CI runs use deterministic Prisma seed data (`prisma/seed.test.ts`):
* `client.test@ontorevents.com` (Role: `CLIENT`) — owns 2 enquiries, 1 active BDT quotation, 25 sample guest RSVPs.
* `client.other@ontorevents.com` (Role: `CLIENT`) — used exclusively for negative IDOR / cross-tenant isolation tests.
* `coordinator.test@ontorevents.com` (Role: `COORDINATOR`) — manages assigned enquiries, quotations, and venue catalog.
* `admin.test@ontorevents.com` (Role: `ADMIN`) — full access to `/admin`, user role management, and payment ledger.
* `vendor.test@ontorevents.com` (Role: `VENDOR_APPLICANT`) — vendor onboarding submission fixture.
* **PII Rule:** Production customer phone numbers, guest lists, and WhatsApp contacts must **never** be copied into staging or local databases.

---

## 5. Specialized Testing Approaches

### 5.1 Bilingual Localization Testing (`en` / `bn`)
* Verify every route and modal renders cleanly in both English and Bengali without text overflow, clipped buttons, or hydration mismatch warnings.
* Validate Unicode NFC normalization and Bengali conjunct rendering (`যুক্তবর্ণ`, e.g., `বৈশাখ`, `অংশগ্রহণকারী`, `ব্যবস্থাপনা`) across Windows, macOS, Android, and iOS system fonts.
* Confirm `ontor-locale` persistence across page reloads and navigation between `/`, `/services/[slug]`, `/faq`, and `/my`.

### 5.2 Business Logic & Financial Calculation Testing
* Verify itemised BDT quotation calculations: line-item subtotal, optional VAT/service charge computation, discount caps, advance payment tier calculation (e.g., 30%–50%), remaining balance, and quotation expiry enforcement (`validUntil < now()` blocks one-click approval).
* Validate 30-day cancellation refund tier math and third-party non-refundable pass-through deductions.

### 5.3 Non-Reservation & Compliance Verification
* Confirm the non-reservation venue disclaimer (*"Venue preferences are not reservations; bookings require team review and an approved advance payment."*) appears in the homepage notice strip, below the Event Design Studio CTA, and on generated quotation PDFs/emails.

---

## 6. Entry & Exit Criteria

### 6.1 Entry Criteria (Start of System / Release QA)
1. Feature branch builds cleanly (`npm run typecheck`, `npm run lint`, `npm run build` exit 0).
2. All unit and API integration tests pass in CI with >= 80% coverage on changed modules.
3. Database migrations (`prisma migrate deploy`) succeed cleanly on a fresh staging database and on a backup snapshot of the previous schema.
4. Staging deployment is reachable over HTTPS with valid TLS 1.3 certificate and seeded test accounts.

### 6.2 Exit Criteria (Go/No-Go Release Gate)
1. **100%** of P0 (Critical) and P1 (High) test cases in `48-test-cases-test-scenarios.md` executed and **Passed**.
2. **0** open Sev-1 (Critical) or Sev-2 (High) defects; all Sev-3 (Medium) defects either resolved or have a documented owner and target sprint.
3. **0** Critical or Serious axe-core accessibility violations across key routes (`/`, `/services`, `/services/wedding-event-management`, `/faq`, `/my`).
4. Lighthouse mobile score meets targets (Performance >= 85, Accessibility >= 95, Best Practices >= 95, SEO >= 95) and k6 load test passes p95 latency and error-rate thresholds.
5. Security checklist (`51-security-testing-report.md`) verified with 0 unresolved OWASP high-risk findings.
6. Business stakeholder UAT sign-off (`54-user-acceptance-testing.md`) recorded in writing.

### 6.3 Suspension & Resumption Criteria
* **Suspend Testing:** Staging deployment fails smoke check (`/api/health` non-200), database schema drift causes widespread 500 errors, or Auth.js login fails completely.
* **Resume Testing:** Root cause fixed, redeployed to staging, and automated smoke suite passes 100%.

---

## 7. Roles, Responsibilities & Schedule

| Role | Responsibility |
| :--- | :--- |
| **QA Lead** | Maintains STP, executes E2E/regression/a11y/security verification, gates releases, compiles defect metrics |
| **Full-Stack Engineers** | Author Vitest unit & API integration tests alongside features, fix triaged defects within SLA |
| **Product / Operations Lead (Dhaka)** | Reviews Bengali copy accuracy, executes UAT scenarios (`54-user-acceptance-testing.md`), approves Go-Live |
| **DevOps / Release Owner** | Maintains CI runners, staging environment, k6 load harness, and rollback readiness |

### Execution Cadence per Release
* **Day 1–2 (Feature Freeze):** Automated CI regression + full cross-browser/device matrix pass.
* **Day 3:** Security verification, WCAG 2.2 AA audit, and k6 performance run on staging.
* **Day 4:** Bug fix verification, regression re-run, and Business UAT sign-off.
* **Day 5 (Launch Window, BST UTC+6 off-peak):** Production deployment + 15-minute read-only smoke verification.

---

## 8. Deliverables & Related Documents

* [48-test-cases-test-scenarios.md](./48-test-cases-test-scenarios.md) — Detailed test cases `TC-01` through `TC-35`
* [49-browser-device-compatibility-report.md](./49-browser-device-compatibility-report.md) — Browser & mobile viewport matrix
* [50-performance-testing-report.md](./50-performance-testing-report.md) — Core Web Vitals, Lighthouse & k6 load plan
* [51-security-testing-report.md](./51-security-testing-report.md) — OWASP, Auth, RBAC & rate-limit matrix
* [52-accessibility-testing-report.md](./52-accessibility-testing-report.md) — WCAG 2.2 AA & Bengali typography audit
* [53-bug-defect-tracking-report.md](./53-bug-defect-tracking-report.md) — Severity/Priority SLA & defect workflow
* [54-user-acceptance-testing.md](./54-user-acceptance-testing.md) — Stakeholder UAT sign-off protocol
