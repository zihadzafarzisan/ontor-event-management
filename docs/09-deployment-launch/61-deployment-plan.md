# Deployment Plan

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-61` |
| **Version** | `1.0.0` |
| **Status** | Approved for Launch Readiness |
| **Owner** | DevOps & Release Lead |
| **Last Updated** | `2026-12-22` |
| **Applies To** | Ontor Event Management (`ontorevents.com`, Next.js 15 App Router + PostgreSQL/Prisma) |

---

## 1. Purpose & Scope

This Deployment Plan governs the end-to-end promotion of **Ontor Event Management** from development (`develop`) through staging (`staging.ontorevents.com`) to production (`www.ontorevents.com`). It defines exact release windows in **Bangladesh Standard Time (BST, UTC+6)**, database migration procedures, zero-downtime cutover mechanics, post-deploy smoke verification, and sign-off gates.

### Operational Context
* **Primary Audience Traffic:** Dhaka, Chattogram, Sylhet, Khulna, and Bangladeshi diaspora (UK, US, Middle East).
* **Office Hours:** Saturday–Thursday, 09:00–18:00 BST (Friday closed).
* **Peak Traffic Periods:** Thursday–Saturday evenings (19:00–23:30 BST) and peak wedding/event season (**November–March**). Production cutovers are strictly prohibited during Thursday–Saturday evening peaks and major national holidays (Eid-ul-Fitr, Eid-ul-Adha, Pahela Baishakh).

---

## 2. Deployment Architecture & Environment Promotion Flow

```mermaid
flowchart LR
    Dev["Local Dev\n(localhost:3000)"] -->|PR to develop| Preview["Vercel Preview\n(*.vercel.app + Neon Branch DB)"]
    Preview -->|Merge to develop + CI Green| Staging["Staging\n(staging.ontorevents.com)"]
    Staging -->|UAT Sign-off + PR to main| ProdBuild["GitHub Actions\nBuild, Test & Prisma Migrate"]
    ProdBuild -->|Atomic Alias Switch| Prod["Production\n(www.ontorevents.com | Vercel sin1)"]
    Prod -->|Smoke Checks Pass| Live["Live Traffic + Sentry Monitoring"]
    Prod -->|Smoke Check Fails| Rollback["Instant Vercel Rollback\n(See Doc 68)"]
```

| Environment | Git Branch | URL | Hosting Region | Database | Email / Messaging Mode |
| --- | --- | --- | --- | --- | --- |
| **Local** | `feature/*` | `http://localhost:3000` | Developer machine | Local PostgreSQL 16 (Docker) | Mailpit / Console log |
| **Preview** | PR branches | `https://ontor-pr-<num>.vercel.app` | Vercel `sin1` (Singapore) | Ephemeral Neon DB branch | Resend sandbox (sink address) |
| **Staging** | `develop` | `https://staging.ontorevents.com` | Vercel `sin1` (Singapore) | Managed PostgreSQL (Staging) | Resend test domain; WhatsApp test number |
| **Production** | `main` | `https://www.ontorevents.com` | Vercel `sin1` (Singapore) + Global Edge | Managed PostgreSQL (Production, PITR enabled) | Resend verified domain (`ontorevents.com`); live WhatsApp |

---

## 3. Launch Window & Freeze Schedule (BST, UTC+6)

### Recommended Production Launch Window
* **Target Day:** **Sunday or Tuesday** (normal Dhaka working day with lowest enquiry traffic in early morning, followed by full Banani office engineering & operations coverage).
* **Maintenance / Cutover Window:** **02:00 – 04:00 BST (UTC+6)** (20:00 – 22:00 UTC previous day), or for soft-launch greenfield cutover, **10:00 – 11:30 BST** when all stakeholders are online in Banani.
* **Code Freeze:** Begins **T-24 hours** before cutover. Only `S1`/`S2` bug fixes approved by the Release Manager may merge into the release branch.
* **Content Freeze:** Admin CMS updates (venues, gallery, services) freeze **T-4 hours** before initial data seed/cutover.

---

## 4. Roles & Release War Room

| Role | Responsibility During Cutover | Contact Channel |
| --- | --- | --- |
| **Release Manager** | Runs deployment checklist, approves Go/No-Go, executes Vercel alias promotion or rollback | `#ontor-release` Slack / WhatsApp Ops Group |
| **Backend / DB Lead** | Takes pre-migration snapshot, runs `prisma migrate deploy`, validates DB health & seed data | `#ontor-release` |
| **Frontend / QA Lead** | Executes automated Playwright smoke suite & manual bilingual (`en`/`bn`) checks | `#ontor-release` |
| **Operations Lead (Banani Office)** | Tests live enquiry receipt in `/admin`, verifies Resend email & WhatsApp routing, confirms business hours/phone | Banani Office / Phone |

---

## 5. Step-by-Step Cutover Sequence (Staging -> Production)

### Phase A: Pre-Cutover Preparation (T-24h to T-1h)
1. **Verify Staging Parity:** Confirm `staging.ontorevents.com` runs the exact candidate commit SHA and passes all CI checks (`lint`, `typecheck`, `vitest`, `playwright`).
2. **Audit Environment Variables:** Cross-check Vercel Production env vars against the Environment Matrix in [62-hosting-infrastructure-document.md](./62-hosting-infrastructure-document.md) (especially `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL`, `RESEND_API_KEY`, `R2_PUBLIC_URL`, `SENTRY_DSN`).
3. **DNS TTL Lowering (T-24h):** Lower Cloudflare DNS TTL for `ontorevents.com` and `www.ontorevents.com` to `60` seconds (auto/proxied) to ensure rapid propagation during cutover.
4. **Database Backup Snapshot (T-30m):** Trigger a manual on-demand backup snapshot of Production PostgreSQL labeled `pre-release-v1.0.0-YYYYMMDD`.
5. **Go/No-Go Meeting (T-15m):** Confirm all mandatory items in [66-pre-launch-checklist.md](./66-pre-launch-checklist.md) are green.

### Phase B: Database Migration & Seed Execution (T-0 to T+10m)
> **Rule:** Every schema migration must follow the **expand-and-contract** pattern so the previous app build continues running safely during migration (see [68-rollback-plan.md](./68-rollback-plan.md)).

1. Run Prisma migration against Production using the **non-pooled direct connection** (`DIRECT_URL`):
   ```bash
   # Executed via GitHub Actions release job or bastion with production secrets
   npx prisma migrate status
   npx prisma migrate deploy
   ```
2. For initial v1.0.0 launch only, run the idempotent production seed script to load the 18 occasions, 8 core services, 25 Bangladesh service areas, 48 curated Dhaka/Cox's Bazar/Sundarbans venues, and initial `SUPER_ADMIN` account:
   ```bash
   npx tsx prisma/seed.production.ts
   ```
3. Verify row counts via `psql`:
   ```sql
   SELECT 'occasions' AS tbl, COUNT(*) FROM "Occasion"
   UNION ALL SELECT 'services', COUNT(*) FROM "Service"
   UNION ALL SELECT 'venues', COUNT(*) FROM "Venue"
   UNION ALL SELECT 'users', COUNT(*) FROM "User";
   ```

### Phase C: Application Build & Production Cutover (T+10m to T+25m)
1. **Merge Release PR:** Merge `develop` (or `release/v1.0.0`) into `main` via squash/merge commit signed off by 2 reviewers.
2. **Create Annotated Git Tag:** Tag `v1.0.0` on `main` to trigger the GitHub Actions production workflow (`.github/workflows/deploy-production.yml`).
3. **Vercel Immutable Deployment:** Vercel builds the Next.js 15 production bundle (`next build`), uploads static assets to the Edge CDN, deploys Route Handlers to `sin1` (Singapore), and runs pre-alias health checks against `/api/v1/health`.
4. **Atomic Traffic Cutover:** Once `/api/v1/health` returns `200 OK` with `{ "status": "ok", "db": "connected" }`, Vercel atomically aliases `www.ontorevents.com` (and apex redirect `ontorevents.com` -> `www.ontorevents.com`) to the new deployment.
5. **CDN & ISR Warm-Up:** Run cache warm-up requests across critical bilingual landing pages (`/`, `/?lang=bn`, `/services`, all 8 `/services/<slug>` routes, `/faq`, `/privacy-policy`, `/terms`).

### Phase D: Post-Deployment Smoke Verification (T+25m to T+45m)

Every smoke check below must pass within 20 minutes of cutover; failure of any **Critical** check triggers an immediate rollback per [68-rollback-plan.md](./68-rollback-plan.md).

| Check ID | Severity | Verification Step | Expected Result |
| --- | --- | --- | --- |
| `SMK-01` | Critical | `GET https://www.ontorevents.com/api/v1/health` | `HTTP 200`, DB latency `< 100ms`, region `sin1` |
| `SMK-02` | Critical | Open `https://ontorevents.com` (HTTP & HTTPS) | `308 Permanent Redirect` to `https://www.ontorevents.com/` with valid TLS 1.3 cert |
| `SMK-03` | Critical | Toggle language switcher `English` <-> `বাংলা` (`?lang=bn`) | Full Bengali UI copy, nav, hero, notice banner, 18 occasions, and footer render cleanly with zero missing keys |
| `SMK-04` | Critical | Complete **Event Design Studio (`#planner`)**: select Wedding, 350 guests, filter Banani/Gulshan venue, check Transportation, click `Send My Plan & Get a Free Quote` | Enquiry Modal opens pre-filled; submitting creates DB record + sends Resend confirmation email to customer and Banani ops inbox |
| `SMK-05` | Critical | Open floating WhatsApp button | Opens `https://wa.me/...` with pre-populated Ontor Event Management greeting |
| `SMK-06` | Critical | Visit `/services` and spot-check 3 `/services/<slug>` pages + `/faq` | `HTTP 200`, JSON-LD valid, zero 404 images, no console errors |
| `SMK-07` | Critical | Sign in to Client Portal `/my` using smoke-test client account | Auth.js HTTP-only cookie issued; dashboard loads enquiries/quotations; unauthorized access redirects to login |
| `SMK-08` | Critical | Sign in to Admin Dashboard `/admin` as `ADMIN`, view test enquiry, generate draft BDT quotation, mark test enquiry archived | RBAC enforced (`CLIENT` receives `403`), PDF/itemised quote renders in BDT (`৳`), audit log recorded |
| `SMK-09` | High | Check Sentry dashboard & Vercel runtime logs | Zero unhandled exceptions; p95 SSR TTFB `< 400ms` from Dhaka test probe |
| `SMK-10` | High | Verify `robots.txt`, `sitemap.xml`, and `llms.txt` | Production indexable (`Allow: /`, `Disallow: /admin`, `Disallow: /my`), canonical URLs point to `https://www.ontorevents.com` |

---

## 6. Post-Launch Hypercare (T+1h to T+72h)

* **T+1h to T+6h:** Active war-room monitoring of Sentry error rate, Vercel `sin1` function duration, Neon/Supabase connection pool utilization, and Resend email delivery/bounce rate.
* **T+24h:** First daily operations review at 10:00 BST with Banani Operations team to verify real customer enquiries, WhatsApp clicks, and admin quotation turnaround.
* **T+72h:** Restore Cloudflare DNS TTL to standard values (`Auto`), close the Launch War Room, and transition to BAU support under [71-maintenance-support-plan.md](../10-maintenance-future/71-maintenance-support-plan.md).

---

## 7. Deployment Sign-Off Record

| Gate | Approver Role | Name | Timestamp (BST) | Decision |
| --- | --- | --- | --- | --- |
| Pre-Cutover Readiness | Release Manager | ____________________ | `YYYY-MM-DD HH:MM BST` | Go / No-Go |
| DB Migration & Seed | Backend / DB Lead | ____________________ | `YYYY-MM-DD HH:MM BST` | Pass / Fail |
| Smoke Test Suite (`SMK-01..10`) | QA Lead | ____________________ | `YYYY-MM-DD HH:MM BST` | Pass / Fail |
| Business & Operations Live Check | Banani Operations Lead | ____________________ | `YYYY-MM-DD HH:MM BST` | Approved |
