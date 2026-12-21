# Software Requirements Specification (SRS) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-09` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Lead Architect & Business Analyst, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Introduction & System Overview

This Software Requirements Specification (SRS), structured in alignment with **IEEE 830 / ISO/IEC/IEEE 29148**, specifies the functional (`FR-01`–`FR-20`), external interface, data, and non-functional (`NFR-01`–`NFR-12`) requirements for the **Ontor Event Management** web application.

### 1.1 System Context & Technology Baseline
* **Application Framework:** Next.js 15 (App Router), React 19, TypeScript 5.8 (strict mode)
* **Styling & Design Tokens:** Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react` icons, Navy (`#10243a`), Gold (`#d4b475`), Focus Gold (`#b47c21`), Teal (`#176b68`), Ivory (`#f7f5f0`), Notice Amber (`#fff4d9`)
* **Database & ORM:** PostgreSQL 16 managed via Prisma ORM
* **Authentication & Authorization:** Auth.js v5 (HTTP-only session cookies, RBAC roles: `CLIENT`, `EDITOR`, `COORDINATOR`, `ADMIN`)
* **External Services:** Resend (transactional & double-opt-in emails), Cloudflare R2 / Cloudinary (image & receipt storage CDN), Google Maps outbound links, WhatsApp click-to-chat (`wa.me`), and Phase 2 payment gateways (SSLCommerz, bKash, Nagad)
* **Deployment Runtime:** Vercel (`sin1` Singapore region) with Cloudflare DNS & TLS 1.3

---

## 2. Functional Requirements Specification (`FR-01` – `FR-20`)

| FR ID | Module | Requirement Specification | Linked BR |
| --- | --- | --- | :---: |
| **FR-01** | **Bilingual Localization** | The system shall support full English (`en`) and Bengali (`bn`) localization selectable from the top utility bar, `/my`, and `?lang=en\|bn` query parameter, persisting preference via cookie and updating HTML `lang` attribute and localized copy without page data loss. | `BR-04` |
| **FR-02** | **Homepage & Occasion Discovery** | The system shall render the bilingual homepage containing Top Utility Bar, Header with 4-group Events dropdown and 8-item Services dropdown, Hero with arched card, Non-Reservation Notice Strip, 18 Occasion Cards (grouped in 4 categories), 4-Step Process Band, 8 Benefit Cards, Final CTA Band, and Footer. Clicking any Occasion Card shall scroll to `#planner` and pre-select that occasion ID. | `BR-05`, `BR-11` |
| **FR-03** | **Event Design Studio (`#planner`)** | The system shall provide an interactive planner allowing users to select one of 18 occasion types, input expected guest count (integer `1` to `100,000`, default `300`), toggle `Transportation` and `Accommodation` booleans, and pass the composed `EventPlanDraft` object into the Enquiry Modal upon clicking `Send My Plan & Get a Free Quote`. | `BR-01`, `BR-13` |
| **FR-04** | **Curated Venue Directory** | Inside `#planner`, the system shall render an expandable Preferred Venue selector with a 25-item Area filter dropdown (22 Dhaka areas + `Cox's Bazar`, `Sundarbans, Khulna`, `My area is not listed`), real-time case-insensitive venue search filtering by name/area/type, venue capacity badges, external `View on Google Maps` links (`rel="noopener noreferrer"`), and `Choose this venue` selection state. | `BR-02`, `BR-13` |
| **FR-05** | **Venue Fallback Modes** | The venue selector shall support four mutually exclusive venue intent modes: (a) `RECOMMEND` (default: *"Please recommend a venue"*), (b) `CURATED` (specific `venueId` from directory), (c) `UNLISTED` (*"Venue or area not listed?"* with custom text input), and (d) `OWN_VENUE` (*"I have my own venue"* with optional address/notes). | `BR-02` |
| **FR-06** | **Pre-Filled Enquiry Modal & Persistence** | The system shall render an accessible Enquiry Modal triggered from `#planner`, the left sticky tab, service pages, or footer. Required fields: `name`, `phoneOrWhatsapp` (validated Bangladesh/international format). Optional fields: `email`, `eventType`, `eventDate` (future date validation), `guestCount`, `budgetBdt` (`step=1000`, integer ≥ 0), `message`, `newsletterOptIn`. On submit, `POST /api/enquiries` shall validate via Zod, apply rate-limiting/honeypot spam protection, persist to PostgreSQL with unique reference code (e.g., `OEM-2026-0042`), and display confirmation with a `Continue in my account` CTA. | `BR-01`, `BR-03`, `BR-07` |
| **FR-07** | **Transactional Email Alerts** | Upon valid enquiry creation, quotation publication, or booking confirmation, the system shall dispatch localized (`en`/`bn`) transactional emails via Resend to the client (if email provided) and an immediate lead alert to Banani operations (`contact@ontorevents.com`), logging delivery status in PostgreSQL. | `BR-03`, `BR-07` |
| **FR-08** | **Services Hub & 8 Detail Pages** | The system shall serve `/services` and dynamic routes `/services/[slug]` for all 8 core services (`event-planning`, `wedding-event-management`, `corporate-events`, `conferences-exhibitions`, `birthday-parties`, `event-decoration`, `catering`, `destination-events`). Each detail page shall render breadcrumb, localized hero, `Get a Free Quote` modal trigger, `WhatsApp us` link, deliverables list, 3 expandable FAQs, 3 cross-sell cards, and bottom CTA. Invalid slugs shall return HTTP `404`. | `BR-05`, `BR-14` |
| **FR-09** | **Filterable Photo Gallery** | The system shall render `#gallery` with 8 client-side category filter buttons (`All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`), optimized responsive images (`next/image`), localized titles/subtitles (area & guest count), and an accessible lightbox preview modal. | `BR-06` |
| **FR-10** | **FAQ & Legal Policy Pages** | The system shall provide `/faq` with expandable Q&As covering event scope, free BDT quotes, non-reservation disclaimer, BYO venue, offline advance payments, and 30-day cancellation/refund policy, plus static/CMS legal pages at `/privacy-policy` and `/terms`. | `BR-11` |
| **FR-11** | **Floating Conversion & Consent UI** | The system shall render a persistent left-edge vertical `Plan your event` button (opening Enquiry Modal), a bottom-right WhatsApp Business FAB (`wa.me/8801700000000` with pre-encoded greeting), and a bottom cookie consent bar (`No, thank you` / `Allow`) storing consent state and gating optional analytics scripts. | `BR-07`, `BR-11` |
| **FR-12** | **Newsletter Double Opt-In** | The footer newsletter form and enquiry opt-in shall submit to `POST /api/newsletter/subscribe`, store a `PENDING` subscriber with a signed single-use verification token, send a confirmation email via Resend, activate subscription on `GET /api/newsletter/verify?token=...`, and support one-click unsubscribe via `/api/newsletter/unsubscribe`. | `BR-12` |
| **FR-13** | **Client Portal Authentication (`/my`)** | The system shall protect `/my/*` routes via Auth.js, supporting email/password registration (Argon2/bcrypt hashed), sign-in, session logout, and time-limited password reset tokens (30-min expiry). Registering with an email/phone matching prior guest enquiries shall automatically link those enquiries to the client account upon email verification. | `BR-08`, `BR-15` |
| **FR-14** | **Client Portal Plans & Quotation Approval** | Authenticated clients in `/my` shall view all linked enquiries/event plans, inspect versioned itemised BDT quotations (line items, subtotal, discount, VAT if applicable, grand total, expiry date, advance amount required), download PDF copies, request revisions via comment, or approve an active non-expired quotation (`POST /api/portal/quotations/[id]/approve`). | `BR-03`, `BR-08` |
| **FR-15** | **Client Portal Guest & RSVP Manager** | Inside `/my/events/[id]/guests`, clients shall create, edit, delete, filter, and bulk-export (CSV) event guests with fields: `fullName`, `phone`, `email`, `whatsapp`, `rsvpStatus` (`PENDING`, `CONFIRMED`, `DECLINED`), `partySize`, `tableNumber`, `dietaryNotes`, and `arrivalStatus` (for destination/hotel events). | `BR-08`, `BR-13` |
| **FR-16** | **Client Portal Messages, Menu & Files** | Inside `/my/events/[id]`, clients shall submit structured menu/decor preferences, exchange threaded messages with their assigned Ontor coordinator, and upload/download approved reference files (e.g., Pinterest boards, stage mockups, signed invoices; max 10MB per file, MIME-validated). | `BR-08` |
| **FR-17** | **Admin RBAC & Enquiry Pipeline (`/admin`)** | The system shall restrict `/admin/*` and `/api/admin/*` to authenticated users with `ADMIN`, `COORDINATOR`, or `EDITOR` roles. Staff shall view, search, filter, assign coordinators, add private notes, and transition enquiry/booking statuses (`NEW → REVIEWING → QUOTED → APPROVED → CONFIRMED → COMPLETED / CANCELLED`) with SLA aging badges (`>24h unquoted`). | `BR-09` |
| **FR-18** | **Admin Itemised BDT Quotation Builder** | Authorized staff (`ADMIN`, `COORDINATOR`) shall compose itemised BDT quotations linked to an enquiry, supporting dynamic line items (category, description EN/BN, quantity, unit price BDT, computed total), expiry date, required advance percentage/amount, version incrementing (`v1`, `v2`), server-side PDF rendering, and `Publish to Client` action. | `BR-03`, `BR-09` |
| **FR-19** | **Admin Advance Payment Ledger & Phase 2 Hook** | Authorized staff shall record verified offline advance payments (amount BDT, method: `BANK_TRANSFER` / `OFFICE_CASH` / `CHEQUE`, bank/trx reference, payment date, receipt file URL) which triggers booking status transition to `CONFIRMED` and updates client balance due. The `PaymentTransaction` schema shall include gateway fields (`provider`, `gatewayTrxId`, `webhookPayload`) ready for Phase 2 SSLCommerz/bKash/Nagad checkout. | `BR-09`, `BR-10` |
| **FR-20** | **Admin Bilingual Catalog CMS** | Authorized staff (`ADMIN`, `EDITOR`) shall perform CRUD operations on `Venues` (name, area, type, capacity, mapUrl, active flag), `GalleryItems` (image upload to CDN, category, title EN/BN, subtitle EN/BN, display order), `Services`, and `FAQs`, enforcing non-empty `en` and `bn` fields and triggering on-demand Next.js cache revalidation (`revalidatePath`). | `BR-04`, `BR-09` |

---

## 3. Non-Functional Requirements (`NFR-01` – `NFR-12`)

| NFR ID | Category | Measurable Requirement | Verification Method |
| --- | --- | --- | --- |
| **NFR-01** | **Performance (Core Web Vitals)** | On 4G mobile connections in Dhaka (`sin1` edge), public pages shall achieve LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1, and API response p95 ≤ 400ms for read routes and ≤ 800ms for write routes. | Lighthouse CI, WebPageTest (Singapore), k6 load tests |
| **NFR-02** | **Availability & Reliability** | Production platform shall maintain ≥ 99.9% monthly uptime (≤ 43 min unplanned downtime/month) with health-check endpoint `GET /api/health` verifying DB connectivity. | Uptime monitoring (BetterStack / Checkly) |
| **NFR-03** | **Scalability** | Architecture shall handle 5× normal peak traffic bursts (up to 500 concurrent active users / 50 enquiry submissions per minute during peak Nov–Mar wedding ad campaigns) without manual intervention or DB pool exhaustion. | Load testing (`OEM-DOC-50`), Prisma connection pooling |
| **NFR-04** | **Security & Access Control** | All traffic encrypted via TLS 1.3 + HSTS; Auth.js HTTP-only `SameSite=Lax` cookies; passwords hashed via bcrypt (cost ≥ 12) or Argon2id; Zod schema validation on 100% of API inputs; rate limiting (`10 req/min/IP` on `/api/enquiries` and `/api/auth/*`); strict server-side RBAC checks on every `/api/admin/*` and `/api/portal/*` handler. | OWASP security scan (`OEM-DOC-51`), automated auth tests |
| **NFR-05** | **Privacy & Compliance** | Analytics scripts shall not initialize until user clicks `Allow` on cookie banner; client PII (phone, email, guest lists) isolated strictly to record owner and authorized staff; password reset and newsletter tokens cryptographically random (`>=256-bit`) and single-use. | Manual & automated privacy audit |
| **NFR-06** | **Accessibility (WCAG 2.1 AA)** | All interactive UI (dropdowns, `#planner` accordion, Enquiry Modal, Gallery lightbox, forms) shall support full keyboard navigation (`Tab`, `Enter`, `Escape`), focus trapping inside modals, semantic ARIA attributes, `alt` text on all photos, and ≥ 4.5:1 text color contrast. | axe-core automated scan + manual screen-reader/keyboard QA |
| **NFR-07** | **Bilingual & Unicode Integrity** | UTF-8 encoding across PostgreSQL, APIs, emails, and PDFs; proper Bengali script rendering (conjunct glyphs / *juktakkhor*) on Windows, macOS, Android, and iOS; zero fallback-to-key leaks in `en` or `bn`. | Bilingual E2E Playwright assertions |
| **NFR-08** | **SEO & Structured Data** | All public pages server-rendered (SSR/ISR) with localized `<title>`, `<meta description>`, canonical URLs, `hreflang` (`en`, `bn`, `x-default`), OpenGraph tags, XML sitemap, and valid JSON-LD (`LocalBusiness`, `WebSite`, `Service`, `FAQPage`). | Google Rich Results Test & Lighthouse SEO (≥ 95) |
| **NFR-09** | **Maintainability & Code Quality** | TypeScript `strict: true` with zero `@ts-ignore` in production code; ESLint + Prettier passing in CI; Prisma schema migrations version-controlled; modular separation of UI components, domain services, and DB repositories. | GitHub Actions CI (`lint`, `typecheck`, `test`, `build`) |
| **NFR-10** | **Backup & Disaster Recovery** | Automated daily PostgreSQL snapshots + Point-in-Time Recovery (PITR) retained for 30 days; RPO ≤ 15 minutes; RTO ≤ 1 hour; media bucket versioning enabled. | Quarterly restore drill (`OEM-DOC-65`) |
| **NFR-11** | **Observability & Auditability** | Unhandled runtime errors captured in Sentry with release tags; immutable `AuditLog` entries written for every quotation status transition, payment recording, role change, and CMS deletion (actor ID, timestamp, before/after snapshot). | Sentry alerts & DB audit log inspection |
| **NFR-12** | **Cross-Browser & Device Support** | Full visual and functional compatibility on latest 2 major versions of Chrome, Safari, Edge, and Firefox across viewports from `360px` (budget Android phones popular in Bangladesh) to `1920px` desktop monitors. | Cross-device test matrix (`OEM-DOC-49`) |

---

## 4. External Interface Requirements

### 4.1 API Interface Contract Summary
* **Public Endpoints:** `GET /api/venues`, `GET /api/gallery`, `POST /api/enquiries`, `POST /api/newsletter/subscribe`, `GET /api/newsletter/verify`, `GET /api/health`.
* **Client Portal Endpoints (`/api/portal/*`):** `GET/POST /api/portal/enquiries`, `GET /api/portal/quotations/[id]`, `POST /api/portal/quotations/[id]/approve`, `GET/POST/PATCH/DELETE /api/portal/events/[id]/guests`, `GET/POST /api/portal/events/[id]/messages`, `POST /api/portal/uploads`.
* **Admin Endpoints (`/api/admin/*`):** `GET/PATCH /api/admin/enquiries`, `POST/PATCH /api/admin/quotations`, `POST /api/admin/payments`, `CRUD /api/admin/venues`, `CRUD /api/admin/gallery`, `CRUD /api/admin/services`, `CRUD /api/admin/faqs`.
* **Standard Error Envelope:** All JSON errors return `{ error: { code: string, message: string, details?: Record<string, string[]> } }` with standard HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`).

### 4.2 Third-Party Integrations
* **Resend API:** Transactional email delivery with SPF/DKIM/DMARC verified domain (`contact@ontorevents.com`).
* **Cloudflare R2 / Cloudinary:** Presigned direct uploads for gallery photos, stage mockups, and payment receipts; automatic WebP/AVIF resizing.
* **Google Maps:** Outbound URL links (`https://maps.google.com/?q=...`) for curated venues (zero paid Maps JS API billing required in Phase 1).
* **WhatsApp Click-to-Chat:** `https://wa.me/8801700000000?text=...` localized deep-links.
