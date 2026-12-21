# Ontor Event Management — Master Architecture & Website Build Plan

| Metadata | Details |
| :--- | :--- |
| **Document ID** | `ARCH-00-BUILD-PLAN` |
| **Platform** | Ontor Event Management (`ontor-event-management`) |
| **Repository** | `e:\Ontor_Event_Management` (`main`) |
| **Current Codebase Baseline** | `v0.1.0` — Next.js `15.2.4` App Router, React `19.0.0`, TypeScript `5.8.2` (strict), Tailwind CSS `4.0.14`, Lucide React `0.475.0` |
| **Target Production Stack** | Next.js 15 + PostgreSQL (Neon/Supabase) + Prisma ORM + Auth.js v5 + Resend + Cloudflare R2/Cloudinary + Vercel (`sin1`) |
| **Operating Context** | Banani, Dhaka 1213, Bangladesh · Coverage: Dhaka, Cox's Bazar & Sundarbans · Bilingual `en`/`bn` · Currency: BDT · BST (UTC+6) |
| **Version** | `1.0.0` |
| **Status** | Approved Architecture Baseline |
| **Owner** | Lead Architect |
| **Last Updated** | 2026-12-22 |

---

## 1. Executive Summary & Architectural Principles

**Ontor Event Management** is a bilingual (`en` / `bn`), conversion-focused event planning platform built for the Bangladesh market (Dhaka metro, Cox's Bazar, and the Sundarbans). Informed by the public UX analysis in [reverse-engineering-myeventbd.md](reverse-engineering-myeventbd.md), Ontor combines a low-friction **Event Design Studio (`#planner`)** and **Curated Venue Directory** with a full-stack quotation, booking, client portal (`/my`), and operations admin console (`/admin`).

### Core Product Loop
1. **Design (No Login Wall):** Visitors explore 18 occasions, 8 dedicated service pages, and a filterable gallery, then configure an event in `#planner` (occasion, expected guests `1–100,000`, neighborhood filter across 25+ areas, live search across curated venues with Google Maps links, BYO venue fallback, plus optional Transportation and Accommodation add-ons).
2. **Submit (Non-Binding Enquiry):** Clicking *Send My Plan & Get a Free Quote* opens the pre-filled Enquiry Modal (`EnquiryModal.tsx`), capturing contact details, target date, and BDT budget. Venue selections explicitly display the non-reservation disclaimer.
3. **Quote & Confirm:** Staff triage leads in `/admin`, construct itemised BDT quotations with validity expiry dates, and dispatch PDF/email quotes via Resend (with WhatsApp Business follow-up). Clients review and approve quotations in `/my`. Bookings confirm upon verified advance payment (offline bank/office transfer in **Phase 1**; online SSLCommerz/bKash/Nagad in **Phase 2**).
4. **Manage & Celebrate:** Authenticated clients manage guest lists, RSVPs, table assignments, menu choices, files, and messages in `/my`; vendors submit onboarding applications; staff track run-of-show and payment milestones in `/admin`.

### Architectural Principles
* **Progressive Full-Stack Evolution:** Build directly on the existing `v0.1.0` Next.js 15 + TypeScript + Tailwind v4 scaffold (`src/data/site.ts` seeds PostgreSQL via Prisma) without throwing away working UI components.
* **Server-First Performance for Bangladesh Networks:** Leverage React Server Components (RSC), Next.js Edge/Node deployment in Singapore (`sin1` for ~35–55ms RTT to Dhaka), system UI typography (zero blocking web-font downloads), and CDN-optimized WebP/AVIF media so 4G mobile visitors achieve `LCP <= 2.5s`.
* **Strict Layered Boundaries:** UI Components → Route Handlers (`/api/v1/*`) & Server Actions → Zod Validation → Domain Services → Prisma Repositories → PostgreSQL.
* **Security & Compliance by Design:** HTTP-only Auth.js v5 sessions, strict RBAC (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`), ownership-scoped IDOR checks on `/my`, rate limiting on public forms, and auditable financial state transitions.
* **Bilingual Parity (`en` / `bn`):** Every customer-facing label, metadata block, email template, and SEO alternate supports English and Bengali natively.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer (Desktop & Mobile Web — EN / BN)"]
        PUB["Public Storefront\n/, /services/[slug], /faq, /legal"]
        STUDIO["Event Design Studio (#planner)\n& Pre-filled Enquiry Modal"]
        PORTAL["Client Portal (/my)\nQuotes, Bookings, Guests/RSVPs, Vendor Apply"]
        ADMIN["Admin Dashboard (/admin)\nLead Triage, BDT Quote Builder, CMS, Ledger"]
    end

    subgraph Edge["Edge, DNS & Media Delivery"]
        CF["Cloudflare DNS, WAF, TLS 1.3 & HSTS"]
        CDN["Cloudflare R2 / Cloudinary Media CDN\nEvent Photos, PDF Quotes, Stage Mockups"]
    end

    subgraph App["Next.js 15 App Router Runtime (Vercel — Singapore sin1)"]
        MW["Edge Middleware\nLocale Detection, Security Headers, Rate Limit, Route Guards"]
        RSC["RSC Pages & Layouts\nSEO JSON-LD, hreflang, llms.txt"]
        API["Route Handlers (/api/v1/*) & Server Actions\nZod Validation + Standardized JSON Envelopes"]
        AUTH["Auth.js v5\nHTTP-only Session Cookies + RBAC\n(CLIENT | COORDINATOR | ADMIN | SUPER_ADMIN)"]
        SVC["Domain Services\nEnquiry, Quotation/PDF Engine, Booking,\nVenue Search, Guest/RSVP, Audit Logger"]
    end

    subgraph Data["Persistence Layer"]
        PRISMA["Prisma ORM (Typed Data Access)"]
        PG[("Managed PostgreSQL\nNeon / Supabase\n14 Core Entities + PITR")]
    end

    subgraph Integrations["External Services & Phase-2 Gateways"]
        RESEND["Resend API\nTransactional Emails & Quote PDFs"]
        WA["WhatsApp Business\nPhase 1: Click-to-Chat Deep Links\nPhase 2: Cloud API Templates"]
        GMAPS["Google Maps\nVenue Deep Links & Places"]
        PAY["Phase 2 Payment Gateways\nSSLCommerz · bKash · Nagad\n(Signed Webhooks + Idempotency)"]
        OBS["Observability\nSentry Errors · GA4/Plausible · Uptime"]
    end

    PUB & STUDIO & PORTAL & ADMIN --> CF
    CF --> MW
    MW --> RSC
    MW --> API
    RSC --> SVC
    API --> AUTH
    API --> SVC
    SVC --> PRISMA --> PG
    SVC --> CDN
    SVC --> RESEND
    SVC --> WA
    PUB --> GMAPS
    SVC -. "Phase 2 Online Advance Payment" .-> PAY
    PAY -. "Verified IPN/Webhook" .-> API
    App --> OBS
```

---

## 3. Existing Codebase Baseline vs. Target Module Architecture

### 3.1 Current `v0.1.0` Scaffold (Already Implemented)
The workspace currently contains a clean, compilable Next.js `15.2.4` + React `19` + Tailwind CSS `v4` storefront:
* **App Routes:** `src/app/page.tsx`, `src/app/services/page.tsx`, `src/app/services/[slug]/page.tsx`, `src/app/faq/page.tsx`, `src/app/my/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`.
* **Components:** `Providers.tsx`, `LocaleContext.tsx`, `EnquiryContext.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `HomeClient.tsx`, `EventPlanner.tsx`, `EnquiryModal.tsx`, `FloatingUI.tsx`.
* **Static Seed Data (`src/data/site.ts`):** Brand metadata (`SITE_BRAND`), bilingual copy (`UI_COPY`), 18 `OCCASIONS`, 4 `STEPS`, 8 `BENEFITS`, 8 `SERVICES` (with deliverables & FAQs), 25 `AREAS`, 20 initial `VENUES` (to be expanded to 48+ curated venues), 8 `GALLERY_CATEGORIES`, 8 `GALLERY_ITEMS`, and 6 `MAIN_FAQS` (to expand to 10+).
* **Design Tokens (`src/app/globals.css`):** `--color-navy: #10243a`, `--color-gold: #d4b475`, `--color-gold-dark: #b47c21`, `--color-teal: #176b68`, `--color-ivory: #f7f5f0`, `--color-notice-bg: #fff4d9`, `--color-card-border: #e0ded8`, `1320px` `.section-container`, fluid `clamp()` display headings, and `.btn-gold` / `.btn-outline-*` primitives.

### 3.2 Target Full-Stack Directory & Module Architecture

```text
e:\Ontor_Event_Management\
├── prisma/
│   ├── schema.prisma                 # 14 PostgreSQL models, enums, indexes
│   ├── migrations/                   # Expand-and-contract SQL migrations
│   └── seed.ts                       # Seeds occasions, services, 48+ venues, FAQs, admin user
├── public/
│   ├── images/                       # Fallback brand/OG imagery
│   ├── llms.txt                      # AI-discoverability summary
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── (public)/                 # Public storefront layout group
│   │   │   ├── page.tsx              # Homepage (Hero, 18 Occasions, #planner, Services, Gallery)
│   │   │   ├── services/             # /services hub & /services/[slug] (8 detail pages)
│   │   │   ├── faq/page.tsx          # Expandable bilingual FAQ + FAQPage JSON-LD
│   │   │   ├── privacy-policy/       # Legal routes (Phase 8 docs rendered in EN/BN)
│   │   │   ├── terms/
│   │   │   ├── cookie-policy/
│   │   │   └── cancellation-policy/
│   │   ├── my/                       # Client Portal (Auth.js protected)
│   │   │   ├── page.tsx              # Auth gate & Client Overview dashboard
│   │   │   ├── enquiries/            # Submitted plans & quote review/approval
│   │   │   ├── bookings/[id]/        # Payment schedule, files, messages, menus
│   │   │   ├── bookings/[id]/guests/ # Guest list, RSVP, table & arrival tracker
│   │   │   └── vendor-apply/         # Vendor onboarding application form
│   │   ├── admin/                    # Operations Dashboard (COORDINATOR+ RBAC)
│   │   │   ├── page.tsx              # KPI overview (leads, conversion, BDT pipeline)
│   │   │   ├── enquiries/            # Lead triage & status workflow
│   │   │   ├── quotations/           # Itemised BDT quote builder + PDF generator
│   │   │   ├── bookings/             # Confirmed bookings & offline/online payment ledger
│   │   │   ├── catalog/              # Venues (48+), Services, Occasions, Gallery CMS
│   │   │   ├── vendors/              # Vendor application review queue
│   │   │   └── audit-logs/           # SUPER_ADMIN security & mutation audit trail
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/   # Auth.js v5 handlers
│   │   │   └── v1/                   # Versioned REST API Route Handlers
│   │   ├── sitemap.ts                # Dynamic XML sitemap (EN + BN alternates)
│   │   └── globals.css               # Tailwind v4 tokens & typography
│   ├── components/
│   │   ├── ui/                       # Accessible design-system primitives
│   │   ├── storefront/               # Header, Footer, EventPlanner, EnquiryModal, FloatingUI
│   │   ├── portal/                   # QuoteViewer, GuestTable, RsvpImport, MessageThread
│   │   └── admin/                    # QuoteLineItemEditor, LeadBoard, PaymentRecorder
│   ├── server/
│   │   ├── auth/                     # Auth.js config, session helpers, RBAC guards
│   │   ├── db/                       # Prisma singleton & typed repository modules
│   │   ├── services/                 # Domain logic (Enquiry, Quotation, PDF, Booking, Audit)
│   │   ├── validators/               # Zod request/action schemas
│   │   └── integrations/             # Resend, R2/Cloudinary, WhatsApp, Phase-2 SSLCommerz
│   ├── data/                         # Seed/fallback constants (site.ts)
│   └── middleware.ts                 # CSP/security headers, locale cookie, /my & /admin guards
├── tests/
│   ├── unit/                         # Vitest unit tests (quote math, validators, RBAC)
│   ├── integration/                  # API route & Prisma test DB suites
│   └── e2e/                          # Playwright bilingual desktop + mobile journeys
└── .github/workflows/                # CI (lint, typecheck, test) & CD (migrate + deploy)
```

---

## 4. Database Entity Summary (PostgreSQL + Prisma ORM)

Full ERD and column-level definitions live in [29-database-design-er-diagram.md](04-technical-architecture/29-database-design-er-diagram.md) and [30-data-dictionary.md](04-technical-architecture/30-data-dictionary.md). All monetary amounts are stored as integer BDT (`Int` / `BigInt`) or `Decimal(12,2)` to avoid floating-point rounding drift, and all timestamps are stored in UTC and rendered in **BST (UTC+6)**.

| # | Prisma Model | Primary Purpose | Key Relationships & Indexes |
| :---: | :--- | :--- | :--- |
| 1 | `User` | Accounts for clients and staff (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`). | Unique `email`, optional `phone`, password hash (Argon2id/bcrypt), `locale` (`en`/`bn`). |
| 2 | `Occasion` | 18 event categories (Weddings, Corporate, Destination, etc.) with bilingual titles/hooks. | Unique `slug`, linked to `Service` and `Enquiry`. |
| 3 | `Service` | 8 core services with bilingual deliverables, FAQs, and SEO metadata. | Unique `slug`, `displayOrder`, `isPublished`. |
| 4 | `Venue` | 48+ curated venues across Dhaka, Cox's Bazar & Sundarbans with area, capacity & map URL. | Indexed on `(area, isActive)`, full-text/trigram search on `name`. |
| 5 | `Enquiry` | Submitted Event Design Studio plans & modal leads (supports guest or authenticated submission). | FK to `User?`, `Occasion?`, `Venue?`; stores `guestCount`, `eventDate`, `budgetBdt`, `needTransport`, `needAccommodation`, `customVenueNote`, `status`. |
| 6 | `Quotation` | Versioned, itemised BDT quotations issued by coordinators with explicit `expiresAt` validity. | FK to `Enquiry`, `createdById` (`User`); `subtotalBdt`, `discountBdt`, `vatBdt`, `totalBdt`, `advanceRequiredBdt`, `status` (`DRAFT`, `SENT`, `APPROVED`, `EXPIRED`, `REJECTED`), `pdfUrl`. |
| 7 | `QuotationItem` | Line items inside a quotation (Decor, Catering, Venue, AV, Transport, Accommodation). | FK to `Quotation` (cascade delete); `category`, `titleEn`, `titleBn`, `quantity`, `unitPriceBdt`, `lineTotalBdt`. |
| 8 | `Booking` | Confirmed event record created when a client approves a quotation and advance payment clears. | Unique FK to `Quotation`, FK to `User` (client) & `coordinatorId`; `status` (`PENDING_ADVANCE`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`). |
| 9 | `Payment` | Offline (Phase 1 bank/office receipt) & online (Phase 2 SSLCommerz/bKash/Nagad) ledger. | FK to `Booking`; `amountBdt`, `method`, `stage` (`ADVANCE`, `MILESTONE`, `FINAL`, `REFUND`), `transactionRef`, `status`, unique `idempotencyKey`. |
| 10 | `Guest` | Client Portal (`/my`) guest management & RSVP list per booking. | FK to `Booking`; `fullName`, `phone`, `email`, `whatsapp`, `rsvpStatus`, `tableNo`, `dietaryNotes`, `checkedInAt`. |
| 11 | `VendorApplication` | Onboarding applications from photographers, caterers, florists, and AV partners. | Optional FK to `User`; `businessName`, `category`, `serviceAreas`, `portfolioUrl`, `status`. |
| 12 | `GalleryItem` | Portfolio showcase items filterable across 8 event categories. | Indexed on `(category, isPublished, sortOrder)`; stores CDN image key + EN/BN captions. |
| 13 | `NewsletterSubscriber` | Double opt-in footer newsletter subscribers. | Unique `email`, `locale`, `confirmedAt`, `unsubscribedAt`, hashed verification token. |
| 14 | `AuditLog` | Immutable security & business audit trail for admin edits, quote approvals, and payment verification. | Indexed on `(entityType, entityId, createdAt)` and `actorId`. |

---

## 5. API Route Map (`/api/v1/*`)

Complete request/response schemas and error codes are specified in [31-api-specification.md](04-technical-architecture/31-api-specification.md). Every endpoint validates input with Zod and returns `{ ok: true, data, meta? }` or `{ ok: false, error: { code, message, details? } }`.

| Domain | Method & Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/v1/health` | Public | Liveness & Prisma DB connectivity probe for uptime monitors. |
| **Catalog** | `GET /api/v1/venues` | Public | Filter/search curated venues by `area`, `q`, `minCapacity` (cached). |
| **Catalog** | `GET /api/v1/services`, `GET /api/v1/gallery` | Public | Fetch bilingual services, occasions, and filterable gallery items. |
| **Leads** | `POST /api/v1/enquiries` | Public (Rate-limited) | Submit Event Design Studio plan + modal contact; sends confirmation email via Resend. |
| **Newsletter** | `POST /api/v1/newsletter/subscribe`, `GET /api/v1/newsletter/confirm` | Public (Rate-limited) | Double opt-in newsletter subscription & verification. |
| **Vendors** | `POST /api/v1/vendors/apply` | Public / `CLIENT` | Submit vendor partnership application. |
| **Auth** | `/api/auth/[...nextauth]` | Public | Auth.js v5 Sign-in, Sign-up, Forgot/Reset password, session refresh. |
| **Portal (`/my`)** | `GET /api/v1/portal/overview` | `CLIENT` | Authenticated client's enquiries, active quotations, and bookings. |
| **Portal (`/my`)** | `GET /api/v1/portal/quotations/[id]`, `POST .../approve` | `CLIENT` (Owner) | Inspect itemised BDT quotation, download PDF, approve or request revision. |
| **Portal (`/my`)** | `GET/POST /api/v1/portal/bookings/[id]/guests`, `PATCH/DELETE .../[guestId]` | `CLIENT` (Owner) | CRUD + CSV import/export for event guest list, RSVP, and table seating. |
| **Admin (`/admin`)** | `GET/PATCH /api/v1/admin/enquiries/[id]` | `COORDINATOR+` | Triage leads, assign coordinator, update status & internal notes. |
| **Admin (`/admin`)** | `POST/PATCH /api/v1/admin/quotations`, `POST .../[id]/send` | `COORDINATOR+` | Create/edit itemised BDT quotes, generate PDF, email client with expiry date. |
| **Admin (`/admin`)** | `POST /api/v1/admin/bookings/[id]/payments` | `ADMIN+` | Record & verify offline bank/office advance payment (transitions booking to `CONFIRMED`). |
| **Admin (`/admin`)** | `CRUD /api/v1/admin/venues`, `.../gallery`, `.../services` | `ADMIN+` | CMS management for curated venues, portfolio photography, and service content. |
| **Admin (`/admin`)** | `GET /api/v1/admin/audit-logs` | `SUPER_ADMIN` | Inspect immutable audit trail of sensitive actions. |
| **Phase 2 Payments** | `POST /api/v1/payments/initiate`, `POST /api/v1/webhooks/sslcommerz` | `CLIENT` / Signed Webhook | Online advance payment initiation and verified gateway IPN/webhook settlement. |

---

## 6. Milestone-by-Milestone Implementation Plan (Milestones 0–8)

Each milestone maps directly to the 10 SDLC documentation phases and enforces strict exit criteria before progression.

| Milestone | Target Window | Mapped Documentation Phases | Primary Engineering Deliverables | Exit Gate / Definition of Done |
| :--- | :--- | :--- | :--- | :--- |
| **M0 — Foundation & Baseline** | Week 1 | Phase 1 (`01`–`07`), Phase 2 (`08`–`14`), Phase 6 (`41`, `45`, `46`) | Existing `v0.1.0` Next.js 15 + Tailwind v4 scaffold verified (`npm run typecheck`, `npm run lint`, `npm run build`); GitHub repo branching (`main`/`develop`), `.env.example`, GitHub Actions CI skeleton, and baseline PRD/BRD/RTM sign-off. | CI green on PRs; zero TypeScript errors; stakeholder sign-off on Phase 1–2 docs. |
| **M1 — Database, Auth & Core API** | Weeks 2–3 | Phase 4 (`24`–`32`), Phase 6 (`43`) | Provision Neon/Supabase PostgreSQL; author `prisma/schema.prisma` (14 models) and `prisma/seed.ts` (migrating `src/data/site.ts` + expanding venues to 48+); implement Auth.js v5 with RBAC middleware (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`); build `/api/v1/health`, `/api/v1/venues`, `/api/v1/enquiries`, `/api/v1/newsletter/*`. | Migrations apply cleanly; seed script idempotent; Vitest integration tests pass for Auth & Enquiry APIs. |
| **M2 — Public Storefront & Design System Polish** | Weeks 4–5 | Phase 3 (`15`–`23`), Phase 5 (`34`–`39`), Phase 6 (`42`) | Connect `#planner` (`EventPlanner.tsx`) to live `/api/v1/venues` & `EnquiryModal.tsx` to `POST /api/v1/enquiries`; upload real licensed photography to Cloudflare R2/Cloudinary; finalize all 8 `/services/[slug]` pages, 10-item `/faq`, legal pages (`/privacy-policy`, `/terms`, `/cookie-policy`, `/cancellation-policy`), full `en`/`bn` parity, JSON-LD (`LocalBusiness`, `FAQPage`), `hreflang`, `sitemap.ts`, and `llms.txt`. | All public routes Lighthouse Mobile `>= 90` Perf/SEO/A11y; EN/BN visual audit complete; zero broken links. |
| **M3 — Notifications & Quotation Engine** | Week 6 | Phase 4 (`33`), Phase 6 (`43`) | Integrate Resend transactional email templates (EN/BN enquiry receipts, quote dispatch, booking confirmation, double opt-in newsletter); implement server-side itemised BDT PDF quotation generator stored in R2; configure WhatsApp Business pre-filled deep links with UTM tracking. | Automated quote PDF generates accurate BDT totals + expiry date; SPF/DKIM/DMARC verified in staging. |
| **M4 — Client Portal (`/my`)** | Weeks 7–8 | Phase 2 (`10`–`12`), Phase 3 (`18`–`19`), Phase 6 (`42`–`43`) | Replace `/my` static auth gate with full authenticated portal: enquiry tracker, itemised quote review & one-click approval, booking timeline & offline payment receipt upload, Guest & RSVP manager (table seating, WhatsApp/phone, CSV import/export), and Vendor Application form. | Strict IDOR tests confirm User A cannot read/mutate User B's quotes, bookings, or guests. |
| **M5 — Operations Admin Dashboard (`/admin`)** | Weeks 9–10 | Phase 6 (`44`), Phase 10 (`69`) | Build role-guarded `/admin` console: lead inbox & coordinator assignment, interactive BDT Quotation Builder (line items, VAT/discounts, expiry, send email/PDF), offline advance payment verifier (`PENDING_ADVANCE` → `CONFIRMED`), Venue/Gallery/Service CMS, Vendor review queue, and `SUPER_ADMIN` Audit Log viewer. | Full internal lifecycle (Enquiry → Quote → Approval → Offline Advance → Confirmed Booking) verified end-to-end. |
| **M6 — Quality Assurance, Security & Legal Hardening** | Week 11 | Phase 7 (`47`–`54`), Phase 8 (`55`–`60`) | Execute `TC-01`–`TC-35` (Vitest + Playwright E2E across Chromium/WebKit/Android viewports), k6 peak-season load tests (Nov–Mar wedding surge), OWASP Top 10 & RBAC/IDOR security audit, WCAG 2.2 AA accessibility audit (including Bengali text rendering), cookie consent verification, and Bangladesh legal counsel review of Phase 8 policies. | Zero open P1/P2 defects; all security, performance, a11y, and UAT sign-off gates passed. |
| **M7 — Production Deployment & Launch** | Week 12 | Phase 9 (`61`–`68`) | Configure Cloudflare DNS, TLS 1.3, HSTS, and `www`/apex canonical redirect; deploy Next.js 15 to Vercel (`sin1`) with production PostgreSQL PITR + daily snapshots; run smoke checks during low-traffic BST (UTC+6) cutover window; complete Go/No-Go Pre-Launch Checklist (`66`); publish `v1.0.0` Release Notes (`67`); validate rollback drill (`68`). | Production `GET /api/v1/health` 200 OK; Sentry & uptime alerts live; stakeholder launch sign-off. |
| **M8 — Post-Launch Operations & Phase 2/3 Growth** | Month 4+ | Phase 10 (`69`–`76`) | Hand over staff/user manuals (`69`–`70`), activate P1–P4 maintenance SLAs & incident response (`71`–`72`), monitor risk register (`74`), and deliver Phase 2 (**SSLCommerz, bKash, Nagad** online advance payments + **WhatsApp Cloud API**) followed by Phase 3 (AI Event Budget Estimator, 3D Stage Previews, Vendor Marketplace, Mobile PWA). | 99.9% uptime SLA maintained; Phase 2 payment gateway PCI/webhook audit passed prior to activation. |

---

## 7. Security, Compliance & QA Acceptance Gates

Production release (`M7`) is blocked unless every gate below passes and is recorded in the corresponding Phase 7–9 document:

### 7.1 Security & Privacy Gates ([32-security-architecture-document.md](04-technical-architecture/32-security-architecture-document.md) · [51-security-testing-report.md](07-qa-testing/51-security-testing-report.md))
* **Authentication & RBAC:** HTTP-only, `Secure`, `SameSite=Lax` Auth.js cookies; server-side role enforcement on every `/api/v1/admin/*` route and resource-ownership checks on every `/api/v1/portal/*` route (zero IDOR).
* **Input & Abuse Defense:** Strict Zod schemas on all inputs; Prisma parameterized queries (zero raw SQL concatenation); IP + fingerprint rate limiting on `/api/v1/enquiries`, `/api/v1/newsletter/subscribe`, and `/api/auth/*`; honeypot/Turnstile anti-spam without degrading accessibility.
* **HTTP Hardening:** Content-Security-Policy (CSP), `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
* **Secrets & Audit:** Zero secrets in Git; environment variables scoped per Vercel environment (`Preview` vs. `Production`); all admin quote/payment mutations logged to `AuditLog`.

### 7.2 Legal & Business Compliance Gates ([08-legal-compliance/](08-legal-compliance/55-privacy-policy.md))
* Persistent non-reservation venue disclaimer rendered in the Notice Strip, `#planner`, Enquiry Modal, and Terms & Conditions.
* Itemised BDT quotations display an explicit `Valid Until` expiry date, advance payment percentage, and 30-day cancellation/refund policy link.
* Cookie consent banner (`Allow` / `No, thank you`) gates optional analytics scripts (GA4/Plausible) until explicit opt-in; essential locale/session cookies remain functional without tracking.
* All Phase 8 legal documents reviewed by Bangladesh legal counsel prior to commercial launch.

### 7.3 Quality, Performance & Accessibility Gates ([07-qa-testing/](07-qa-testing/47-software-test-plan.md))
* **Automated CI:** `npm run lint`, `npm run typecheck`, Vitest unit/integration suite (`>= 80%` coverage on `src/server/services/*`), and Playwright E2E suite passing on `main`.
* **Core Web Vitals (Dhaka 4G throttled & desktop):** `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.10`, Lighthouse Performance/Accessibility/SEO `>= 90`.
* **Accessibility:** WCAG 2.2 AA compliance verified with `axe-core` and manual keyboard + screen-reader testing in both English and Bengali (`lang="en"` / `lang="bn"`).
* **UAT:** 100% pass rate on [54-user-acceptance-testing.md](07-qa-testing/54-user-acceptance-testing.md) with written sign-off from Operations Lead and Business Owner.

---

## 8. Deployment & Rollout Strategy

Detailed runbooks live in Phase 9 (`61`–`68`):

1. **Environments:**
   * **Local (`development`):** Windows PowerShell / macOS Node 22 + local Docker or Neon branch PostgreSQL (`46-development-environment-setup-guide.md`).
   * **Preview / Staging (`staging`):** Automatic Vercel Preview deployments per PR + dedicated `develop` staging branch backed by isolated staging PostgreSQL and Resend sandbox.
   * **Production (`production`):** `main` branch deployed to Vercel Singapore (`sin1`) edge/node runtime behind Cloudflare DNS (`ontorevents.com` / `www.ontorevents.com`).
2. **Database Migration Policy:** Strictly **expand-and-contract** backward-compatible Prisma migrations (`prisma migrate deploy` in CI/CD prior to traffic switch) so an instant Vercel rollback never breaks schema compatibility.
3. **Launch Cutover Window:** Execute production deployment during low-traffic **Friday morning BST (06:00–09:00 UTC+6)** (outside Banani office operating hours Saturday–Thursday, 9:00 AM–6:00 PM) with two engineers on call, live Sentry monitoring, and a verified 15-minute rollback trigger ([68-rollback-plan.md](09-deployment-launch/68-rollback-plan.md)).
4. **Backup & DR Readiness:** Managed PostgreSQL Point-in-Time Recovery (PITR) + automated daily encrypted snapshots (`RPO <= 15 minutes`, `RTO <= 1 hour`) and R2 media bucket versioning tested quarterly ([65-backup-disaster-recovery-plan.md](09-deployment-launch/65-backup-disaster-recovery-plan.md)).
