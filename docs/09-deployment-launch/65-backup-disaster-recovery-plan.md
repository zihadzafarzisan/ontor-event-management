# Backup & Disaster Recovery Plan

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-65` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Infrastructure & Reliability Lead |
| **Last Updated** | `2026-12-22` |
| **Scope** | Production PostgreSQL, Media Storage (R2/Cloudinary), Application Source & Configuration |

---

## 1. Recovery Objectives (RPO & RTO)

**Ontor Event Management** holds high-value commercial data: active wedding & corporate leads, itemised BDT quotations, advance payment records, client guest/RSVP lists, and vendor contracts. Loss of data during peak season (November–March) directly threatens live Dhaka events.

| Tier | System / Data Asset | RPO (Max Data Loss) | RTO (Max Recovery Time) | Backup Mechanism |
| --- | --- | --- | --- | --- |
| **Tier 1 (Critical)** | Production PostgreSQL (`Enquiries`, `Quotations`, `Bookings`, `Payments`, `Users`, `Guests`) | **<= 5 minutes** | **<= 30 minutes** | Continuous WAL archiving + Point-in-Time Recovery (PITR) + encrypted daily `pg_dump` offsite |
| **Tier 1 (Critical)** | Generated Quotation PDFs & Client Files (`ontor-private-prod` R2 bucket) | **0 (versioned)** | **<= 60 minutes** | R2 object versioning + nightly cross-region sync to secondary cloud bucket |
| **Tier 2 (High)** | Public Gallery & Venue Photos (`ontor-public-prod` / Cloudinary) | **<= 24 hours** | **<= 2 hours** | Nightly incremental sync to cold backup bucket + original master archive |
| **Tier 2 (High)** | Application Code, Prisma Schema & IaC | **0** | **<= 15 minutes** | GitHub primary repo + encrypted mirror / Vercel immutable deployment history |
| **Tier 3 (Standard)** | Environment Variables & DNS Zone File | **<= 24 hours** | **<= 30 minutes** | Encrypted vault export (1Password/Bitwarden) + exported Cloudflare BIND zone file |

---

## 2. Backup Schedule & Retention Policy (BST, UTC+6)

| Backup Type | Frequency | Schedule (BST / UTC) | Retention Period | Storage Location | Encryption |
| --- | --- | --- | --- | --- | --- |
| **PostgreSQL WAL / PITR** | Continuous | Real-time streaming | **14 days** (rolling) | Neon / Supabase (`ap-southeast-1`) | AES-256 at rest, TLS in transit |
| **Automated Daily DB Snapshot** | Daily | `03:30 BST` (`21:30 UTC`) | **30 daily** snapshots | Primary DB provider + offsite R2 `ontor-backups-db` | AES-256 + GPG/KMS |
| **Weekly Full Logical Dump (`pg_dump`)** | Weekly (Friday) | `04:00 BST` (`22:00 UTC Thu`) | **12 weekly** archives | Secondary region bucket (Mumbai `ap-south-1` or EU) | AES-256 |
| **Monthly Financial & Booking Archive** | Monthly (1st) | `04:30 BST` | **7 years** (compliance) | Immutable Archive Storage (Object Lock) | AES-256 |
| **Cloudflare R2 Media Bucket Sync** | Daily | `04:15 BST` | **90 days** version history | Secondary cold bucket | AES-256 |
| **Cloudflare DNS Zone Export** | Weekly + pre-change | Automated via GitHub Actions | **1 year** | Private ops repository / vault | Encrypted at rest |

---

## 3. Disaster Scenarios & Recovery Procedures

### Scenario A: Accidental Data Deletion or Bad Migration (Logical Corruption)
**Example:** A coordinator accidentally bulk-deletes guest RSVPs or a faulty script corrupts `QuotationItem` prices.
1. **Identify Exact Timestamp:** Determine the exact UTC/BST timestamp immediately before the incident using `AuditLog` entries or Sentry timestamps.
2. **Create PITR Recovery Branch / Clone:**
   * In Neon/Supabase console, create a point-in-time recovery branch (`recovery-YYYYMMDD-HHMM`) restored to `T - 2 minutes`.
   * *Never* overwrite production directly before verifying the recovered rows.
3. **Surgical Data Restoration vs Full Cutover:**
   * **Single table / subset corruption:** Export affected rows from the PITR clone via `pg_dump --data-only --table=...` and upsert into production inside a transaction (`BEGIN; ... COMMIT;`).
   * **System-wide corruption:** Promote the PITR clone to primary, update `DATABASE_URL` and `DIRECT_URL` in Vercel Production env vars, and trigger an instant Vercel redeploy.
4. **Verify Integrity:** Run row-count and checksum queries against `Enquiry`, `Quotation`, `Booking`, and `Payment`.

### Scenario B: Complete Regional Outage (`ap-southeast-1` / Singapore)
**Example:** Prolonged AWS Singapore / Neon Singapore outage exceeding 30 minutes.
1. **Declare P1 Incident** per [72-monitoring-incident-response-plan.md](../10-maintenance-future/72-monitoring-incident-response-plan.md) and post a status banner redirecting urgent Dhaka clients to Phone (`+880 1700-000000`) and WhatsApp Business.
2. **Provision Standby PostgreSQL** in secondary low-latency region (**Mumbai `ap-south-1` / Vercel `bom1`**).
3. **Restore Latest Offsite Dump:**
   ```bash
   # Download latest encrypted pg_dump from secondary backup bucket
   aws s3 cp s3://ontor-dr-backups/db/latest.dump.gpg ./latest.dump.gpg --endpoint-url $DR_ENDPOINT
   gpg --decrypt --output latest.dump latest.dump.gpg

   # Restore into standby PostgreSQL
   pg_restore --no-owner --clean --if-exists --dbname="$STANDBY_DIRECT_URL" latest.dump
   ```
4. **Re-point Compute:** Update `vercel.json` region fallback to `["bom1"]`, update `DATABASE_URL`/`DIRECT_URL` to standby DB, and deploy via GitHub Actions.
5. **Failback:** Once Singapore (`sin1`) stabilizes, schedule a `02:00 BST` maintenance window to sync standby changes back to primary `ap-southeast-1`.

### Scenario C: Vercel Platform Outage
1. Activate **Cloudflare Static Fallback Page** (hosted on Cloudflare Pages / Workers) displaying Ontor Event Management's brand, Banani office address, phone number, WhatsApp deep link, and a lightweight emergency enquiry form backed by Cloudflare Worker -> Resend email.
2. Monitor `https://www.vercel-status.com` and revert DNS/Worker route once Vercel recovers.

### Scenario D: Compromised Credentials / Ransomware
1. Immediately revoke compromised API keys (`VERCEL_TOKEN`, `R2_*`, `RESEND_API_KEY`, `DATABASE_URL` password, `AUTH_SECRET`).
2. Lock all `ADMIN` / `SUPER_ADMIN` accounts and force password resets.
3. Restore database from an **immutable, pre-compromise snapshot** and verify R2 Object Lock versions.

---

## 4. Quarterly Restore Drill Runbook

Backups are unverified until restored. The Infrastructure Lead conducts a scheduled restore drill **every quarter** (January, April, July, October) on a Sunday morning (`10:00 BST`) into an isolated staging/DR database.

### Drill Checklist
- [ ] Pull the latest automated `pg_dump` artifact from offsite storage and verify GPG decryption key works.
- [ ] Time the full `pg_restore` into a clean PostgreSQL 16 instance (`Target: < 15 min`).
- [ ] Connect a preview deployment of Ontor Event Management to the restored DB.
- [ ] Verify:
  - Total count of `Enquiry`, `Quotation`, `Booking`, `Venue`, and `User` records matches production within RPO.
  - Sample BDT quotation PDF opens cleanly from R2 backup bucket.
  - Bilingual (`en`/`bn`) homepage and `/my` Client Portal login function end-to-end.
- [ ] Record actual RTO, RPO, and any gaps in the **DR Drill Log** below and create remediation tickets within 48 hours.

### DR Drill Audit Log

| Drill Date (BST) | Conducted By | Scenario Tested | Achieved RPO | Achieved RTO | Result | Follow-Up Actions |
| --- | --- | --- | --- | --- | --- | --- |
| *Pending Pre-Launch* | Infrastructure Lead | Full DB + R2 Restore to Staging | Target `<= 5m` | Target `<= 30m` | Scheduled | Execute prior to `v1.0.0` Go-Live |
