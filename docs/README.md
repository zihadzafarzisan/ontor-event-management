# Ontor Event Management — Master Documentation Suite

| Metadata | Details |
| :--- | :--- |
| **Document ID** | `DOC-00-INDEX` |
| **Platform** | Ontor Event Management (`ontor-event-management`) |
| **Repository** | `e:\Ontor_Event_Management` (`main`) |
| **Core Stack** | Next.js 15 App Router · React 19 · TypeScript (strict) · Tailwind CSS v4 · Prisma ORM · PostgreSQL · Auth.js v5 |
| **Operating Market** | Dhaka, Cox's Bazar & Sundarbans, Bangladesh (Bilingual `en` / `bn`, Currency: BDT, Timezone: BST UTC+6) |
| **Version** | `1.0.0` |
| **Status** | Active Baseline |
| **Owner** | Lead Architect & Engineering Team |
| **Last Updated** | 2026-12-22 |

---

## Executive Anchors

Start here before diving into individual phase deliverables:

| Document | Link | Purpose |
| :--- | :--- | :--- |
| **Master Architecture & Website Build Plan** | [WEBSITE_BUILD_PLAN.md](WEBSITE_BUILD_PLAN.md) | End-to-end system architecture (Mermaid), module layout, DB entity summary, `/api/v1` contract map, Milestone 0–8 execution roadmap, security/QA gates, and rollout plan. |
| **Competitor Reverse-Engineering Report** | [reverse-engineering-myeventbd.md](reverse-engineering-myeventbd.md) | Public-facing UX, IA, conversion flow, and design-system benchmark of `myeventbd.com` informing Ontor's Event Design Studio (`#planner`), bilingual UX, and service architecture. |

---

## Suite Overview (10 Phases · 76 Numbered Documents)

| Phase | Directory | Documents | Range | Primary Focus |
| :--- | :--- | :---: | :---: | :--- |
| **Phase 1** | `01-business-planning/` | 7 | `01`–`07` | Charter, BRD, Market Analysis, Personas, Feasibility, SOW, PMP |
| **Phase 2** | `02-requirements-engineering/` | 7 | `08`–`14` | PRD, SRS, FRD, User Stories, Use Cases, RTM, MoSCoW Prioritization |
| **Phase 3** | `03-ui-ux-branding/` | 9 | `15`–`23` | Brand Identity, IA, Sitemap, User Flows, Wireframes, Design System, Accessibility |
| **Phase 4** | `04-technical-architecture/` | 10 | `24`–`33` | TRD, TDD, HLD, LLD, Tech Stack, ER Diagram, Data Dictionary, API Spec, Security, Integrations |
| **Phase 5** | `05-content-marketing/` | 6 | `34`–`39` | Content Strategy, Page-wise Copy, Digital Assets, SEO, Analytics/KPIs, Social Integration |
| **Phase 6** | `06-development/` | 7 | `40`–`46` | Dev Roadmap, Coding Standards, Frontend/Backend/Admin Specs, Git Strategy, Local Setup |
| **Phase 7** | `07-qa-testing/` | 8 | `47`–`54` | Test Plan, Test Cases, Compatibility, Performance, Security, Accessibility, Defect Tracking, UAT |
| **Phase 8** | `08-legal-compliance/` | 6 | `55`–`60` | Privacy Policy, Terms, Cookies, Booking/Payment Policy, Cancellation/Refund, IP Register |
| **Phase 9** | `09-deployment-launch/` | 8 | `61`–`68` | Deployment, Hosting, DNS/SSL, CI/CD, Backup/DR, Pre-Launch Checklist, Release Notes, Rollback |
| **Phase 10** | `10-maintenance-future/` | 8 | `69`–`76` | Admin & User Manuals, Maintenance Plan, Monitoring/IR, Change Mgmt, Risks, Future Roadmap, Handover |
| **Total** | **10 Phase Directories** | **76** | `01`–`76` | **Complete SDLC Governance from Discovery to Post-Launch Scale** |

---

## Phase 1 — Business Planning & Discovery (`01-business-planning/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 01 | Project Charter | [01-project-charter.md](01-business-planning/01-project-charter.md) | Vision, objectives, executive sponsorship, scope boundaries, and success criteria. |
| 02 | Business Requirements Document (BRD) | [02-business-requirements-document.md](01-business-planning/02-business-requirements-document.md) | Numbered business requirements (`BR-01`–`BR-15`) covering lead generation, BDT quoting, and portal workflows. |
| 03 | Market & Competitor Analysis | [03-market-competitor-analysis.md](01-business-planning/03-market-competitor-analysis.md) | Bangladesh event industry sizing, Dhaka agency benchmark, and differentiation vs. `myeventbd.com`. |
| 04 | Target Audience & User Personas | [04-target-audience-user-personas.md](01-business-planning/04-target-audience-user-personas.md) | Detailed personas: Wedding Family, Corporate HR/Admin, Birthday Host, Destination Organizer, Operations Admin. |
| 05 | Feasibility Study | [05-feasibility-study.md](01-business-planning/05-feasibility-study.md) | Technical, operational, BDT financial cost-benefit, and schedule feasibility assessment. |
| 06 | Statement of Work (SOW) | [06-statement-of-work.md](01-business-planning/06-statement-of-work.md) | Contractual deliverables, Phase 1 vs. Phase 2 exclusions, and acceptance criteria. |
| 07 | Project Management Plan (PMP) | [07-project-management-plan.md](01-business-planning/07-project-management-plan.md) | Work Breakdown Structure (WBS), milestone schedule, RACI matrix, budget, and governance cadence. |

---

## Phase 2 — Requirements Engineering (`02-requirements-engineering/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 08 | Product Requirements Document (PRD) | [08-product-requirements-document.md](02-requirements-engineering/08-product-requirements-document.md) | Product vision, user journeys, core modules, release phasing, and KPI targets. |
| 09 | Software Requirements Specification (SRS) | [09-software-requirements-specification.md](02-requirements-engineering/09-software-requirements-specification.md) | Formal IEEE-style Functional (`FR-*`) and Non-Functional (`NFR-*`) specifications. |
| 10 | Functional Requirements Document (FRD) | [10-functional-requirements-document.md](02-requirements-engineering/10-functional-requirements-document.md) | Detailed behavioral rules for Event Design Studio, Venue Directory, Quotations, Bilingual UI, `/my`, and `/admin`. |
| 11 | User Stories & Acceptance Criteria | [11-user-stories-acceptance-criteria.md](02-requirements-engineering/11-user-stories-acceptance-criteria.md) | Agile backlog with testable Given/When/Then acceptance criteria across all user roles. |
| 12 | Use Case Document | [12-use-case-document.md](02-requirements-engineering/12-use-case-document.md) | Actors, preconditions, primary flows, alternate/exception paths, and postconditions. |
| 13 | Requirements Traceability Matrix (RTM) | [13-requirements-traceability-matrix.md](02-requirements-engineering/13-requirements-traceability-matrix.md) | End-to-end traceability linking `BR` → `FR` → Design → API Endpoint → Test Case IDs. |
| 14 | Feature Prioritization Document | [14-feature-prioritization-document.md](02-requirements-engineering/14-feature-prioritization-document.md) | MoSCoW prioritization across Phase 1 MVP, Phase 2 Growth (payments & Cloud API), and Phase 3 Scale. |

---

## Phase 3 — UI/UX & Branding (`03-ui-ux-branding/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 15 | Brand Identity Guidelines | [15-brand-identity-guidelines.md](03-ui-ux-branding/15-brand-identity-guidelines.md) | Ontor emblem, Navy/Gold/Teal/Ivory color system, fluid typography, and bilingual EN/BN tone of voice. |
| 16 | Information Architecture (IA) | [16-information-architecture.md](03-ui-ux-branding/16-information-architecture.md) | Taxonomy for 18 occasions, 8 services, 25+ areas, gallery categories, and bilingual locale strategy. |
| 17 | Website Sitemap | [17-website-sitemap.md](03-ui-ux-branding/17-website-sitemap.md) | Visual Mermaid sitemap covering public pages, `/services/[slug]`, legal routes, `/my`, and `/admin`. |
| 18 | User Flow Document | [18-user-flow-document.md](03-ui-ux-branding/18-user-flow-document.md) | Mermaid flowcharts for Planner → Quote Modal, Service Discovery, Portal RSVP/Approval, and Admin Quoting. |
| 19 | Wireframe Document | [19-wireframe-document.md](03-ui-ux-branding/19-wireframe-document.md) | Desktop and mobile layout blueprints for Homepage, Planner Studio, Service Detail, FAQ, `/my`, and `/admin`. |
| 20 | UI/UX Design Specification | [20-ui-ux-design-specification.md](03-ui-ux-branding/20-ui-ux-design-specification.md) | Grid geometry (`1320px` container), spacing, responsive breakpoints, micro-interactions, modals, and states. |
| 21 | Design System | [21-design-system.md](03-ui-ux-branding/21-design-system.md) | Tailwind v4 `@theme` tokens, button variants, cards, forms, accordions, badges, and notice banners. |
| 22 | Interactive Prototype | [22-interactive-prototype.md](03-ui-ux-branding/22-interactive-prototype.md) | Clickable user journeys, interactive states, and moderated usability testing script. |
| 23 | Accessibility Guidelines | [23-accessibility-guidelines.md](03-ui-ux-branding/23-accessibility-guidelines.md) | WCAG 2.2 AA compliance rules, keyboard navigation, ARIA patterns, contrast ratios, and Bengali script legibility. |

---

## Phase 4 — Technical Architecture (`04-technical-architecture/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 24 | Technical Requirements Document (TRD) | [24-technical-requirements-document.md](04-technical-architecture/24-technical-requirements-document.md) | Runtime, scalability, latency (Dhaka/Singapore), availability, security, and maintainability targets. |
| 25 | Technical Design Document (TDD) | [25-technical-design-document.md](04-technical-architecture/25-technical-design-document.md) | End-to-end engineering design for Next.js 15 App Router, Prisma data layer, Auth.js v5, and integrations. |
| 26 | High-Level Design (HLD) | [26-high-level-design.md](04-technical-architecture/26-high-level-design.md) | System context, container architecture (Mermaid), request lifecycles, and deployment topology. |
| 27 | Low-Level Design (LLD) | [27-low-level-design.md](04-technical-architecture/27-low-level-design.md) | Module internals, Event Planner state machine, itemised BDT quote engine, and RBAC middleware. |
| 28 | Technology Stack Document | [28-technology-stack-document.md](04-technical-architecture/28-technology-stack-document.md) | Canonical dependency matrix, version constraints, architectural rationale, and upgrade policy. |
| 29 | Database Design & ER Diagram | [29-database-design-er-diagram.md](04-technical-architecture/29-database-design-er-diagram.md) | PostgreSQL relational schema and Mermaid `erDiagram` across all 14 core entities. |
| 30 | Data Dictionary | [30-data-dictionary.md](04-technical-architecture/30-data-dictionary.md) | Field-level schema definitions: column types, enums, foreign keys, indexes, and retention rules. |
| 31 | API Specification | [31-api-specification.md](04-technical-architecture/31-api-specification.md) | RESTful `/api/v1/*` contract: endpoints, auth guards, Zod payloads, status codes, and error envelopes. |
| 32 | Security Architecture Document | [32-security-architecture-document.md](04-technical-architecture/32-security-architecture-document.md) | OWASP Top 10 mitigations, RBAC enforcement, CSRF/CSP headers, rate limiting, PII protection, and secrets. |
| 33 | Third-Party Integration Document | [33-third-party-integration-document.md](04-technical-architecture/33-third-party-integration-document.md) | Integration specs for Resend, WhatsApp Business, Google Maps, R2/Cloudinary, Sentry, Analytics, and SSLCommerz/bKash/Nagad. |

---

## Phase 5 — Content & Marketing (`05-content-marketing/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 34 | Content Strategy Document | [34-content-strategy-document.md](05-content-marketing/34-content-strategy-document.md) | Bilingual EN/BN editorial voice, Bangladesh seasonal event calendar (Nov–Mar peak), and trust architecture. |
| 35 | Page-Wise Content Specification | [35-page-wise-content-specification.md](05-content-marketing/35-page-wise-content-specification.md) | Ready-to-publish English and Bengali copy blocks and CTAs across Home, Services, FAQ, `/my`, and Legal pages. |
| 36 | Digital Asset Inventory | [36-digital-asset-inventory.md](05-content-marketing/36-digital-asset-inventory.md) | Master inventory of hero visuals, 18 occasion cards, 8 service covers, gallery photos, icons, and OG cards. |
| 37 | SEO Strategy Document | [37-seo-strategy-document.md](05-content-marketing/37-seo-strategy-document.md) | Dhaka/Bangladesh keyword clusters (EN + BN), `hreflang`, JSON-LD (`LocalBusiness`, `FAQPage`), and `llms.txt`. |
| 38 | Analytics & KPI Document | [38-analytics-kpi-document.md](05-content-marketing/38-analytics-kpi-document.md) | Conversion funnel instrumentation (Planner → Modal → Quote → Confirmed Booking) and KPI dashboards. |
| 39 | Social Media Integration Plan | [39-social-media-integration-plan.md](05-content-marketing/39-social-media-integration-plan.md) | WhatsApp Business, Facebook, Instagram, YouTube, LinkedIn distribution, UTM governance, and OpenGraph tags. |

---

## Phase 6 — Development (`06-development/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 40 | Development Roadmap | [40-development-roadmap.md](06-development/40-development-roadmap.md) | Sprint 0 through Sprint 8 execution plan with sprint goals, deliverables, and exit criteria. |
| 41 | Coding Standards Document | [41-coding-standards-document.md](06-development/41-coding-standards-document.md) | TypeScript strict conventions, Next.js App Router patterns, ESLint/Prettier rules, and Conventional Commits. |
| 42 | Frontend Development Specification | [42-frontend-development-specification.md](06-development/42-frontend-development-specification.md) | Component hierarchy, RSC vs. Client boundaries, `LocaleContext`/`EnquiryContext`, and Tailwind v4 patterns. |
| 43 | Backend Development Specification | [43-backend-development-specification.md](06-development/43-backend-development-specification.md) | Route Handlers, Server Actions, Prisma repositories, PDF quote generation, and Resend email pipelines. |
| 44 | Admin Dashboard Specification | [44-admin-dashboard-specification.md](06-development/44-admin-dashboard-specification.md) | `/admin` operations console: RBAC matrix, lead triage, itemised BDT quote builder, CMS, and booking ledger. |
| 45 | Version Control & Branching Strategy | [45-version-control-branching-strategy.md](06-development/45-version-control-branching-strategy.md) | Git workflow (`main`, `develop`, `feature/*`, `fix/*`), PR review gates, and semantic release tagging. |
| 46 | Development Environment Setup Guide | [46-development-environment-setup-guide.md](06-development/46-development-environment-setup-guide.md) | Local onboarding for Windows PowerShell and macOS/Linux: Node, `.env.example`, PostgreSQL, and Prisma CLI. |

---

## Phase 7 — QA & Testing (`07-qa-testing/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 47 | Software Test Plan (STP) | [47-software-test-plan.md](07-qa-testing/47-software-test-plan.md) | Test pyramid strategy (Vitest, Playwright, API integration, security, a11y) with entry/exit gates. |
| 48 | Test Cases & Test Scenarios | [48-test-cases-test-scenarios.md](07-qa-testing/48-test-cases-test-scenarios.md) | Structured `TC-01`–`TC-35` covering Planner, Venue Filter, Enquiry Modal, EN/BN toggle, `/my`, and `/admin`. |
| 49 | Browser & Device Compatibility Report | [49-browser-device-compatibility-report.md](07-qa-testing/49-browser-device-compatibility-report.md) | Cross-browser and mobile viewport compatibility matrix tailored to Bangladesh Android/iOS usage. |
| 50 | Performance Testing Report | [50-performance-testing-report.md](07-qa-testing/50-performance-testing-report.md) | Core Web Vitals budgets (LCP, INP, CLS), Lighthouse thresholds, and k6 API load testing plan. |
| 51 | Security Testing Report | [51-security-testing-report.md](07-qa-testing/51-security-testing-report.md) | OWASP Top 10 verification checklist: Auth, RBAC, IDOR, XSS, CSRF, rate-limiting, and findings tracker. |
| 52 | Accessibility Testing Report | [52-accessibility-testing-report.md](07-qa-testing/52-accessibility-testing-report.md) | WCAG 2.2 AA audit checklist covering `axe-core`, keyboard traversal, screen readers, and Bengali rendering. |
| 53 | Bug & Defect Tracking Report | [53-bug-defect-tracking-report.md](07-qa-testing/53-bug-defect-tracking-report.md) | Severity/Priority SLA matrix (P1–P4), defect lifecycle workflow, triage rules, and defect log template. |
| 54 | User Acceptance Testing (UAT) | [54-user-acceptance-testing.md](07-qa-testing/54-user-acceptance-testing.md) | Business stakeholder sign-off scenarios, UAT readiness checklist, and approval sign-off register. |

---

## Phase 8 — Legal & Compliance (`08-legal-compliance/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 55 | Privacy Policy | [55-privacy-policy.md](08-legal-compliance/55-privacy-policy.md) | Handling of enquiry, guest/RSVP, and vendor application data, retention, and Bangladesh legal notices. |
| 56 | Terms and Conditions | [56-terms-and-conditions.md](08-legal-compliance/56-terms-and-conditions.md) | Platform usage terms, non-binding enquiry notice, venue non-reservation disclaimer, and quotation validity. |
| 57 | Cookie Policy | [57-cookie-policy.md](08-legal-compliance/57-cookie-policy.md) | Strictly necessary session/locale storage, optional analytics consent toast, and opt-out controls. |
| 58 | Booking & Payment Policy | [58-booking-payment-policy.md](08-legal-compliance/58-booking-payment-policy.md) | Quotation approval, BDT advance payment tiers, milestone schedule, and Phase 1 offline vs. Phase 2 gateways. |
| 59 | Cancellation & Refund Policy | [59-cancellation-refund-policy.md](08-legal-compliance/59-cancellation-refund-policy.md) | 30-day cancellation notice tiers, venue/vendor pass-through deductions, rescheduling, and force majeure. |
| 60 | IP & Asset Licensing Register | [60-ip-asset-licensing-register.md](08-legal-compliance/60-ip-asset-licensing-register.md) | Brand ownership, OSS dependency licenses (Next.js, Tailwind, Lucide), photography releases, and attribution rules. |

---

## Phase 9 — Deployment & Launch (`09-deployment-launch/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 61 | Deployment Plan | [61-deployment-plan.md](09-deployment-launch/61-deployment-plan.md) | Staging-to-production cutover sequence, Prisma migration execution, smoke checks, and BST launch window. |
| 62 | Hosting & Infrastructure Document | [62-hosting-infrastructure-document.md](09-deployment-launch/62-hosting-infrastructure-document.md) | Vercel (`sin1` Singapore edge/node), Managed PostgreSQL, R2/Cloudinary CDN, and environment variable matrix. |
| 63 | Domain, DNS & SSL Configuration | [63-domain-dns-ssl-configuration.md](09-deployment-launch/63-domain-dns-ssl-configuration.md) | Cloudflare DNS records (`A`, `CNAME`, `TXT`, SPF/DKIM/DMARC), TLS 1.3, HSTS, and canonical redirects. |
| 64 | CI/CD Pipeline Documentation | [64-cicd-pipeline-documentation.md](09-deployment-launch/64-cicd-pipeline-documentation.md) | GitHub Actions pipelines for lint, typecheck, Vitest/Playwright tests, Prisma migrations, and Vercel deploys. |
| 65 | Backup & Disaster Recovery Plan | [65-backup-disaster-recovery-plan.md](09-deployment-launch/65-backup-disaster-recovery-plan.md) | PostgreSQL PITR/daily snapshots, RPO/RTO objectives, media bucket versioning, and restore drill runbook. |
| 66 | Pre-Launch Checklist | [66-pre-launch-checklist.md](09-deployment-launch/66-pre-launch-checklist.md) | Cross-functional Go/No-Go checklist across engineering, SEO, bilingual QA, legal, WhatsApp/email, and security. |
| 67 | Release Notes | [67-release-notes.md](09-deployment-launch/67-release-notes.md) | Changelog covering `v0.1.0` scaffold, `v1.0.0` production release template, and semantic versioning rules. |
| 68 | Rollback Plan | [68-rollback-plan.md](09-deployment-launch/68-rollback-plan.md) | Instant Vercel deployment rollback, expand-and-contract DB migration policy, and incident triggers. |

---

## Phase 10 — Maintenance & Future Growth (`10-maintenance-future/`)

| # | Document | Relative Link | Summary |
| :---: | :--- | :--- | :--- |
| 69 | Website Administration Manual | [69-website-administration-manual.md](10-maintenance-future/69-website-administration-manual.md) | Step-by-step staff handbook for managing enquiries, BDT quotes, venues, gallery, services, and bookings in `/admin`. |
| 70 | Website User Manual | [70-website-user-manual.md](10-maintenance-future/70-website-user-manual.md) | Customer guide to Event Design Studio (`#planner`), venue search, enquiry submission, EN/BN toggle, and `/my`. |
| 71 | Maintenance & Support Plan | [71-maintenance-support-plan.md](10-maintenance-future/71-maintenance-support-plan.md) | Weekly/monthly/quarterly upkeep schedules, dependency patching cadence, and P1–P4 support SLAs. |
| 72 | Monitoring & Incident Response Plan | [72-monitoring-incident-response-plan.md](10-maintenance-future/72-monitoring-incident-response-plan.md) | Uptime monitoring, Sentry error alerting, log retention, P1–P4 escalation runbook, and postmortem template. |
| 73 | Change Management Document | [73-change-management-document.md](10-maintenance-future/73-change-management-document.md) | RFC/CR intake, technical/business impact assessment, CAB approval workflow, and release scheduling. |
| 74 | Project Risk Register | [74-project-risk-register.md](10-maintenance-future/74-project-risk-register.md) | Tracked risks (`RSK-01`–`RSK-15`) covering peak Nov–Mar wedding traffic, vendor availability, fraud, and privacy. |
| 75 | Future Development Roadmap | [75-future-development-roadmap.md](10-maintenance-future/75-future-development-roadmap.md) | Phase 2 (SSLCommerz/bKash/Nagad, WhatsApp Cloud API) and Phase 3 (AI Budget Estimator, 3D Stages, Mobile PWA). |
| 76 | Project Handover & Closure Document | [76-project-handover-closure-document.md](10-maintenance-future/76-project-handover-closure-document.md) | Final deliverable sign-off checklist, credential/access transfer matrix, and warranty/support transition terms. |

---

## Documentation Governance & Conventions

1. **Single Source of Truth:** All architectural, schema, API, and visual decisions must stay synchronized with [WEBSITE_BUILD_PLAN.md](WEBSITE_BUILD_PLAN.md) and the live codebase (`package.json`, `src/data/site.ts`, `src/app/globals.css`).
2. **Traceability:** Business Requirements (`BR-*`) flow into Functional Requirements (`FR-*`), API endpoints (`/api/v1/*`), and QA Test Cases (`TC-*`) as mapped in [13-requirements-traceability-matrix.md](02-requirements-engineering/13-requirements-traceability-matrix.md).
3. **Bilingual Parity:** Any user-facing copy, route, or feature update must specify both English (`en`) and Bengali (`bn`) strings alongside BDT formatting conventions.
4. **Change Control:** Architectural or scope changes after baseline sign-off follow the RFC process in [73-change-management-document.md](10-maintenance-future/73-change-management-document.md).
