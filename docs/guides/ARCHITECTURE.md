# System Architecture Guide

> Concise architecture reference reflecting the live Phase 1 + Phase 2 codebase. For deep diagrams, see [26-high-level-design.md](../04-technical-architecture/26-high-level-design.md) and [WEBSITE_BUILD_PLAN.md](../WEBSITE_BUILD_PLAN.md).

## 1. High-Level Request Flow

```mermaid
flowchart TB
    Browser["Browser (Desktop / Mobile - EN / BN)"] --> MW["src/middleware.ts\nSecurity Headers & ?lang -> ontor_locale Cookie"]
    MW --> Pages["App Router Pages\n/ | /services/[slug] | /faq | /my | /admin | /rsvp/[token] | /pay/sandbox/[txId]"]
    MW --> API["Route Handlers\nsrc/app/api/v1/**"]

    Pages --> Features["Isolated Feature Modules\nsrc/features/{home,portal,admin,auth,rsvp,payments,messages}"]
    Features --> Flags["src/features/feature-flags.ts\n(22 boolean toggles)"]

    API --> Auth["src/server/auth/{session,rbac}.ts\njose HS256 JWT + bcryptjs + 4-role RBAC"]
    API --> Val["src/server/validators/schemas.ts\nZod Schemas + BD Phone Validation"]
    API --> Domain["Domain Services\nquote-engine | pdf-builder | csv-parser | gateways | email | whatsapp"]
    API --> Repos["src/server/repositories/*.repo.ts\n(Barrel: src/server/data/store.ts)"]

    Repos -->|"DATABASE_URL set"| Prisma["Prisma Client 6 -> PostgreSQL 16"]
    Repos -->|"No DATABASE_URL"| Mem["globalThis Pre-Seeded Memory Store"]
```

## 2. Directory & Layer Boundaries

| Path | Responsibility | Rules |
| :--- | :--- | :--- |
| `src/app/` | Next.js 15 routes, layouts, SEO (`sitemap.ts`, `robots.ts`), and `/api/v1/*` route handlers | Keep page files thin; delegate UI to `src/features/` and `src/components/` |
| `src/components/` | Global chrome (`SiteHeader`, `SiteFooter`, `FloatingUI`, `Providers`), contexts (`LocaleContext`, `EnquiryContext`), and thin dashboard shells (`HomeClient`, `ClientPortalDashboard`, `AdminDashboard`) | Never import from `src/server/` |
| `src/features/` | Self-contained, removable feature modules organized by area (`home/`, `portal/`, `admin/`, `auth/`, `rsvp/`, `payments/`, `messages/`) plus `feature-flags.ts` | Each feature owns its UI, local types, and sub-components |
| `src/data/` | Domain-split static bilingual catalog (`brand`, `occasions`, `services`, `steps-benefits`, `areas`, `gallery`, `faqs`, `venues-catalog`) behind `src/data/site.ts` | Shared safely by both UI and `prisma/seed.ts` |
| `src/server/` | Server-only code: Prisma client (`db/`), domain repositories (`repositories/`), auth (`auth/`), Zod schemas (`validators/`), pricing (`pricing/`), PDF (`pdf/`), CSV (`guests/`), payments (`payments/`), notifications (`notifications/`), HTTP envelopes & rate limiting (`http/`) | Never imported by `"use client"` components |
| `prisma/` | `schema.prisma` (14 core models + Auth.js tables) and `seed.ts` | Run `npx prisma generate` after schema edits |
| `tests/unit/` | Vitest unit tests covering pure domain logic and security guards | Keep fast and deterministic (no live DB required) |

## 3. Dual-Mode Repository Pattern

Every repository in `src/server/repositories/` follows the same dual-mode contract:

1. Check `isDatabaseConfigured()` (`Boolean(process.env.DATABASE_URL?.trim())`).
2. When configured, execute typed Prisma queries via `src/server/db/prisma.ts`.
3. When `DATABASE_URL` is empty (or in unit tests / zero-config local previews), read and mutate a `globalThis`-persisted pre-seeded store (`src/server/repositories/memory-state.ts`, plus feature-scoped keys like `__ontorBookingMessages`, `__ontorAuditLogs`, `__ontorResetTokens`, `__ontorOnlinePayments`).

This lets developers and reviewers test the entire storefront, `/my` portal, `/admin` console, PDF export, CSV import, `/rsvp/[token]`, and `/pay/sandbox/[txId]` immediately after `npm install`.

## 4. Feature Isolation & Toggles

`src/features/feature-flags.ts` exposes 22 boolean flags covering all homepage sections, floating chrome, and Phase 1 + Phase 2 capabilities. See [docs/FEATURE_MAP.md](../FEATURE_MAP.md) for the complete mapping from each feature to its flag, files, APIs, and repository.
