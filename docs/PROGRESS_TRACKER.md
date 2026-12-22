# Ontor Event Management: Build Progress & Completion Tracker

> **Repository:** `https://github.com/zihadzafarzisan/ontor-event-management.git`  
> **Active Branch:** `main`  
> **Last Updated:** 2026-12-22  
> **Current Status:** Phase 1 Full-Stack MVP Complete, Copy Cleaned & Modular Feature Architecture Verified (`27/27` tests passing, `next build` green)

---

## 1. High-Level Milestone Status

| Stage | Milestone / Scope | Status | Commit | Key Verification |
| :--- | :--- | :---: | :---: | :--- |
| **Discovery** | Reverse-engineering benchmark (`myeventbd.com`) | **Done** | `041ce8b` | Public UI/UX & architecture report saved |
| **M0: Scaffold** | Next.js 15 + React 19 + TypeScript + Tailwind v4 starter | **Done** | `321f39c` | `tsc --noEmit` + `next build` passed |
| **Docs (Phases 1–10)** | Complete 76-document SDLC suite + `README.md` + `WEBSITE_BUILD_PLAN.md` | **Done** | `feb5b5c` | 79/79 files, 202/202 links valid, 0 stubs |
| **Phase 1 MVP** | Prisma 14-model DB, 48 venues, Auth/RBAC, BDT Quote Engine, 18 `/api/v1/*` routes, live Storefront, `/my` Client Portal, `/admin` Operations Console, Legal/SEO, Vitest & CI | **Done** | `f04e6b1` | `prisma validate/generate`, `tsc`, `27/27` Vitest, `next build` passed |
| **Copy Cleanup** | Removed AI-slop phrasing and em dashes across storefront UI, data catalog, and documentation | **Done** | `3a12626` | Storefront and docs audited, zero em dashes remaining |
| **Modular Feature Split** | Split monoliths (`site.ts`, `HomeClient.tsx`, `ClientPortalDashboard.tsx`, `AdminDashboard.tsx`, `store.ts`) into standalone `src/data/*`, `src/features/*`, and `src/server/repositories/*` modules + `docs/FEATURE_MAP.md` | **Done** | Segmented commits | `tsc --noEmit`, `27/27` Vitest, `next build` all exit 0 |
| **Phase 2 Growth** | Online BDT payments (SSLCommerz / bKash / Nagad), PDF Quotation Export (`@react-pdf/renderer` + R2), Resend live emails, WhatsApp Cloud API, Threaded Booking Messaging, CSV Bulk Guest Import, Admin CMS CRUD | **Pending** | - | Next up |
| **Phase 3 Scale & Launch** | Real licensed photography CDN migration, Playwright E2E (`TC-01`–`TC-35`), k6 load testing, WCAG 2.2 AA audit, Cloudflare DNS/TLS + Vercel `sin1` production cutover | **Pending** | - | Planned |

---

## 2. Completed & Tracked Deliverables (Phase 1 MVP, `f04e6b1`)

### A. Database, Config & CI Infrastructure
- [x] `package.json` & `package-lock.json`: Next.js 15, React 19, Tailwind v4, Prisma 6, Zod, `bcryptjs`, `jose`, Vitest, `tsx`
- [x] `prisma/schema.prisma`: 14 core entities + Auth.js tables + enums & composite indexes
- [x] `prisma/seed.ts`: Idempotent seed (8 services, 18 occasions, 48 venues, 8 gallery items, demo `ADMIN` & `CLIENT` users)
- [x] `src/data/venues-catalog.ts`: 48 curated venues across 22 Dhaka neighborhoods, Cox's Bazar & Sundarbans
- [x] `src/server/db/prisma.ts`: Prisma singleton + `isDatabaseConfigured()`
- [x] `src/server/data/store.ts`: Unified repository (PostgreSQL via Prisma when `DATABASE_URL` is set; pre-seeded in-memory fallback for instant zero-config local preview)
- [x] `.env.example`: Environment configuration template
- [x] `vitest.config.ts`: Unit test runner config (`@/` alias)
- [x] `.github/workflows/ci.yml`: Automated CI (`typecheck`, `test`, `prisma generate`, `build`)

### B. Backend Services, Security & `/api/v1/*` Route Handlers (18 Endpoints)
- [x] `src/middleware.ts`: Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) & `?lang=en|bn` -> `ontor_locale` cookie
- [x] `src/server/http/response.ts`: Standard `{ data, meta }` / `{ error }` JSON envelopes + sliding-window rate limiter
- [x] `src/server/pricing/quote-engine.ts`: Pure BDT `QuoteCalculationEngine` (`FIXED`, `PER_GUEST`, `PER_DAY`, optional items, discounts, service charge, VAT, advance rounding)
- [x] `src/server/validators/schemas.ts`: Zod schemas + Bangladesh phone validation (`+8801XXXXXXXXX` / `01XXXXXXXXX`)
- [x] `src/server/auth/session.ts` & `src/server/auth/rbac.ts`: Signed HTTP-only JWT (`ontor_session`), `bcryptjs`, 4-role RBAC (`CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`), IDOR guards
- [x] System & Catalog APIs:
  - [x] `src/app/api/v1/health/route.ts` (`GET`)
  - [x] `src/app/api/v1/catalog/route.ts` (`GET`)
  - [x] `src/app/api/v1/venues/route.ts` (`GET`)
- [x] Lead, Newsletter & Vendor APIs:
  - [x] `src/app/api/v1/enquiries/route.ts` (`GET`, `POST`)
  - [x] `src/app/api/v1/enquiries/[id]/route.ts` (`GET`, `PATCH`)
  - [x] `src/app/api/v1/newsletter/subscribe/route.ts` (`POST`)
  - [x] `src/app/api/v1/newsletter/confirm/route.ts` (`GET`)
  - [x] `src/app/api/v1/vendors/apply/route.ts` (`GET`, `POST`)
- [x] Auth & Profile APIs:
  - [x] `src/app/api/v1/auth/register/route.ts` (`POST`)
  - [x] `src/app/api/v1/auth/login/route.ts` (`POST`)
  - [x] `src/app/api/v1/auth/logout/route.ts` (`POST`)
  - [x] `src/app/api/v1/me/route.ts` (`GET`)
- [x] Quotations, Bookings, Payments & Guests APIs:
  - [x] `src/app/api/v1/quotations/route.ts` (`GET`, `POST`)
  - [x] `src/app/api/v1/quotations/[id]/approve/route.ts` (`POST`)
  - [x] `src/app/api/v1/bookings/route.ts` (`GET`)
  - [x] `src/app/api/v1/bookings/[id]/payments/offline/route.ts` (`POST`)
  - [x] `src/app/api/v1/payments/[id]/verify/route.ts` (`PATCH`)
  - [x] `src/app/api/v1/bookings/[id]/guests/route.ts` (`GET`, `POST`)

### C. Frontend Storefront, Legal, Vendor & SEO
- [x] `src/data/site.ts`: Bilingual EN/BN catalog, 18 occasions, 8 services, 48 venues, 10 FAQs
- [x] `src/components/EventPlanner.tsx`: Live `GET /api/v1/venues` area/search filter + structured planner handoff
- [x] `src/components/EnquiryContext.tsx` & `src/components/EnquiryModal.tsx`: Live `POST /api/v1/enquiries` with validation & `OEM-2026-NNNN` reference code confirmation
- [x] `src/components/SiteHeader.tsx` & `src/components/SiteFooter.tsx`: Live newsletter subscribe + links to legal, vendor & portal routes
- [x] `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `public/llms.txt`: Schema.org JSON-LD (`LocalBusiness` + `WebSite`), OpenGraph, SEO discovery
- [x] Bilingual Legal & Vendor Pages:
  - [x] `src/app/privacy-policy/page.tsx`
  - [x] `src/app/terms/page.tsx`
  - [x] `src/app/cookie-policy/page.tsx`
  - [x] `src/app/cancellation-policy/page.tsx`
  - [x] `src/app/vendors/apply/page.tsx`

### D. Client Portal (`/my`) & Admin Operations Console (`/admin`)
- [x] `src/app/my/page.tsx` & `src/components/portal/ClientPortalDashboard.tsx`: Auth gate (with demo login buttons), My Enquiries, Itemised BDT Quotation Approval, Bookings & Offline Advance Proof upload, Guest/RSVP Manager
- [x] `src/app/admin/page.tsx` & `src/components/admin/AdminDashboard.tsx`: Staff RBAC gate, KPI cards, Lead Triage, Interactive BDT Quote Builder, Offline Payment Verification Queue, Venues & Vendors tabs

### E. Automated Unit Tests (`27/27` Passing)
- [x] `tests/unit/quote-engine.test.ts` (8 tests)
- [x] `tests/unit/validators.test.ts` (13 tests)
- [x] `tests/unit/rbac.test.ts` (6 tests)

### F. Copy Cleanup (`3a12626`) & Modular Feature Architecture
- [x] `3a12626`: Removed AI-slop copy and em-dash punctuation across storefront components, catalog data, and project docs
- [x] `src/data/*`: Split `src/data/site.ts` (22 lines barrel) into 8 standalone domain data modules (`types.ts`, `brand.ts`, `occasions.ts`, `services.ts`, `steps-benefits.ts`, `areas.ts`, `gallery.ts`, `faqs.ts`) alongside `venues-catalog.ts`
- [x] `src/features/feature-flags.ts` & `src/features/home/*`: Added central `FEATURES` toggle registry (16 flags) and extracted 8 standalone homepage sections (`HeroSection`, `NoticeStrip`, `OccasionsGrid`, `HowItWorksBand`, `BenefitsSection`, `ServicesShowcase`, `GallerySection`, `FinalCtaBand`) composed by a 29-line `HomeClient.tsx`
- [x] `src/features/portal/*`: Split `ClientPortalDashboard.tsx` (2,166 -> 197 lines) into `types.ts`, `helpers.ts`, `PortalAuthGate.tsx`, `EnquiriesTab.tsx`, `QuotationsTab.tsx`, `BookingsPaymentsTab.tsx`, and `GuestsRsvpTab.tsx`
- [x] `src/features/admin/*`: Split `AdminDashboard.tsx` (2,428 -> 270 lines) into `types.ts`, `helpers.ts`, `AdminAuthGate.tsx`, `AdminKpiStrip.tsx`, `LeadsTriageTab.tsx`, `QuoteBuilderTab.tsx`, `BookingsVerifyTab.tsx`, and `VenuesVendorsTab.tsx`
- [x] `src/server/repositories/*`: Split `src/server/data/store.ts` (2,346 -> 48 lines barrel) into 10 domain repository modules (`types.ts`, `memory-state.ts`, `health.repo.ts`, `users.repo.ts`, `venues.repo.ts`, `enquiries.repo.ts`, `quotations.repo.ts`, `bookings-payments.repo.ts`, `guests.repo.ts`, `marketing-vendors.repo.ts`)
- [x] `docs/FEATURE_MAP.md`: Complete lookup table mapping every feature to its toggle flag, UI files, API routes, and server repositories

---

## 3. Remaining Backlog (Next Phases)

### Phase 2: Commercial & Operations Automation (Next)
- [ ] **PDF Quotation & Receipt Export** (`GET /api/v1/quotations/[id]/pdf` with `@react-pdf/renderer` + Cloudflare R2 signed URLs)
- [ ] **Transactional Email Delivery** (Resend bilingual EN/BN templates for enquiry receipt, quote sent, booking confirmed, double opt-in newsletter)
- [ ] **Password Reset & Email Verification** (`POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`)
- [ ] **Bulk Guest CSV Import & Public RSVP Page** (`POST /api/v1/bookings/[id]/guests/import`, `PATCH /api/v1/guests/[guestId]`, `/rsvp/[token]`)
- [ ] **Admin CMS CRUD & Governance** (`/api/v1/admin/venues`, `/api/v1/admin/gallery`, `/api/v1/admin/services`, `/api/v1/admin/vendors`, `/api/v1/admin/users`, `/api/v1/admin/audit-logs`)
- [ ] **Online BDT Payment Gateways** (SSLCommerz, bKash, Nagad adapter + `POST /api/v1/bookings/[id]/payments/initiate` + idempotent HMAC/IPN webhooks)
- [ ] **WhatsApp Cloud API & Threaded Booking Messaging** (`BookingMessage` model + stage mockup file room)

### Phase 3: Production Launch & Hardening
- [ ] Replace placeholder gradients with licensed real event photography on Cloudflare R2 / Cloudinary + `next/image`
- [ ] Playwright E2E test suite covering `TC-01`–`TC-35` (EN + BN, desktop + mobile)
- [ ] Provision managed PostgreSQL (Neon/Supabase), run `prisma migrate deploy` & `prisma/seed.ts`
- [ ] Configure Cloudflare DNS/TLS 1.3 + Vercel `sin1` production deployment + Sentry monitoring
