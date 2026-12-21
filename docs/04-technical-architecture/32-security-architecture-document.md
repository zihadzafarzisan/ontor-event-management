# Security Architecture Document — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-SEC-032` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TRD](./24-technical-requirements-document.md), [LLD](./27-low-level-design.md), [API Specification](./31-api-specification.md), [Third-Party Integrations](./33-third-party-integration-document.md) |

---

## 1. Security Posture & Threat Model

Ontor Event Management processes high-value personal and corporate event briefs, guest contact lists (names, phone numbers, WhatsApp numbers, dietary notes), commercial BDT quotations, bank transfer receipts, and (in Phase 2) digital payment callbacks. Our security architecture applies **Defense-in-Depth** across edge, middleware, application, data, and operational layers.

### Primary Threat Actors & High-Value Assets

| Asset | Threat Scenarios | Risk Level | Primary Defenses |
| :--- | :--- | :---: | :--- |
| Client Enquiries & Guest PII | IDOR (viewing another wedding's guest list), scraping, SQL injection | **Critical** | Ownership checks (`assertOwnerOrStaff`), non-enumerable CUID2 IDs, Prisma parameterized queries |
| Commercial Quotations & Payments | Price tampering on client, approving expired quote, forged payment webhook | **Critical** | Server-side `QuoteCalculationEngine`, ACID transactions, HMAC webhook signatures + gateway server-to-server verification |
| Admin Dashboard (`/admin`) | Privilege escalation (`CLIENT` -> `ADMIN`), credential stuffing, session hijacking | **Critical** | Dual-layer RBAC (Middleware + Service), Argon2id/bcrypt hashing, HTTP-only `Secure` cookies, rate limiting, `AuditLog` |
| Public Forms (`#planner`, Newsletter) | Spam bots flooding Banani ops inbox, SMS/email relay abuse | **High** | Upstash Redis sliding-window rate limits + Cloudflare Turnstile + honeypot field |
| Uploaded Files (Payment Slips, Portfolios) | Stored XSS via SVG/HTML upload, malware delivery, unauthorized public access | **High** | Strict MIME/magic-byte validation (no SVG/HTML), private R2 bucket, 15-min signed URLs with `Content-Disposition: attachment` |

---

## 2. OWASP Top 10 (2021) Control Mapping

| OWASP Category | Concrete Technical Controls in Ontor Event Management |
| :--- | :--- |
| **A01: Broken Access Control** | Deny-by-default RBAC in `src/lib/auth/rbac.ts`; Edge Middleware guards `/my/*` and `/admin/*`; every service method enforces `requireRole()` and row-level ownership (`record.userId === session.user.id`); non-enumerable CUID2 IDs + opaque 256-bit `rsvpToken`. |
| **A02: Cryptographic Failures** | TLS 1.3 enforced everywhere; HSTS preload; passwords hashed with Argon2id (or bcrypt cost >= 12); Auth.js session tokens signed/encrypted with 256-bit `AUTH_SECRET`; PostgreSQL & R2 AES-256 encryption at rest; zero storage of credit card PAN/CVV (PCI-DSS SAQ-A via hosted gateway checkout in Phase 2). |
| **A03: Injection** | Exclusive use of Prisma ORM typed queries (no raw interpolated SQL); strict Zod validation on all request bodies, query params, and path params; React automatic JSX escaping; PDF text sanitized before rendering. |
| **A04: Insecure Design** | Non-binding venue preference invariant enforced at schema & state-machine level; immutable quotation versions (`version` increment on revision); server-authoritative BDT calculation (client never submits `grandTotalBdt`). |
| **A05: Security Misconfiguration** | Strict CSP & security headers set in `src/middleware.ts`; `next.config.ts` disables `X-Powered-By` (`poweredByHeader: false`); production error handler strips stack traces; separate credentials per environment (dev/staging/prod). |
| **A06: Vulnerable & Outdated Components** | Automated GitHub Dependabot + `npm audit --audit-level=high` gate in CI; pinned lockfile (`npm ci`); monthly dependency maintenance cadence. |
| **A07: Identification & Auth Failures** | Auth.js v5 with HTTP-only `Secure` `SameSite=Lax` cookies; rate-limited login/forgot-password (`10 req/15 min/IP`); non-enumerating password reset responses; single-use 30-min reset tokens hashed (SHA-256) in DB; session invalidation on password change or account deactivation. |
| **A08: Software & Data Integrity Failures** | Signed Git commits & protected `main` branch; verified `package-lock.json`; Phase 2 payment webhooks verified via provider signature + server-to-server validation API (`SSLCommerz Validation API` / bKash `queryPayment`) before crediting a booking. |
| **A09: Security Logging & Monitoring** | Immutable `AuditLog` table recording all auth role changes, quotation approvals, payment verifications, and CMS mutations; structured JSON logs with automatic PII redaction (`phone`, `email`, `password`, `authorization` stripped); Sentry real-time alerts. |
| **A10: Server-Side Request Forgery (SSRF)** | Strict URL allowlist on outbound server requests (`api.resend.com`, `graph.facebook.com`, configured R2/Cloudinary/payment gateway hosts); user-supplied `portfolioUrl` or `mapUrl` is validated (`https://` only, never fetched server-side). |

---

## 3. HTTP Security Headers & Content Security Policy (CSP)

Configured centrally in `src/middleware.ts` and `next.config.ts`:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{REQUEST_NONCE}' https://challenges.cloudflare.com https://plausible.io;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://res.cloudinary.com https://media.ontorevents.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://challenges.cloudflare.com https://*.sentry.io https://plausible.io;
  frame-src https://challenges.cloudflare.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
```

### CSRF Protection Strategy

* Auth.js v5 uses double-submit CSRF tokens for auth mutations.
* Next.js Server Actions enforce automatic `Origin` vs `Host` header verification.
* All `/api/v1/*` state-changing handlers (`POST`, `PATCH`, `PUT`, `DELETE`) verify `Origin` matches `NEXT_PUBLIC_APP_URL` in production (exempting signed external webhooks which use cryptographic signature verification instead of cookies) and rely on `SameSite=Lax` cookies.

---

## 4. Rate Limiting & Abuse Prevention Matrix

Backed by **Upstash Redis** sliding-window limiters (`src/lib/security/rate-limit.ts`):

| Endpoint / Surface | Key Strategy | Limit | Window | Action on Exceed |
| :--- | :--- | :---: | :---: | :--- |
| `POST /api/v1/enquiries` | Client IP + Turnstile | `5` | `15 min` | `429 RATE_LIMITED` + WhatsApp fallback CTA |
| `POST /api/v1/auth/register` & Login | Client IP + Email hash | `10` | `15 min` | `429` + exponential cooldown |
| `POST /api/v1/auth/forgot-password` | Client IP + Email hash | `3` | `15 min` | `429` |
| `POST /api/v1/newsletter/subscribe` | Client IP | `5` | `60 min` | `429` |
| `POST /api/v1/vendors/apply` | Client IP + Turnstile | `5` | `60 min` | `429` |
| `POST /api/v1/uploads/presign` | Authenticated `userId` | `20` | `15 min` | `429` |
| `GET /api/v1/venues` & `/catalog` | Client IP | `120` | `1 min` | `429` (Edge CDN absorbs normal traffic) |

---

## 5. PII Protection, Encryption & Data Retention

| Data Classification | Examples | Storage & Access Control | Retention & Erasure Policy |
| :--- | :--- | :--- | :--- |
| **Restricted Secrets** | `passwordHash`, `AUTH_SECRET`, API keys, webhook secrets | Managed secret vault (Vercel/GitHub Env); never committed to Git; never logged | Rotated every 90 days (or immediately on staff offboarding) |
| **Financial & Legal** | `Quotation`, `Booking`, `Payment`, bank slip PDFs, `AuditLog` | Encrypted PostgreSQL + private R2 bucket (15-min signed URLs); `ADMIN`+ verified access | Retained 7 years per Bangladesh tax/accounting compliance |
| **Client & Guest PII** | `User.phone`, `Enquiry.contactPhone`, `Guest.fullName`, `Guest.dietaryNotes` | Encrypted at rest (AES-256); scoped strictly to booking owner & assigned coordinator | Active until client deletion request or 36 months post-event anonymization (`Guest` PII scrubbed to `[REDACTED]`) |
| **Public Catalog** | `Occasion`, `Service`, `Venue`, `GalleryItem` | Public read via CDN/ISR | Indefinite while active |

### Application-Level PII Redaction (`src/lib/security/redact.ts`)

All structured logs and Sentry `beforeSend` hooks strip keys matching `/password|token|secret|authorization|cookie|phone|email/i` before emission.

---

## 6. Secret Management & Incident Playbook

1. **Local Development:** Developers copy `.env.example` → `.env.local` (strictly `.gitignore`d) using sandbox/dev credentials only. Zero production credentials on developer laptops.
2. **CI/CD & Production:** Secrets live in encrypted GitHub Actions Environments (`staging`, `production`) and hosting platform secret stores, scoped by least privilege.
3. **Pre-Commit Secret Scanning:** GitHub Secret Scanning + local `gitleaks` / pre-commit hook prevents accidental commits of `RESEND_API_KEY`, `DATABASE_URL`, or gateway keys.
4. **Compromise Response:** If a credential leaks: (1) revoke/rotate secret immediately, (2) invalidate active Auth.js sessions if `AUTH_SECRET` affected, (3) query `AuditLog` for unauthorized mutations, (4) notify affected users within 72 hours per Privacy Policy.
