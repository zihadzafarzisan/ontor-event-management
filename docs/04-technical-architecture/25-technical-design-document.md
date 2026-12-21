# Technical Design Document (TDD) — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-TDD-025` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TRD](./24-technical-requirements-document.md), [HLD](./26-high-level-design.md), [LLD](./27-low-level-design.md), [DB Design](./29-database-design-er-diagram.md), [API Spec](./31-api-specification.md) |

---

## 1. Design Philosophy & Architectural Style

Ontor Event Management is architected as a **Modular Monolith** built on **Next.js 15 App Router** and **TypeScript (strict mode)**. A modular monolith delivers the rapid iteration speed and transactional consistency required by a Dhaka event-management operations team while maintaining strict internal boundaries (`app/` → `services/` → `repositories/` → `prisma`) so high-load subsystems (e.g., PDF rendering, WhatsApp messaging, payment webhooks) can later extract cleanly if scale demands.

### 1.1 Core Architectural Principles

1. **Server-First Rendering (RSC by Default):** Public pages, service catalogs, and initial portal/admin views execute as React Server Components to keep the browser JavaScript bundle minimal on Bangladeshi 4G mobile networks. Only genuinely interactive islands (`EventPlanner`, `EnquiryModal`, `GalleryFilter`, `QuoteBuilder`) carry `"use client"`.
2. **Strict Layer Separation:** Route Handlers (`/api/v1/*`) and Server Actions handle transport, auth extraction, and Zod validation only. All business rules live in pure TypeScript domain services (`src/server/services/*`); all Prisma queries live in repositories (`src/server/repositories/*`).
3. **Database as Source of Truth with Safe Fallback:** During transition from the existing static `src/data/site.ts`, catalog queries read from PostgreSQL via cached server helpers (`unstable_cache` / `revalidateTag`) and seed cleanly from `src/data/site.ts`.
4. **Eventual Consistency for Side Effects, ACID for Core State:** Enquiries, Quotation approvals, Booking confirmations, and Payment verifications execute inside PostgreSQL ACID transactions (`prisma.$transaction`). Email notifications (Resend), WhatsApp dispatches, and PDF generation run asynchronously with retry and audit tracking.
5. **Single Source of Truth for Validation:** Zod schemas in `src/lib/validators/*` are shared across frontend form validation (React Hook Form) and backend Route Handlers / Server Actions, preventing schema drift.

---

## 2. Target Repository & Module Structure

Extending the current `src/` structure (`src/app`, `src/components`, `src/data`):

```text
e:\Ontor_Event_Management\
├── prisma/
│   ├── schema.prisma                  # Canonical PostgreSQL schema (14 core models)
│   ├── seed.ts                        # Idempotent seed importing src/data/site.ts
│   └── migrations/                    # Timestamped SQL migrations
├── public/
│   ├── images/                        # Local fallback & brand assets
│   └── llms.txt                       # AI/search discoverability manifest
├── src/
│   ├── middleware.ts                  # Locale cookie sync, CSP/security headers, RBAC gate
│   ├── app/
│   │   ├── layout.tsx                 # RootLayout (SSR locale, Providers, Header/Footer)
│   │   ├── globals.css                # Tailwind v4 @theme inline tokens
│   │   ├── (public)/                  # Route group: /, /services, /services/[slug], /faq, legal
│   │   ├── (portal)/my/               # Auth-gated CLIENT portal (/my, /my/enquiries, /my/bookings/[id], /my/guests)
│   │   ├── (admin)/admin/             # RBAC-gated staff dashboard (/admin, /admin/leads, /admin/quotations, ...)
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       └── v1/                    # Versioned REST API Route Handlers
│   │           ├── health/route.ts
│   │           ├── catalog/route.ts
│   │           ├── venues/route.ts
│   │           ├── enquiries/route.ts
│   │           ├── quotations/route.ts
│   │           ├── bookings/route.ts
│   │           ├── payments/route.ts
│   │           ├── guests/route.ts
│   │           ├── vendors/apply/route.ts
│   │           ├── newsletter/route.ts
│   │           ├── uploads/presign/route.ts
│   │           └── webhooks/          # Resend, WhatsApp, SSLCommerz/bKash/Nagad (Phase 2)
│   ├── components/
│   │   ├── ui/                        # Design system primitives (Button, Modal, Badge, DataTable)
│   │   ├── public/                    # HomeClient, EventPlanner, EnquiryModal, FloatingUI
│   │   ├── portal/                    # Client portal components (QuoteApprovalCard, GuestManager)
│   │   └── admin/                     # Admin workspace (LeadBoard, QuoteBuilder, PaymentVerifier)
│   ├── data/
│   │   └── site.ts                    # Bilingual static copy, brand config, seed source
│   ├── lib/
│   │   ├── auth/                      # Auth.js v5 config, session helpers, RBAC matrix
│   │   ├── db/                        # Prisma singleton client
│   │   ├── validators/                # Shared Zod schemas
│   │   ├── pricing/                   # Pure BDT quotation calculation engine
│   │   ├── i18n/                      # Server + Client locale utilities
│   │   ├── storage/                   # Cloudflare R2 / Cloudinary presign & URL builder
│   │   ├── email/                     # Resend client + React Email templates
│   │   ├── pdf/                       # @react-pdf/renderer Quotation & Receipt templates
│   │   └── security/                  # Rate limiter, Turnstile verifier, PII redactor
│   └── server/
│       ├── services/                  # Domain business logic (EnquiryService, QuotationService, ...)
│       ├── repositories/              # Prisma query encapsulation
│       └── actions/                   # Next.js Server Actions for Portal & Admin mutations
└── tests/
    ├── unit/                          # Vitest unit tests (pricing engine, validators, RBAC)
    ├── integration/                   # API & Prisma repository tests
    └── e2e/                           # Playwright full browser flows (EN & BN)
```

---

## 3. Core Subsystem Designs

### 3.1 Request & Layering Pipeline

Every authenticated or public API request follows a deterministic 6-stage pipeline:

1. **Edge Middleware (`src/middleware.ts`):** Injects correlation `x-request-id`, attaches security headers (CSP, HSTS, XFO), resolves `ontor_locale` cookie from `?lang=en|bn`, and enforces fast session presence checks on `/my/*` and `/admin/*`.
2. **Rate Limiter & Bot Guard:** Public write endpoints (`/api/v1/enquiries`, `/api/v1/newsletter`, `/api/v1/vendors/apply`) check Upstash Redis sliding-window counters and verify Cloudflare Turnstile tokens.
3. **Auth & RBAC Guard (`requireAuth` / `requireRole`):** Reads HTTP-only Auth.js session cookie, verifies user `isActive`, and asserts required role (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`).
4. **Schema Validation (Zod):** Parses JSON body, query parameters, and path params via `safeParse`. Invalid payloads return standardized `422 VALIDATION_ERROR` with field-level issues.
5. **Domain Service (`src/server/services/*`):** Executes business invariants (e.g., quotation expiry check, state transition validation, BDT subtotal/VAT calculation) and opens a `prisma.$transaction` when updating multiple tables or writing an `AuditLog`.
6. **Structured Response & Async Side Effects:** Returns canonical JSON envelope `{ data, meta }` or `{ error: { code, message, details, requestId } }`. Post-commit notifications execute via Next.js `after()` (non-blocking serverless background execution) with failure recording.

### 3.2 Lead-to-Booking Lifecycle State Design

The platform models the real operational workflow of Ontor Event Management across four coupled lifecycles:

1. **Enquiry Lifecycle:** `NEW` → `UNDER_REVIEW` → `QUOTED` → `CONVERTED` (or `CLOSED_LOST` / `SPAM`).
2. **Quotation Lifecycle:** `DRAFT` → `SENT` → `REVISION_REQUESTED` → `SENT` (new version) → `APPROVED` (or `REJECTED` / `EXPIRED`).
3. **Booking Lifecycle:** `PENDING_ADVANCE` → `CONFIRMED` → `IN_PREPARATION` → `COMPLETED` (or `CANCELLED` / `REFUNDED`).
4. **Payment Lifecycle:** `PENDING_VERIFICATION` → `VERIFIED_OFFLINE` (Phase 1) or `INITIATED` → `CAPTURED` (Phase 2) → optional `REFUNDED`.

**Critical Business Invariant (Non-Binding Venue Disclaimer):** Selecting a venue in `#planner` stores only a `preferredVenueId` / `customVenueName` on the `Enquiry`. Venue dates are never locked until a `Booking` reaches `CONFIRMED` after an `APPROVED` quotation and a verified advance payment meeting `quotation.advanceRequiredBdt`.

### 3.3 Bilingual (`en`/`bn`) Architecture

To upgrade the current client-only `LocaleContext` (`src/components/LocaleContext.tsx`) for SEO and SSR parity:

* **Detection Order:** `?lang=en|bn` query string → `ontor_locale` cookie → default `"en"`.
* **Server Delivery:** `RootLayout` reads the `ontor_locale` cookie via `cookies()` from `next/headers`, sets `<html lang={locale}>`, and passes `initialLocale` into `<LocaleProvider initialLocale={locale}>`.
* **Client Switching:** Calling `setLocale("bn")` updates React state, writes the `ontor_locale` cookie (`path=/; max-age=31536000; SameSite=Lax`), mirrors to `localStorage["ontor-locale"]` for backward compatibility, and triggers `router.refresh()` so Server Components re-render in Bengali.
* **Database Localization:** Translatable catalog entities (`Occasion`, `Service`, `GalleryItem`) store explicit paired columns (`titleEn`, `titleBn`, `descriptionEn`, `descriptionBn`) or typed JSONB (`{ en: string, bn: string }`) validated by Zod, avoiding fragile runtime translation APIs.

### 3.4 Media & Asset Pipeline

The current `next.config.ts` sets `images: { unoptimized: true }` for scaffold simplicity. In production:

* Remove `unoptimized: true` and configure `images.remotePatterns` for Cloudflare R2 custom domain (`media.ontorevents.com`) and Cloudinary (`res.cloudinary.com`).
* Uploads (gallery photography, stage design mockups, bank transfer slips, vendor portfolios) use **direct-to-storage presigned PUT URLs** generated by `POST /api/v1/uploads/presign` (capped at 10 MB, MIME allowlist: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`). The Next.js server never buffers raw binary uploads in memory.
* Private files (payment slips, client floor plans, signed quotation PDFs) reside in a private R2 bucket served strictly via short-lived (15-minute) presigned GET URLs after RBAC ownership verification.

### 3.5 Caching & Revalidation Strategy

| Data Category | Storage / Cache Strategy | TTL / Invalidation Trigger |
| :--- | :--- | :--- |
| Public Pages (`/`, `/services/*`, `/faq`) | Next.js Full Route Cache + ISR | `revalidate = 3600` + `revalidateTag("catalog")` on Admin CMS edit |
| Curated Venue Directory (`GET /api/v1/venues`) | Edge CDN `s-maxage=300, stale-while-revalidate=3600` | `revalidateTag("venues")` when Admin updates a venue |
| Client Portal (`/my/*`) & Admin (`/admin/*`) | Dynamic SSR (`export const dynamic = "force-dynamic"`) | Never CDN-cached (`Cache-Control: private, no-store`) |
| Quotation PDFs | Stored in private R2 keyed by `quotations/{quoteNumber}-v{version}.pdf` | Immutable per version; regenerated only on new version |

---

## 4. Architecture Decision Records (ADRs)

| ADR ID | Decision | Chosen Option | Alternatives Considered | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | Backend Architecture | Next.js 15 Route Handlers + Server Actions (Modular Monolith) | Separate NestJS / Express API server | Shared TypeScript types & Zod schemas, single deployment unit, lower operational overhead for initial team, zero CORS latency. |
| **ADR-002** | Primary Database & ORM | Managed PostgreSQL (Neon/Supabase) + Prisma ORM | MongoDB, MySQL + Drizzle | Strong relational integrity across Enquiries → Quotations → Bookings → Payments → Guests; native JSONB for flexible metadata; mature Prisma migrations & type safety. |
| **ADR-003** | Authentication | Auth.js v5 (Credentials + Magic Link/OAuth ready, DB sessions or encrypted JWT) | Clerk, Firebase Auth, custom JWT | Full ownership of user data in PostgreSQL, zero per-MAU vendor lock-in fees in BDT budgets, native Next.js 15 Middleware support, clean 4-role RBAC. |
| **ADR-004** | Currency Representation | Whole BDT as `Int` / `BigInt` | `Decimal(12,2)` / Float | Bangladeshi event quotes operate in whole Taka (`step="1000"` in `EnquiryModal.tsx`); integer arithmetic guarantees zero rounding bugs and simple formatting (`৳ 5,00,000`). |
| **ADR-005** | Media & Document Storage | Cloudflare R2 (private docs & raw media) + Cloudinary (public image transforms) | AWS S3 + CloudFront, local disk | Zero egress fees on R2 for PDFs/uploads; automatic AVIF/WebP resizing for fast loading on Dhaka mobile networks. |
| **ADR-006** | Transactional Email | Resend + React Email | SendGrid, AWS SES, Nodemailer SMTP | React-based bilingual email templates (`en`/`bn`), simple REST API, high deliverability, built-in webhook delivery tracking. |
| **ADR-007** | PDF Quotation Generation | `@react-pdf/renderer` (Node runtime) | Puppeteer / Headless Chromium | Deterministic layout without 300 MB Chromium binary bloat in serverless functions; supports embedded Bengali Unicode fonts (`NotoSansBengali`). |

---

## 5. Failure Modes & Mitigations

| Failure Scenario | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| PostgreSQL connection exhaustion during Nov–Mar wedding traffic spike | `503` on API routes | Use Neon/Supabase pooled PgBouncer URL (`DATABASE_URL`) for runtime and `DIRECT_URL` only for Prisma migrations; singleton PrismaClient in `src/lib/db/prisma.ts`. |
| Resend API outage during enquiry submission | Client does not get email receipt | Persist `Enquiry` first inside DB transaction; catch email error, mark `notificationStatus = "FAILED"`, log to Sentry, and surface retry button in `/admin/leads`. |
| Double-submission on slow Dhaka 3G/4G connection | Duplicate enquiries or payments | Disable submit button optimistically + send client-generated UUID in `Idempotency-Key` header checked in Redis/DB for 24h. |
| Client approves an expired quotation | Outdated vendor/venue pricing | `QuotationService.approve()` verifies `now <= quotation.validUntil` inside a serializable transaction; returns `409 QUOTATION_EXPIRED` prompting coordinator revision. |
| Phase 2 payment webhook arrives before redirect | Race condition on booking confirmation | Webhook handler is idempotent (`upsert` on `gatewayTxnId`); client success page polls `GET /api/v1/payments/{id}` rather than trusting browser query parameters. |
