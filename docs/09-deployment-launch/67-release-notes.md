# Release Notes

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-67` |
| **Version** | `1.0.0` (Living Changelog) |
| **Status** | Active |
| **Owner** | Release Manager |
| **Last Updated** | `2026-12-22` |
| **Versioning Scheme** | Semantic Versioning (`MAJOR.MINOR.PATCH`) + Keep a Changelog |

---

## 1. Versioning & Release Convention

**Ontor Event Management** adheres to **Semantic Versioning 2.0.0 (`vMAJOR.MINOR.PATCH`)**:

* **`MAJOR` (`v2.0.0`):** Breaking platform upgrades or major generational releases (e.g., Phase 2 online SSLCommerz/bKash/Nagad payments & WhatsApp Cloud API automation).
* **`MINOR` (`v1.1.0`):** Backward-compatible new features (e.g., new occasion templates, multi-day wedding scheduler, vendor portal enhancements).
* **`PATCH` (`v1.0.1`):** Backward-compatible bug fixes, Bengali copy refinements, security patches, and venue directory additions.
* **Pre-release tags:** `v1.0.0-rc.1` for Staging UAT release candidates before promoting to `main`.

Every production release must include:
1. An annotated Git tag (`git tag -a vX.Y.Z -m "Release vX.Y.Z"`).
2. A corresponding entry in this document detailing **Added**, **Changed**, **Fixed**, **Security**, **Database Migrations**, and **Operational Notes**.

---

## 2. Release History

### `[v0.1.0]` — 2026-12-22 — Foundation Scaffold, Reverse Engineering & Documentation Suite

**Release Type:** Initial Foundation / Pre-MVP Prototype (`package.json` version `0.1.0`)  
**Environment:** Local Development & Documentation Baseline  

#### Added
* **Competitive Reverse Engineering:** Completed public UI/UX, IA, design system, and user-flow benchmark of `myeventbd.com` (`docs/reverse-engineering-myeventbd.md`).
* **Next.js 15 App Router Scaffold:** Initialized `ontor-event-management` with Next.js `15.2.4`, React `19.0.0`, TypeScript `5.8.2` (strict mode), Tailwind CSS `4.0.14`, and `lucide-react` `0.475.0`.
* **Bilingual Content Architecture (`en` / `bn`):** Built structured bilingual dataset in `src/data/site.ts` covering:
  * Brand configuration (`Ontor Event Management`, Banani, Dhaka 1213, Sat–Thu 9:00 AM–6:00 PM BST).
  * **18 Occasion Categories** (Social & Milestones, Corporate & Institutional, Cultural/Campus/Sports, Destination & Custom).
  * **8 Core Services** (`event-planning`, `wedding-event-management`, `corporate-events`, `conferences-exhibitions`, `birthday-parties`, `event-decoration`, `catering`, `destination-events`) with localized deliverables and FAQs.
  * **25 Service Areas** (22 Dhaka neighborhoods + Cox's Bazar + Sundarbans, Khulna + custom fallback) and **48 Curated Venues** with capacities and Google Maps links.
  * **4-Step Workflow** (`Design -> Submit -> Confirm -> Celebrate`) and **8 Value Proposition Benefits**.
* **Visual Design System:** Implemented Deep Navy (`#10243a`), Warm Gold (`#d4b475` / `#b47c21`), Muted Teal (`#176b68`), Warm Ivory (`#f7f5f0`), and Notice Cream (`#fff4d9`) tokens in `src/app/globals.css`.
* **Complete 10-Phase SDLC Documentation Suite:** Authored 76 structured specification, architecture, QA, legal, deployment, and operations documents under `docs/01-*` through `docs/10-*` plus `docs/WEBSITE_BUILD_PLAN.md`.

#### Known Limitations in `v0.1.0`
* Static data only (PostgreSQL/Prisma persistence, Auth.js `/my` & `/admin`, Resend email, and R2 media uploads scheduled for `v1.0.0`).
* Placeholder contact number (`+880 1700-000000`) and CSS gradient placeholders in place until production photography and official Banani hotline are configured.

---

## 3. Production Launch Release Template (`[v1.0.0]` — Upcoming MVP Go-Live)

> **Instructions for Release Manager:** Fill in the exact commit SHA, launch timestamp (BST), and verified counts during the `v1.0.0` Go-Live cutover.

### `[v1.0.0]` — `YYYY-MM-DD` — Production MVP Launch (`www.ontorevents.com`)

**Release Type:** Major Production Launch (Phase 1 MVP)  
**Git Tag / Commit:** `v1.0.0` (`<commit-sha>`)  
**Launch Window:** `YYYY-MM-DD HH:MM–HH:MM BST (UTC+6)`  
**Hosting Region:** Vercel `sin1` (Singapore) + PostgreSQL `ap-southeast-1`  

#### Added
* **Public Bilingual Website (`en` / `bn`):** Full English & Bengali experience across Homepage, Event Design Studio (`#planner`), 18 Occasion Cards, Curated 48-Venue Directory with area filter & live search, 8 Service Detail Pages (`/services/<slug>`), Filterable 8-Category Photo Gallery, FAQ (`/faq`), and Legal Policies (`/privacy-policy`, `/terms`).
* **Lead Capture & Enquiry Pipeline:** Pre-filled Enquiry Modal persisting leads to PostgreSQL with automatic Resend confirmation emails to customers and Banani operations staff, plus persistent WhatsApp Business click-to-chat integration.
* **Client Portal (`/my`):** Auth.js v5 authenticated customer workspace to track submitted event designs, review and approve itemised BDT quotations (with expiry tracking), download PDF quotes, manage guest/RSVP lists, upload reference files, view offline advance payment records, and submit vendor applications.
* **Operations Admin Dashboard (`/admin`):** Role-based (`COORDINATOR`, `ADMIN`, `SUPER_ADMIN`) back office for lead triage, itemised BDT quotation creation & PDF export, offline advance payment & booking ledger management, CMS CRUD for venues/services/gallery, and immutable audit logs.
* **SEO & Observability:** Schema.org JSON-LD (`LocalBusiness`, `WebSite`, `Service`, `FAQPage`), `hreflang` alternates, dynamic `sitemap.xml`, `llms.txt`, Sentry monitoring, and consent-aware analytics.

#### Database Migrations Included
* `2026XXXX_init_core_schema` — Creates `User`, `Session`, `Occasion`, `Service`, `Venue`, `Enquiry`, `Quotation`, `QuotationItem`, `Booking`, `Payment`, `Guest`, `VendorApplication`, `GalleryItem`, `NewsletterSubscriber`, and `AuditLog` tables.

#### Security & Compliance
* Enforced TLS 1.3, HSTS, strict CSP headers, Auth.js HTTP-only cookies, Upstash Redis sliding-window rate limiting, and non-reservation advance-payment notice banner.

#### Operational Notes & Deferred to Phase 2 (`v2.0.0`)
* Online advance payments (**SSLCommerz, bKash, Nagad**) are intentionally deferred to `v2.0.0`; all `v1.0.0` bookings confirm via offline bank transfer / MFS / Banani office receipt recorded in `/admin`.
* Automated WhatsApp Cloud API quotation alerts are deferred to `v2.0.0`.
