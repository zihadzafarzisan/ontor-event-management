# Feasibility Study — Ontor Event Management Web Platform

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-05` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Lead Architect & Finance Lead, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Executive Feasibility Verdict

**Overall Assessment: HIGHLY FEASIBLE (Recommended to Proceed Immediately).**

Building the Ontor Event Management platform on **Next.js 15 (App Router), TypeScript, Tailwind CSS v4, PostgreSQL/Prisma, and Auth.js** is technically low-risk, operationally aligned with Ontor's Banani team workflows, and financially compelling—reaching full ROI within **4 to 6 months** of launch via incremental wedding and corporate bookings.

---

## 2. Technical Feasibility

### 2.1 Architecture & Stack Assessment
The repository (`e:\Ontor_Event_Management`) already has a verified **Next.js 15.2.4 + React 19 + TypeScript 5.8 + Tailwind CSS v4 + `lucide-react`** scaffold with structured bilingual domain data (`src/data/site.ts`).

| Technical Dimension | Assessment | Justification & Mitigation |
| --- | --- | --- |
| **Frontend & Bilingual SSR/ISR** | Low Risk | Next.js 15 App Router natively supports server-rendered EN/BN routes, SEO metadata, JSON-LD, and fast mobile hydration. |
| **Database & ORM** | Low Risk | PostgreSQL + Prisma provides strict relational integrity across Enquiries, Quotations, LineItems, Venues, Guests/RSVPs, and PaymentRecords. |
| **Authentication & RBAC** | Low Risk | Auth.js v5 provides battle-tested session cookies, credentials/magic-link flows, and clean role separation (`CLIENT`, `COORDINATOR`, `ADMIN`). |
| **Hosting & Dhaka Latency** | Low Risk | Deploying to Vercel Singapore (`sin1`) + Managed PostgreSQL in Singapore yields ~45–65ms RTT from Dhaka ISPs, drastically outperforming US/EU servers. |
| **Media & Email Services** | Low Risk | Cloudflare R2 / Cloudinary CDN optimizes high-res event gallery photos (`WebP`/`AVIF`); Resend handles SPF/DKIM/DMARC transactional emails reliably. |
| **Phase 2 Payment Readiness** | Low Risk | Designing an abstract `PaymentTransaction` model in Phase 1 ensures **SSLCommerz, bKash, and Nagad** webhook integrations drop in without schema rewrites. |

### 2.2 Technical Verdict
**Feasible.** All selected technologies are mature, widely supported in the Bangladesh engineering talent market, and carry zero vendor lock-in for core data.

---

## 3. Operational Feasibility

| Operational Area | Current Readiness | Required Enablement |
| --- | --- | --- |
| **Enquiry Triage & Quoting** | High — Banani coordinators already prepare custom BDT estimates | 2-hour staff training on `/admin` pipeline & quotation templates prior to launch |
| **Venue Data Maintenance** | Medium — 19 venues seeded in `src/data/site.ts` | Operations team to curate and verify 29+ additional venues (reaching 48+) by Week 8 |
| **Bilingual Content Governance** | High — Team is fluent in English and Bengali | Enforce mandatory `en` + `bn` fields in `/admin` CMS before publishing any service/gallery item |
| **Offline Payment Verification** | High — Standard bank transfer & office receipt process already active | Staff must log bank reference numbers & receipt scans inside `/admin` to flip booking status to `Confirmed` |
| **Customer Support Hours** | High — Office operates Sat–Thu, 9:00 AM–6:00 PM BST | Auto-responder email sets clear expectation for Friday/after-hours submissions |

### Operational Verdict
**Feasible.** The platform codifies Ontor's existing consultative sales process rather than forcing an unnatural self-checkout model.

---

## 4. Financial Feasibility & BDT Cost-Benefit Analysis

### 4.1 Phase 1 Capital Expenditure (Build & Launch)

| Item | Amount (BDT) |
| --- | ---: |
| Discovery, Brand UI/UX & Bilingual Copy/Media | ৳ 2,40,000 |
| Full-Stack Development (Next.js 15, DB, `/my`, `/admin`) | ৳ 8,50,000 |
| QA, Security, Performance & UAT | ৳ 1,60,000 |
| Contingency Reserve (10%) | ৳ 1,40,000 |
| **Total Phase 1 CapEx** | **৳ 13,90,000** |

### 4.2 Annual Operating Expenditure (Year-1 Run Rate)

| Recurring Service | Monthly (BDT) | Annual (BDT) |
| --- | ---: | ---: |
| Vercel Pro Hosting (`sin1` edge + bandwidth) | ৳ 2,500 | ৳ 30,000 |
| Managed PostgreSQL (Neon / Supabase / RDS Singapore) | ৳ 3,000 | ৳ 36,000 |
| Media CDN (Cloudflare R2 / Cloudinary) & Resend Email | ৳ 2,000 | ৳ 24,000 |
| Domain, DNS, Sentry Monitoring & SSL | ৳ 1,500 | ৳ 18,000 |
| Ongoing Maintenance & Minor Enhancements Retainer | ৳ 25,000 | ৳ 3,00,000 |
| **Total Annual OpEx (incl. maintenance)** | **৳ 34,000** | **৳ 4,08,000** |

*(Note: Core SaaS infrastructure alone is only ৳ 1,08,000/year, well within the ৳ 1,50,000 Year-1 cloud allocation in the Project Charter.)*

### 4.3 Projected Revenue & ROI (Conservative 12-Month Forecast)

Assuming conservative digital acquisition of **100 qualified web enquiries/month** (1,200/year), a **15% confirmed booking conversion rate** (180 bookings/year, or 15 bookings/month), an average event gross value of **৳ 4,50,000**, and an average net agency margin of **18% (৳ 81,000 net contribution per booking)**:

| Financial Metric | Conservative Year-1 Projection |
| --- | ---: |
| Qualified Web Enquiries | 1,200 / year |
| Confirmed Bookings (15% conversion) | 180 / year |
| Incremental Digital Bookings Attributable to Platform (25% lift) | 45 incremental bookings / year |
| Net Agency Margin per Incremental Booking (18% of ৳ 4.5L avg) | ৳ 81,000 |
| **Incremental Net Contribution (Year 1)** | **৳ 36,45,000** |
| Total Year-1 Investment (CapEx ৳ 13.90L + OpEx ৳ 4.08L) | ৳ 17,98,000 |
| **Net Year-1 Benefit** | **+৳ 18,47,000** |
| **Estimated Payback Period** | **~5.9 Months** (or ~23 incremental bookings) |
| **Year-1 ROI** | **102.7%** |

---

## 5. Schedule Feasibility

| Phase / Stream | Duration | Critical Path Dependencies |
| --- | --- | --- |
| Discovery, BRD, PRD & Architecture Specs | Weeks 1–2 | Executive scope sign-off |
| Design System & Bilingual Wireframes | Weeks 3–4 | Brand token freeze (`#10243a`, `#d4b475`, `#176b68`, `#f7f5f0`) |
| Core Engineering (DB, Public Site, `#planner`) | Weeks 5–7 | Prisma schema freeze & curated venue data |
| Client Portal (`/my`) & Admin Dashboard (`/admin`) | Weeks 8–10 | Auth.js RBAC & PDF quotation template approval |
| QA, Performance, Security & UAT | Week 11 | Bilingual content completion & staging deployment |
| Production Cutover & Staff Handover | Week 12 | DNS/SSL configuration & Go/No-Go checklist pass |

### Schedule Verdict
**Feasible.** A 12-week cadence with 2 full-stack engineers and parallel design/content tracks is realistic, leaving a 1-week stabilization buffer before peak-season marketing ramps up.

---

## 6. Legal & Regulatory Feasibility

* **Data Privacy & Consumer Transparency:** Explicit cookie consent banner, Privacy Policy, Terms & Conditions, non-reservation notice, and 30-day cancellation/refund terms align with Bangladesh e-commerce/digital commerce best practices and the Cyber Security Act framework.
* **Payment Compliance:** Deferring online gateway checkout to Phase 2 eliminates PCI-DSS/merchant KYC delays during Phase 1 launch while allowing SSLCommerz/bKash/Nagad merchant onboarding to run in parallel during Weeks 8–14.
