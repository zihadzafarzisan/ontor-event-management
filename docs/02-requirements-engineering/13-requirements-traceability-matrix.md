# Requirements Traceability Matrix (RTM) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-13` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Business Analyst & QA Lead, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Purpose & Traceability Governance

This Requirements Traceability Matrix (RTM) maintains end-to-end bi-directional traceability from **Business Requirements (`BR-01`–`BR-15`)** through **Functional/Non-Functional Requirements (`FR-01`–`FR-20`, `NFR-01`–`NFR-12`)**, **User Stories & Use Cases**, **Design Specifications (`OEM-DOC-16..23`)**, **API / Data Entities (`OEM-DOC-29..31`)**, and **QA Test Cases (`TC-01`–`TC-25` in `OEM-DOC-48`)**. No Phase 1 requirement may ship to production without a mapped design artifact, implementation target, and passing verification test case.

---

## 2. Master Functional Traceability Matrix

| BR ID | FR ID | User Story / Use Case | UI / Design Ref | Primary Route / API Endpoint | Database Entities | QA Test Case ID(s) | Target Phase |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `BR-04` | `FR-01` | `US-01` / `UC-03` | `OEM-DOC-20`, `OEM-DOC-21` (Bilingual Typography & Header) | `/?lang=en\|bn`, `oem_locale` cookie | `SiteContent` (static + DB CMS) | `TC-01`, `TC-02` | Phase 1 |
| `BR-05`, `BR-11` | `FR-02` | `US-02` / `UC-03` | `OEM-DOC-16`, `OEM-DOC-19` (Homepage & 18 Occasions) | `/` (SSR/ISR) | `Occasion`, `Benefit` | `TC-03`, `TC-04` | Phase 1 |
| `BR-01`, `BR-13` | `FR-03` | `US-03`, `US-05` / `UC-01` | `OEM-DOC-18`, `OEM-DOC-19` (`#planner` Studio Wireframe) | `/#planner` (Client State → Modal) | `Enquiry`, `EventPlan` | `TC-05`, `TC-06` | Phase 1 |
| `BR-02`, `BR-13` | `FR-04` | `US-03` / `UC-02` | `OEM-DOC-19`, `OEM-DOC-20` (Venue Accordion & Search) | `GET /api/venues?area=&q=` | `Venue` | `TC-07`, `TC-08` | Phase 1 |
| `BR-02` | `FR-05` | `US-04` / `UC-02` | `OEM-DOC-18` (Venue Fallback Flow) | `/#planner` → `POST /api/enquiries` | `Enquiry` (`venueMode`, `customVenue`) | `TC-09` | Phase 1 |
| `BR-01`, `BR-03`, `BR-07` | `FR-06` | `US-06` / `UC-01` | `OEM-DOC-19`, `OEM-DOC-23` (Accessible Enquiry Modal) | `POST /api/enquiries` | `Enquiry`, `EventPlan` | `TC-10`, `TC-11` | Phase 1 |
| `BR-03`, `BR-07` | `FR-07` | `US-06` / `UC-01`, `UC-08` | `OEM-DOC-33` (Resend Email Templates) | Internal Email Service (`Resend`) | `EmailLog` | `TC-12` | Phase 1 |
| `BR-05`, `BR-14` | `FR-08` | `US-07` / `UC-03` | `OEM-DOC-17`, `OEM-DOC-35` (Service Detail Template) | `/services`, `/services/[slug]` | `Service`, `ServiceFaq` | `TC-13` | Phase 1 |
| `BR-06` | `FR-09` | `US-08` / `UC-03` | `OEM-DOC-19`, `OEM-DOC-20` (Gallery Filter & Lightbox) | `/#gallery`, `GET /api/gallery` | `GalleryItem` | `TC-14` | Phase 1 |
| `BR-11` | `FR-10` | `US-10` / `UC-03` | `OEM-DOC-35`, `OEM-DOC-55..59` (FAQ & Legal Pages) | `/faq`, `/privacy-policy`, `/terms` | `FaqItem` | `TC-15` | Phase 1 |
| `BR-07`, `BR-11` | `FR-11` | `US-10` / `UC-03` | `OEM-DOC-20`, `OEM-DOC-57` (Sticky Tab, WhatsApp FAB, Cookies) | Global Layout Chrome | Browser Consent Cookie | `TC-16` | Phase 1 |
| `BR-12` | `FR-12` | `US-09` / `UC-04` | `OEM-DOC-19` (Footer Newsletter) | `POST /api/newsletter/subscribe`, `GET /api/newsletter/verify` | `NewsletterSubscriber` | `TC-17` | Phase 1 |
| `BR-08`, `BR-15` | `FR-13` | `US-11` / `UC-05` | `OEM-DOC-18`, `OEM-DOC-32` (Auth.js Portal Gate) | `/my/login`, `/my/register`, `/api/auth/[...nextauth]` | `User`, `Session`, `VerificationToken` | `TC-18`, `TC-19` | Phase 1 |
| `BR-03`, `BR-08` | `FR-14` | `US-12` / `UC-06` | `OEM-DOC-20` (Portal Quote Viewer & Approval) | `/my/events/[id]/quotes`, `POST /api/portal/quotations/[id]/approve` | `Quotation`, `QuotationLineItem`, `AuditLog` | `TC-20` | Phase 1 |
| `BR-08`, `BR-13` | `FR-15` | `US-13` / `UC-07` | `OEM-DOC-20` (Guest List & RSVP Table) | `/my/events/[id]/guests`, `/api/portal/events/[id]/guests` | `Guest` | `TC-21` | Phase 1 |
| `BR-08` | `FR-16` | `US-14` / `UC-07` | `OEM-DOC-20` (Portal Messaging & File Gallery) | `/api/portal/events/[id]/messages`, `/api/portal/uploads` | `Message`, `Attachment` | `TC-22` | Phase 1 |
| `BR-09` | `FR-17` | `US-15` / `UC-08` | `OEM-DOC-44` (Admin Pipeline Spec) | `/admin/enquiries`, `GET/PATCH /api/admin/enquiries` | `Enquiry`, `User`, `AuditLog` | `TC-23` | Phase 1 |
| `BR-03`, `BR-09` | `FR-18` | `US-16` / `UC-08` | `OEM-DOC-44` (BDT Quote Builder & PDF) | `/admin/quotations`, `POST /api/admin/quotations` | `Quotation`, `QuotationLineItem` | `TC-24` | Phase 1 |
| `BR-09`, `BR-10` | `FR-19` | `US-17` / `UC-09` | `OEM-DOC-44`, `OEM-DOC-58` (Offline Ledger + P2 Hook) | `/admin/payments`, `POST /api/admin/payments` | `PaymentRecord`, `Booking`, `AuditLog` | `TC-25` | Phase 1 (Offline) / Phase 2 (Online) |
| `BR-04`, `BR-09` | `FR-20` | `US-18` / `UC-10` | `OEM-DOC-44` (Admin Bilingual CMS) | `/api/admin/venues`, `/api/admin/gallery`, `/api/admin/faqs` | `Venue`, `GalleryItem`, `Service`, `FaqItem` | `TC-26` | Phase 1 |

---

## 3. Non-Functional Traceability Matrix

| BR ID | NFR ID | Requirement Focus | Architecture / Implementation Control | Verification Artifact / Test |
| :---: | :---: | :--- | :--- | :--- |
| `BR-15` | `NFR-01` | Core Web Vitals (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) | Next.js 15 SSR/ISR, `next/image` WebP/AVIF, Vercel `sin1` Singapore edge | `OEM-DOC-50` (Lighthouse CI & 4G Dhaka test) |
| `BR-15` | `NFR-02` | 99.9% Monthly Uptime | Managed Vercel + PostgreSQL + `/api/health` synthetic probe | `OEM-DOC-72` (Monitoring & Alerting) |
| `BR-15` | `NFR-03` | 5× Peak Wedding Season Burst Scalability | Serverless edge scaling + Prisma connection pooling | `OEM-DOC-50` (k6 Load Test Report) |
| `BR-15` | `NFR-04` | Security, TLS 1.3, Auth.js RBAC, Zod, Rate Limiting | Middleware guards, Zod validation, Upstash/in-memory rate limiter, HSTS | `OEM-DOC-32`, `OEM-DOC-51` (Security Test Report) |
| `BR-11`, `BR-15` | `NFR-05` | Privacy, Consent-Gated Analytics, PII Isolation | Cookie consent state gating GA4/Meta Pixel; owner-scoped DB queries | `OEM-DOC-55`, `OEM-DOC-57`, `OEM-DOC-51` |
| `BR-04` | `NFR-06` | WCAG 2.1 AA Accessibility | Semantic HTML5, focus-trapped modals, ARIA pressed/expanded, 4.5:1 contrast | `OEM-DOC-23`, `OEM-DOC-52` (axe-core Audit) |
| `BR-04` | `NFR-07` | Bilingual UTF-8 & Bengali Script Rendering | Typed `LocalizedText { en, bn }`, UTF-8 PostgreSQL & PDF fonts | `OEM-DOC-48` (`TC-01`, `TC-02`) |
| `BR-14` | `NFR-08` | SEO, `hreflang`, Schema.org JSON-LD | Next.js `generateMetadata`, dynamic `sitemap.ts`, JSON-LD components | `OEM-DOC-37` (SEO Strategy & Rich Results Test) |
| `BR-09` | `NFR-09` | Code Quality & Maintainability | TypeScript strict, ESLint, Prisma migrations, GitHub Actions CI | `OEM-DOC-41`, `OEM-DOC-64` |
| `BR-15` | `NFR-10` | Backup & Disaster Recovery (RPO ≤ 15m, RTO ≤ 1h) | Automated daily Postgres snapshots + PITR + R2 bucket versioning | `OEM-DOC-65` (Backup & DR Drill) |
| `BR-09`, `BR-10` | `NFR-11` | Observability & Immutable Audit Trail | Sentry error alerts + `AuditLog` table on quote/payment/CMS mutations | `OEM-DOC-72`, `OEM-DOC-48` (`TC-24`, `TC-25`) |
| `BR-01` | `NFR-12` | Cross-Browser & Mobile (`360px`–`1920px`) | Tailwind v4 responsive breakpoints tested on iOS Safari & Android Chrome | `OEM-DOC-49` (Compatibility Report) |

---

## 4. Coverage Verification Summary

* **Business Requirements Covered:** `15 / 15` (`100%`)
* **Functional Requirements Covered:** `20 / 20` (`100%`)
* **Non-Functional Requirements Covered:** `12 / 12` (`100%`)
* **Orphaned Requirements:** `0`
