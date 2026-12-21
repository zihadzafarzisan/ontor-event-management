# Change Management Document

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-73` |
| **Version** | `1.0.0` |
| **Status** | Approved |
| **Owner** | Release Manager & Change Advisory Board (CAB) Chair |
| **Last Updated** | `2026-12-22` |
| **Applies To** | Production Code, Prisma Schema, DNS/SSL, Cloud Config, Payment/Policy Changes |

---

## 1. Purpose & Scope

This Change Management Document establishes a lightweight, disciplined process for proposing, evaluating, approving, scheduling, and auditing changes to **Ontor Event Management** after `v1.0.0` Go-Live. It balances rapid iteration for the Banani business team with strict protection of lead capture, BDT quotation integrity, and peak-season uptime.

### What Requires Change Control?
* **In Scope:** Production application releases, Prisma database migrations, Vercel/Cloudflare/DNS/SSL configuration changes, third-party integration changes (Resend, R2, Auth.js, Phase 2 payment gateways), and legal/pricing policy updates.
* **Out of Scope (Pre-Approved BAU CMS):** Routine Banani staff operations inside `/admin` (adding venues, publishing gallery photos, updating FAQs, issuing customer quotes) governed by RBAC and `AuditLog`.

---

## 2. Change Categories & Approval Matrix

| Category | Description | Examples | Required Approval | Lead Time |
| --- | --- | --- | --- | --- |
| **Standard Change** | Low-risk, repeatable, pre-approved procedure with zero schema risk | Patch npm updates passing CI, copy/translation updates (`en`/`bn`), static SEO meta updates, adding an analytics event | 1 Peer Code Review + Green CI | Same day (deploy Sun–Wed 02:00–16:00 BST) |
| **Normal Change** | Planned feature, UI flow change, additive DB migration, or new integration | New `/my` guest RSVP export, adding a new service page, new Prisma table/index, Cloudflare WAF rule update | **CAB Review** (Tech Lead + Ops Lead + QA Lead) + Staging UAT | **>= 3 business days** prior to release |
| **Major Change** | High-impact architectural, security, or payment change | Phase 2 **SSLCommerz / bKash / Nagad** gateway integration, Auth.js major upgrade, DB region migration, destructive schema contract step | **Full CAB + Managing Director Sign-off** + Load/Security Test | **>= 10 business days** prior to release |
| **Emergency Change** | Urgent fix for active P1 incident or Critical CVE (`CVSS >= 9.0`) | Fixing broken `#planner` enquiry API, patching active Auth vulnerability, hotfixing broken WhatsApp/Resend route | Expedited verbal/Slack approval from **Tech Lead + Ops Lead**; retroactive CAB audit within 48h | Immediate |

---

## 3. Change Request (RFC / CR) Lifecycle

```mermaid
flowchart LR
    Intake["1. RFC / CR Intake\n(GitHub Issue Template)"] --> Impact["2. Technical & Business\nImpact Analysis"]
    Impact --> CAB["3. CAB Review\n(Weekly Sun 11:00 BST)"]
    CAB -->|Rejected / Revise| Intake
    CAB -->|Approved| Stage["4. Build & Verify\non staging.ontorevents.com"]
    Stage --> Schedule["5. Schedule Release\n(BST Safe Window)"]
    Schedule --> Deploy["6. Deploy & Smoke Check\n(Doc 61 / Rollback Doc 68)"]
    Deploy --> Close["7. Post-Implementation\nReview & Close CR"]
```

### Step 1: RFC / Change Request Intake
Every Normal or Major change begins with a **Change Request (`CR-YYYY-NNN`)** logged in GitHub Issues / Project Tracker containing:
* **Requester & Business Justification:** Why this change is needed (e.g., corporate client procurement needs BIN/VAT fields on BDT PDF quotes).
* **Scope & Affected Systems:** Frontend (`EN`/`BN`), API routes, Prisma schema, R2, Resend, or DNS.
* **Risk & Impact Assessment:** Customer visibility, bilingual translation impact, SEO/URL impact, and backward compatibility with `N-1` rollback.
* **Test Plan & Rollback Plan:** Exact staging verification steps and rollback confirmation (Doc 68).

### Step 2: Impact Analysis Checklist
Before CAB approval, the assigned Engineer verifies:
- [ ] Does the change affect **both English (`en`) and Bengali (`bn`)** copy?
- [ ] Does any database migration strictly obey the **expand-and-contract** zero-downtime rule?
- [ ] Does it alter any public URLs (requiring `308` redirects to preserve Dhaka SEO rankings)?
- [ ] Does it alter legal disclosures (notice strip, privacy policy, payment/cancellation terms)?
- [ ] Does it impact monthly cloud OPEX by `> 15%`?

### Step 3: Change Advisory Board (CAB) Cadence
* **Members:** Technical Lead (Chair), QA Lead, Banani Operations Manager, and Product Sponsor (for Major changes).
* **Meeting Cadence:** **Weekly on Sunday at 11:00 BST** (30 minutes), or async via GitHub PR/Issue sign-off for small Normal changes.

---

## 4. Release Calendar & Blackout Windows (BST, UTC+6)

| Window Type | Days & Times (BST) | Allowed Changes |
| --- | --- | --- |
| **Standard Release Window** | **Sunday – Wednesday, 10:00 – 15:00 BST** (or **02:00 – 04:00 BST** for DB migrations) | Standard & Normal Changes |
| **Restricted Window** | **Thursday after 14:00 BST** & **Saturday** | Emergency Changes only (prevents weekend wedding enquiry disruption) |
| **Strict Blackout Windows** | **Fridays**, **Eid-ul-Fitr / Eid-ul-Adha (-3 to +3 days)**, **Pahela Baishakh**, and **Peak Wedding Weekends (Nov–Mar Thu 18:00 – Sat 23:59 BST)** | **P1 Emergency Hotfixes Only** (requires Managing Director / Tech Lead approval) |

---

## 5. Change Request Template (`CR-YYYY-NNN`)

```markdown
## Change Request: CR-2026-001 — [Title]
- **Category:** Standard / Normal / Major / Emergency
- **Requester:** [Name / Role]
- **Target Release Window (BST):** YYYY-MM-DD HH:MM BST
- **Linked PR / Docs:** #123

### 1. Business Objective & Scope
[Describe what changes and why.]

### 2. Impact Assessment
- **Bilingual (`en`/`bn`) Parity Verified:** Yes / N/A
- **Database Migration Included:** Yes (Expand-only) / No
- **SEO / Redirect Impact:** None / [Details]
- **Security / Privacy Impact:** None / [Details]

### 3. Staging Verification Evidence
- Staging URL: `https://staging.ontorevents.com/...`
- Playwright E2E Run: [Link]
- UAT Approver: [Name]

### 4. Rollback Plan
- Instant Vercel Rollback (`vercel rollback`) safe? Yes / No (explain if No)
```
