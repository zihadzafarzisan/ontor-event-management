# Ontor Event Management: Feature Map

This lookup map links every storefront, portal, admin, and backend feature to its exact toggle flag, UI component files, data modules, API routes, and server repository files. Use it to find, modify, disable, or remove any feature without hunting across the codebase.

> **Feature Toggles:** `src/features/feature-flags.ts` (`FEATURES` object)
> **Data Barrel:** `src/data/site.ts` (re-exports all domain modules under `src/data/`)
> **Repository Barrel:** `src/server/data/store.ts` (re-exports all domain repositories under `src/server/repositories/`)

---

## 1. Homepage & Storefront Features

All 9 homepage sections are composed in `src/components/HomeClient.tsx` and guarded directly by `FEATURES.<flag>` in `src/features/feature-flags.ts`.

| Feature Name | Toggle Flag (`src/features/feature-flags.ts`) | UI File(s) & Data Module(s) | API Route(s) | Server Repository File(s) |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Banner** | `FEATURES.heroSection` | `src/features/home/HeroSection.tsx`, `src/data/brand.ts` | None | None |
| **Announcement / Notice Strip** | `FEATURES.noticeStrip` | `src/features/home/NoticeStrip.tsx`, `src/data/brand.ts` | None | None |
| **Occasions Grid & Event Pages (`/events`, `/events/[id]`)** | `FEATURES.occasionsGrid`, `FEATURES.eventsPages` | `src/features/home/OccasionsGrid.tsx`, `src/app/events/page.tsx`, `src/app/events/[id]/page.tsx`, `src/features/events/*`, `src/data/occasions.ts` | `GET /api/v1/catalog` | None (static catalog) |
| **How It Works (3-Step Process)** | `FEATURES.howItWorksBand` | `src/features/home/HowItWorksBand.tsx`, `src/data/steps-benefits.ts` | None | None |
| **Interactive Event Planner (`/planner`)** | `FEATURES.eventPlanner` | `src/components/EventPlanner.tsx`, `src/app/planner/page.tsx`, `src/features/planner/PlannerPageShell.tsx`, `src/data/areas.ts`, `src/data/venues-catalog.ts` | `GET /api/v1/venues` | `src/server/repositories/venues.repo.ts` |
| **Benefits & Value Pillars** | `FEATURES.benefitsSection` | `src/features/home/BenefitsSection.tsx`, `src/data/steps-benefits.ts` | None | None |
| **Services Showcase & Detail Pages** | `FEATURES.servicesShowcase` | `src/features/home/ServicesShowcase.tsx`, `src/app/services/page.tsx`, `src/app/services/[slug]/page.tsx`, `src/data/services.ts` | `GET /api/v1/catalog` | None (static catalog) |
| **Portfolio Gallery (Filterable)** | `FEATURES.gallerySection` | `src/features/home/GallerySection.tsx`, `src/data/gallery.ts` | `GET /api/v1/catalog` | None (static catalog) |
| **Project Gallery Page (`/gallery`)** | `FEATURES.galleryPage` | `src/app/gallery/page.tsx`, `src/features/gallery/GalleryShowcasePage.tsx`, `src/features/gallery/ProjectCaseStudyModal.tsx`, `src/data/gallery.ts` | None (static catalog) | None |
| **Final Call-to-Action Band** | `FEATURES.finalCtaBand` | `src/features/home/FinalCtaBand.tsx`, `src/data/brand.ts` | None | None |

---

## 2. Global Chrome, Conversion & Content Pages

| Feature Name | Toggle Flag (`src/features/feature-flags.ts`) | UI File(s) & Data Module(s) | API Route(s) | Server Repository File(s) |
| :--- | :--- | :--- | :--- | :--- |
| **Header Navigation & EN/BN Switcher** | Always on | `src/components/SiteHeader.tsx`, `src/components/LocaleContext.tsx`, `src/middleware.ts`, `src/data/brand.ts` | None | None |
| **Enquiry Modal & Lead Capture** | Always on | `src/components/EnquiryContext.tsx`, `src/components/EnquiryModal.tsx`, `src/data/occasions.ts`, `src/data/areas.ts` | `POST /api/v1/enquiries` | `src/server/repositories/enquiries.repo.ts` |
| **Sticky Left "Plan your event" Tab** | `FEATURES.stickyPlanTab` (disabled; uses header `PLAN` & mobile menu CTA) | Removed from `src/components/FloatingUI.tsx`; handled by `src/components/SiteHeader.tsx` | None (opens `EnquiryModal`) | None |
| **Public Sub-Page Refresh Redirect (`/`)** | `FEATURES.refreshRedirectHome` | `src/components/PublicRefreshRedirect.tsx`, `src/components/Providers.tsx` | None (Navigation Timing API) | None |
| **WhatsApp Floating Action Button** | `FEATURES.whatsAppFab` (disabled; uses header WhatsApp icon) | Removed from `src/components/FloatingUI.tsx`; handled by `src/components/SiteHeader.tsx` | None | None |
| **Cookie Preference Toast** | `FEATURES.cookieToast` | `src/components/FloatingUI.tsx` | None (localStorage) | None |
| **Footer Newsletter Subscription** | `FEATURES.newsletter` | `src/components/SiteFooter.tsx` | `POST /api/v1/newsletter/subscribe`, `GET /api/v1/newsletter/confirm` | `src/server/repositories/marketing-vendors.repo.ts` |
| **Vendor Partner Application** | `FEATURES.vendorApplications` | `src/app/vendors/apply/page.tsx` | `POST /api/v1/vendors/apply`, `GET /api/v1/vendors/apply` | `src/server/repositories/marketing-vendors.repo.ts` |
| **FAQ Page** | Always on | `src/app/faq/page.tsx`, `src/data/faqs.ts` | None | None |
| **Legal & Policy Pages** | Always on | `src/app/privacy-policy/page.tsx`, `src/app/terms/page.tsx`, `src/app/cookie-policy/page.tsx`, `src/app/cancellation-policy/page.tsx` | None | None |
| **SEO, Sitemap & Health Check** | Always on | `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `public/llms.txt` | `GET /api/v1/health` | `src/server/repositories/health.repo.ts` |
| **Fitosauna Standalone UI/UX Clone (`/fitosauna`)** | `FEATURES.fitosaunaClone` | `src/app/fitosauna/layout.tsx`, `src/app/fitosauna/page.tsx`, `src/features/fitosauna/*`, `public/fitosauna/*` | None (frontend showcase) | None |

---

## 3. Client Portal Features (`/my`)

The Client Portal shell lives at `src/components/portal/ClientPortalDashboard.tsx` (mounted by `src/app/my/page.tsx`). Shared portal types and API helpers are isolated in `src/features/portal/types.ts` and `src/features/portal/helpers.ts`.

| Feature Name | Toggle Flag (`src/features/feature-flags.ts`) | UI File(s) | API Route(s) | Server Repository File(s) |
| :--- | :--- | :--- | :--- | :--- |
| **Client Login, Registration & Demo Auth** | `FEATURES.clientPortal` | `src/features/portal/PortalAuthGate.tsx`, `src/components/portal/ClientPortalDashboard.tsx` | `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `POST /api/v1/auth/logout`, `GET /api/v1/me` | `src/server/repositories/users.repo.ts` |
| **Password Reset Flow** | `FEATURES.passwordReset` | `src/features/auth/ForgotResetPasswordCard.tsx`, `src/app/my/reset-password/page.tsx` | `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password` | `src/server/repositories/password-reset.repo.ts`, `src/server/notifications/email.ts` |
| **My Enquiries Tab** | `FEATURES.clientPortal` | `src/features/portal/EnquiriesTab.tsx` | `GET /api/v1/enquiries`, `POST /api/v1/enquiries` | `src/server/repositories/enquiries.repo.ts` |
| **Quotations, Approval & PDF Export Tab** | `FEATURES.clientPortal`, `FEATURES.pdfQuotationExport` | `src/features/portal/QuotationsTab.tsx` | `GET /api/v1/quotations`, `POST /api/v1/quotations/[id]/approve`, `GET /api/v1/quotations/[id]/pdf` | `src/server/repositories/quotations.repo.ts`, `src/server/pdf/quotation-pdf.ts`, `src/server/pdf/pdf-builder.ts` |
| **Bookings, Offline & Online BDT Payments Tab** | `FEATURES.clientPortal`, `FEATURES.onlinePayments` | `src/features/portal/BookingsPaymentsTab.tsx`, `src/features/portal/payments/OnlinePaymentForm.tsx`, `src/features/portal/payments/OfflinePaymentForm.tsx`, `src/features/payments/SandboxCheckoutView.tsx`, `src/app/pay/sandbox/[txId]/page.tsx` | `GET /api/v1/bookings`, `POST /api/v1/bookings/[id]/payments/offline`, `POST /api/v1/bookings/[id]/payments/initiate`, `POST /api/v1/webhooks/payments/[provider]` | `src/server/repositories/bookings-payments.repo.ts`, `src/server/repositories/online-payments.repo.ts`, `src/server/payments/gateways.ts`, `src/server/payments/types.ts` |
| **Guest List, Bulk CSV Import & Public RSVP** | `FEATURES.clientPortal`, `FEATURES.guestCsvAndRsvp` | `src/features/portal/GuestsRsvpTab.tsx`, `src/features/portal/guests/GuestCsvImportPanel.tsx`, `src/features/portal/guests/AddGuestForm.tsx`, `src/features/portal/guests/GuestRosterTable.tsx`, `src/features/rsvp/PublicRsvpCard.tsx`, `src/app/rsvp/[token]/page.tsx` | `GET /api/v1/bookings/[id]/guests`, `POST /api/v1/bookings/[id]/guests`, `POST /api/v1/bookings/[id]/guests/import`, `PATCH /api/v1/guests/[guestId]`, `GET /api/v1/rsvp/[token]`, `POST /api/v1/rsvp/[token]` | `src/server/repositories/guests.repo.ts`, `src/server/repositories/rsvp.repo.ts`, `src/server/guests/csv-parser.ts` |
| **Threaded Booking Messages Tab** | `FEATURES.clientPortal`, `FEATURES.bookingMessages` | `src/features/messages/BookingMessagesPanel.tsx`, `src/components/portal/ClientPortalDashboard.tsx` | `GET /api/v1/bookings/[id]/messages`, `POST /api/v1/bookings/[id]/messages` | `src/server/repositories/messages.repo.ts`, `src/server/notifications/whatsapp.ts` |

---

## 4. Admin Operations Console Features (`/admin`)

The Admin Console shell lives at `src/components/admin/AdminDashboard.tsx` (mounted by `src/app/admin/page.tsx`). Shared admin types and formatting/fetch helpers are isolated in `src/features/admin/types.ts` and `src/features/admin/helpers.ts`.

| Feature Name | Toggle Flag (`src/features/feature-flags.ts`) | UI File(s) | API Route(s) | Server Repository File(s) |
| :--- | :--- | :--- | :--- | :--- |
| **Staff RBAC Auth Gate** | `FEATURES.adminDashboard` | `src/features/admin/AdminAuthGate.tsx`, `src/components/admin/AdminDashboard.tsx` | `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/me` | `src/server/repositories/users.repo.ts` |
| **Operations KPI Summary Strip** | `FEATURES.adminDashboard` | `src/features/admin/AdminKpiStrip.tsx` | Aggregated from Enquiries, Quotations, Bookings | `enquiries.repo.ts`, `quotations.repo.ts`, `bookings-payments.repo.ts` |
| **Leads Triage & Status Pipeline Tab** | `FEATURES.adminDashboard` | `src/features/admin/LeadsTriageTab.tsx` | `GET /api/v1/enquiries`, `GET /api/v1/enquiries/[id]`, `PATCH /api/v1/enquiries/[id]` | `src/server/repositories/enquiries.repo.ts` |
| **Interactive BDT Quote Builder Tab** | `FEATURES.adminDashboard` | `src/features/admin/QuoteBuilderTab.tsx` | `GET /api/v1/quotations`, `POST /api/v1/quotations` | `src/server/repositories/quotations.repo.ts` (`src/server/pricing/quote-engine.ts`) |
| **Bookings & Offline Payment Verification Tab** | `FEATURES.adminDashboard` | `src/features/admin/BookingsVerifyTab.tsx` | `GET /api/v1/bookings`, `PATCH /api/v1/payments/[id]/verify` | `src/server/repositories/bookings-payments.repo.ts` |
| **Venues Catalog & Vendor Applications Tab** | `FEATURES.adminDashboard` | `src/features/admin/VenuesVendorsTab.tsx` | `GET /api/v1/venues`, `GET /api/v1/vendors/apply` | `src/server/repositories/venues.repo.ts`, `src/server/repositories/marketing-vendors.repo.ts` |
| **CMS Venues & Vendor Review Tab** | `FEATURES.adminDashboard`, `FEATURES.adminCmsAndAudit` | `src/features/admin/CmsManagerTab.tsx`, `src/features/admin/cms/VenueCmsSection.tsx`, `src/features/admin/cms/VendorReviewSection.tsx` | `GET /api/v1/admin/venues`, `POST /api/v1/admin/venues`, `PATCH /api/v1/admin/venues/[id]`, `DELETE /api/v1/admin/venues/[id]`, `PATCH /api/v1/admin/vendors/[id]` | `src/server/repositories/admin-venues.repo.ts`, `src/server/repositories/admin-vendors.repo.ts`, `src/server/repositories/admin-cms.repo.ts` (barrel) |
| **Governance, User RBAC, Audit Logs & Messages Tab** | `FEATURES.adminDashboard`, `FEATURES.adminCmsAndAudit`, `FEATURES.bookingMessages` | `src/features/admin/GovernanceTab.tsx`, `src/features/admin/governance/UserRbacSection.tsx`, `src/features/admin/governance/AuditLogsSection.tsx`, `src/features/messages/BookingMessagesPanel.tsx` | `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/[id]`, `GET /api/v1/admin/audit-logs`, `GET /api/v1/bookings/[id]/messages`, `POST /api/v1/bookings/[id]/messages` | `src/server/repositories/admin-users.repo.ts`, `src/server/repositories/audit-logs.repo.ts`, `src/server/repositories/admin-cms.repo.ts` (barrel), `src/server/repositories/messages.repo.ts` |

---

## 5. Shared Server Infrastructure & Data Modules

| Layer | File(s) | Responsibility |
| :--- | :--- | :--- |
| **Repository Types & Fallback State** | `src/server/repositories/types.ts`, `src/server/repositories/memory-state.ts`, `src/server/data/store.ts` | Shared record interfaces, pre-seeded zero-config in-memory fallback store, and unified re-export barrel |
| **Database Client** | `src/server/db/prisma.ts`, `prisma/schema.prisma`, `prisma/seed.ts` | Prisma 6 PostgreSQL singleton, 14-model schema, and idempotent seed script |
| **Auth, RBAC & Validation** | `src/server/auth/session.ts`, `src/server/auth/rbac.ts`, `src/server/validators/schemas.ts`, `src/server/http/response.ts` | Signed HTTP-only JWT sessions, 4-role RBAC + IDOR checks, Zod schemas, rate limiter, JSON envelopes |
| **Pricing Engine** | `src/server/pricing/quote-engine.ts` | Pure BDT quote math (`FIXED`, `PER_GUEST`, `PER_DAY`, optional items, discounts, service charge, VAT, advance rounding) |
| **PDF & CSV Generators** | `src/server/pdf/pdf-builder.ts`, `src/server/pdf/quotation-pdf.ts`, `src/server/guests/csv-parser.ts` | Pure TypeScript PDF 1.4 object/page builder, itemised BDT quotation renderer, and RFC-4180 guest CSV parser (2,000-row cap) |
| **Payment Gateways** | `src/server/payments/types.ts`, `src/server/payments/gateways.ts`, `src/server/repositories/online-payments.repo.ts` | SSLCommerz, bKash, and Nagad checkout adapters, timing-safe HMAC-SHA256 webhooks, sandbox fallback, and idempotent settlement |
| **Transactional Notifications** | `src/server/notifications/email.ts`, `src/server/notifications/whatsapp.ts` | Bilingual EN/BN Resend email service (with dev outbox fallback) and Meta WhatsApp Cloud API v21.0 template adapter (with dev dispatch log) |
| **Catalog Data Modules** | `src/data/types.ts`, `src/data/brand.ts`, `src/data/occasions.ts`, `src/data/services.ts`, `src/data/steps-benefits.ts`, `src/data/areas.ts`, `src/data/gallery.ts`, `src/data/faqs.ts`, `src/data/venues-catalog.ts`, `src/data/site.ts` | Domain-separated bilingual EN/BN content modules re-exported through `src/data/site.ts` |

---

## 6. How to Modify or Remove a Feature

1. **Hide a homepage section immediately:** Open `src/features/feature-flags.ts` and set the corresponding flag under `FEATURES` to `false`.
2. **Edit a section or tab:** Open the single file listed in the `UI File(s)` column above. Each home section, portal tab, and admin tab is isolated in its own component file.
3. **Edit backend storage for one domain:** Open the single repository file listed in `Server Repository File(s)` under `src/server/repositories/`. All API route handlers continue importing through `src/server/data/store.ts`.
4. **Discard a feature completely:** Remove its UI file from `src/features/`, remove its import from the shell composer (`HomeClient.tsx`, `ClientPortalDashboard.tsx`, or `AdminDashboard.tsx`), and if unused elsewhere, remove its API route under `src/app/api/v1/` and repository file under `src/server/repositories/`.
