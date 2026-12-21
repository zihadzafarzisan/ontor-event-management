# Statement of Work (SOW) — Ontor Event Management Platform

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-06` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Project Manager & Executive Sponsor, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Agreement Overview

This Statement of Work (SOW) defines the exact workstreams, deliverables, exclusions, assumptions, acceptance criteria, and milestone payment/sign-off schedule for the design, development, testing, and production deployment of the **Ontor Event Management Phase 1 Web Platform** (`ontorevents.com`).

* **Client:** Ontor Event Management Bangladesh (Banani, Dhaka 1213)
* **Delivery Team:** Ontor Digital Engineering, UI/UX, QA & Architecture Team
* **Target Engagement Duration:** 12 Weeks (Phase 1 MVP)
* **Repository & Stack:** `e:\Ontor_Event_Management` — Next.js 15 (App Router), React 19, TypeScript 5.8, Tailwind CSS v4, PostgreSQL, Prisma ORM, Auth.js, Resend, Cloudflare R2/Cloudinary, Vercel (`sin1`).

---

## 2. Detailed Scope of Work & Deliverables

| Workstream | Deliverable ID | Concrete Deliverable Description |
| --- | --- | --- |
| **WS-1: Discovery & Documentation** | `DEL-01` | Complete 10-phase documentation suite covering Business Planning, Requirements (BRD/PRD/SRS/FRD/RTM), UI/UX Design System, Technical Architecture, Content/SEO, QA, Legal, Deployment, and Operations Manuals. |
| **WS-2: Brand & Bilingual UI/UX** | `DEL-02` | Responsive design system (`#10243a` navy, `#d4b475` gold, `#176b68` teal, `#f7f5f0` ivory), bilingual (`en`/`bn`) typography rules, wireframes, and WCAG 2.1 AA accessibility specs across desktop (`1440px`), tablet (`768px`), and mobile (`375px`). |
| **WS-3: Database & Backend API** | `DEL-03` | PostgreSQL schema managed via Prisma migrations covering Users, Sessions, Enquiries, EventPlans, Quotations, QuotationLineItems, Bookings, PaymentRecords, Venues, Services, GalleryItems, Guests/RSVPs, Messages, Attachments, and NewsletterSubscribers; validated Next.js Route Handlers & Server Actions. |
| **WS-4: Public Bilingual Website** | `DEL-04` | Production Next.js 15 public site with instant `en`/`bn` toggle: Top utility bar, Header with nested dropdowns, Hero, Notice strip, 18 Occasion cards, 4-Step band, 8 Benefit cards, 8 Service cards, Filterable Gallery (8 categories), Final CTA band, Footer with double opt-in newsletter, sticky `Plan your event` tab, floating WhatsApp FAB, Cookie consent banner, `/services` hub, 8 `/services/[slug]` pages, `/faq`, `/privacy-policy`, and `/terms`. |
| **WS-5: Event Design Studio (`#planner`)** | `DEL-05` | Interactive `#planner` module with 18 event types, guest input (`1–100,000`), expandable venue selector across 25 areas, live search over curated venues (48 target venues) with Google Maps links, 3 venue fallback modes (Recommend, Not listed, Own venue), Transportation & Accommodation toggles, and pre-filled Enquiry Modal with Resend confirmation emails. |
| **WS-6: Client Portal (`/my`)** | `DEL-06` | Auth.js protected Client Portal featuring Sign Up / Sign In / Password Reset, enquiry & plan tracker, itemised BDT quotation viewer with digital approval action & PDF download, menu/decor notes, file sharing, coordinator message thread, payment status tracker, and Guest List / RSVP / Table manager. |
| **WS-7: Admin Operations Dashboard (`/admin`)** | `DEL-07` | RBAC-protected staff portal (`ADMIN`, `COORDINATOR`, `EDITOR`) featuring Enquiry CRM pipeline, itemised BDT quotation builder (with versioning, expiry date & PDF export), offline advance payment ledger & receipt uploader, booking confirmation workflow, and bilingual CMS for Venues, Services, Gallery, and FAQs. |
| **WS-8: SEO, Analytics & Legal** | `DEL-08` | Server-rendered meta tags, `hreflang` (`en`/`bn`), Schema.org JSON-LD (`LocalBusiness`, `WebSite`, `Service`, `FAQPage`), dynamic `sitemap.xml` & `robots.txt`, consent-gated analytics instrumentation, and published Privacy, Terms, Cookie, Booking, and Cancellation pages. |
| **WS-9: QA, Deployment & Handover** | `DEL-09` | Automated CI/CD (GitHub Actions: lint, typecheck, unit/E2E tests), staging & production deployment on Vercel (`sin1`), Cloudflare DNS/SSL/SPF/DKIM/DMARC setup, PostgreSQL backup/PITR verification, UAT sign-off, and staff training session. |

---

## 3. Explicit Exclusions (Out of Scope for This SOW)

The following items are expressly excluded from Phase 1 and require a separate Phase 2/3 SOW or approved Change Request:

1. **Online Payment Gateway Integration:** Live checkout via SSLCommerz, bKash, or Nagad (scheduled for Phase 2; Phase 1 uses verified offline bank/office advance recording).
2. **WhatsApp Cloud API / Automated Chatbot:** Phase 1 includes click-to-chat WhatsApp deep-links (`wa.me`) with pre-filled text, not paid Meta Business API webhook messaging.
3. **Vendor Self-Service Portal & Marketplace:** Third-party vendor logins, bidding, and commission payouts (Phase 3).
4. **Native iOS / Android Mobile Apps:** Phase 1 delivers a responsive web application and mobile-friendly `/my` portal, not App Store/Play Store binaries.
5. **Original Photography Shoots & Paid Ad Spend:** Client provides curated event photos and funds external Facebook/Google ad budgets.
6. **ERP / Accounting Software Sync:** Automated sync to Tally, QuickBooks, or custom ERP systems.

---

## 4. Client Responsibilities & Prerequisites

* Provide verified legal business details, official Banani office address, active phone/WhatsApp number, and domain registrar access by **Week 2**.
* Supply high-resolution, rights-cleared event photography (minimum 24 photos covering all 8 gallery categories and 8 services) by **Week 5**.
* Supply curated venue details for expanding the initial 19 seeded venues to 48+ verified Dhaka, Cox's Bazar, and Sundarbans venues by **Week 7**.
* Review and approve milestone deliverables within **3 business days** of submission to preserve the 12-week schedule.

---

## 5. Acceptance Criteria (Definition of Done)

Deliverables are accepted only when all of the following gates pass:

| Gate | Objective Acceptance Standard |
| --- | --- |
| **Functional Completeness** | 100% of Phase 1 Must-Have requirements (`BR-01`–`BR-15`, `FR-01`–`FR-20`) pass automated and manual test cases with **0 Critical (P1)** and **0 High (P2)** open defects. |
| **Bilingual Completeness** | Full EN/BN toggle works on all public routes and `#planner` with zero raw translation keys or broken Bengali glyph rendering. |
| **Performance** | Mobile Lighthouse Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 95, SEO ≥ 95; LCP ≤ 2.5s on simulated 4G from Singapore/Dhaka. |
| **Security & Auth** | Clean OWASP top-10 checklist pass; unauthorized requests to `/api/admin/*` return `401/403`; strict Zod validation on all public POST endpoints; rate limiting active on enquiry & auth endpoints. |
| **UAT Sign-Off** | Product Owner and Banani Operations Coordinators execute end-to-end UAT (`#planner` → Enquiry → `/admin` BDT Quote → `/my` Approval → Offline Advance → Confirmed Booking) and sign UAT Acceptance Certificate. |

---

## 6. Milestone Schedule & Payment / Sign-Off Gates

| Gate | Milestone | Target Week | Deliverables Verified | Budget Tranche (%) | Amount (BDT) |
| --- | --- | :---: | --- | :---: | ---: |
| **G1** | Discovery, Requirements & Design Freeze | Week 4 | `DEL-01`, `DEL-02` | 20% | ৳ 2,50,000 |
| **G2** | Public Site, `#planner`, Venue Directory & APIs | Week 7 | `DEL-03`, `DEL-04`, `DEL-05` | 35% | ৳ 4,37,500 |
| **G3** | Client Portal (`/my`) & Admin Dashboard (`/admin`) | Week 10 | `DEL-06`, `DEL-07`, `DEL-08` | 30% | ৳ 3,75,000 |
| **G4** | UAT, Production Launch & Handover | Week 12 | `DEL-09` + UAT Sign-off | 15% | ৳ 1,87,500 |
| **Total** | **Phase 1 Professional Services** | **12 Weeks** | **All 9 Deliverables** | **100%** | **৳ 12,50,000** |

*(Excludes direct pass-through Year-1 cloud hosting/SaaS costs of ৳ 1,50,000 and ৳ 1,40,000 contingency reserve managed directly by the Client.)*

---

## 7. Change Control & Warranty

* **Change Requests:** Any scope addition beyond Section 2 requires a written Change Request (per `OEM-DOC-73`) detailing BDT cost and schedule impact, approved by the Executive Sponsor before engineering starts.
* **Post-Launch Warranty:** A **30-calendar-day defect warranty** follows Production Launch (`G4`), covering P1/P2 bug remediation at no additional fee before transitioning to the Maintenance & Support Plan (`OEM-DOC-71`).
