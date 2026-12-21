# Pre-Launch Checklist (Go / No-Go Gate)

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-66` |
| **Version** | `1.0.0` |
| **Status** | Active Launch Gate |
| **Owner** | Project Manager & Release Manager |
| **Last Updated** | `2026-12-22` |
| **Target Release** | `v1.0.0` Production Go-Live (`https://www.ontorevents.com`) |

---

## 1. Go / No-Go Policy

Every **Blocker (`P0`)** item below must be checked `[x]` and signed off by its owner at least **2 hours before the BST cutover window**. Any unchecked `P0` item results in an automatic **NO-GO** decision. Non-blocker (`P1`) items may be waived only with written approval from the Project Sponsor and a tracked post-launch ticket due within 7 days.

---

## 2. Technical & Infrastructure Readiness

| ID | Priority | Check Item | Owner | Status |
| --- | --- | --- | --- | --- |
| `TECH-01` | `P0` | `npm run lint`, `npm run typecheck`, `vitest`, `playwright`, and `next build` pass with zero errors on release commit | Lead Engineer | [ ] |
| `TECH-02` | `P0` | Vercel Production pinned to Singapore (`sin1`) and Managed PostgreSQL deployed in `ap-southeast-1` | Infra Lead | [ ] |
| `TECH-03` | `P0` | Production database migrated (`prisma migrate deploy`), seeded (18 occasions, 8 services, 25 areas, 48 venues), and verified | Backend Lead | [ ] |
| `TECH-04` | `P0` | All production env vars populated in Vercel (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `RESEND_API_KEY`, `R2_*`, `SENTRY_DSN`, `UPSTASH_*`) | DevOps Lead | [ ] |
| `TECH-05` | `P0` | Apex `ontorevents.com` -> `https://www.ontorevents.com` single-hop `308` redirect working; TLS 1.3 active (SSL Labs `A`/`A+`) | Infra Lead | [ ] |
| `TECH-06` | `P0` | `staging.ontorevents.com` locked behind Deployment Protection and returning `X-Robots-Tag: noindex, nofollow` | Infra Lead | [ ] |
| `TECH-07` | `P0` | PostgreSQL PITR + daily encrypted offsite backup verified via a completed restore drill (see Doc 65) | Infra Lead | [ ] |
| `TECH-08` | `P0` | Core Web Vitals on mobile 4G Dhaka emulation: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` | Frontend Lead | [ ] |
| `TECH-09` | `P1` | Custom branded `404` and `500` error pages tested in both English and Bengali with WhatsApp fallback CTA | Frontend Lead | [ ] |

---

## 3. Core Functional & Conversion Flow Verification

| ID | Priority | Check Item | Owner | Status |
| --- | --- | --- | --- | --- |
| `FUNC-01` | `P0` | **Event Design Studio (`#planner`)**: 18 event types, guest input (`1–100,000`, default `300`), 25 area filter options, live search across 48 curated venues, Google Maps links, BYO venue fallback, Transportation & Accommodation toggles work smoothly | QA Lead | [ ] |
| `FUNC-02` | `P0` | **Enquiry Modal**: Pre-fills from `#planner`, validates Bangladesh phone formats (`+8801XXXXXXXXX` / `01XXXXXXXXX`), BDT budget (`step="1000"`), persists enquiry in PostgreSQL, and displays confirmation reference number | QA Lead | [ ] |
| `FUNC-03` | `P0` | **Client Portal (`/my`)**: Sign up, email verification, sign in, forgot/reset password, view enquiries & itemised BDT quotations, approve quotation, manage guest/RSVP list, submit vendor application | QA Lead | [ ] |
| `FUNC-04` | `P0` | **Admin Dashboard (`/admin`)**: RBAC enforced (`CLIENT` blocked), lead triage, itemised BDT quotation builder + PDF generation, venue/gallery/service CMS CRUD, booking & offline advance payment ledger | QA Lead | [ ] |
| `FUNC-05` | `P0` | **Gallery Filter (`#gallery`)**: All 8 categories (`All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`) filter accurately without broken images | QA Lead | [ ] |
| `FUNC-06` | `P1` | **Newsletter Footer Form**: Double opt-in confirmation email received and unsubscribe link works | QA Lead | [ ] |

---

## 4. Bilingual Content (`EN` / `BN`) & Branding

| ID | Priority | Check Item | Owner | Status |
| --- | --- | --- | --- | --- |
| `CONT-01` | `P0` | Production phone number, WhatsApp number, Banani Dhaka street address, and business hours (`Sat–Thu, 9:00 AM–6:00 PM BST`) replace all placeholder values (`+880 1700-000000`) | Ops Lead | [ ] |
| `CONT-02` | `P0` | 100% bilingual parity verified between English (`en`) and Bengali (`?lang=bn`) across Header, Hero, Notice Strip, 18 Occasions, 4 Steps, Planner Studio, 8 Benefits, 8 Service Detail Pages, Gallery, FAQ, Footer, and Emails | Content Lead | [ ] |
| `CONT-03` | `P0` | Bengali Unicode typography renders cleanly (no broken conjuncts/juktakkhor or clipped line heights) on Android Chrome, iOS Safari, and Windows Edge | QA Lead | [ ] |
| `CONT-04` | `P0` | All placeholder gradients replaced with licensed, compressed WebP/AVIF real event photography (or approved stock) logged in [60-ip-asset-licensing-register.md](../08-legal-compliance/60-ip-asset-licensing-register.md) | Creative Lead | [ ] |
| `CONT-05` | `P0` | Zero `Lorem ipsum`, zero `TODO`, zero references to competitor brands (e.g., `MyEventBD`) anywhere in UI copy, metadata, or emails | Content Lead | [ ] |

---

## 5. Email, WhatsApp & Operations Handoff

| ID | Priority | Check Item | Owner | Status |
| --- | --- | --- | --- | --- |
| `OPS-01` | `P0` | Resend domain verified (`SPF`, `DKIM`, `DMARC` pass); test enquiry & quote emails land in Primary Inbox (not Spam) on Gmail, Outlook, and Yahoo | DevOps Lead | [ ] |
| `OPS-02` | `P0` | Floating WhatsApp FAB & service page WhatsApp CTAs open live Ontor Event Management WhatsApp Business account with clean pre-filled message | Ops Lead | [ ] |
| `OPS-03` | `P0` | Banani operations staff (`COORDINATOR` & `ADMIN` accounts) trained on `/admin` manual (Doc 69) and tested live lead response SLA (`<= 2 business hours`) | Ops Lead | [ ] |
| `OPS-04` | `P0` | Uptime monitors (Better Stack / Checkly), Sentry alerts, and P1–P4 on-call notification routing active and test-fired | Infra Lead | [ ] |

---

## 6. Security, SEO & Legal Compliance

| ID | Priority | Check Item | Owner | Status |
| --- | --- | --- | --- | --- |
| `SEC-01` | `P0` | Security headers verified (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) | Security Lead | [ ] |
| `SEC-02` | `P0` | Rate limiting active on `/api/v1/enquiries`, `/api/auth/*`, and `/api/v1/newsletter`; honeypot/Turnstile bot protection enabled | Security Lead | [ ] |
| `SEC-03` | `P0` | Auth.js sessions use `HttpOnly`, `Secure`, `SameSite=Lax` cookies; IDOR checks verified (Client A cannot view Client B's quotations or guest lists) | Security Lead | [ ] |
| `SEC-04` | `P0` | `npm audit --audit-level=high` reports zero unresolved Critical/High vulnerabilities | Lead Engineer | [ ] |
| `SEO-01` | `P0` | `robots.txt` allows public routes and disallows `/admin`, `/my`, `/api`; `sitemap.xml` includes all public EN/BN URLs and 8 service pages | SEO Lead | [ ] |
| `SEO-02` | `P0` | JSON-LD (`LocalBusiness`, `WebSite`, `FAQPage`, `Service`) validates cleanly in Google Rich Results Test; `hreflang` alternates (`en`, `bn`, `x-default`) verified | SEO Lead | [ ] |
| `SEO-03` | `P1` | OpenGraph & Twitter cards preview cleanly when shared on **Facebook, WhatsApp, and LinkedIn** (critical for Bangladesh sharing) | SEO Lead | [ ] |
| `SEO-04` | `P1` | Google Search Console verified and sitemap submitted; `llms.txt` live at `https://www.ontorevents.com/llms.txt` | SEO Lead | [ ] |
| `LEG-01` | `P0` | Notice strip clearly states: *"Venue preferences are not reservations; bookings require team review and an approved advance payment."* | Legal / Ops | [ ] |
| `LEG-02` | `P0` | Published & counsel-reviewed `/privacy-policy`, `/terms`, Cookie Policy + functional Cookie Consent banner (`No, thank you` / `Allow`), Booking/Payment Policy, and 30-day Cancellation Policy | Legal / Ops | [ ] |

---

## 7. Final Go / No-Go Sign-Off

| Stakeholder | Area | Sign-Off (Go / No-Go) | Signature & Date (BST) |
| --- | --- | --- | --- |
| Project Sponsor / Managing Director | Business & Legal | `[ ] GO  [ ] NO-GO` | ______________________ |
| Technical Lead / Architect | Engineering & Security | `[ ] GO  [ ] NO-GO` | ______________________ |
| QA Lead | Functional, Bilingual & Perf | `[ ] GO  [ ] NO-GO` | ______________________ |
| Banani Operations Manager | Staff, WhatsApp & Quote Ops | `[ ] GO  [ ] NO-GO` | ______________________ |
