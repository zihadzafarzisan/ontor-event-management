# Ontor Event Management: Build Progress & Completion Tracker

> **Repository:** `https://github.com/zihadzafarzisan/ontor-event-management.git`  
> **Active Branch:** `main`  
> **Last Updated:** 2026-12-29  
> **Current Status:** 10-Step Security, Persistence, Test & Cleanup Audit Pass Complete (`50/50` unit tests passing across 7 suites, `tsc --noEmit` & `next build` green)

---

## 1. High-Level Milestone Status

| Stage | Milestone / Scope | Status | Commit | Key Verification |
| :--- | :--- | :---: | :---: | :--- |
| **Discovery** | Reverse-engineering benchmark (`myeventbd.com`) | **Done** | `041ce8b` | Public UI/UX & architecture report saved |
| **M0: Scaffold** | Next.js 15 + React 19 + TypeScript + Tailwind v4 starter | **Done** | `321f39c` | `tsc --noEmit` + `next build` passed |
| **Docs (Phases 1–10)** | Complete 76-document SDLC suite + `README.md` + `WEBSITE_BUILD_PLAN.md` | **Done** | `feb5b5c` | 79/79 files, 202/202 links valid, 0 stubs |
| **Phase 1 MVP** | Prisma 14-model DB, 48 venues, Auth/RBAC, BDT Quote Engine, 18 `/api/v1/*` routes, live Storefront, `/my` Client Portal, `/admin` Operations Console, Legal/SEO, Vitest & CI | **Done** | `f04e6b1` | `prisma validate/generate`, `tsc`, `27/27` Vitest, `next build` passed |
| **Copy Cleanup** | Removed AI-slop phrasing and em dashes across storefront UI, data catalog, and documentation | **Done** | `3a12626` | Storefront and docs audited, zero em dashes remaining |
| **Modular Feature Split** | Split monoliths (`site.ts`, `HomeClient.tsx`, `ClientPortalDashboard.tsx`, `AdminDashboard.tsx`, `store.ts`) into standalone `src/data/*`, `src/features/*`, and `src/server/repositories/*` modules + `docs/FEATURE_MAP.md` | **Done** | `5308844..e4e3d50` | `tsc --noEmit`, `27/27` Vitest, `next build` all exit 0 |
| **Phase 2 Growth** | Pure TS BDT PDF Quotation Export, Resend bilingual emails, Password Reset, Bulk CSV Guest Import & Public `/rsvp/[token]`, SSLCommerz/bKash/Nagad online BDT payments + HMAC webhooks + Sandbox Checkout, WhatsApp Cloud API & Threaded Booking Messages, Admin CMS CRUD, User RBAC & Audit Logs | **Done** | 6 segmented commits | `tsc --noEmit`, `43/43` Vitest, `next build` (34/34 pages) all exit 0 |
| **Fitosauna UI/UX Clone (`/fitosauna`)** | Reverse-engineered `fitosauna.com` standalone frontend clone with Lenis smooth scrolling, GSAP ScrollTrigger pinned sections, volumetric steam `<canvas>`, SplitText masked reveals, interactive accordion, comparison table, cert hover track, vertical-rail testimonials, split-word CTA, and dark-veil footer | **Done** | `74b7193` | `tsc --noEmit`, `43/43` Vitest, `next build` + live browser inspection |
| **Ontor Editorial Redesign (`/`)** | Applied Fitosauna architectural design language (`Archivo` / `Archivo Narrow`, `#FCF6EC` linen, `#27221A` espresso, `#F3EDE2` stone, `#D2942D` amber) across `layout.tsx`, `globals.css`, `SiteHeader`, `SiteFooter`, `FloatingUI`, `HomeClient` (Lenis + GSAP ScrollTrigger), `EventPlanner`, all 8 homepage sections, and 10 high-resolution Bangladeshi event photographs in `public/ontor-events/` + `src/data/gallery.ts` | **Done** | `5242186` | `tsc --noEmit`, `43/43` Vitest, `next build` (35/35 pages), 1440x900 live QA (`/` & `/fitosauna`) |
| **Full Sub-Pages Editorial Redesign** | Unified `EnquiryModal`, My Events Portal (`/my`, `/my/reset-password`, auth gate, enquiries, quotations, bookings, online/offline payments, guest CSV/RSVP roster, coordinator messages), `/services`, `/services/[slug]`, `/faq`, `/vendors/apply`, `/rsvp/[token]`, `/pay/sandbox/[txId]`, all 4 Legal pages, and `/admin` Operations Console into the linen/espresso/stone/amber architectural design system | **Done** | `3c8ac87..441f4ca` | `tsc --noEmit`, `43/43` Vitest, `next build` (35/35 pages), 1440x900 live QA across `/my`, `/services`, `/faq`, `/vendors/apply`, `/admin` |
| **Project Gallery Showcase (`/gallery`)** | Dedicated bilingual `/gallery` project showcase page with flagship spotlight, 10 Bangladeshi event case studies, category filters, keyword search, Grid/Index layout toggle, interactive case-study lightbox with multi-photo switcher, and pre-filled enquiry handoff | **Done** | `b21035f` | `tsc --noEmit`, `43/43` Vitest, `next build` (36/36 pages) |
| **Dedicated Events & Planner Routes (`/events`, `/events/[id]`, `/planner`)** | Dedicated bilingual `/events` catalog, 18 statically generated `/events/[id]` occasion pages with tailored deliverables, venue suggestions, and related portfolio projects, plus standalone `/planner` page supporting `?occasion=` & `?area=` query pre-fill; fixed header & footer routing | **Done** | `2e75c68` | `tsc --noEmit`, `43/43` Vitest, `next build` (56/56 pages) |
| **10-Step Security, Persistence, Test & Cleanup Audit** | Blocked production payment sandbox checkout and enforced production `AUTH_SECRET`/`PAYMENT_WEBHOOK_SECRET` guards, blocked deactivated accounts on login and live cookie lookup, enforced `SUPER_ADMIN` and self-role-change guards, gated demo credentials and production seed users, added SSLCommerz form IPN validation and offline payment state guard (HTTP 409), failed closed on configured Postgres errors with `P2002` retries and atomic quotation approval, persisted `PasswordResetToken` and `BookingMessage` in Prisma + trusted `getClientIp()`, added `tests/unit/security-routes.test.ts` (7 tests), preserved `/planner` and `/vendors/apply` on refresh, deduplicated `GallerySection` onto `SHOWCASE_PROJECTS`, removed dead flags/exports and the unused Fitosauna clone | **Done** | `87c9b0a..HEAD` | `prisma validate/generate`, `tsc --noEmit`, `50/50` Vitest (7 suites), `next build` |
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

## 3. Completed Deliverables (Phase 2: Commercial & Operations Automation)

### A. Itemised BDT PDF Export, Resend Email Service & Password Reset
- [x] `src/server/pdf/quotation-pdf.ts`: Pure TypeScript PDF 1.4 binary generator (`generateQuotationPdf`) with exact xref byte offsets, A4 multi-page layout, Ontor Banani header, itemised BDT breakdown, financial totals, payment/cancellation disclaimer, and PDF string escaping
- [x] `src/app/api/v1/quotations/[id]/pdf/route.ts`: Authenticated `GET` PDF attachment download with IDOR ownership check (`canAccessResource`) and `Cache-Control: private, no-store`
- [x] `src/server/notifications/email.ts`: Bilingual EN/BN transactional email sender via Resend REST API with zero-config in-memory dev outbox (`getDevEmailOutbox`)
- [x] `src/server/repositories/password-reset.repo.ts`: 30-minute single-use hashed password reset token store supporting memory and Prisma modes
- [x] `src/app/api/v1/auth/forgot-password/route.ts` & `src/app/api/v1/auth/reset-password/route.ts`: Rate-limited non-enumerating forgot-password and reset-password endpoints
- [x] `src/features/auth/ForgotResetPasswordCard.tsx`, `src/app/my/reset-password/page.tsx`, & `src/features/portal/QuotationsTab.tsx`: Bilingual reset flow and Download PDF action button

### B. Bulk Guest CSV Import, Inline Updates & Public Self-Service RSVP
- [x] `src/server/guests/csv-parser.ts`: RFC-4180-aware CSV parser (`parseGuestsCsv`) supporting quoted commas/quotes, CRLF/LF, UTF-8 BOM, flexible header aliases, RSVP normalization, row error reporting, and 2,000-row cap
- [x] `src/server/repositories/rsvp.repo.ts`: Dual-mode `bulkImportGuests`, `findGuestByIdWithBooking`, `findGuestByRsvpToken`, and `submitPublicRsvp`
- [x] `src/app/api/v1/bookings/[id]/guests/import/route.ts`, `src/app/api/v1/guests/[guestId]/route.ts`, & `src/app/api/v1/rsvp/[token]/route.ts`: Authenticated CSV import and inline guest PATCH plus public token-scoped RSVP GET/POST
- [x] `src/features/rsvp/PublicRsvpCard.tsx`, `src/app/rsvp/[token]/page.tsx`, & `src/features/portal/GuestsRsvpTab.tsx`: Standalone bilingual public RSVP page and portal CSV upload, inline status/check-in controls, Copy RSVP Link, and WhatsApp invite buttons

### C. Online BDT Payments (SSLCommerz, bKash, Nagad), HMAC Webhooks & Sandbox Checkout
- [x] `src/server/payments/types.ts` & `src/server/payments/gateways.ts`: Gateway adapters for SSLCommerz, bKash, and Nagad with timing-safe HMAC-SHA256 webhook verification (`computeWebhookSignature`, `verifyWebhookSignature`) and local sandbox checkout fallback
- [x] `src/server/repositories/online-payments.repo.ts`: Dual-mode `createPendingOnlinePayment`, idempotent `settleOnlinePaymentWebhook` (amount-mismatch rejection, `PENDING_ADVANCE` -> `CONFIRMED` auto-transition), and `getSandboxPaymentByRef`
- [x] `src/app/api/v1/bookings/[id]/payments/initiate/route.ts` & `src/app/api/v1/webhooks/payments/[provider]/route.ts`: Payment initiation and signed webhook settlement endpoints
- [x] `src/features/payments/SandboxCheckoutView.tsx`, `src/app/pay/sandbox/[txId]/page.tsx`, & `src/features/portal/BookingsPaymentsTab.tsx`: Bilingual BDT sandbox checkout simulator and Pay Advance Online portal controls

### D. WhatsApp Cloud API Adapter & Threaded Booking Messaging
- [x] `src/server/notifications/whatsapp.ts`: Meta WhatsApp Cloud API v21.0 template adapter with local sandbox dispatch log (`getDevWhatsAppLog`) and `buildWhatsAppDeepLink`
- [x] `src/server/repositories/messages.repo.ts` & `src/app/api/v1/bookings/[id]/messages/route.ts`: Threaded booking message repository and owner/staff GET/POST API with optional WhatsApp alerts
- [x] `src/features/messages/BookingMessagesPanel.tsx` & `src/components/portal/ClientPortalDashboard.tsx`: Reusable bilingual thread component and 5th Messages tab in the Client Portal

### E. Admin CMS CRUD, User RBAC, Immutable Audit Logs & Phase 2 Feature Flags
- [x] `src/server/repositories/admin-cms.repo.ts`: Dual-mode Admin Venue CRUD, Vendor Application review, User RBAC management (passwordHash stripped), and immutable Audit Logs
- [x] `src/app/api/v1/admin/venues/route.ts`, `src/app/api/v1/admin/venues/[id]/route.ts`, `src/app/api/v1/admin/vendors/[id]/route.ts`, `src/app/api/v1/admin/users/route.ts`, `src/app/api/v1/admin/users/[id]/route.ts`, & `src/app/api/v1/admin/audit-logs/route.ts`: `ADMIN`+ RBAC governance endpoints
- [x] `src/features/admin/CmsManagerTab.tsx`, `src/features/admin/GovernanceTab.tsx`, & `src/components/admin/AdminDashboard.tsx`: Bilingual CMS & Vendors tab and Governance & Audit tab (including Booking Messages Quick View)
- [x] `src/features/feature-flags.ts` & `.env.example`: Added 6 Phase 2 feature toggles (`pdfQuotationExport`, `passwordReset`, `guestCsvAndRsvp`, `onlinePayments`, `bookingMessages`, `adminCmsAndAudit`) and Phase 2 payment/WhatsApp env vars

### F. Automated Unit Tests (`50/50` Passing Across 7 Suites)
- [x] `tests/unit/quote-engine.test.ts` (8 tests)
- [x] `tests/unit/validators.test.ts` (13 tests)
- [x] `tests/unit/rbac.test.ts` (6 tests)
- [x] `tests/unit/pdf-generator.test.ts` (4 tests)
- [x] `tests/unit/csv-parser.test.ts` (6 tests)
- [x] `tests/unit/payments.test.ts` (6 tests)
- [x] `tests/unit/security-routes.test.ts` (7 tests)

---

## 4. Remaining Backlog (Next Phase)

### Phase 3: Production Launch & Hardening
- [ ] Replace placeholder gradients with licensed real event photography on Cloudflare R2 / Cloudinary + `next/image`
- [ ] Playwright E2E test suite covering `TC-01`–`TC-35` (EN + BN, desktop + mobile)
- [ ] Provision managed PostgreSQL (Neon/Supabase), run `prisma migrate deploy` & `prisma/seed.ts`
- [ ] Configure Cloudflare DNS/TLS 1.3 + Vercel `sin1` production deployment + Sentry monitoring
