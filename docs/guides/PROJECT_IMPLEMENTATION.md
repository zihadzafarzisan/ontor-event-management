# Project Implementation Guide

This document tracks how Ontor Event Management was built across phases, how the codebase is organized today, and what remains for production launch.

## 1. Completed Delivery Timeline (`main`)

| Milestone | Scope Delivered | Key Commits |
| :--- | :--- | :--- |
| **Discovery & Scaffold** | Competitive benchmark (`docs/reverse-engineering-myeventbd.md`) and initial Next.js 15 + React 19 + Tailwind v4 starter | `041ce8b`, `321f39c` |
| **10-Phase SDLC Docs** | All 76 numbered documents (`docs/01-*` to `docs/10-*`), `docs/README.md`, and `docs/WEBSITE_BUILD_PLAN.md` | `feb5b5c` |
| **Phase 1 Full-Stack MVP** | 14-model Prisma schema & seed, 48 curated venues, dual-mode storage, `jose`/`bcryptjs` Auth & RBAC, BDT Quote Engine, 18 `/api/v1/*` routes, live Storefront, `/my` Client Portal, `/admin` Operations Console, 4 bilingual legal pages, `/vendors/apply`, SEO (`sitemap.ts`, `robots.ts`, `llms.txt`), CI workflow, 27 unit tests | `f04e6b1`, `7e28e31` |
| **Copy Cleanup & Modular Split** | Removed AI-slop phrasing and em dashes across 87 files; split all monolithic components and repositories into isolated feature modules under `src/features/`, `src/data/`, and `src/server/repositories/` with `src/features/feature-flags.ts` and `docs/FEATURE_MAP.md` | `3a12626`, `5308844`..`e4e3d50` |
| **Phase 2 Automation & Granular Splits** | Pure-TS A4 BDT PDF export, Resend bilingual email adapter + password reset, RFC-4180 CSV guest importer (2,000 rows) + `/rsvp/[token]`, SSLCommerz/bKash/Nagad checkout adapters + HMAC webhooks + local sandbox, WhatsApp Cloud API adapter + threaded booking messages, Admin Venue/Vendor CMS + User RBAC + Audit Logs, 43 total unit tests, and granular sub-feature file splits | `51f630f`..`3ff8856` |

## 2. How Features Are Structured

Every feature is intentionally kept small and self-contained:

- **Storefront Sections:** `src/features/home/*.tsx` (8 files, 17–73 lines each), composed in `src/components/HomeClient.tsx` via `FEATURES.<flag>`.
- **Client Portal (`/my`):** `src/components/portal/ClientPortalDashboard.tsx` composes `PortalAuthGate`, `EnquiriesTab`, `QuotationsTab`, `BookingsPaymentsTab` (`payments/OnlinePaymentForm`, `payments/OfflinePaymentForm`), `GuestsRsvpTab` (`guests/GuestCsvImportPanel`, `guests/AddGuestForm`, `guests/GuestRosterTable`), and `BookingMessagesPanel`.
- **Admin Console (`/admin`):** `src/components/admin/AdminDashboard.tsx` composes `AdminAuthGate`, `AdminKpiStrip`, `LeadsTriageTab`, `QuoteBuilderTab`, `BookingsVerifyTab`, `VenuesVendorsTab`, `CmsManagerTab` (`cms/VenueCmsSection`, `cms/VendorReviewSection`), and `GovernanceTab` (`governance/UserRbacSection`, `governance/AuditLogsSection`, `BookingMessagesPanel`).
- **Backend Storage:** 16 focused repository files under `src/server/repositories/` so no single file mixes unrelated domains.

## 3. Remaining Work (Phase 3: Launch Readiness)

1. **Real Event Media Migration:** Replace placeholder gradient tiles on occasion, service, and gallery cards with real licensed photography hosted on Cloudflare R2 or Cloudinary and rendered via `next/image`.
2. **Managed PostgreSQL Cutover:** Provision Neon or Supabase Postgres, set `DATABASE_URL` and `AUTH_SECRET`, run `npx prisma migrate deploy` and `npm run db:seed`, and verify `/api/v1/health` reports `mode: "postgresql"`.
3. **End-to-End QA Suite:** Implement Playwright E2E specs covering `TC-01` to `TC-35` (from `docs/07-qa-testing/48-test-cases-test-scenarios.md`) across Chromium, WebKit, and mobile viewports in both `en` and `bn`.
4. **Live Provider Activation:** Add production keys for Resend, Cloudflare Turnstile, SSLCommerz/bKash/Nagad, Meta WhatsApp Cloud API, and Sentry in Vercel environment variables.
5. **Production Deployment:** Point Cloudflare DNS (`ontorevents.com`, TLS 1.3, HSTS) to Vercel (`sin1` Singapore region) during the Friday morning BST cutover window per `docs/09-deployment-launch/61-deployment-plan.md`.
