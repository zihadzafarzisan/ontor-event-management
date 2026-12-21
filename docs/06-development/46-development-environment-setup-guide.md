# Development Environment Setup Guide — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-ENV-046` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Approved for Onboarding |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Supported OS** | Windows 10/11 (PowerShell 5.1 / PowerShell 7), macOS (Apple Silicon & Intel), Linux (Ubuntu 22.04+/Debian) |
| **Related Docs** | [Technology Stack](../04-technical-architecture/28-technology-stack-document.md), [Coding Standards](./41-coding-standards-document.md), [Branching Strategy](./45-version-control-branching-strategy.md) |

---

## 1. Prerequisites

Install the following tools before cloning the repository:

| Tool | Required Version | Verification Command |
| :--- | :--- | :--- |
| **Node.js (LTS)** | `22.13.0` or higher (`22.x`) | `node -v` |
| **npm** | `10.x` (bundled with Node 22) | `npm -v` |
| **Git** | `2.40+` | `git --version` |
| **Docker Desktop** *(optional if using Neon Dev branch)* | Latest stable | `docker --version` |
| **IDE** | VS Code / Cursor with ESLint, Prettier, Prisma & Tailwind CSS IntelliSense extensions | — |

---

## 2. Quick-Start Setup

### 2.1 Clone & Install Dependencies

**Windows (PowerShell):**
```powershell
git clone https://github.com/<org>/ontor-event-management.git e:\Ontor_Event_Management
Set-Location e:\Ontor_Event_Management
npm ci
```

**macOS / Linux (bash/zsh):**
```bash
git clone https://github.com/<org>/ontor-event-management.git ~/projects/ontor-event-management
cd ~/projects/ontor-event-management
npm ci
```

### 2.2 Start Local PostgreSQL 16 (Docker Option)

If not using a personal cloud Neon/Supabase development branch, launch a local PostgreSQL 16 container:

**Windows (PowerShell):**
```powershell
docker run -d `
  --name ontor-postgres `
  -e POSTGRES_USER=ontor `
  -e POSTGRES_PASSWORD=ontor_dev_password `
  -e POSTGRES_DB=ontor_events_dev `
  -p 5432:5432 `
  postgres:16-alpine
```

**macOS / Linux:**
```bash
docker run -d \
  --name ontor-postgres \
  -e POSTGRES_USER=ontor \
  -e POSTGRES_PASSWORD=ontor_dev_password \
  -e POSTGRES_DB=ontor_events_dev \
  -p 5432:5432 \
  postgres:16-alpine
```

---

## 3. Environment Configuration (`.env.example` → `.env.local`)

Copy `.env.example` to `.env.local` (never commit `.env.local` to Git).

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**
```bash
cp .env.example .env.local
```

### Canonical `.env.example` Reference

```dotenv
# ==============================================================================
# Ontor Event Management — Environment Variables Template
# Copy to .env.local for local development. NEVER commit real secrets.
# ==============================================================================

# --- Core App ---
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_DEFAULT_LOCALE="en"
NEXT_PUBLIC_WHATSAPP_NUMBER="8801700000000"

# --- PostgreSQL (Prisma) ---
# Pooled connection string (runtime) — for local Docker, both URLs are identical
DATABASE_URL="postgresql://ontor:ontor_dev_password@localhost:5432/ontor_events_dev?schema=public"
# Direct non-pooled connection string (Prisma migrations on Neon/Supabase)
DIRECT_URL="postgresql://ontor:ontor_dev_password@localhost:5432/ontor_events_dev?schema=public"

# --- Authentication (Auth.js v5) ---
# Generate via: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
AUTH_SECRET="replace-with-32-byte-base64-secret"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST="true"

# --- Upstash Redis (Rate Limiting & Idempotency) ---
# Optional in local dev; falls back to in-memory limiter when unset
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# --- Email (Resend) ---
# Leave blank in local dev to log email payloads to console instead of sending
RESEND_API_KEY=""
EMAIL_FROM="Ontor Event Management <no-reply@ontorevents.com>"
OPS_ALERT_EMAIL="ops-dev@ontorevents.com"

# --- Object Storage (Cloudflare R2 / Cloudinary) ---
R2_ACCOUNT_ID=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_PRIVATE_BUCKET="ontor-private-dev"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""

# --- Bot Protection (Cloudflare Turnstile) ---
# Cloudflare official always-pass test keys for local development:
NEXT_PUBLIC_TURNSTILE_SITE_KEY="1x00000000000000000000AA"
TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA"

# --- Observability (Sentry) ---
NEXT_PUBLIC_SENTRY_DSN=""
SENTRY_AUTH_TOKEN=""

# --- Phase 2: Online Payments (Sandbox Only in Dev) ---
SSLCOMMERZ_STORE_ID=""
SSLCOMMERZ_STORE_PASSWORD=""
SSLCOMMERZ_IS_SANDBOX="true"
BKASH_ENV="sandbox"
BKASH_APP_KEY=""
BKASH_APP_SECRET=""
BKASH_USERNAME=""
BKASH_PASSWORD=""
NAGAD_ENV="sandbox"
NAGAD_MERCHANT_ID=""

# --- Phase 2: WhatsApp Cloud API & Google Places ---
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_ACCESS_TOKEN=""
WHATSAPP_APP_SECRET=""
NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=""
```

### Generate `AUTH_SECRET`

Works identically on Windows PowerShell, macOS, and Linux:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 4. Database Initialization & Prisma Commands

Once `prisma/schema.prisma` is installed in Sprint 0, initialize the database and seed the catalog (`OCCASIONS`, `SERVICES`, `VENUES`, `GALLERY_ITEMS`, and dev test accounts):

```bash
# 1. Generate Prisma Client types
npx prisma generate

# 2. Apply all migrations to local PostgreSQL
npx prisma migrate dev

# 3. Seed catalog data & local test users
npx prisma db seed

# 4. (Optional) Open Prisma Studio GUI at http://localhost:5555
npx prisma studio
```

### Default Local Seed Accounts (Development Only — Never Seeded in Production)

| Role | Email | Password | Portal Access |
| :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | `superadmin@ontorevents.local` | `OntorDev!2026` | `/admin` (full) + `/my` |
| `ADMIN` | `admin@ontorevents.local` | `OntorDev!2026` | `/admin` (ops + CMS + payment verify) |
| `COORDINATOR` | `coordinator@ontorevents.local` | `OntorDev!2026` | `/admin/leads` & `/admin/quotations` |
| `CLIENT` | `client@ontorevents.local` | `OntorDev!2026` | `/my` (seeded with sample enquiry & quote) |

---

## 5. Daily Development Commands (`package.json`)

| Command | Purpose | Notes |
| :--- | :--- | :--- |
| `npm run dev` | Start Next.js 15 dev server on `http://localhost:3000` | Hot reload enabled for App Router & Tailwind v4 |
| `npm run typecheck` | Run `tsc --noEmit` across the entire repo | Must pass before every commit/PR |
| `npm run lint` | Run `next lint` / ESLint checks | Zero warnings policy in CI |
| `npm run build` | Production build verification (`next build`) | Validates RSC boundaries and static routes |
| `npm run start` | Serve production build locally (`next start`) | Run after `npm run build` to test production headers |
| `npm run test` *(Sprint 0+)* | Run Vitest unit & service tests | Covers Quote Engine, Zod schemas, RBAC |
| `npm run test:e2e` *(Sprint 1+)* | Run Playwright E2E suite in EN & BN | Requires `npx playwright install chromium` once |

### Windows PowerShell Verification Chain

Remember that Windows PowerShell 5.1 does not support bash `&&` chaining; run sequential checks with `;` and `$LASTEXITCODE`:

```powershell
npm run typecheck; if ($LASTEXITCODE -eq 0) { npm run lint }; if ($LASTEXITCODE -eq 0) { npm run build }
```

---

## 6. Troubleshooting Common Local Issues

| Symptom | Cause | Resolution |
| :--- | :--- | :--- |
| `EPERM` or file lock errors on `.next` in Windows | Antivirus or stray Node process locking `.next/trace` | Stop running `next dev`, delete `.next` (`Remove-Item -Recurse -Force .next`), and restart `npm run dev`. |
| `PrismaClientInitializationError: Can't reach database server at localhost:5432` | Docker container stopped or wrong password in `.env.local` | Run `docker start ontor-postgres` and verify `DATABASE_URL` matches container env. |
| Bengali characters render as boxes in generated PDFs | Missing `NotoSansBengali` `.ttf` files | Confirm `src/lib/pdf/fonts/NotoSansBengali-Regular.ttf` is present and not excluded by `.gitignore`. |
| `next/image` throws `Invalid src prop` for Cloudinary/R2 URLs | Domain not allowlisted in `next.config.ts` | Add hostname under `images.remotePatterns` and restart `npm run dev`. |
| Auth.js `UntrustedHost` error locally | Missing `AUTH_TRUST_HOST="true"` | Ensure `AUTH_TRUST_HOST="true"` and `AUTH_URL="http://localhost:3000"` exist in `.env.local`. |
| Port `3000` already in use on Windows | Previous Next.js process still running | Find PID with `netstat -ano | Select-String ":3000"` and stop with `Stop-Process -Id <PID> -Force`, or run `npx next dev -p 3001`. |
