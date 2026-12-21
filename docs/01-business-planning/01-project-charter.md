# Project Charter — Ontor Event Management Web Platform

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-01` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Executive Sponsor & Project Manager, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Executive Summary

**Ontor Event Management** (`Ontor Event Management Bangladesh`, headquartered in Banani, Dhaka 1213) is launching a modern, bilingual (`English` / `বাংলা`) full-service event planning and lead-conversion web platform. The platform enables families, corporate organizers, institutional planners, and destination hosts across **Dhaka, Cox's Bazar, and the Sundarbans** to design events online via an interactive **Event Design Studio (`#planner`)**, explore **18 occasion categories**, browse **8 specialized service lines**, filter a **curated venue directory**, and request **free, non-binding itemised quotations in Bangladeshi Taka (BDT)**.

Built on **Next.js 15 (App Router), TypeScript, Tailwind CSS v4, PostgreSQL with Prisma ORM, and Auth.js**, the platform replaces manual phone-and-spreadsheet intake with an integrated digital workflow: public lead capture feeds directly into an internal **Admin Operations Dashboard (`/admin`)** and a customer-facing **Client Self-Service Portal (`/my`)**. Phase 1 launches with verified offline advance payments (bank transfer or Banani office payment), while Phase 2 introduces local online payment gateways (**SSLCommerz, bKash, and Nagad**) and WhatsApp Cloud API automation.

---

## 2. Business Purpose & Strategic Alignment

Bangladesh's urban event management industry—especially Dhaka's wedding, corporate summit, and winter destination seasons (November–March)—suffers from opaque pricing, fragmented WhatsApp-only communication, and slow turnaround on quotations. Ontor Event Management's platform directly addresses these market gaps by:

1. **Standardizing Discovery & Lead Capture:** Guiding prospects through a zero-friction, 4-step funnel (**01. Design → 02. Submit → 03. Confirm → 04. Celebrate**) without forcing account creation upfront.
2. **Establishing Price Transparency:** Delivering structured, itemised BDT quotations with clear validity dates and explicit non-reservation disclaimers.
3. **Serving Bilingual Audiences:** Providing first-class English and Bengali (`en`/`bn`) interfaces so multi-generational wedding families and corporate procurement teams experience equal clarity.
4. **Centralizing Operations:** Giving coordinators in Banani a single source of truth for enquiries, venue shortlists, quotation versions, advance payment records, and client guest/RSVP lists.

---

## 3. Project Objectives & Measurable Success Criteria

| Objective ID | Objective Statement | Target KPI / Metric | Measurement Window |
| --- | --- | --- | --- |
| **OBJ-01** | Launch production bilingual web platform with Event Design Studio | 100% of Phase 1 MVP features live in `en` and `bn` with zero P1 defects | Launch Day (Week 12) |
| **OBJ-02** | Drive high-intent event enquiries online | ≥ 120 qualified enquiries per month via `#planner` and enquiry modal | Months 1–3 post-launch |
| **OBJ-03** | Accelerate quotation turnaround time | Median quote delivery ≤ 24 business hours (down from 72+ hours manual) | First 90 days |
| **OBJ-04** | Convert digital enquiries into confirmed advance-paid bookings | ≥ 18% enquiry-to-confirmed-booking conversion rate | Months 3–6 post-launch |
| **OBJ-05** | Achieve fast mobile performance on Dhaka 4G networks | Core Web Vitals: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1; ≥ 90 Lighthouse SEO | Continuous / Monthly |
| **OBJ-06** | Enable client self-service adoption | ≥ 65% of confirmed clients actively view quotes and manage RSVPs in `/my` | Month 6 post-launch |

---

## 4. High-Level Scope Definition

### 4.1 In-Scope (Phase 1 MVP)

* **Public Marketing & Conversion Site:** Bilingual (`en`/`bn`) homepage with top utility bar, sticky header, hero banner, non-reservation notice strip, **18 occasion cards**, 4-step process showcase, **8 benefit cards**, **8 service cards**, filterable **photo gallery (8 categories)**, final CTA band, and footer with newsletter double opt-in.
* **Event Design Studio (`#planner`):** Interactive selection of occasion (18 types), expected guest count (`1–100,000`, default `300`), expandable preferred venue selector across **25 area options** (22 Dhaka neighborhoods + `Cox's Bazar`, `Sundarbans, Khulna`, and `My area is not listed`), live search over curated venues (starting with 19 seeded venues and expandable to 48+ via Admin), Google Maps deep-links, BYO-venue / recommend-a-venue fallbacks, and optional **Transportation** and **Accommodation** toggles.
* **Pre-Filled Enquiry Modal & Lead Pipeline:** Seamless transfer of `#planner` selections into the enquiry modal (Name, Phone/WhatsApp, Email, Event Type, Event Date, Guests, Budget in BDT, Message, Newsletter opt-in), persisted to PostgreSQL with automated confirmation emails via Resend.
* **Dedicated Service & Policy Pages:** `/services` hub, **8 conversion-optimized service detail pages** (`/services/[slug]`), `/faq`, `/privacy-policy`, and `/terms`.
* **Client Portal (`/my`):** Auth.js authentication (Sign Up, Sign In, Password Reset), submitted plans/enquiries, itemised BDT quotation viewer with online approval, menu/decor notes, guest list & RSVP tracker, file sharing, and booking payment status.
* **Admin Operations Dashboard (`/admin`):** Role-based access control (Super Admin, Event Coordinator, Content Editor), enquiry CRM pipeline, itemised BDT quotation builder with PDF export, offline advance payment verification ledger, and CMS for venues, gallery items, services, and FAQs.

### 4.2 Out-of-Scope for Phase 1 (Deferred to Phase 2 / Phase 3)

* Online payment gateway processing (**SSLCommerz, bKash, Nagad**) — planned for **Phase 2**.
* Automated WhatsApp Cloud API transactional notifications & two-way bot — planned for **Phase 2**.
* Self-service Vendor Marketplace & Vendor Application Portal — planned for **Phase 3**.
* AI Budget Estimator, interactive 3D Stage Previews, and native mobile apps — planned for **Phase 3**.
* Instant automated venue inventory locking (venue availability always requires human team verification).

---

## 5. Key Stakeholders & Governance Structure

| Role | Name / Function | Responsibilities & Authority |
| --- | --- | --- |
| **Executive Sponsor** | Managing Director, Ontor Event Management | Final budget approval, strategic sign-off, commercial policy authority |
| **Product Owner** | Head of Operations & Client Services (Banani Office) | Prioritizes backlog, validates BDT quotation templates, approves UAT |
| **Project Manager** | Technical Project Manager | Manages timeline, milestones, risk register, and stakeholder reporting |
| **Lead Architect / Tech Lead** | Full-Stack Next.js Architect | Owns system architecture, Prisma schema, security posture, and CI/CD |
| **UI/UX Designer** | Brand & Product Designer | Owns Navy/Gold/Teal/Ivory design system, wireframes, and EN/BN typography |
| **Full-Stack Engineers (2)** | Frontend & Backend Developers | Implement Next.js 15 App Router UI, APIs, `/my` portal, and `/admin` dashboard |
| **QA & Security Lead** | QA Engineer | Executes test plan, bilingual QA, WCAG 2.1 AA, performance, and UAT gating |
| **Content & SEO Specialist** | Bilingual Copywriter & Marketer | Produces EN/BN copy, curated event photography, and Dhaka SEO metadata |

---

## 6. High-Level Timeline & Milestone Summary

The Phase 1 MVP spans **12 weeks** from project kickoff to production launch on Vercel (`sin1` Singapore edge region for low Dhaka latency):

| Milestone | Target Week | Key Gate Deliverable |
| --- | --- | --- |
| **M0 — Kickoff & Discovery** | Weeks 1–2 | Approved Charter, BRD, SOW, Personas, PRD, SRS, and RTM |
| **M1 — Brand & UI/UX Freeze** | Weeks 3–4 | Design System (`#10243a` / `#d4b475` / `#176b68` / `#f7f5f0`), bilingual wireframes |
| **M2 — Architecture & Database** | Week 5 | Prisma PostgreSQL schema, Auth.js setup, API specs, seed data |
| **M3 — Public Site & `#planner`** | Weeks 6–7 | Bilingual homepage, 18 occasions, 8 services, `#planner`, venue directory, enquiry API |
| **M4 — Client Portal (`/my`)** | Weeks 8–9 | Auth gate, enquiry/quote viewer, approval flow, guest/RSVP manager |
| **M5 — Admin Dashboard (`/admin`)** | Week 10 | Lead pipeline, itemised BDT quote builder, offline payment ledger, venue/gallery CMS |
| **M6 — QA, Security & UAT** | Week 11 | Automated tests, WCAG/SEO audit, bilingual verification, Executive UAT sign-off |
| **M7 — Production Launch** | Week 12 | DNS/SSL cutover, smoke testing (BST UTC+6), staff training, handover |

---

## 7. Budget Summary & Funding Authorization

| Cost Category | Estimated Budget (BDT) | Notes |
| --- | --- | --- |
| Discovery, UI/UX Design & Bilingual Content | ৳ 2,40,000 | Design system, EN/BN copywriting, original event photography curation |
| Engineering & Architecture (12 Weeks) | ৳ 8,50,000 | Next.js 15, Prisma/PostgreSQL, Auth.js, `/my`, `/admin`, CI/CD |
| QA, Security Testing & Performance Tuning | ৳ 1,60,000 | Cross-device mobile QA, Lighthouse/CWV tuning, security audit |
| Year-1 Cloud Infrastructure & Third-Party SaaS | ৳ 1,50,000 | Vercel Pro, Managed PostgreSQL, Cloudflare R2/Cloudinary, Resend, Domain |
| Contingency Reserve (10%) | ৳ 1,40,000 | Scope variance or peak-season load scaling buffer |
| **Total Phase 1 Authorized Budget** | **৳ 15,40,000** | *Approx. USD 12,800 at 120 BDT/USD* |

---

## 8. Key Assumptions, Constraints & Risks

### Assumptions
* Original event photographs from Ontor Event Management's portfolio are licensed and ready by Week 5.
* Banani operations coordinators will staff incoming web enquiries Saturday–Thursday, 9:00 AM–6:00 PM BST.
* Phase 1 clients accept offline bank transfers (EFTN/NPSB/RTGS) or in-office advance payments before booking confirmation.

### Constraints
* **No Automated Venue Booking:** Venue selections in `#planner` are non-binding preferences; final availability must be verified by staff with partner venues (e.g., InterContinental Dhaka, ICCB, Sena Kunja, Sayeman Beach Resort).
* **Technology Mandate:** Must use the established Next.js 15, React 19, TypeScript, Tailwind CSS v4, PostgreSQL/Prisma, and Auth.js stack.
* **Launch Deadline:** Must go live ahead of the peak November–March wedding and destination event season.

### Top-Level Risks
1. **Peak-Season Traffic Spikes:** Social media campaigns during winter wedding season could surge concurrent traffic; mitigated via Next.js ISR/caching and Vercel Singapore edge delivery.
2. **Bilingual Parity Drift:** New content added only in English degrades Bengali UX; mitigated via typed `LocalizedText { en, bn }` validation rules in the Admin CMS.
3. **Slow Coordinator Follow-Up:** High lead volume without SLA discipline erodes conversion; mitigated via automated Resend alerts and Admin SLA aging badges (`>24h unquoted`).

---

## 9. Formal Authorization

| Approver Role | Signature / Approval Status | Date |
| --- | --- | --- |
| Managing Director (Executive Sponsor) | Approved for Phase 1 Execution | `2026-12-22` |
| Head of Operations (Product Owner) | Approved — Operational Scope Verified | `2026-12-22` |
| Lead Architect | Approved — Technical Baseline Confirmed | `2026-12-22` |
