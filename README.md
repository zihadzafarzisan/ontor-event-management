# Ontor Event Management

Full-stack bilingual (`en` / `bn`) event management platform for Dhaka, Cox's Bazar, and the Sundarbans, built with Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, and Prisma + PostgreSQL.

## What Is Built (Phase 1 + Phase 2 Complete)

- **Bilingual Storefront (`/`):** Hero, 18 occasions, 4-step workflow, interactive Event Design Studio (`#planner`) with 48 listed venues across 25 areas, 8 service detail pages (`/services/[slug]`), filterable gallery, 10-item FAQ (`/faq`), vendor onboarding (`/vendors/apply`), and 4 legal pages.
- **Client Portal (`/my`):** Sign-in, registration, password reset (`/my/reset-password`), enquiry tracking, itemised BDT quotation approval, downloadable A4 PDF quotations, offline advance proof upload, online BDT payments (SSLCommerz / bKash / Nagad + local sandbox `/pay/sandbox/[txId]`), bulk CSV guest import (up to 2,000 rows), public guest self-service RSVP (`/rsvp/[token]`), and threaded booking messages.
- **Admin Operations Console (`/admin`):** Role-gated staff workspace (`COORDINATOR`, `ADMIN`, `SUPER_ADMIN`) with KPI cards, lead triage, interactive BDT Quote Builder, offline payment verification, Venue/Vendor CMS, User RBAC management, immutable Audit Logs, and client-coordinator messaging.
- **Zero-Config Local Mode:** Runs immediately against a pre-seeded in-memory store with demo accounts and sandbox gateways when `DATABASE_URL` or provider API keys are unset, and switches automatically to PostgreSQL when `DATABASE_URL` is configured.

## Quick Start

```powershell
npm install
npx prisma generate
npm run dev
```

Open `http://localhost:3000`.

### Demo Accounts (Local Fallback & Seed)

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| `CLIENT` | `client@ontorevents.com` | `OntorClient123!` | `/my` |
| `ADMIN` | `admin@ontorevents.com` | `OntorAdmin123!` | `/admin` |

## Common Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build optimized production bundle |
| `npm run typecheck` | Run TypeScript strict check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit test suite (43 tests across 6 suites) |
| `npm run db:generate` | Generate Prisma Client from `prisma/schema.prisma` |
| `npm run db:push` | Push Prisma schema to PostgreSQL (`DATABASE_URL` required) |
| `npm run db:seed` | Seed services, occasions, 48 venues, gallery, and demo users |

## Developer Handbook (`docs/guides/`)

| Guide | Purpose |
| :--- | :--- |
| [AGENTS.md](AGENTS.md) | Coding rules, repo boundaries, and verification checklist for AI agents |
| [PRD.md](docs/guides/PRD.md) | Product requirements, target users, core loops, and success criteria |
| [DESIGN.md](docs/guides/DESIGN.md) | Brand colors, Tailwind v4 tokens, typography, layout, and accessibility |
| [ARCHITECTURE.md](docs/guides/ARCHITECTURE.md) | System architecture, modular feature boundaries, and dual-mode storage |
| [DATABASE.md](docs/guides/DATABASE.md) | Prisma 14-model schema, enums, indexing, and seeding |
| [API.md](docs/guides/API.md) | Complete `/api/v1/*` endpoint catalog, envelopes, auth, and status codes |
| [PROJECT_IMPLEMENTATION.md](docs/guides/PROJECT_IMPLEMENTATION.md) | Phase 1 and Phase 2 delivery status plus Phase 3 roadmap |
| [SETUP.md](docs/guides/SETUP.md) | Local setup for Windows PowerShell and macOS/Linux |
| [FEATURE_DEVELOPMENT.md](docs/guides/FEATURE_DEVELOPMENT.md) | How to add, edit, toggle (`FEATURES`), or remove isolated features |
| [AUTHENTICATION_AND_SECURITY.md](docs/guides/AUTHENTICATION_AND_SECURITY.md) | JWT cookies, bcryptjs, 4-role RBAC, IDOR checks, HMAC webhooks, headers |
| [MCP_CONNECTION.md](docs/guides/MCP_CONNECTION.md) | Connecting MCP servers and AI tools safely to this workspace |
| [INTEGRATION.md](docs/guides/INTEGRATION.md) | Resend email, SSLCommerz/bKash/Nagad, WhatsApp Cloud API, Google Maps, R2 |
| [TESTING_AND_QA.md](docs/guides/TESTING_AND_QA.md) | Vitest suites, Playwright E2E plan, and manual QA checklists |
| [DEBUGGING.md](docs/guides/DEBUGGING.md) | Fixing stale `.next` chunks, PowerShell gotchas, dev outboxes, and probes |

## Full SDLC Archive (`docs/`)

- [docs/README.md](docs/README.md): Index of all 76 numbered SDLC documents across Phases 1 to 10.
- [docs/FEATURE_MAP.md](docs/FEATURE_MAP.md): 1-page lookup mapping every feature to its toggle flag, UI files, API routes, and server repository.
- [docs/WEBSITE_BUILD_PLAN.md](docs/WEBSITE_BUILD_PLAN.md): End-to-end milestone execution blueprint.
- [docs/PROGRESS_TRACKER.md](docs/PROGRESS_TRACKER.md): Live completion checklist and commit history.
