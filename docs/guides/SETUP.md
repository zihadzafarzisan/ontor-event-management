# Local Environment Setup Guide

> Step-by-step instructions for Windows PowerShell 5.1 and macOS/Linux. For full details, see [46-development-environment-setup-guide.md](../06-development/46-development-environment-setup-guide.md).

## 1. Prerequisites

- **Node.js:** v20 LTS or newer (verified locally on Node v26.6.0 / npm 12.0.2).
- **Git:** v2.40+.
- **PostgreSQL 16 (Optional for local dev):** Required only when testing real SQL persistence. Without `DATABASE_URL`, the app boots automatically against the pre-seeded in-memory store.

## 2. Clone & Install

### Windows PowerShell 5.1
```powershell
git clone https://github.com/zihadzafarzisan/ontor-event-management.git
cd ontor-event-management
npm install
npm run db:generate
```

### macOS / Linux
```bash
git clone https://github.com/zihadzafarzisan/ontor-event-management.git
cd ontor-event-management
npm install && npm run db:generate
```

## 3. Environment Configuration

Copy `.env.example` to `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

### Mode A: Zero-Config Local Preview (Fastest)
Leave `DATABASE_URL`, `RESEND_API_KEY`, `SSLCOMMERZ_*`, `BKASH_*`, `NAGAD_*`, and `WHATSAPP_*` empty in `.env.local`.
- All 48 venues, 18 occasions, 8 services, demo accounts, sample enquiry/quotation/booking/guests, and booking messages are pre-seeded in memory.
- Emails log to the dev outbox (`getDevEmailOutbox()`) and password reset returns a `devResetUrl` in non-production mode.
- Online payments route to the interactive local sandbox at `/pay/sandbox/[txId]`.

### Mode B: Live PostgreSQL (Neon / Supabase / Local)
Set `DATABASE_URL` and a 32+ character `AUTH_SECRET` in `.env.local`, then push and seed:

```powershell
npm run db:push
npm run db:seed
```

Verify the active storage mode by visiting `http://localhost:3000/api/v1/health`:
- `{ "data": { "ok": true, "mode": "postgresql" } }` confirms PostgreSQL is live.
- `{ "data": { "ok": true, "mode": "memory" } }` confirms fallback mode is active.

## 4. Start the Dev Server

```powershell
npm run dev
```

Visit:
- Storefront: `http://localhost:3000`
- Client Portal: `http://localhost:3000/my` (`client@ontorevents.com` / `OntorClient123!`)
- Admin Console: `http://localhost:3000/admin` (`admin@ontorevents.com` / `OntorAdmin123!`)
- Vendor Application: `http://localhost:3000/vendors/apply`
- Password Reset: `http://localhost:3000/my/reset-password`

## 5. Verify Your Setup

```powershell
npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }; if ($LASTEXITCODE -eq 0) { npm run build }
```

After running `npm run build`, clear `.next` before starting `npm run dev` again:
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
```
