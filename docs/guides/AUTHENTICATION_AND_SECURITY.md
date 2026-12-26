# Authentication & Security Guide

> Concrete security implementation reference for Ontor Event Management. For the full threat model and OWASP controls, see [32-security-architecture-document.md](../04-technical-architecture/32-security-architecture-document.md).

## 1. Session & Password Architecture (`src/server/auth/session.ts`)

- **Password Hashing:** `bcryptjs` (`hashPassword`, `verifyPassword`) with per-user salted hashes. Raw passwords are never logged, and `listUsersAdmin()` explicitly strips `passwordHash` before serialization.
- **Session Tokens:** Signed JWTs (`HS256`) created and verified using `jose` (`SignJWT` / `jwtVerify`), signed with `process.env.AUTH_SECRET` (must be >= 32 random characters in production).
- **Cookie Security (`ontor_session`):**
  - `httpOnly: true` (inaccessible to client-side JS / XSS)
  - `sameSite: "lax"` (protects against cross-site form CSRF)
  - `secure: process.env.NODE_ENV === "production"` (HTTPS-only in production)
  - `path: "/"`, 7-day TTL (`maxAge: 60 * 60 * 24 * 7`).
- **Password Reset (`src/server/repositories/password-reset.repo.ts`):**
  - Issues cryptographically random single-use tokens stored as SHA-256 hashes with a 30-minute expiry.
  - `POST /api/v1/auth/forgot-password` always returns a non-enumerating `200 OK` so attackers cannot probe registered email addresses.

## 2. Role-Based Access Control & IDOR Protection (`src/server/auth/rbac.ts`)

| Role | Level | Permitted Access |
| :--- | :---: | :--- |
| `CLIENT` | 1 | Own enquiries, own quotations (view, download PDF, approve), own bookings, own payments, own guests, own booking messages |
| `COORDINATOR` | 2 | All enquiries (lead triage), create/view quotations, view bookings, manage guests, send booking messages |
| `ADMIN` | 3 | Everything above + verify/reject offline payments, Venue CMS CRUD, Vendor approve/reject, User role/status updates, Audit Log viewer |
| `SUPER_ADMIN` | 4 | Full governance and system-level administrative privileges |

### Server-Side Enforcement Rules
- **Role Check:** `hasMinRole(session.role, "ADMIN")` is enforced inside every `/api/v1/admin/*` and privileged mutation route. UI hiding alone is never treated as authorization.
- **Ownership Check (Anti-IDOR):** `canAccessResource(session, resource.userId)` returns `true` only when `session.id === resource.userId` OR `hasMinRole(session.role, "COORDINATOR")`. Every `/api/v1/enquiries/[id]`, `/api/v1/quotations/[id]/*`, `/api/v1/bookings/[id]/*`, and `/api/v1/guests/[guestId]` route verifies ownership before returning or mutating data.
- **Self-Lockout Guard:** `PATCH /api/v1/admin/users/[id]` prevents an admin from deactivating their own active account.

## 3. Webhook, Input & HTTP Defenses

- **Payment Webhook Signing (`src/server/payments/gateways.ts`):**
  - `computeWebhookSignature` and `verifyWebhookSignature` compute HMAC-SHA256 digests with `PAYMENT_WEBHOOK_SECRET` and compare them using `crypto.timingSafeEqual`.
  - Invalid signatures receive `401 INVALID_SIGNATURE`; amount discrepancies receive `409 AMOUNT_MISMATCH`; duplicate callbacks on already-settled payments return idempotent `200 OK` without double-counting `totalPaidBdt`.
- **Input Validation (`src/server/validators/schemas.ts`):**
  - All API bodies are parsed through strict Zod schemas (`bdPhoneRegex`, guest bounds `1–100,000`, positive integer BDT amounts, safe URL validation).
  - Prisma uses parameterized queries everywhere (no raw string SQL interpolation).
- **Rate Limiting (`src/server/http/response.ts`):**
  - Public endpoints (`/api/v1/enquiries`, `/api/v1/newsletter/subscribe`, `/api/v1/vendors/apply`, `/api/v1/auth/*`) apply sliding-window per-IP rate limits via `checkRateLimit()`.
- **HTTP Security Headers (`src/middleware.ts`):**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Immutable Audit Trail (`src/server/repositories/audit-logs.repo.ts`):**
  - Sensitive admin mutations (Venue CMS create/edit/deactivate, Vendor approve/reject, User role/status changes) write append-only records to `AuditLog`.

## 4. Production Secret Checklist

Never commit `.env` or `.env.local`. Before deploying to production:
1. Rotate `AUTH_SECRET` and `PAYMENT_WEBHOOK_SECRET` to unique 32+ byte random values.
2. Scope separate secrets for Vercel `Preview` vs `Production` environments.
3. Enable Cloudflare Turnstile keys (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) for public forms.
4. Change or disable the seeded demo accounts (`client@ontorevents.com`, `admin@ontorevents.com`).
