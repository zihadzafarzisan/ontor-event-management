# Project Handover & Closure Document

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-76` |
| **Version** | `1.0.0` |
| **Status** | Final Handover Template (Ready for Sign-Off at `v1.0.0` Acceptance) |
| **Owner** | Project Manager & Delivery Lead |
| **Last Updated** | `2026-12-22` |
| **Client / Receiving Organization** | Ontor Event Management Bangladesh (Banani, Dhaka 1213) |

---

## 1. Purpose

This document formalizes the complete transfer of source code, cloud infrastructure, credentials, documentation, and operational knowledge for **Ontor Event Management (`www.ontorevents.com`)** from the Delivery Team to Ontor Event Management's internal Leadership & Operations Team, closing out Phase 1 (`v1.0.0`) and initiating the warranty and BAU support period.

---

## 2. Deliverable Sign-Off Checklist

| Deliverable ID | Deliverable Category | Repository / Location | Acceptance Criteria | Status |
| --- | --- | --- | --- | :---: |
| `DEL-01` | **Source Code Repository** | GitHub (`ontor-event-management`, `main` & `develop`) | Full Next.js 15 + TypeScript + Tailwind v4 + Prisma + Auth.js codebase; clean CI build; tag `v1.0.0` | [ ] |
| `DEL-02` | **Production & Staging Deployments** | `https://www.ontorevents.com` & `https://staging.ontorevents.com` | Live in Vercel `sin1` + Managed PostgreSQL `ap-southeast-1`; SSL Labs `A`/`A+`; smoke tests green | [ ] |
| `DEL-03` | **Bilingual Public Website (`EN`/`BN`)** | Public routes (`/`, `/services/*`, `/faq`, `/privacy-policy`, `/terms`) | 18 occasions, 8 services, Event Design Studio (`#planner`), 48 curated venues, filterable gallery | [ ] |
| `DEL-04` | **Client Portal (`/my`)** | `https://www.ontorevents.com/my` | Auth.js auth, enquiry/quote tracking, PDF download, quote approval, guest/RSVP manager, vendor form | [ ] |
| `DEL-05` | **Admin Dashboard (`/admin`)** | `https://www.ontorevents.com/admin` | RBAC (`COORDINATOR`/`ADMIN`/`SUPER_ADMIN`), lead triage, BDT quote builder, offline payment ledger, CMS | [ ] |
| `DEL-06` | **CI/CD & Observability Setup** | `.github/workflows/*`, Sentry, Better Stack/Checkly | Automated CI quality gates, CD production workflow, uptime/error alerts active | [ ] |
| `DEL-07` | **Backup & DR Verification** | Neon/Supabase PITR + Offsite R2 Backups | Pre-launch restore drill completed and logged in Doc 65 within RPO/RTO targets | [ ] |
| `DEL-08` | **Complete 10-Phase Documentation Suite** | `docs/README.md`, `docs/WEBSITE_BUILD_PLAN.md`, `docs/01-*` through `docs/10-*` (76 docs) | All 76 documents reviewed, accurate, and accessible in Git repository | [ ] |
| `DEL-09` | **Staff Training & Knowledge Transfer** | Banani Office Training Sessions (Recorded) | Admin staff trained on Doc 69; Tech/Ops handover completed on Docs 61–74 | [ ] |
| `DEL-10` | **IP & Asset Licensing Register** | `docs/08-legal-compliance/60-ip-asset-licensing-register.md` | All source code IP assigned to Ontor Event Management; OSS & photo licenses documented | [ ] |

---

## 3. Credential, Account & Access Transfer Matrix

> **Security Mandate:** All root/billing ownership of third-party accounts **must** belong to **Ontor Event Management Bangladesh** corporate email addresses (e.g., `admin@ontorevents.com` / `tech-ops@ontorevents.com`) with MFA enforced. Never transfer passwords over plain email or WhatsApp. Transfer them exclusively via the organization's shared encrypted password vault (e.g., 1Password / Bitwarden) and verify MFA takeover during handover.

| Platform / Service | Account Purpose | Primary Owner (Client) | Backup Owner | Transfer Actions Required | Verified |
| --- | --- | --- | --- | --- | :---: |
| **Domain Registrar** | `ontorevents.com` ownership & auto-renew | Managing Director | Tech Ops Lead | Transfer registrar billing & contact email; verify Registrar Lock & DNSSEC | [ ] |
| **Cloudflare** | Authoritative DNS, SSL, WAF, R2 Buckets | Tech Ops Lead | Managing Director | Promote client to `Super Administrator`; remove temporary contractor tokens | [ ] |
| **GitHub Organization** | Source repo, Actions, Environments, Secrets | Tech Ops Lead | Managing Director | Assign `Owner` role to client org; audit deploy keys & PATs | [ ] |
| **Vercel Team** | Production & Staging hosting (`sin1`), Env Vars | Tech Ops Lead | Managing Director | Transfer Vercel Pro Team billing & `Owner` role; rotate `VERCEL_TOKEN` | [ ] |
| **Managed PostgreSQL (Neon / Supabase)** | Prod & Staging databases, PITR backups | Tech Ops Lead | Managing Director | Transfer Org Owner & billing; rotate `DATABASE_URL`/`DIRECT_URL` credentials | [ ] |
| **Resend** | Transactional email (`ontorevents.com`) | Tech Ops Lead | Banani Ops Manager | Transfer account ownership; rotate `RESEND_API_KEY` | [ ] |
| **Cloudinary** *(if used)* | Image CDN & transformations | Tech Ops Lead | Creative Lead | Transfer admin ownership & API secret | [ ] |
| **Upstash Redis** | API & Auth rate limiting | Tech Ops Lead | - | Transfer org ownership & rotate REST token | [ ] |
| **Sentry & Better Stack/Checkly** | Error tracking & uptime alerting | Tech Ops Lead | Banani Ops Manager | Confirm alert routing to client on-call phones & `#ontor-incidents` | [ ] |
| **Google Search Console & Analytics** | SEO indexing & conversion tracking | Marketing / Ops Lead | Managing Director | Grant `Owner` role; verify `sitemap.xml` & `GA4`/Plausible access | [ ] |
| **Application `SUPER_ADMIN` (`/admin`)** | Back-office RBAC & staff management | Managing Director | Banani Ops Manager | Create 2 named client `SUPER_ADMIN` accounts; deactivate setup/test accounts | [ ] |

---

## 4. Knowledge Transfer & Training Sign-Off

| Session | Target Audience | Topics Covered | Reference Docs | Completed Date (BST) |
| --- | --- | --- | --- | :---: |
| **KT-01: Operations & `/admin` Workshop** | Banani Coordinators & Finance | Lead triage, itemised BDT quote builder, PDF export, offline advance payment recording, venue/gallery CMS | Doc 69, Doc 70 | `YYYY-MM-DD` |
| **KT-02: Infrastructure, CI/CD & Rollback** | Client Tech / DevOps Support | GitHub Actions pipelines, Vercel `sin1` deploys, instant rollback, Cloudflare DNS/R2, Sentry triage | Docs 61–64, 68, 72 | `YYYY-MM-DD` |
| **KT-03: Backup, DR & Security Hygiene** | Client Tech Ops & Leadership | PostgreSQL PITR restore drill, quarterly maintenance, secret rotation, Risk Register review | Docs 65, 71, 73, 74 | `YYYY-MM-DD` |

---

## 5. Warranty, Defect Liability & Support Transition Terms

* **Hypercare Period (Days 1–14 Post-Launch):** Active daily monitoring by the Delivery Team; all P1/P2 defects resolved under expedited SLA at zero additional cost.
* **Defect Warranty Period (Days 1–90 Post-Acceptance):** Any reproducible bug deviating from the signed Phase 1 specifications (Docs `02`, `08`, `09`, `10`, `54`) is remediated at no additional charge by the Delivery Team.
  * *Exclusions:* Third-party SaaS outages, unauthorized direct database/code modifications by external parties, or net-new Phase 2/Phase 3 feature requests (routed via [73-change-management-document.md](./73-change-management-document.md) and [75-future-development-roadmap.md](./75-future-development-roadmap.md)).
* **Transition to Ongoing Maintenance Retainer (Day 91+):** Ongoing weekly/monthly/quarterly upkeep, dependency security patching, and P1–P4 SLA coverage transition to the Maintenance & Support Plan ([71-maintenance-support-plan.md](./71-maintenance-support-plan.md)).

---

## 6. Known Deferred Items & Post-Closure Backlog

| Item | Target Release | Tracked In |
| --- | --- | --- |
| Online advance payments (**SSLCommerz, bKash, Nagad**) | Phase 2 (`v2.0.0`) | [75-future-development-roadmap.md](./75-future-development-roadmap.md) |
| Official WhatsApp Business Cloud API automated templates | Phase 2 (`v2.0.0`) | [75-future-development-roadmap.md](./75-future-development-roadmap.md) |
| Client testimonials band & multi-event wedding bundler | Phase 1.5 (`v1.1.0`) | [75-future-development-roadmap.md](./75-future-development-roadmap.md) |
| AI Event Budget Estimator, 3D Stage Previews & Vendor Marketplace | Phase 3 (`v3.0.0`) | [75-future-development-roadmap.md](./75-future-development-roadmap.md) |

---

## 7. Formal Project Closure & Acceptance Sign-Off

By signing below, **Ontor Event Management Bangladesh** confirms that all Phase 1 (`v1.0.0`) deliverables, credentials, documentation, and training have been received and accepted in accordance with the Statement of Work ([06-statement-of-work.md](../01-business-planning/06-statement-of-work.md)), formally closing Phase 1 delivery.

| Role | Full Name | Organization | Signature | Date (BST) |
| --- | --- | --- | --- | --- |
| **Managing Director / Project Sponsor** | ______________________ | Ontor Event Management | _______________ | `YYYY-MM-DD` |
| **Banani Operations Manager** | ______________________ | Ontor Event Management | _______________ | `YYYY-MM-DD` |
| **Delivery Lead / Lead Architect** | ______________________ | Delivery Team | _______________ | `YYYY-MM-DD` |
| **Project Manager** | ______________________ | Delivery Team | _______________ | `YYYY-MM-DD` |
