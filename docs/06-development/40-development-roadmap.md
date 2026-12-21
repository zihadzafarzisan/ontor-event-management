# Development Roadmap — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DEV-040` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Approved for Execution |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Cadence** | 2-Week Sprints (`Sprint 0` – `Sprint 8`, 18 weeks total across Phase 1 MVP & Phase 2 Growth) |
| **Related Docs** | [TDD](../04-technical-architecture/25-technical-design-document.md), [Frontend Dev Spec](./42-frontend-development-specification.md), [Backend Dev Spec](./43-backend-development-specification.md), [Admin Dashboard Spec](./44-admin-dashboard-specification.md) |

---

## 1. Release Strategy Overview

The engineering delivery plan evolves the existing Next.js 15 frontend scaffold (`src/app`, `src/components`, `src/data/site.ts`) into a full-stack production platform in two major commercial releases:

* **Release 1.0 (Phase 1 MVP — Sprints 0–5, Weeks 1–12):** Production bilingual storefront, database-backed `#planner` & Enquiry workflow, itemised BDT Quotation Builder + PDF export, Auth.js v5 Client Portal (`/my`) with Guest/RSVP manager, Operations Admin Dashboard (`/admin`) with offline advance payment verification, Vendor applications, and SEO/Security launch readiness.
* **Release 2.0 (Phase 2 Growth — Sprints 6–8, Weeks 13–18):** Online BDT payment gateways (SSLCommerz, bKash, Nagad), WhatsApp Cloud API automated templates, client-coordinator messaging & file rooms, Google Places venue autocomplete, and advanced analytics dashboards.

```mermaid
flowchart LR
    S0["Sprint 0\nFoundation, DB & CI"] --> S1["Sprint 1\nCatalog, i18n SSR & Enquiry API"]
    S1 --> S2["Sprint 2\nAuth.js v5, RBAC & /my Portal Core"]
    S2 --> S3["Sprint 3\nQuote Engine, PDF & /admin Triage"]
    S3 --> S4["Sprint 4\nBookings, Offline Payments & Guests/RSVP"]
    S4 --> S5["Sprint 5\nCMS, Vendors, QA, Perf & Phase 1 Launch"]
    S5 --> S6["Sprint 6\nPhase 2: SSLCommerz / bKash / Nagad"]
    S6 --> S7["Sprint 7\nPhase 2: WhatsApp Cloud API & Messaging"]
    S7 --> S8["Sprint 8\nPhase 2: Places API, Analytics & Scale"]
```

---

## 2. Sprint-by-Sprint Breakdown (`Sprint 0` – `Sprint 8`)

### Sprint 0 (Weeks 1–2): Engineering Foundation, Prisma Schema & CI/CD

* **Goal:** Establish rock-solid database, linting, testing, and preview deployment infrastructure without breaking the existing scaffold.
* **Key Deliverables:**
  * Add `prisma`, `@prisma/client`, `zod`, `vitest`, `@playwright/test`, `prettier`, `husky`, `lint-staged` to `package.json`.
  * Author `prisma/schema.prisma` (all 14 core entities + Auth.js tables) and run initial migration on Neon/Supabase dev & staging.
  * Build idempotent `prisma/seed.ts` importing `OCCASIONS`, `SERVICES`, `VENUES`, and `GALLERY_ITEMS` from `src/data/site.ts` and expanding curated venues to 48+ records.
  * Configure GitHub Actions CI (`typecheck`, `lint`, `vitest`, `next build`), `.env.example`, Sentry base config, and `GET /api/v1/health`.
* **Exit Gate:** `npm run typecheck && npm run lint && npm run build` green in CI; fresh local DB seeds cleanly on Windows PowerShell & macOS/Linux.

### Sprint 1 (Weeks 3–4): SSR Bilingual Architecture, Live Catalog & Enquiry Pipeline

* **Goal:** Replace static-only enquiry preview with real PostgreSQL persistence, Turnstile anti-spam, and Resend bilingual notifications.
* **Key Deliverables:**
  * Upgrade `LocaleContext` + `src/middleware.ts` to SSR-safe `ontor_locale` cookie + `?lang=en|bn` support with `hreflang` metadata and zero hydration mismatch.
  * Refactor public pages (`/`, `/services`, `/services/[slug]`, `/faq`) to RSC + ISR reading from PostgreSQL catalog repositories; add `/privacy-policy`, `/terms`, `/cookie-policy`.
  * Implement `GET /api/v1/catalog`, `GET /api/v1/venues`, `POST /api/v1/enquiries`, and `POST /api/v1/newsletter/subscribe` + `/confirm`.
  * Wire `EventPlanner` (`PlannerDraft` structured payload) → `EnquiryModal` (React Hook Form + Zod + Turnstile + `Idempotency-Key`) → Resend bilingual receipt & Banani ops alert.
  * Configure Upstash Redis sliding-window rate limiters.
* **Exit Gate:** End-to-end `#planner` → `EnquiryModal` → PostgreSQL row + Resend email receipt verified by Playwright in both `en` and `bn`.

### Sprint 2 (Weeks 5–6): Auth.js v5, 4-Role RBAC & Client Portal (`/my`) Shell

* **Goal:** Replace the placeholder auth form at `src/app/my/page.tsx` with secure Auth.js v5 authentication and client self-service foundations.
* **Key Deliverables:**
  * Configure Auth.js v5 (`src/lib/auth/auth.ts`) with Prisma adapter, Credentials provider (Argon2id/bcrypt), HTTP-only cookies, and custom `role` / `isActive` session claims.
  * Implement `POST /api/v1/auth/register`, email verification, `forgot-password`, and `reset-password` flows with Resend templates.
  * Enforce Edge Middleware route protection (`/my/*`, `/admin/*`) and server-side `requireRole()` / `assertOwnerOrStaff()`.
  * Build `/my` authenticated dashboard: enquiry list with live status badges (`NEW`, `UNDER_REVIEW`, `QUOTED`, `CONVERTED`), auto-claiming guest enquiries by verified email, profile & locale settings.
* **Exit Gate:** Security tests confirm `CLIENT` cannot access `/admin/*` or another user's enquiry (`403`), and password reset tokens expire cleanly after 30 minutes.

### Sprint 3 (Weeks 7–8): Itemised BDT Quotation Engine, PDF Export & Admin Lead Triage

* **Goal:** Empower Dhaka coordinators to triage incoming leads and issue brand-styled, downloadable BDT quotations.
* **Key Deliverables:**
  * Build pure `QuoteCalculationEngine` (`src/lib/pricing/quote-engine.ts`) with 100% unit test coverage across `FIXED`, `PER_GUEST`, `PER_DAY`, discounts, service charge, VAT, and advance rounding.
  * Build `/admin` shell, `/admin/leads` triage board (status filter, coordinator assignment, internal notes), and `/admin/quotations` interactive Quote Builder with live BDT breakdown & versioning (`v1`, `v2`).
  * Implement `@react-pdf/renderer` A4 Quotation PDF template (supporting English & Bengali fonts) uploaded to private Cloudflare R2 and served via 15-min signed URLs (`GET /api/v1/quotations/:id/pdf`).
  * Implement Client Portal quotation viewer with **Approve Quotation** (`POST /api/v1/quotations/:id/approve`) and **Request Revision** actions.
* **Exit Gate:** Coordinator drafts → sends PDF quote → Client downloads PDF and approves → `Booking (PENDING_ADVANCE)` created atomically with `AuditLog`.

### Sprint 4 (Weeks 9–10): Booking Ledger, Offline Advance Verification & Guest/RSVP Manager

* **Goal:** Complete the Phase 1 commercial confirmation loop and flagship wedding/corporate guest management experience.
* **Key Deliverables:**
  * Build Cloudflare R2 presigned upload endpoint (`POST /api/v1/uploads/presign`) with MIME/size validation.
  * Implement Phase 1 offline payment submission (`POST /api/v1/bookings/:id/payments/offline` for bank transfer slip / Banani office receipt) and Admin verification (`PATCH /api/v1/payments/:id/verify`) that transitions `Booking` to `CONFIRMED` + generates BDT Receipt PDF.
  * Build `/my/bookings/[id]/guests` Guest & RSVP Manager: add/edit guest, bulk CSV import (up to 2,000 rows), table assignments, dietary notes, WhatsApp invite share links, and public token-based RSVP page (`/rsvp/[token]`).
  * Build `/admin/bookings` operational calendar & payment verification queue.
* **Exit Gate:** Full lead-to-confirmed-booking lifecycle + 500-row CSV guest import verified with zero transaction inconsistencies.

### Sprint 5 (Weeks 11–12): Admin CMS, Vendor Portal, Hardening & Phase 1 Production Launch

* **Goal:** Enable non-technical Operations staff to manage catalog content and pass all QA, SEO, accessibility, and security launch gates.
* **Key Deliverables:**
  * Build `/admin/cms` modules for Venues, Services, Occasions, and Gallery (with Cloudinary/R2 uploads and `revalidateTag` instant cache updates).
  * Build Vendor Partnership application page (`/vendors/apply`) + `/admin/vendors` vetting workflow, Newsletter subscriber list, and `/admin/audit-logs` + `/admin/users` (`SUPER_ADMIN`).
  * Replace placeholder gallery gradients with optimized `next/image` assets, add JSON-LD (`LocalBusiness`, `WebSite`, `FAQPage`), `sitemap.xml`, `robots.txt`, and `public/llms.txt`.
  * Execute Lighthouse CI (`LCP <= 2.5s`, `CLS <= 0.05`), WCAG 2.2 AA audit, OWASP security review, and production cutover to `ontorevents.com`.
* **Exit Gate:** Phase 1 Go-Live Sign-off with `0` Critical/High defects and live synthetic health monitoring active.

### Sprint 6 (Weeks 13–14): Phase 2 — Online BDT Payments (SSLCommerz, bKash, Nagad)

* **Goal:** Add automated online advance and balance payments alongside the existing offline bank/office flow.
* **Key Deliverables:**
  * Implement `PaymentGateway` adapter layer for **SSLCommerz** (Visa/Mastercard/MFS), direct **bKash Tokenized Checkout**, and **Nagad**.
  * Build `POST /api/v1/bookings/:id/payments/initiate` and idempotent server-to-server webhook handlers (`POST /api/v1/webhooks/payments/:provider`) with mandatory validation API calls.
  * Update `/my/bookings/[id]` with "Pay Advance Online" UI + live settlement polling and automated BDT payment receipt emails.
* **Exit Gate:** Sandbox end-to-end tests pass for successful payment, failed payment, cancelled checkout, duplicate webhook replay, and amount-mismatch rejection.

### Sprint 7 (Weeks 15–16): Phase 2 — WhatsApp Cloud API & Client-Coordinator Messaging

* **Goal:** Automate proactive WhatsApp updates and centralize event discussions inside `/my` and `/admin`.
* **Key Deliverables:**
  * Integrate Meta WhatsApp Cloud API v21.0 with approved `en`/`bn` templates (`quotation_ready`, `booking_confirmed`, `guest_rsvp_invite`).
  * Add in-portal threaded messaging (`BookingMessage` table) and shared stage-mockup / floor-plan file room per booking.
  * Add scheduled cron job for quotation expiry notifications (48h before `validUntil`) and post-event feedback survey triggers.
* **Exit Gate:** Automated WhatsApp notifications deliver with < 2% failure rate and fall back gracefully to Resend email.

### Sprint 8 (Weeks 17–18): Phase 2 — Google Places, Executive Analytics & Scale Optimization

* **Goal:** Enhance venue discovery and give leadership real-time visibility into seasonal revenue and conversion metrics.
* **Key Deliverables:**
  * Integrate Google Places Autocomplete (Bangladesh-restricted) for custom/unlisted venues in `#planner`.
  * Build `/admin/analytics` dashboard: funnel conversion (`#planner` → Enquiry → Quote → Confirmed Booking), average BDT ticket size by occasion, coordinator response SLA, and peak-season capacity heatmap.
  * Execute k6 load test simulating 1,500 concurrent peak-season users; tune PostgreSQL indexes and Edge caching rules.
* **Exit Gate:** Phase 2 production release meets `p95 API <= 300ms` under peak-season load simulation.
