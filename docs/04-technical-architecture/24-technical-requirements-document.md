# Technical Requirements Document (TRD) — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-TRD-024` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Repository** | `ontor-event-management` (`main`) |
| **Related Docs** | [TDD](./25-technical-design-document.md), [HLD](./26-high-level-design.md), [Technology Stack](./28-technology-stack-document.md), [Security Architecture](./32-security-architecture-document.md) |

---

## 1. Executive Summary & System Purpose

This Technical Requirements Document (TRD) translates the business, product, and UX specifications of **Ontor Event Management** (`ontorevents.com`) into verifiable engineering requirements. The platform serves as the full-stack digital storefront, interactive **Event Design Studio** (`#planner`), **Client Portal** (`/my`), and **Operations Admin Dashboard** (`/admin`) for a Banani, Dhaka-based full-service event management company covering Dhaka (22+ neighborhoods), Cox's Bazar, and the Sundarbans.

The current repository (`package.json` v`0.1.0`) contains a production-structured frontend scaffold built with **Next.js 15.2.4 (App Router)**, **React 19.0.0**, **TypeScript 5.8.2 (`strict: true`)**, **Tailwind CSS v4.0.14**, and **Lucide React 0.475.0**. This TRD defines the engineering requirements to evolve that scaffold into a full-stack, bilingual (`en`/`bn`), lead-to-booking production platform backed by **PostgreSQL + Prisma ORM**, **Auth.js v5**, **Zod**, **Resend**, **Cloudflare R2 / Cloudinary**, **WhatsApp Business**, and **Phase 2 Bangladesh payment gateways (SSLCommerz, bKash, Nagad)**.

---

## 2. Scope & Architectural Baseline

### 2.1 Existing Codebase Baseline (Verified)

| Layer | Current Implementation | Target Production Evolution |
| :--- | :--- | :--- |
| **Framework** | Next.js `15.2.4` App Router (`src/app/`) | Hybrid RSC + ISR + Route Handlers (`/api/v1/*`) + Server Actions |
| **UI & Styling** | React `19.0.0`, Tailwind CSS `4.0.14` (`@theme inline` in `src/app/globals.css`), `lucide-react` | Preserved design tokens (`#10243a`, `#d4b475`, `#176b68`, `#f7f5f0`), optimized `next/image` with CDN remote patterns |
| **Content & Catalog** | Static TypeScript arrays in `src/data/site.ts` (`OCCASIONS`, `SERVICES`, `VENUES`, `GALLERY_ITEMS`, `AREAS`) | PostgreSQL-backed catalog via Prisma with ISR caching and static seed fallback |
| **i18n** | Client-side `LocaleContext` (`localStorage["ontor-locale"]`) | SSR-safe cookie + URL query (`?lang=en|bn`) synced with `LocaleContext` for SEO `hreflang` and zero hydration flicker |
| **Lead Capture** | Client-only `EventPlanner` → `EnquiryModal` (local state only) | Validated `POST /api/v1/enquiries` → PostgreSQL persistence, reference code generation, Resend confirmation + coordinator alert |
| **Auth & Portals** | Placeholder form at `src/app/my/page.tsx` | Auth.js v5 HTTP-only cookie sessions with 4 RBAC roles (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`) powering `/my/*` and `/admin/*` |

### 2.2 Phased Delivery Boundaries

* **Phase 1 (MVP — Sprints 0–5):** Public bilingual site, Event Design Studio (`#planner`), database-backed Enquiry & Itemised BDT Quotation workflow, PDF quotation generation, Client Portal (`/my`), Admin Dashboard (`/admin`), offline advance payment verification ledger, guest/RSVP management, vendor applications, newsletter double opt-in.
* **Phase 2 (Growth — Sprints 6–8):** Online advance payment integration via **SSLCommerz** (cards, mobile wallets) + direct **bKash** & **Nagad** webhooks, WhatsApp Cloud API automated status notifications, client-coordinator in-portal messaging with file attachments, Google Places venue autocomplete.

---

## 3. Functional Technical Requirements

| Req ID | Domain | Requirement Specification | Verification Method |
| :--- | :--- | :--- | :--- |
| **TR-FUNC-01** | Public Storefront & Catalog | Serve Homepage (`/`), Services Hub (`/services`), 8 dynamic Service Detail pages (`/services/[slug]`), FAQ (`/faq`), and Legal pages (`/privacy-policy`, `/terms`, `/cookie-policy`) via Next.js Server Components with ISR (`revalidate = 3600`) and on-demand tag revalidation (`revalidateTag("catalog")`) upon Admin CMS updates. | Automated integration test + HTTP `Cache-Control` inspection |
| **TR-FUNC-02** | Bilingual Localization (`en`/`bn`) | Persist locale in an HTTP cookie (`ontor_locale`) and honor `?lang=en\|bn` query parameters in `middleware.ts`. Render correct `<html lang="en|bn">`, Bengali-legible typography, and `<link rel="alternate" hreflang="en|bn">` headers without hydration mismatch. | Playwright E2E test in both `en` and `bn` locales |
| **TR-FUNC-03** | Event Design Studio (`#planner`) | Support selection of 18+ occasions, guest count (`1–100000`, integer), preferred neighborhood (22 Dhaka areas + Cox's Bazar + Sundarbans + unlisted), real-time searchable directory of 48+ curated venues (with Google Maps deep link), BYO/recommendation fallbacks, and Transportation/Accommodation flags. Must pre-fill the Enquiry Modal and optionally save drafts for authenticated users. | Unit test (planner state machine) + E2E flow |
| **TR-FUNC-04** | Enquiry Capture & Persistence | Accept unauthenticated and authenticated submissions via `POST /api/v1/enquiries` validated by Zod. Persist structured planner payload + contact details, assign human-readable reference code (`OEM-YYYY-NNNN`), capture optional newsletter opt-in, and trigger async Resend emails (client receipt + Banani ops alert). | API integration test + DB row & Resend mock assertion |
| **TR-FUNC-05** | Itemised BDT Quotation Engine | Allow `COORDINATOR` / `ADMIN` staff in `/admin/quotations` to build multi-line itemised quotations in integer BDT (`paisa` avoided; whole BDT `INT`/`BIGINT`), supporting line categories (Venue, Stage & Decor, Catering, AV & Lighting, Photography, Transport, Accommodation, Coordination Fee), per-guest vs flat pricing, discounts, VAT/service charge calculation, expiry dates, and immutable version snapshots (`v1`, `v2`, …). | Unit tests covering 100% of calculation branches |
| **TR-FUNC-06** | PDF Quotation Generation | Render downloadable, brand-styled A4 PDF quotations (containing Ontor logo, Banani office details, quote number, validity date, BDT line-item table, booking/cancellation terms) via server-side PDF generator (`@react-pdf/renderer`), cached in Cloudflare R2 under signed URLs. | PDF byte-stream validation & visual snapshot check |
| **TR-FUNC-07** | Client Portal (`/my`) | Authenticated `CLIENT` users can view submitted enquiries, review & approve/request revisions on itemised quotations, view confirmed bookings & payment receipts, manage event guests & RSVP statuses (including CSV import/export and WhatsApp share links), and upload/download event files. | RBAC + E2E portal tests |
| **TR-FUNC-08** | Booking & Payment Ledger | Enforce non-binding venue disclaimer until booking confirmation. A `Booking` transitions to `CONFIRMED` only when a `Quotation` is `APPROVED` and an advance `Payment` is verified (`VERIFIED_OFFLINE` in Phase 1 via bank transfer/office receipt, or `CAPTURED` in Phase 2 via SSLCommerz/bKash/Nagad webhook). | State-machine & transaction integrity tests |
| **TR-FUNC-09** | Vendor Applications | Provide a structured submission endpoint (`POST /api/v1/vendors/apply`) and portal/admin review workflow for partner caterers, florists, AV crews, photographers, and transport operators, including portfolio file uploads to R2/Cloudinary. | API test + Admin approval E2E |
| **TR-FUNC-10** | Operations Admin Dashboard (`/admin`) | Provide role-gated modules for Lead Triage, Quotation Builder, Booking & Payment Ledger, Venue/Occasion/Service/Gallery CMS, Vendor Directory, Newsletter Subscribers, and immutable Audit Logs. | RBAC permission matrix tests across all 4 roles |

---

## 4. Non-Functional Technical Requirements

### 4.1 Performance & Core Web Vitals

| Req ID | Metric / Target | Threshold (Production — Dhaka 4G & Desktop) | Measurement Tool |
| :--- | :--- | :--- | :--- |
| **TR-PERF-01** | Largest Contentful Paint (LCP) | `<= 2.5 s` (p75 mobile 4G), `<= 1.5 s` (desktop) | Lighthouse CI + Vercel Speed Insights |
| **TR-PERF-02** | Interaction to Next Paint (INP) | `<= 200 ms` (p75) including venue search & gallery filter | Chrome UX / Playwright trace |
| **TR-PERF-03** | Cumulative Layout Shift (CLS) | `<= 0.05` across all public and portal routes | Lighthouse CI |
| **TR-PERF-04** | Time to First Byte (TTFB) | `<= 200 ms` (cached RSC/ISR), `<= 500 ms` (authenticated SSR) | k6 / Synthetic probes (Singapore/Mumbai edge) |
| **TR-PERF-05** | API Response Latency | `<= 300 ms` p95 for read endpoints; `<= 800 ms` p95 for write/transaction endpoints; `<= 3.0 s` p95 for PDF generation | OpenTelemetry / Sentry Performance |
| **TR-PERF-06** | Client JS Bundle Budget | `<= 160 KB` gzipped initial JS on Homepage (`/`), leveraging React Server Components for static sections | `@next/bundle-analyzer` in CI |

### 4.2 Scalability & Capacity Planning

| Req ID | Dimension | Phase 1 Baseline (Year 1) | Phase 2 Target (Year 2–3) | Scaling Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **TR-SCAL-01** | Monthly Visitors | 25,000 MAU | 150,000 MAU | Edge CDN caching + Next.js ISR |
| **TR-SCAL-02** | Peak Concurrency (Nov–Mar Wedding Season) | 250 concurrent users | 1,500 concurrent users | Serverless auto-scaling compute + PgBouncer/Neon connection pooling |
| **TR-SCAL-03** | Enquiries / Month | 500–1,500 | 5,000+ | Indexed PostgreSQL tables (`status`, `created_at`, `assigned_to_id`) |
| **TR-SCAL-04** | Guest List Rows / Booking | Up to 5,000 guests per corporate/wedding event | Up to 15,000 guests | Cursor-based pagination + batched `createMany` CSV ingestion |
| **TR-SCAL-05** | Media Storage | 50 GB (gallery, stage mockups, PDFs) | 500 GB | Cloudflare R2 / Cloudinary CDN with automatic AVIF/WebP transcoding |

### 4.3 Availability, Reliability & Disaster Recovery

| Req ID | Metric | Target | Implementation Control |
| :--- | :--- | :--- | :--- |
| **TR-REL-01** | Service Availability (SLA) | `99.9%` monthly uptime (`<= 43.8 min` downtime/month) | Multi-AZ managed PostgreSQL (Neon/Supabase) + Vercel/Cloudflare edge deployment |
| **TR-REL-02** | Recovery Point Objective (RPO) | `<= 15 minutes` | Continuous WAL archiving / Point-in-Time Recovery (PITR) on PostgreSQL |
| **TR-REL-03** | Recovery Time Objective (RTO) | `<= 2 hours` | Infrastructure-as-code config, automated daily logical `pg_dump` backups to encrypted R2 bucket, immutable git deployments |
| **TR-REL-04** | Graceful Degradation | Enquiry submission MUST NOT fail if Resend email or WhatsApp webhook times out | Transactional DB write first; notification dispatch via resilient retry queue / dead-letter logging |
| **TR-REL-05** | Idempotency | Duplicate form clicks or payment webhook replays MUST NOT create duplicate bookings/payments | `Idempotency-Key` header on mutation endpoints + unique DB constraints (`gateway_txn_id`, `quote_number`) |

### 4.4 Security & Privacy Requirements

| Req ID | Control Area | Technical Mandate |
| :--- | :--- | :--- |
| **TR-SEC-01** | Transport & Headers | TLS 1.3 enforced with HSTS (`max-age=63072000; includeSubDomains; preload`), strict Content-Security-Policy (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. |
| **TR-SEC-02** | Authentication | Auth.js v5 with Argon2id (or bcrypt cost >= 12) password hashing, HTTP-only `Secure` `SameSite=Lax` session cookies, brute-force lockout, signed single-use email verification and password reset tokens (TTL 30 min). |
| **TR-SEC-03** | Authorization (RBAC) | Server-side enforcement at both Next.js Middleware (`/my`, `/admin`) and Service Layer (`requireRole()` + resource ownership check `record.userId === session.user.id`). Zero client-only trust. |
| **TR-SEC-04** | Input Validation & Injection Defense | Strict Zod schemas on every API route and Server Action; Prisma parameterized queries exclusively (zero raw string-interpolated SQL); DOMPurify/React auto-escaping against XSS. |
| **TR-SEC-05** | Rate Limiting & Bot Mitigation | Sliding-window Redis/Upstash rate limits on `/api/v1/enquiries` (5 req/15 min/IP), `/api/v1/auth/*` (10 req/15 min/IP), and `/api/v1/newsletter` (5 req/hour/IP), plus Cloudflare Turnstile invisible challenge on public forms. |
| **TR-SEC-06** | PII & Auditability | Encrypt sensitive fields (payment verification notes, national/business IDs if collected) at rest (AES-256 via managed DB + application-level envelope encryption where needed). Log all admin mutations, quote approvals, and payment verifications to append-only `AuditLog`. |

### 4.5 Compatibility, Accessibility & Observability

* **TR-COMP-01 (Browsers):** Full support for latest 2 major versions of Chrome, Safari (macOS/iOS), Firefox, Edge, and Samsung Internet (critical for Bangladesh Android market share).
* **TR-COMP-02 (Responsive Viewports):** Seamless layouts from `360px` (budget Android smartphones) to `1440px+` desktop (`max-width: 1320px` container).
* **TR-A11Y-01 (WCAG 2.2 AA):** Semantic landmarks, keyboard-trapped accessible modals (`EnquiryModal`), minimum `4.5:1` text contrast, visible gold focus rings (`#b47c21`), and Unicode Bengali (`bn`) screen-reader support.
* **TR-OBS-01 (Structured Logging):** JSON logs with `requestId`, `userId`, `route`, `durationMs`, and `statusCode` (PII scrubbed).
* **TR-OBS-02 (Error & Uptime Monitoring):** Sentry SDK for client + server exceptions; external synthetic health checks polling `GET /api/v1/health` every 60 seconds.

---

## 5. Technical Constraints & Assumptions

1. **Currency Representation:** All monetary values are stored in **whole Bangladeshi Taka (BDT)** as `INTEGER` or `BIGINT` (`0` fractional paisa in event quotations) to eliminate IEEE-754 floating-point rounding drift.
2. **Timezone Convention:** All timestamps are persisted in PostgreSQL as `TIMESTAMPTZ` (UTC) and formatted on the UI in **`Asia/Dhaka` (`UTC+06:00`)** unless explicitly requested otherwise.
3. **Offline-First Phase 1 Payments:** Consistent with `src/data/site.ts` (`MAIN_FAQS`), Phase 1 captures manual bank transfer / Banani office advance payment proofs with Admin verification; Phase 2 introduces automated SSLCommerz / bKash / Nagad checkout without breaking the `Payment` schema.
4. **Windows & Unix Developer Parity:** All npm scripts, Prisma commands, and environment templates must run identically on Windows PowerShell 5.1+, macOS, and Linux CI runners.
5. **No WordPress Dependency:** Unlike the benchmarked competitor (`myeventbd.com` on WordPress/PHP), Ontor Event Management is built cleanly as a unified TypeScript monorepo on Next.js 15 App Router.

---

## 6. Requirements Traceability Summary

| TRD Group | Downstream Specifications | Verification Artifacts |
| :--- | :--- | :--- |
| `TR-FUNC-01..10` | [TDD](./25-technical-design-document.md), [LLD](./27-low-level-design.md), [API Spec](./31-api-specification.md), [Frontend Spec](../06-development/42-frontend-development-specification.md), [Backend Spec](../06-development/43-backend-development-specification.md) | Unit (Vitest), API Integration, Playwright E2E |
| `TR-PERF-01..06` | [HLD](./26-high-level-design.md), [Frontend Spec](../06-development/42-frontend-development-specification.md) | Lighthouse CI, k6 Load Test Report |
| `TR-SEC-01..06` | [Security Architecture](./32-security-architecture-document.md), [Data Dictionary](./30-data-dictionary.md) | OWASP ZAP / Security Audit, RBAC Test Suite |
| `TR-REL-01..05` | [HLD](./26-high-level-design.md), [Third-Party Integrations](./33-third-party-integration-document.md) | Failover Drill, Webhook Replay Tests |
