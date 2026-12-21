# Rollback Plan

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-68` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | DevOps & Release Manager |
| **Last Updated** | `2026-12-22` |
| **Target Rollback Time** | **<= 5 minutes** (Application) / **<= 20 minutes** (Data/Schema) |

---

## 1. Purpose & Core Principle

A release is never considered safe unless it can be reversed cleanly within minutes. Because **Ontor Event Management** relies on continuous lead conversion (Event Design Studio `#planner` -> Enquiry Modal -> Banani sales pipeline), prolonged downtime or broken forms directly result in lost wedding and corporate bookings.

**Golden Rule:** **Always roll back first, investigate root cause second.** Never debug a broken production release live on `www.ontorevents.com` while customers are impacted.

---

## 2. Automatic & Manual Rollback Triggers

Initiate an immediate rollback if **any** of the following conditions occur within 2 hours of deployment (or during normal operations after a change):

| Trigger ID | Condition | Threshold | Decision Authority |
| --- | --- | --- | --- |
| `RB-01` | **Health Check Failure** | `/api/v1/health` returns non-200 for `>= 2` consecutive probes | Automated / Release Manager |
| `RB-02` | **Critical Conversion Broken** | `#planner` venue search, Enquiry Modal submission, or `/my` quotation approval fails | QA Lead / Release Manager |
| `RB-03` | **Elevated 5xx Error Rate** | HTTP `5xx` rate `> 1%` across any 5-minute window in Vercel / Sentry | On-Call Engineer |
| `RB-04` | **Auth / Security Regression** | Unauthorized access to `/admin` or cross-client data leak in `/my` | Any Engineer (Immediate) |
| `RB-05` | **Bilingual / Rendering Failure** | Hydration crash, broken Bengali (`?lang=bn`) layout, or missing hero/service imagery on mobile | Frontend / QA Lead |
| `RB-06` | **Severe Latency Degradation** | p95 SSR response time `> 2,500ms` or DB connection pool saturation `> 90%` | Backend / Infra Lead |

---

## 3. Instant Application Rollback (Vercel) — Target: < 2 Minutes

Vercel keeps every previous production deployment immutable. Rolling back reassigns the `www.ontorevents.com` production alias to the last known good deployment with **zero rebuild time**.

### Option A: Vercel Dashboard (Fastest — ~30 seconds)
1. Open **Vercel Dashboard -> `ontor-event-management` -> Deployments**.
2. Filter by **Production** and locate the last verified healthy deployment (e.g., `v1.0.0` prior commit).
3. Click the **`...` menu -> Instant Rollback -> Confirm Rollback**.
4. Verify `www.ontorevents.com` immediately serves the previous `x-vercel-id` and commit SHA.

### Option B: Vercel CLI (Automated / Terminal)
```bash
# 1. List recent production deployments to identify the last good URL
vercel ls ontor-event-management --prod --token="$VERCEL_TOKEN"

# 2. Instant rollback to the previous production deployment
vercel rollback <previous-deployment-url> --token="$VERCEL_TOKEN"

# 3. Verify health endpoint & bilingual homepage
curl --fail https://www.ontorevents.com/api/v1/health
curl --fail "https://www.ontorevents.com/?lang=bn" | grep -q "আপনার আয়োজন"
```

### Option C: Git Reversion (Required After Instant Rollback)
Once production traffic is stabilized via Vercel Instant Rollback, revert the offending commit(s) in Git so the next CI/CD run does not re-introduce the bug:
```bash
git checkout main
git pull origin main
git revert -m 1 <bad-merge-commit-sha>
git push origin main
```

---

## 4. Backward-Compatible Database Migration Policy (Expand-and-Contract)

Instant application rollbacks only work cleanly if the **previous application version (`N-1`) can still query the migrated database (`N`)**. Therefore, **destructive schema migrations are strictly forbidden in a single release**.

### Mandatory 3-Release Expand-and-Contract Pattern
When renaming or dropping a column/table (e.g., renaming `Enquiry.budgetBdt` to `Enquiry.estimatedBudgetBdt`):
1. **Release `N` (Expand):** Add the new nullable column (`estimatedBudgetBdt`). Application writes to **both** old and new columns and reads from new with fallback to old. *(100% rollback-safe for Release `N-1`.)*
2. **Backfill Job:** Run an idempotent script to backfill historical rows into `estimatedBudgetBdt` and verify zero nulls.
3. **Release `N+1` (Switch):** Application reads and writes exclusively to `estimatedBudgetBdt`; drop `NOT NULL` constraint on old column if any.
4. **Release `N+2` (Contract):** Once `N+1` has been stable for at least 7 days, drop the deprecated column `budgetBdt`.

### Prohibited Single-Step Migrations
* `DROP TABLE` or `DROP COLUMN` in the same PR that removes code references.
* `ALTER TABLE ... RENAME COLUMN` directly in production.
* Adding a `NOT NULL` column without a `DEFAULT` value.
* Changing an enum value name in place without adding the new value first.

### Emergency Database Rollback (Only if Data Corruption Occurred)
> **Warning:** Rolling back a database destroys any new enquiries or bookings created *after* the snapshot timestamp. Prefer **forward-fixing** bad data whenever possible.

1. Put the site into brief **Maintenance Mode** (or read-only enquiry capture via Cloudflare fallback) to prevent split-brain writes.
2. Restore the pre-release snapshot (`pre-release-vX.Y.Z`) into a new DB branch/instance via Neon/Supabase PITR (see [65-backup-disaster-recovery-plan.md](./65-backup-disaster-recovery-plan.md)).
3. Export any legitimate customer enquiries submitted during the bad window (`SELECT * FROM "Enquiry" WHERE "createdAt" >= '<deploy-time>'`) to CSV/JSON before switching `DATABASE_URL` so the Banani team loses **zero leads**.
4. Point Vercel Production `DATABASE_URL` to the restored instance, roll back Vercel deployment, and re-import captured leads.

---

## 5. Third-Party & Configuration Rollback

| Component | Rollback Procedure | Time |
| --- | --- | --- |
| **Environment Variable Change** | Revert edited secret/value in Vercel Project Settings -> Redeploy previous build | ~2 min |
| **Cloudflare DNS / WAF Rule** | Revert rule in Cloudflare Audit Log / import previous BIND zone export | ~2 min |
| **CMS Content / Broken Gallery** | Revert item status to `DRAFT` or restore previous media URL in `/admin` | ~1 min |
| **Resend Email Template Bug** | Roll back Vercel deployment (React Email templates are bundled with the Next.js app) | ~1 min |

---

## 6. Incident Communications Protocol (BST)

| Audience | Channel | When | Message Owner |
| --- | --- | --- | --- |
| **Engineering & DevOps** | `#ontor-incidents` Slack / WhatsApp Ops | Immediately upon declaring rollback (`T+0m`) | Release Manager |
| **Banani Operations & Sales** | Banani Staff WhatsApp Group + Phone | Within `5 minutes` (`T+5m`) — advise whether enquiries/WhatsApp are unaffected | Operations Lead |
| **Affected Customers** (if downtime `> 10 min` or failed enquiry submission) | Website banner / Facebook Page / WhatsApp Business Broadcast | Within `15 minutes` (`T+15m`) — apologize briefly and provide direct hotline & WhatsApp | Managing Director / Ops Lead |

### Post-Rollback Requirement
Every production rollback automatically triggers a blameless **Post-Incident Review (Postmortem)** within **48 business hours** (template in [72-monitoring-incident-response-plan.md](../10-maintenance-future/72-monitoring-incident-response-plan.md)), and the reverted feature may not re-deploy until an automated regression test covers the failure mode.
