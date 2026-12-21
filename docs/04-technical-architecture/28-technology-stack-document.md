# Technology Stack Document — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-STACK-028` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TRD](./24-technical-requirements-document.md), [TDD](./25-technical-design-document.md), [Dev Environment Setup](../06-development/46-development-environment-setup-guide.md) |

---

## 1. Stack Selection Principles

Every technology choice for Ontor Event Management is evaluated against five practical criteria:

1. **Alignment with Existing Codebase:** Builds directly on `package.json` (`next@15.2.4`, `react@19.0.0`, `typescript@5.8.2`, `tailwindcss@4.0.14`, `lucide-react@0.475.0`).
2. **Bangladesh Market Realities:** Fast mobile loads on 4G/3G networks, native Bengali (`bn`) Unicode rendering, BDT currency workflows, WhatsApp Business integration, and local payment rails (SSLCommerz, bKash, Nagad).
3. **End-to-End Type Safety:** Single TypeScript schema flow from PostgreSQL (Prisma) → Domain Services → Zod Validators → React 19 UI.
4. **Operational Simplicity & Cost Efficiency:** Managed serverless infrastructure with predictable free/starter tiers scaling smoothly during peak winter wedding season (Nov–Mar).
5. **Security & Maintainability:** Actively maintained LTS/stable releases with strong security track records and wide hiring availability in Bangladesh.

---

## 2. Canonical Technology Stack Matrix

### 2.1 Core Runtime & Frontend

| Layer | Technology | Target Version | Status in Repo | Selection Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Runtime** | Node.js LTS | `22.x` (`>=22.13.0`) | Installed (`@types/node ^22.13.10`) | Active LTS through 2027; native `fetch`, Web Crypto API, fast TypeScript tooling. |
| **Web Framework** | Next.js (App Router) | `^15.2.4` | Installed | Hybrid RSC/ISR for SEO-critical public & service pages + Route Handlers/Server Actions for full-stack APIs. |
| **UI Library** | React & React DOM | `^19.0.0` | Installed | Server Components, `useActionState`, `use()` param unwrapping (already used in `src/app/services/[slug]/page.tsx`). |
| **Language** | TypeScript (`strict: true`) | `^5.8.2` | Installed | Compile-time correctness across bilingual copy, pricing calculations, and API payloads. |
| **CSS Framework** | Tailwind CSS + `@tailwindcss/postcss` | `^4.0.14` | Installed | CSS-first `@theme inline` tokens in `src/app/globals.css` (`--color-navy`, `--color-gold`, `--color-teal`, `--color-ivory`), zero runtime CSS-in-JS overhead. |
| **Icons** | Lucide React | `^0.475.0` | Installed | Tree-shakable, crisp SVG icons already used across Header, Planner, Modal, and Service pages. |
| **Forms & Client State** | React Hook Form + `@hookform/resolvers` | `^7.54.0` | Planned (Sprint 1) | Minimal re-renders for multi-field Enquiry Modal, Quote Builder, and Guest RSVP forms; native Zod resolver. |
| **Data Tables (Admin)** | TanStack Table | `^8.21.0` | Planned (Sprint 3) | Headless sorting, filtering, and pagination for `/admin/leads`, `/admin/bookings`, and `/my/guests`. |

### 2.2 Backend, Data & Auth

| Layer | Technology | Target Version | Status in Repo | Selection Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Schema Validation** | Zod | `^3.24.2` | Planned (Sprint 1) | Shared client/server validation, TypeScript type inference (`z.infer`), clean field-level error formatting. |
| **Database Engine** | PostgreSQL (Neon or Supabase) | `16.x` | Planned (Sprint 1) | ACID compliance for financial quotation/payment records, rich indexing (`GIN`, `BTREE`), PITR backups, Singapore region availability. |
| **ORM & Migrations** | Prisma (`prisma` & `@prisma/client`) | `^6.5.0` | Planned (Sprint 1) | Declarative schema, strongly typed queries, safe SQL migrations, built-in Prisma Studio for operations debugging. |
| **Authentication** | Auth.js v5 (`next-auth@beta` / `5.x`) + `@auth/prisma-adapter` | `^5.0.0-beta.25` | Planned (Sprint 2) | Native Next.js 15 App Router & Edge Middleware support, HTTP-only session cookies, zero per-seat SaaS tax, clean 4-role RBAC. |
| **Password Hashing** | `bcryptjs` (or `@node-rs/argon2`) | `^2.4.3` / `^2.0.2` | Planned (Sprint 2) | Memory-hard / salted slow hashing (`cost >= 12` for bcrypt or Argon2id) with Windows/Linux portability. |
| **Rate Limiting & Cache** | Upstash Redis + `@upstash/ratelimit` | `^2.0.5` | Planned (Sprint 1) | Serverless HTTP-based Redis requiring zero persistent TCP pools; sliding-window abuse defense on public forms. |
| **PDF Generation** | `@react-pdf/renderer` | `^4.2.0` | Planned (Sprint 3) | Pure Node JSX-to-PDF rendering for itemised BDT quotations & payment receipts with custom Bengali font support. |

### 2.3 Integrations, Media & Observability

| Layer | Technology | Target Version / Tier | Phase | Selection Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Transactional Email** | Resend (`resend`) + `@react-email/components` | `^4.1.0` | Phase 1 | Clean SDK, React-authored bilingual templates, SPF/DKIM/DMARC support, delivery webhooks. |
| **Messaging** | WhatsApp Business (`wa.me` Click-to-Chat + Meta WhatsApp Cloud API) | Cloud API v21.0 | Phase 1 / Phase 2 | Primary customer communication channel in Bangladesh (`+880`); instant quote handoff & status notifications. |
| **Maps & Venues** | Google Maps Deep Links + Google Places API | Maps URLs / Places New | Phase 1 / Phase 2 | Already integrated in `VENUES[].mapUrl`; Phase 2 adds interactive coordinate picker for custom venues. |
| **Object Storage & CDN** | Cloudflare R2 (`@aws-sdk/client-s3`) + Cloudinary | S3 v3 API | Phase 1 | Zero egress fees on R2 for PDFs & private payment slips; Cloudinary optimizes high-res wedding/stage photography to AVIF/WebP. |
| **Online Payments** | SSLCommerz + Direct bKash Tokenized Checkout + Nagad | Live/Sandbox REST | Phase 2 | Industry-standard Bangladesh payment gateways covering local Visa/Mastercard, bKash, Nagad, and Rocket. |
| **Bot Protection** | Cloudflare Turnstile | Managed Widget | Phase 1 | Privacy-friendly, low-friction anti-spam protection on Enquiry, Newsletter, and Vendor forms (no intrusive CAPTCHA puzzles). |
| **Error & Perf Monitoring** | Sentry (`@sentry/nextjs`) | `^9.x` | Phase 1 | Full-stack Next.js source-map tracing, RSC error capture, and API latency alerts. |
| **Web Analytics** | Plausible / GA4 (cookie-consent gated) | Managed | Phase 1 | Tracks `#planner` → Modal → Quote → Booking conversion funnel while honoring `ontor-cookie-choice`. |

### 2.4 Developer Experience, Testing & CI/CD

| Category | Tool | Target Version | Rationale |
| :--- | :--- | :--- | :--- |
| **Package Manager** | `npm` (with `package-lock.json`) | `10.x` | Already committed in repository; deterministic `npm ci` in CI/CD. |
| **Linting & Formatting** | ESLint 9 (`eslint-config-next`) + Prettier 3 + `prettier-plugin-tailwindcss` | `^9.x` / `^3.5.0` | Enforces React 19 hooks rules, Next.js best practices, and deterministic Tailwind class ordering. |
| **Git Hooks** | Husky + `lint-staged` + Commitlint | `^9.x` | Blocks unformatted code, TS errors, and non-conventional commits locally. |
| **Unit & Integration Tests** | Vitest + Testing Library | `^3.0.0` | Fast ESM/TypeScript runner for quote engine, Zod schemas, and service tests. |
| **E2E Browser Tests** | Playwright | `^1.51.0` | Tests bilingual EN/BN flows, mobile viewports, `#planner` → Modal, `/my`, and `/admin` in Chromium/WebKit. |
| **CI/CD** | GitHub Actions + Vercel (or Cloudflare/Docker) | Managed | Automated `typecheck`, `lint`, `vitest`, `next build`, Prisma migration check, and preview deploys per PR. |

---

## 3. Dependency Governance & Upgrade Policy

* **Exact Minor Pinning Strategy:** Core framework packages (`next`, `react`, `prisma`, `next-auth`) are upgraded deliberately via monthly maintenance PRs with full Playwright regression checks.
* **Security Patching:** GitHub Dependabot alerts for `High`/`Critical` CVEs are patched within 48 hours.
* **Zero Unnecessary Bloat:** Do not introduce heavy UI kits (MUI, Ant Design, Bootstrap) or Redux; Tailwind v4 utility classes + React Context + Server Components cover all styling and state requirements cleanly.
* **Font Strategy:** Retain `system-ui` for zero-CLS Latin rendering (`src/app/globals.css`), and optionally self-host subsetted `Noto Sans Bengali` via `next/font/google` (`display: "swap"`) only when Bengali typography refinement is enabled.
