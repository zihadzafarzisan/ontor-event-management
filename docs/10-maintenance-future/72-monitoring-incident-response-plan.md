# Monitoring & Incident Response Plan

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-72` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Site Reliability & DevOps Lead |
| **Last Updated** | `2026-12-22` |
| **Primary Observability Stack** | Better Stack / Checkly (Uptime) + Sentry (Errors & APM) + Vercel Logs |

---

## 1. Observability Strategy ("Golden Signals")

Monitoring for **Ontor Event Management** focuses on four golden signals plus **business-critical conversion telemetry** so the team detects broken leads before customers complain on WhatsApp:

1. **Availability (Uptime):** Synthetic HTTP and browser probes from **Singapore & Mumbai** (closest synthetic nodes to Dhaka).
2. **Latency:** p50 / p95 / p99 SSR TTFB and `/api/v1/*` response times in Vercel `sin1`.
3. **Errors:** Server `5xx`, client unhandled exceptions, React hydration mismatches, and Resend email failures via Sentry.
4. **Saturation & Business Health:** PostgreSQL CPU/connections, Upstash Redis usage, and **zero-enquiry anomaly alerts** during peak hours.

---

## 2. Synthetic Monitoring & Alert Thresholds

| Monitor Name | Endpoint / Check | Interval | Alert Condition | Severity | Notification Channel |
| --- | --- | --- | --- | --- | --- |
| **API & DB Health Probe** | `GET https://www.ontorevents.com/api/v1/health` (assert `200` + `"db":"connected"`) | Every `1 min` | Fails `2` consecutive checks | **P1** | SMS / Phone Call (PagerDuty/Better Stack) + `#ontor-incidents` |
| **Homepage EN & BN Probe** | `GET /` & `GET /?lang=bn` (assert `200` + Bengali title present) | Every `3 min` | Non-200 or TTFB `> 3,000ms` for `3` checks | **P1** | On-Call Push + `#ontor-incidents` |
| **Synthetic Planner & Modal Check** | Playwright synthetic script (Checkly): load `#planner`, search venue, open Enquiry Modal | Every `15 min` | Fails `2` consecutive runs | **P1** | On-Call Push + `#ontor-incidents` |
| **SSL Certificate & Domain Expiry** | `www.ontorevents.com`, `media.ontorevents.com` | Daily | Cert expires `< 14 days` or domain `< 30 days` | **P2** | `#ontor-ops` + Email |
| **Sentry Error Spike** | Next.js Server + Browser errors | Real-time | `> 10` unhandled events in `5 min` OR any new error affecting `>= 5` users | **P2** (P1 if on `/api/v1/enquiries` or `/api/auth`) | `#ontor-incidents` + Email |
| **Database Saturation** | Neon / Supabase metrics | Every `5 min` | CPU `> 80%` or storage `> 80%` or active connections `> 85%` | **P2** | `#ontor-ops` |
| **Resend Email Failure** | Webhook on `email.bounced` / `email.complained` / API `5xx` | Real-time | `>= 3` consecutive transactional send failures | **P2** | `#ontor-ops` + Banani Ops Lead |
| **Cron Job Heartbeat** | `/api/v1/cron/quote-reminders` (`03:00 BST`) | Daily | Heartbeat missed by `> 30 min` | **P3** | `#ontor-ops` |

---

## 3. Logging, PII Scrubbing & Retention Policy

### Structured JSON Logging Standard
All Next.js Route Handlers emit structured JSON logs with `requestId`, `route`, `method`, `statusCode`, `durationMs`, `userId` (hash/ID only), and `errorCode`.

### Mandatory PII Scrubbing Rules
To protect customer privacy and comply with [55-privacy-policy.md](../08-legal-compliance/55-privacy-policy.md), logs and Sentry payloads **MUST NEVER** contain:
* Plaintext passwords, Auth.js session tokens, or API keys.
* Customer phone numbers, email addresses, or guest/RSVP personal details in stack traces (`beforeSend` scrubber configured in `sentry.server.config.ts` and `sentry.client.config.ts`).

### Log Retention Matrix
| Log Source | Hot Retention | Archive Retention | Purpose |
| --- | --- | --- | --- |
| **Vercel Runtime Logs** (Log Drain to Better Stack / Axiom) | `30 days` | `90 days` | Live debugging & latency analysis |
| **Sentry Events & Source Maps** | `90 days` | N/A | Regression tracking & release health |
| **PostgreSQL `AuditLog` Table** (admin/quote/payment actions) | `2 years` in DB | `7 years` archived | Financial & operational accountability |
| **Cloudflare WAF / Security Events** | `30 days` | `180 days` | Abuse, DDoS & bot pattern forensics |

---

## 4. Incident Response Runbook (P1 – P4 Lifecycle)

```mermaid
flowchart LR
    Detect["1. Detect & Alert\n(Better Stack / Sentry / Staff)"] --> Triage["2. Acknowledge & Classify\n(Assign IC & Severity P1-P4)"]
    Triage --> Mitigate["3. Contain & Mitigate\n(Rollback / Fallback / Hotfix)"]
    Mitigate --> Comms["4. Communicate\n(Internal + Banani Ops + Clients)"]
    Comms --> Resolve["5. Verify & Resolve\n(Smoke Checks Green)"]
    Resolve --> Postmortem["6. Blameless Postmortem\n(Within 48h for P1/P2)"]
```

### Roles During a P1/P2 Incident
* **Incident Commander (IC):** Owns decision-making (rollback vs. hotfix), assigns tasks, tracks elapsed SLA time.
* **Technical Responder(s):** Inspect Sentry/logs, execute Vercel rollback (Doc 68) or DB recovery (Doc 65).
* **Communications Lead (Banani Ops):** Updates internal Banani staff, posts customer notice if needed, and manages incoming WhatsApp/phone calls during disruption.

### Step-by-Step P1 Response Playbook
1. **T+0 to T+5 min (Acknowledge):** On-call engineer acknowledges alert, opens an incident thread in `#ontor-incidents` titled `[P1] YYYY-MM-DD <short-summary>`, and assumes **IC** role.
2. **T+5 to T+15 min (Triage & Fast Mitigation):**
   * Check if a deployment occurred in the last 2 hours -> if yes, execute **Instant Vercel Rollback** immediately (Doc 68).
   * Check third-party status pages (`vercel-status.com`, `neonstatus.com`/`status.supabase.com`, `cloudflarestatus.com`, `resend-status.com`).
   * If `www.ontorevents.com` is unreachable for `> 10 min`, activate the Cloudflare emergency static fallback banner with Ontor Event Management's phone & WhatsApp CTA so leads continue flowing.
3. **T+15 to T+60 min (Updates & Recovery):** Post status updates every **15 minutes** in `#ontor-incidents` and brief the Banani Operations Lead.
4. **Resolution:** Confirm all critical checks (`SMK-01` through `SMK-08` from Doc 61) pass for `15 consecutive minutes` before marking the incident **Resolved**.

---

## 5. Escalation Contact Matrix

| Escalation Level | Role | Trigger | Channel |
| --- | --- | --- | --- |
| **Level 1** | On-Call Full-Stack Engineer | Immediate on P1/P2 alert | Pager / Phone / `#ontor-incidents` |
| **Level 2** | Lead Architect / DevOps Lead | Unacknowledged after `10 min` (P1) or unmitigated after `30 min` | Direct Phone + WhatsApp |
| **Level 3** | Banani Operations Manager & Managing Director | Customer-facing downtime `> 15 min`, security incident, or data loss risk | Direct Phone + Executive Briefing |

---

## 6. Blameless Postmortem Template (Mandatory for All P1 & P2 Incidents)

Complete within **48 business hours** of incident resolution and archive in `docs/incidents/INC-YYYYMMDD.md`:

```markdown
# Post-Incident Review: INC-YYYYMMDD — [Short Title]

- **Date & Time (BST):** YYYY-MM-DD HH:MM – HH:MM BST
- **Severity:** P1 / P2
- **Incident Commander:** [Name]
- **Customer / Business Impact:** [Duration, affected routes, estimated enquiries impacted]

## 1. Executive Summary
[2–3 sentence plain-English summary of what happened and how it was resolved.]

## 2. Timeline (BST, UTC+6)
- `HH:MM` — Triggering event / deployment / third-party failure
- `HH:MM` — Alert fired via [Sentry / Better Stack]
- `HH:MM` — Incident acknowledged; IC assigned
- `HH:MM` — Mitigation applied (e.g., Vercel instant rollback)
- `HH:MM` — Service verified healthy and closed

## 3. Root Cause & Contributing Factors (5 Whys)
1. Why did the issue occur? ...

## 4. What Went Well / What Could Be Improved
- **Went well:** ...
- **Needs improvement:** ...

## 5. Action Items (Tracked with Owners & Due Dates)
| ID | Action Item | Owner | Priority | Due Date |
| --- | --- | --- | --- | --- |
| `AI-1` | Add Playwright regression test for ... | [Name] | High | YYYY-MM-DD |
```
