# Security Testing Report — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-051` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Baseline Code Review Completed; Staging Pen-Test Scheduled |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & Security/Backend Lead, Ontor Event Management Bangladesh |
| **Standards Referenced** | OWASP Top 10 (2021), OWASP ASVS Level 2 (Web/API), Bangladesh Cyber Security Act Context |

---

## 1. Security Scope & Threat Model

Ontor Event Management processes sensitive personal and commercial data, including:
* **Customer Enquiry PII:** Full names, Bangladesh mobile/WhatsApp numbers, emails, event dates, and BDT budgets.
* **Client Portal (`/my`) Data:** Wedding/corporate guest lists (names, phone numbers, WhatsApp, emails, dietary/allergy notes, table assignments, arrival status), private itemised BDT quotations, uploaded moodboards/contracts, and offline payment receipts.
* **Vendor Applications:** Trade licenses, business contacts, pricing sheets, and bank details.
* **Admin Operations (`/admin`):** Role-privileged quotation creation, payment verification, venue/gallery management, and audit logs.

---

## 2. OWASP Top 10 & Control Verification Matrix

| Control ID | OWASP Category | Test Objective / Attack Vector | Verification Method | Expected Secure Behavior | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **SEC-01** | A01: Broken Access Control (RBAC) | `CLIENT` or unauthenticated user invokes `/admin/**` or `/api/admin/**` (POST/PATCH/DELETE). | Automated Vitest/Playwright RBAC matrix (`TC-31`, `TC-34`) | Server-side Auth.js session + role check denies with `401`/`403`; middleware + route handler defense-in-depth. | **Required Gate** |
| **SEC-02** | A01: Broken Access Control (IDOR) | `client.other` requests `client.test`'s enquiry, quotation, guest RSVP, or uploaded file signed URL. | Automated cross-tenant API suite (`TC-30`) | Every Prisma query scopes by `where: { id, userId: session.user.id }`; returns `404`/`403`; signed R2 URLs expire in `<= 15 min`. | **Required Gate** |
| **SEC-03** | A02: Cryptographic Failures | Inspect session cookies, password hashing, DB TLS, and PII in logs. | Config review + cookie inspection + log grep | TLS 1.3 + HSTS; Argon2id/bcrypt (`cost >= 12`) passwords; `HttpOnly`, `Secure`, `SameSite=Lax` cookies; zero PII/tokens in Sentry or stdout logs. | **Required Gate** |
| **SEC-04** | A03: Injection (SQLi & CSV) | Submit SQL payloads (`' OR 1=1--`) in venue search, enquiry fields, and CSV formula payloads (`=CMD\|...`) in guest names. | Automated fuzzing + Prisma audit | Prisma parameterized queries block SQLi (zero `$queryRawUnsafe`); guest CSV exports neutralize leading `=`, `+`, `-`, `@` characters. | **Required Gate** |
| **SEC-05** | A03: Cross-Site Scripting (XSS) | Inject `<script>alert(1)</script>`, `<img src=x onerror=...>`, and `javascript:` URLs in enquiry message, venue mapUrl, and guest notes. | E2E XSS test + static scan for `dangerouslySetInnerHTML` | React auto-escaping active; Zod validates `mapUrl` strictly starts with `https://`; strict `Content-Security-Policy` header active. | **Required Gate** |
| **SEC-06** | A04: Insecure Design (Business Logic) | Client tampers with `totalBdt`, `advanceAmount`, or approves expired quote (`validUntil < now()`). | API negative tests (`TC-28`, `TC-32`) | Server recomputes all BDT totals from DB line items; expired quotes return `409 Conflict`; payment verification requires `ADMIN`/`FINANCE` role. | **Required Gate** |
| **SEC-07** | A05: Security Misconfiguration | Inspect HTTP response headers, error stack traces, and debug endpoints. | `curl -I` + OWASP ZAP baseline scan | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`), `Referrer-Policy: strict-origin-when-cross-origin`, no `X-Powered-By`, generic 500 responses. | **Required Gate** |
| **SEC-08** | A06: Vulnerable Components | Scan npm dependencies (`next`, `react`, `prisma`, `lucide-react`, `next-auth`). | `npm audit --omit=dev` + Dependabot in CI | 0 Critical or High unpatched CVEs at release; Next.js kept on patched 15.2.x+ security releases. | **Active in CI** |
| **SEC-09** | A07: Auth & Brute-Force | Attempt 20 rapid failed logins on `/my`, password reset enumeration, and session fixation. | API brute-force test (`TC-26`) | Sliding-window rate limit (e.g., 5 attempts / 15 min per IP+email); identical generic error message for unknown email vs wrong password; fresh session token issued on login. | **Required Gate** |
| **SEC-10** | A08: CSRF & Webhook Integrity | Submit cross-origin state-changing POST to `/api/portal/*` or forged Phase-2 payment webhook. | Cross-origin fetch test + signature unit test | Auth.js CSRF token + `SameSite=Lax` + Origin header check for mutations; Phase-2 SSLCommerz/bKash/Nagad webhooks require HMAC/API validation before crediting bookings. | **Required Gate** |
| **SEC-11** | A09: Logging & Monitoring | Trigger unauthorized `/admin` access, quote approval, and offline payment recording. | Audit log table inspection | Immutable `AuditLog` entries store `actorId`, `action`, `entityId`, `ipHash`, and `timestamp` (UTC & BST display). | **Required Gate** |
| **SEC-12** | A10: SSRF & File Uploads | Upload oversized file, `.html`/`.svg`/`.exe` disguised as `.jpg` for moodboards or payment slips. | File upload negative suite | Strict MIME + magic-byte validation (`image/jpeg`, `image/png`, `image/webp`, `application/pdf` only), max `5 MB`, stored in private R2 bucket with `Content-Disposition: attachment` and random UUID keys. | **Required Gate** |

---

## 3. Rate-Limiting & Anti-Abuse Policy Matrix

| Endpoint / Action | Scope | Limit | Burst / Window | Response on Exceed |
| :--- | :--- | :---: | :---: | :--- |
| `POST /api/enquiries` | Public (per IP) | 5 requests | 15 minutes | `429 Too Many Requests` + `Retry-After` |
| `POST /api/newsletter` | Public (per IP) | 5 requests | 15 minutes | `429 Too Many Requests` |
| `POST /api/auth/callback/credentials` | Public (per IP + email hash) | 5 failed attempts | 15 minutes | `429` + temporary lockout alert |
| `POST /api/auth/forgot-password` | Public (per IP + email) | 3 requests | 30 minutes | `200` generic response (silently throttled) |
| `POST /api/portal/guests/import` | Authenticated (`CLIENT`) | 10 requests | 1 hour | `429 Too Many Requests` |
| `POST /api/vendor-applications` | Public / Auth (per IP) | 3 requests | 1 hour | `429 Too Many Requests` |

*Anti-spam layers on public forms:* Hidden honeypot field + Cloudflare Turnstile (recommended for production) + server-side Zod length caps (`message <= 2000 chars`, `name <= 120 chars`).

---

## 4. Baseline Security Findings Tracker (v0.1.0 Scaffold — 2026-12-22)

The current repository (`v0.1.0`) is a frontend scaffold prior to backend wiring. The following security items are tracked as mandatory engineering tasks before v1.0.0 production launch:

| Finding ID | Severity | Component / File | Finding Description | Required Remediation | Owner | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :---: |
| **SEC-F01** | Critical | `src/app/my/page.tsx` | Client portal sign-in is a UI preview stub without live Auth.js authentication or session enforcement. | Integrate Auth.js v5 with Prisma adapter, Argon2id/bcrypt password hashing, email verification, and server-side session guards on `/my/**` and `/admin/**`. | Backend Lead | Open (Planned Phase 6) |
| **SEC-F02** | High | `next.config.*` | Explicit HTTP security headers (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) must be verified/configured before staging deploy. | Add hardened `headers()` configuration in `next.config.ts` and validate via securityheaders.com / OWASP ZAP on staging. | Backend / DevOps | Open (Pre-Launch) |
| **SEC-F03** | High | `src/components/EnquiryModal.tsx` | Form currently captures submissions locally in client state without server-side Zod validation, honeypot, or rate limiting. | Wire `POST /api/enquiries` with Zod schema, Upstash/Redis sliding-window rate limiter, and Turnstile/honeypot validation. | Full-Stack Lead | Open (Planned Phase 6) |
| **SEC-F04** | Medium | `src/data/site.ts` | Placeholder phone number (`+880 1700-000000`) is hardcoded; ensure real contact details and no secrets/keys ever enter `NEXT_PUBLIC_*` or client data files. | Replace placeholder contact data prior to launch; enforce secret scanning (`gitleaks` / GitHub secret scanning) in CI. | Product / DevOps | Open (Pre-Launch) |
| **SEC-F05** | Medium | Guest / Vendor Uploads | Future payment slip, venue photo, and moodboard uploads require strict magic-byte validation and non-public storage for sensitive slips. | Store payment slips & trade licenses in private Cloudflare R2 bucket accessed solely via short-lived signed URLs after RBAC check. | Backend Lead | Open (Planned Phase 6) |

---

## 5. Pre-Production Security Sign-Off Gate

Production deployment is **blocked** until:
1. All **Critical** and **High** findings (`SEC-F01`–`SEC-F03`) are marked **Verified Closed** by QA.
2. `npm audit --omit=dev` reports **0 Critical / 0 High** vulnerabilities.
3. Automated RBAC & IDOR test suite (`TC-25`, `TC-26`, `TC-28`, `TC-30`, `TC-31`, `TC-34`) passes 100% on staging.
4. OWASP ZAP baseline scan against `https://staging.ontorevents.com` passes with zero High/Critical alerts.
