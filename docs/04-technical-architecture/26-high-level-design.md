# High-Level Design (HLD): Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-HLD-026` |
| **Phase** | Phase 4: Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TDD](./25-technical-design-document.md), [LLD](./27-low-level-design.md), [DB Design](./29-database-design-er-diagram.md), [Third-Party Integrations](./33-third-party-integration-document.md) |

---

## 1. System Context & Architectural Overview

Ontor Event Management operates as a cloud-native, edge-accelerated web platform serving four primary actor groups across Bangladesh:

1. **Prospective Event Clients (Public Visitors):** Browse occasions, services, and inspiration gallery in English or Bengali; design an event in `#planner`; submit a free quotation enquiry or chat via WhatsApp.
2. **Registered Clients (`/my` Portal):** Track enquiries, review and approve itemised BDT quotations, download PDF quotes/receipts, manage guest lists & RSVPs, and communicate with assigned coordinators.
3. **Operations Staff (`/admin` Dashboard: `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`):** Triage incoming leads, construct itemised quotations, verify offline advance payments (Phase 1) or reconcile gateway transactions (Phase 2), manage the curated venue & service catalog, onboard vendors, and inspect audit logs.
4. **Partner Vendors:** Submit vendor partnership applications with portfolio attachments for Operations review.

---

## 2. High-Level System Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Channels (Desktop & Mobile 4G — Dhaka / Cox's Bazar / Global)"]
        PUB["Public Visitor Browser\n(EN / BN Storefront & #planner)"]
        PORTAL["Client Portal Browser\n(/my — Quotes, Bookings, RSVPs)"]
        ADMIN["Admin Operations Browser\n(/admin — Triage, Quote Builder, CMS)"]
    end

    subgraph Edge["Edge & Perimeter Layer (Vercel / Cloudflare)"]
        CDN["Global Edge CDN & WAF\n(TLS 1.3, DDoS, Turnstile, ISR Cache)"]
        MW["Next.js Edge Middleware\n(Locale Cookie, CSP Headers, RBAC Gate)"]
    end

    subgraph App["Next.js 15 App Router Application (Node.js 22 Runtime)"]
        RSC["React Server Components\n(SSR / ISR Public, Portal & Admin Shells)"]
        API["Route Handlers (/api/v1/*)\n& Server Actions + Zod Validation"]
        AUTH["Auth.js v5 Auth Engine\n(HTTP-Only Cookies, 4-Role RBAC)"]
        SVC["Domain Service Layer\n(Enquiry, Quotation, Booking, Guest, CMS)"]
        PDF["PDF Generator\n(@react-pdf/renderer — BDT Quotes & Receipts)"]
        REPO["Repository Layer\n(Prisma Client Singleton)"]
    end

    subgraph Data["Data & State Infrastructure"]
        PG[("PostgreSQL 16\n(Neon / Supabase + PgBouncer)")]
        REDIS[("Upstash Redis\n(Rate Limits, Idempotency Keys)")]
        R2[("Cloudflare R2 / Cloudinary\n(Gallery Media, PDFs, Payment Slips)")]
    end

    subgraph External["External Integrations"]
        RESEND["Resend\n(Bilingual Transactional Emails)"]
        WA["WhatsApp Business\n(Click-to-Chat + Phase 2 Cloud API)"]
        MAPS["Google Maps\n(Venue Deep Links + Phase 2 Places)"]
        PAY["Phase 2 Payment Gateways\n(SSLCommerz, bKash, Nagad)"]
        OBS["Sentry & Analytics\n(Errors, Tracing, Funnel KPIs)"]
    end

    PUB --> CDN
    PORTAL --> CDN
    ADMIN --> CDN
    CDN --> MW
    MW --> RSC
    MW --> API
    RSC --> SVC
    API --> AUTH
    API --> REDIS
    API --> SVC
    AUTH --> REPO
    SVC --> PDF
    SVC --> REPO
    REPO --> PG
    PDF --> R2
    SVC --> R2
    SVC --> RESEND
    SVC --> WA
    PUB -.-> MAPS
    PUB -.-> WA
    API <--> PAY
    App --> OBS
```

---

## 3. Core End-to-End Interaction Flows

### 3.1 Event Design Studio → Enquiry → Itemised Quotation → Booking Confirmation

```mermaid
sequenceDiagram
    autonumber
    actor Client as Prospective Client
    participant UI as Next.js UI (#planner + EnquiryModal)
    participant API as /api/v1/enquiries & /quotations
    participant DB as PostgreSQL (Prisma)
    participant Mail as Resend Email
    actor Coord as Operations Coordinator (/admin)

    Client->>UI: Select occasion, guests, venue/area, add-ons
    UI->>UI: Pre-fill EnquiryModal (EnquiryContext)
    Client->>UI: Enter contact info, date, budget (BDT) & submit
    UI->>API: POST /api/v1/enquiries (Zod validated + Turnstile)
    API->>DB: INSERT Enquiry (status=NEW, ref=OEM-2026-0042)
    API-->>Mail: Async send receipt (client) + lead alert (ops)
    API-->>UI: 201 Created { referenceCode, enquiryId }
    UI-->>Client: Confirmation state + WhatsApp & /my CTA

    Coord->>API: GET /api/v1/enquiries?status=NEW
    Coord->>API: POST /api/v1/quotations (line items, VAT, advance %)
    API->>DB: INSERT Quotation + QuotationItems (status=SENT)
    API->>API: Render PDF via @react-pdf/renderer -> upload R2
    API-->>Mail: Send bilingual Quotation Ready email with /my link

    Client->>API: POST /api/v1/quotations/{id}/approve (authenticated /my)
    API->>DB: Tx: Quotation=APPROVED, INSERT Booking (PENDING_ADVANCE)
    Client->>API: POST /api/v1/payments/offline (bank transfer slip -> R2)
    Coord->>API: PATCH /api/v1/payments/{id}/verify (ADMIN role)
    API->>DB: Tx: Payment=VERIFIED_OFFLINE, Booking=CONFIRMED, AuditLog
    API-->>Mail: Send Booking Confirmed & Receipt PDF
```

---

## 4. Architectural Layers & Responsibilities

| Layer | Components | Primary Responsibilities | Boundary Rules |
| :--- | :--- | :--- | :--- |
| **Presentation Layer** | `src/app/**`, `src/components/**` | Render responsive EN/BN UI, execute `#planner` filtering, validate client forms, display role-specific dashboards. | Never import Prisma directly in client components; communicate via RSC props, Server Actions, or `/api/v1/*`. |
| **Edge & Perimeter Layer** | CDN/WAF, `src/middleware.ts` | Terminate TLS 1.3, enforce CSP/HSTS headers, resolve `ontor_locale` cookie, block unauthenticated requests to `/my/*` and `/admin/*`. | Runs on Edge Runtime (no Node-only libraries or direct Prisma calls). |
| **API & Auth Layer** | `src/app/api/v1/**`, `src/lib/auth/**` | Authenticate HTTP-only sessions via Auth.js v5, enforce rate limits (Upstash Redis), parse payloads via Zod, map domain errors to HTTP status codes. | Thin controllers only; zero business arithmetic or multi-table transaction logic. |
| **Domain Service Layer** | `src/server/services/**`, `src/lib/pricing/**` | Enforce state-machine transitions, compute BDT quotation totals/discounts/VAT, verify RBAC ownership, coordinate database transactions and async notifications. | Pure TypeScript + repository interfaces; fully unit-testable. |
| **Persistence & Storage Layer** | `src/server/repositories/**`, Prisma, PostgreSQL, R2/Cloudinary | Execute parameterized SQL queries, manage ACID transactions, store media/PDF objects, enforce unique and foreign-key constraints. | Only layer allowed to import `prisma` client directly. |
| **Integration & Telemetry Layer** | Resend, WhatsApp, Google Maps, Payment Gateways, Sentry | Deliver emails/messages, process Phase 2 payment webhooks, collect structured error traces and funnel events. | Always wrapped behind adapter interfaces (`src/lib/integrations/*`) with timeouts and graceful fallback. |

---

## 5. Deployment Topology & Environment Segregation

| Environment | Branch / Trigger | Compute & Edge | Database | Storage | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Local Dev** | `feature/*` | `next dev` (Node 22, `localhost:3000`) | Local Docker PostgreSQL 16 (or Neon Dev branch) | Local mock / R2 dev bucket | Active coding & unit/integration tests |
| **Preview (PR)** | Pull Request to `develop` | Ephemeral Vercel Preview URL | Neon ephemeral DB branch seeded automatically | R2 preview prefix | Design review, QA testing, Playwright CI |
| **Staging** | `develop` | `staging.ontorevents.com` (basic-auth/IP gated) | Managed Staging PostgreSQL (sandbox gateways) | R2 staging bucket | UAT, performance testing, release sign-off |
| **Production** | `main` (tagged release) | `ontorevents.com` (Singapore `sin1` compute + global edge) | Managed Production PostgreSQL (PITR + daily backups) | R2 prod + Cloudinary CDN | Live client & operations traffic |

### Regional Latency Optimization for Bangladesh

Deploying serverless compute in **Singapore (`sin1`)** or **Mumbai (`bom1`)** with PostgreSQL co-located in the same AWS/Neon region yields `~45–70 ms` RTT from Dhaka ISPs (Link3, AmberIT, Grameenphone, Robi), eliminating cross-continental round trips between application functions and the database.

---

## 6. Cross-Cutting Concerns

* **Multi-Tenancy / Data Isolation:** Single-tenant application with strict row-level ownership scoping: every `CLIENT` query filters by `userId = session.user.id`; `COORDINATOR` sees assigned leads/bookings (or unassigned queue); `ADMIN` and `SUPER_ADMIN` have full operational visibility.
* **Auditability:** Every sensitive action (quotation sent/approved, booking confirmed/cancelled, payment verified, role changed, venue deleted) writes an immutable `AuditLog` entry capturing `actorId`, `action`, `entityType`, `entityId`, `beforeJson`, `afterJson`, `ipAddress`, and `userAgent`.
* **Compliance & Legal Alignment:** Enforces the explicit notice banner ("Venue preferences are not reservations") at both UI and domain-service layers, double opt-in for newsletter subscribers, and cookie consent gating for optional analytics scripts (`ontor-cookie-choice`).
