# Maintenance & Support Plan

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-71` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Technical Operations Manager |
| **Last Updated** | `2026-12-22` |
| **Support Window** | Standard: Sat–Thu 09:00–18:00 BST (UTC+6); P1 Critical: 24/7 On-Call |

---

## 1. Purpose & Support Scope

This plan defines the preventive maintenance schedules, software update policies, support tiers, and **Service Level Agreements (SLAs)** required to keep **Ontor Event Management** secure, fast, and reliable after `v1.0.0` Go-Live — with heightened operational vigilance during Bangladesh's peak wedding & corporate season (**November–March**).

### Covered Components
* Next.js 15 App Router frontend & API Route Handlers (Vercel `sin1`)
* Managed PostgreSQL 16 database & Prisma schema/migrations
* Auth.js v5 authentication & `/my` + `/admin` access controls
* Cloudflare DNS, SSL/TLS, WAF, and R2/Cloudinary media CDN
* Resend transactional email delivery & WhatsApp deep links
* Monitoring, backups, and CI/CD pipelines

---

## 2. Preventive Maintenance Schedule

### Weekly Maintenance (Every Sunday, 10:00–11:00 BST)
- [ ] Review **Sentry** unresolved errors and performance regressions (p95 API latency & Core Web Vitals).
- [ ] Audit **Resend** email bounce/complaint rates (target bounce rate `< 2%`, spam complaints `< 0.1%`).
- [ ] Verify automated daily PostgreSQL backups & offsite R2 sync completed cleanly for all 7 days.
- [ ] Inspect Upstash Redis rate-limit logs and Cloudflare WAF events for bot/spam spikes on `#planner` enquiries.
- [ ] Review Dependabot / Renovate PRs for `patch` security updates (`next`, `react`, `prisma`, `auth`, `lucide-react`).

### Monthly Maintenance (First Tuesday of Month, 02:00–03:30 BST)
- [ ] Apply tested **minor & patch npm dependency updates** (`npm outdated`, run full CI + Playwright E2E on Staging before merging to `main`).
- [ ] Audit PostgreSQL storage growth, index bloat, slow query logs (`pg_stat_statements`), and connection pool headroom.
- [ ] Run **Lighthouse CI** audit across Desktop & Mobile (Dhaka 4G throttle) for `/`, `/?lang=bn`, `/services/wedding-event-management`, and `/faq`.
- [ ] Review `/admin` `AuditLog` for unusual staff activity and remove/deactivate accounts of departed employees.
- [ ] Verify Google Search Console crawl health, indexing errors, and `sitemap.xml` freshness.
- [ ] Spot-check 5 random curated venue Google Maps links & gallery images for dead links.

### Quarterly Maintenance (Jan, Apr, Jul, Oct — Sunday 10:00 BST)
- [ ] Execute the **Disaster Recovery Restore Drill** (Doc 65) into an isolated database and log achieved RPO/RTO.
- [ ] Conduct **Access & Secret Hygiene Review**: review Vercel, Cloudflare, Neon/Supabase, Resend, GitHub, and Sentry admin rosters; rotate 180-day API tokens as scheduled.
- [ ] Run full **WCAG 2.2 AA accessibility check** (`axe-core` + keyboard navigation + Bengali typography check).
- [ ] Review hosting utilization & monthly cloud spend against budget (`$60–$132/mo` Phase 1 baseline) and pre-scale before **November 1** peak wedding season.
- [ ] Review legal policies (`/privacy-policy`, `/terms`, cancellation rules) with Banani leadership for any business policy updates.

### Annual Maintenance
- [ ] Major framework & Node.js LTS upgrade planning (e.g., Next.js / React / PostgreSQL major versions).
- [ ] Rotate `AUTH_SECRET` with zero-downtime key-rollover procedure.
- [ ] Verify domain registration renewal (`ontorevents.com`) and third-party penetration test / security audit.

---

## 3. Support Tiers & Escalation Path

| Tier | Team | Scope of Handling |
| --- | --- | --- |
| **Tier 1 — Operations Desk** | Banani Operations Staff (`contact@ontorevents.com` / WhatsApp) | Customer "how-to" questions, manual quote resends, venue/gallery CMS edits, offline payment confirmations |
| **Tier 2 — Application Support** | Full-Stack Support Engineer | Bug triage, UI/bilingual glitches, `/my` login issues, Resend template fixes, non-critical data corrections |
| **Tier 3 — Infrastructure & Core Eng** | Lead Architect / DevOps On-Call | Outages, Vercel/DB/Cloudflare incidents, security vulnerabilities, rollbacks, PITR database recovery |

---

## 4. Incident Severity Definitions & SLAs (P1 – P4)

| Priority | Severity Definition | Examples | Target Ack Time | Target Mitigation / Workaround | Target Resolution | Coverage |
| --- | --- | --- | --- | --- | --- | --- |
| **P1 (Critical)** | Complete site outage, broken lead submission, or active security/data breach | `www.ontorevents.com` down; `#planner` or Enquiry Modal failing; `/my` data leak; DB unreachable | **<= 15 minutes** | **<= 1 hour** (rollback or fallback) | **<= 4 hours** | **24/7** (including Fridays & holidays) |
| **P2 (High)** | Major feature impaired for many users; workaround exists | `/admin` PDF quote generation failing; Resend emails delayed; Bengali (`?lang=bn`) layout broken on mobile; `/my` login degraded | **<= 1 hour** | **<= 4 hours** | **<= 1 business day** | Sat–Thu 09:00–21:00 BST (extended peak Nov–Mar) |
| **P3 (Medium)** | Non-critical feature defect or single-user issue | Gallery filter glitch on one browser; venue Google Maps link outdated; CSV export formatting bug | **<= 4 business hours** | **<= 2 business days** | **<= 5 business days** (next minor release) | Sat–Thu 09:00–18:00 BST |
| **P4 (Low)** | Cosmetic tweak, copy typo, minor enhancement | Bengali phrasing polish; icon spacing; FAQ text update | **<= 1 business day** | Scheduled in backlog | **Next sprint / monthly release** | Sat–Thu 09:00–18:00 BST |

### Peak Wedding Season SLA Boost (November 1 – March 31)
During Dhaka's peak event season, **P2 incidents impacting enquiry capture, WhatsApp routing, or quotation issuance are automatically elevated to P1 response times** during weekend evenings (Thursday–Saturday, 18:00–23:30 BST).

---

## 5. Dependency & Security Patch Policy

* **Critical CVE (`CVSS >= 9.0` or active exploit in Next.js / React / Auth.js):** Emergency patch window within **24 hours** (bypass standard release calendar via Emergency Change in Doc 73).
* **High CVE (`CVSS 7.0–8.9`):** Patch and deploy within **72 hours**.
* **Medium / Low CVEs & Regular Package Updates:** Batched into the monthly maintenance window after passing full Vitest + Playwright CI checks on `staging.ontorevents.com`.

---

## 6. Monthly Health Report

At the end of every calendar month, the Technical Operations Manager sends a 1-page **Platform Health Summary** to Ontor Event Management Leadership containing:
1. Monthly uptime percentage (Target: **`>= 99.9%`**).
2. Count of P1–P4 incidents and SLA compliance percentage.
3. Lead conversion funnel reliability (total enquiries submitted vs. failed API requests).
4. Core Web Vitals trend (Dhaka mobile LCP/INP/CLS) and monthly cloud OPEX vs. budget.
