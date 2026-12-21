# Project Management Plan (PMP) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-07` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Technical Project Manager, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Management Methodology & Cadence

Ontor Event Management's Phase 1 web platform is executed using a **Hybrid Agile-Stage-Gate methodology**: fixed milestone gates govern executive sign-off (Discovery, Design, Beta, Launch), while engineering executes in **six 2-week Sprints** (12 weeks total) using GitHub Projects, Pull Request code reviews, and continuous Vercel preview deployments.

### Operating Ceremonies (BST, UTC+6)
* **Daily Standup (15 min):** Sun–Thu, 10:00 AM BST (aligned with Bangladesh workweek; Friday–Saturday engineering weekend or Saturday ops sync as needed).
* **Sprint Planning & Demo:** Every 2nd Sunday (start of sprint) and Thursday (end-of-sprint live demo on Vercel Preview URL).
* **Weekly Executive Status Report:** Every Thursday 4:00 PM BST summarizing RAG status, burn rate, completed tasks, blockers, and upcoming decisions.

---

## 2. Work Breakdown Structure (WBS)

| WBS ID | Phase / Work Package | Key Activities | Owner | Duration |
| --- | --- | --- | --- | --- |
| **1.0** | **Discovery & Requirements** | Project Charter, BRD (`BR-01`..`BR-15`), Competitor Analysis, Personas, Feasibility, SOW, PRD, SRS, FRD, User Stories, Use Cases, RTM, MoSCoW | PM / BA / PO | Weeks 1–2 |
| **2.0** | **Brand Identity & UI/UX** | Visual design system (`#10243a`, `#d4b475`, `#176b68`, `#f7f5f0`), IA, Sitemap, User Flows, Responsive Wireframes, Interactive Prototype, WCAG 2.1 AA specs | UI/UX Designer | Weeks 3–4 |
| **3.0** | **Technical Architecture & Infra** | Prisma PostgreSQL ERD, Data Dictionary, REST/Action API spec, Auth.js RBAC, Security Architecture, Vercel/DB/R2/Resend setup, GitHub Actions CI | Lead Architect | Weeks 4–5 |
| **4.0** | **Public Site & `#planner` Build** | Bilingual routing/state (`en`/`bn`), Homepage sections, 18 Occasion cards, 8 Service pages, `#planner` with 25 areas & curated venue search, Enquiry Modal + Resend alerts, Gallery, FAQ, Legal pages | Frontend + Backend Eng | Weeks 6–7 |
| **5.0** | **Client Portal (`/my`) Build** | Auth.js login/register/reset, Client dashboard, Enquiry history, Itemised BDT Quotation viewer & digital approval, Guest/RSVP/Table manager, Messages & File attachments | Frontend + Backend Eng | Weeks 8–9 |
| **6.0** | **Admin Dashboard (`/admin`) Build** | RBAC guards, Enquiry Kanban/pipeline, Itemised BDT Quote Builder + PDF export, Offline Advance Payment ledger & receipt upload, Venue/Service/Gallery/FAQ bilingual CMS | Backend + Frontend Eng | Weeks 9–10 |
| **7.0** | **Content, SEO & Legal Finalization** | Full EN/BN copy QA, 48+ curated venue records, 24+ original event photos, JSON-LD, `hreflang`, `sitemap.xml`, Privacy/Terms/Cookie/Refund legal review | Content / SEO / Legal | Weeks 6–10 (parallel) |
| **8.0** | **QA, Security & UAT** | Automated unit/E2E Playwright suite, 4G Dhaka mobile performance tests, OWASP security tests, WCAG 2.1 AA check, Banani staff UAT sign-off | QA Lead + PO | Week 11 |
| **9.0** | **Production Cutover & Handover** | Cloudflare DNS/SSL/SPF/DKIM, DB migration, production deploy (`sin1`), smoke tests, staff training, Admin/User manuals, warranty transition | Architect + PM | Week 12 |

---

## 3. Master Timeline & Sprint Plan (12 Weeks)

```mermaid
flowchart LR
  S1["Sprint 1 (W1-W2)\nDiscovery, BRD, PRD, SRS"] --> S2["Sprint 2 (W3-W4)\nDesign System & Architecture"]
  S2 --> S3["Sprint 3 (W5-W6)\nDB, Auth.js, Bilingual Public UI"]
  S3 --> S4["Sprint 4 (W7-W8)\nEvent Planner, Venues, Enquiry API"]
  S4 --> S5["Sprint 5 (W9-W10)\nClient Portal /my & Admin /admin"]
  S5 --> S6["Sprint 6 (W11-W12)\nQA, UAT, DNS/SSL & Launch"]
```

| Milestone ID | Milestone Name | Target Date (Relative) | Exit Gate Criteria |
| --- | --- | --- | --- |
| **M1** | Requirements Baseline Frozen | End of Week 2 | BRD, PRD, SRS, RTM signed off by Sponsor & PO |
| **M2** | Design & Schema Freeze | End of Week 4 | Design system, wireframes, and Prisma schema approved |
| **M3** | Public Site & `#planner` Demo | End of Week 7 | Live preview of bilingual public site, venue search & quote intake |
| **M4** | Feature Complete (Beta) | End of Week 10 | `/my` portal and `/admin` quote/payment/CMS workflows complete |
| **M5** | UAT & Go/No-Go Approval | End of Week 11 | Zero P1/P2 defects; Go/No-Go checklist (`OEM-DOC-66`) 100% green |
| **M6** | Production Launch & Closure | End of Week 12 | `ontorevents.com` live on TLS 1.3; staff trained; Handover signed |

---

## 4. RACI Responsibility Matrix

*R = Responsible, A = Accountable, C = Consulted, I = Informed*

| Activity / Deliverable | Executive Sponsor | Product Owner (Ops) | Project Manager | Lead Architect | Full-Stack Engineers | UI/UX Designer | QA Lead | Content & SEO |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Project Charter, Budget & SOW | **A** | C | **R** | C | I | I | I | I |
| BRD, PRD & Backlog Priority | C | **A** | **R** | C | I | C | C | C |
| Brand & Bilingual UI/UX System | I | **A** | I | C | C | **R** | C | C |
| System Architecture & Prisma DB | I | I | I | **A / R** | C | I | C | I |
| Public Site, `#planner` & APIs | I | C | I | **A** | **R** | C | C | C |
| `/my` Portal & `/admin` Dashboard | I | **A** | I | C | **R** | C | C | I |
| Bilingual Content, Photos & Venues | I | **A** | I | I | I | C | C | **R** |
| Automated Testing & Security QA | I | I | I | C | C | I | **A / R** | I |
| User Acceptance Testing (UAT) | C | **A / R** | C | I | C | I | **R** | I |
| Production Launch & Handover | **A** | C | **R** | **R** | C | I | C | I |

---

## 5. Budget Control & Allocation Plan

| Cost Center | Allocated Budget (BDT) | Tracking Mechanism |
| --- | ---: | --- |
| Discovery, UI/UX & Bilingual Content | ৳ 2,40,000 | Fixed milestone sign-off (`G1`) |
| Engineering & Architecture | ৳ 8,50,000 | Sprint burn & milestone gates (`G2`, `G3`) |
| QA, Security & Launch Stabilization | ৳ 1,60,000 | Test completion & UAT gate (`G4`) |
| Year-1 Cloud Infrastructure & SaaS | ৳ 1,50,000 | Monthly Vercel / DB / R2 / Resend billing dashboard |
| Contingency Reserve (10%) | ৳ 1,40,000 | Sponsor-approved Change Requests only |
| **Total Baseline Budget** | **৳ 15,40,000** | Variance threshold: ±5% triggers Sponsor escalation |

---

## 6. Communication, Quality & Risk Management Plan

### Communication Matrix
* **Sponsor & Leadership:** Weekly Thursday executive summary (progress, budget burn, risks, decisions required).
* **Core Delivery Team:** Daily standups + GitHub Issues/PRs + real-time team channel.
* **Banani Operations Coordinators:** Bi-weekly Sprint Demo walkthroughs + Week 11 hands-on UAT & training workshop.

### Quality Assurance Governance
* Every Pull Request must pass GitHub Actions checks: `npm run lint`, `npm run typecheck`, unit tests, and build verification before merge to `main`.
* Bilingual parity check is mandatory on every UI PR affecting public copy.
* Preview deployments are verified on both desktop Chrome and real Android/iOS mobile viewports before closing any user story.

### Top Managed Project Risks (Cross-Referenced to `OEM-DOC-74`)
1. **Delayed Client Photography / Venue Data:** Mitigated by starting content collection in Week 2 and seeding 19 core venues upfront.
2. **Scope Creep (Online Payments / Vendor Portal requested mid-sprint):** Strictly enforced via MoSCoW baseline (`OEM-DOC-14`) and formal Change Control (`OEM-DOC-73`).
3. **Bengali Font/Layout Overflow on Narrow Mobile Screens (`360px`):** Mitigated by testing Bengali strings (`bn`) in Week 3 wireframes and Playwright mobile viewport checks.
