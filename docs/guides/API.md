# API Reference (`/api/v1`)

> Live catalog of all implemented Phase 1 + Phase 2 Route Handlers under `src/app/api/v1/`. For full JSON examples, see [31-api-specification.md](../04-technical-architecture/31-api-specification.md).

## 1. Response Envelopes & Headers

All endpoints use `ok()` and `fail()` from `src/server/http/response.ts` and attach `X-Request-Id`.

**Success:**
```json
{
  "data": {},
  "meta": {
    "requestId": "uuid-v4",
    "timestamp": "2026-12-26T17:40:00.000Z"
  }
}
```

**Error:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": [{ "field": "contactPhone", "message": "Invalid BD phone" }],
    "requestId": "uuid-v4"
  }
}
```

## 2. Implemented Endpoints

### System, Catalog & Public Marketing

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Returns `{ ok, mode: "postgresql" | "memory" }` |
| `GET` | `/api/v1/catalog` | Public | Returns occasions, services, areas, gallery, FAQs (`?locale=en\|bn`) |
| `GET` | `/api/v1/venues` | Public | Filters 48+ venues by `?area=`, `?q=`, `?minCapacity=` |
| `POST` | `/api/v1/newsletter/subscribe` | Public (rate-limited) | Double opt-in signup; returns dev confirm URL in non-prod sandbox |
| `GET` | `/api/v1/newsletter/confirm` | Public (token) | Confirms subscription via `?token=...` |
| `POST` | `/api/v1/vendors/apply` | Public (rate-limited) | Submits vendor partner application |
| `GET` | `/api/v1/vendors/apply` | `ADMIN`+ | Lists vendor applications for review |

### Authentication & Profile

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public (rate-limited) | Creates `CLIENT` account and sets `ontor_session` cookie |
| `POST` | `/api/v1/auth/login` | Public (rate-limited) | Verifies `bcryptjs` hash and sets `ontor_session` cookie |
| `POST` | `/api/v1/auth/logout` | Authenticated | Clears `ontor_session` cookie |
| `POST` | `/api/v1/auth/forgot-password` | Public (rate-limited) | Non-enumerating `200 OK`; issues 30-min reset token via Resend / dev outbox |
| `POST` | `/api/v1/auth/reset-password` | Public (rate-limited) | Validates token and updates password hash (`400 INVALID_OR_EXPIRED_TOKEN`) |
| `GET` | `/api/v1/me` | Authenticated | Returns signed-in user profile and portal summary counts (`401` if guest) |

### Enquiries & Quotations

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/enquiries` | Public or Auth (rate-limited) | Creates enquiry (`OEM-YYYY-NNNN`); validates BD phone via Zod |
| `GET` | `/api/v1/enquiries` | Authenticated | `CLIENT` sees own; `COORDINATOR`+ sees all (`?status=`) |
| `GET` | `/api/v1/enquiries/[id]` | Owner or `COORDINATOR`+ | Full enquiry details |
| `PATCH` | `/api/v1/enquiries/[id]` | `COORDINATOR`+ | Updates status, internal notes, or assigned coordinator |
| `GET` | `/api/v1/quotations` | Authenticated | `CLIENT` sees own; `COORDINATOR`+ sees all (`?enquiryId=`) |
| `POST` | `/api/v1/quotations` | `COORDINATOR`+ | Computes totals with `calculateQuotation()`, creates `QT-YYYY-NNNN` |
| `GET` | `/api/v1/quotations/[id]/pdf` | Owner or `COORDINATOR`+ | Streams binary `application/pdf` A4 itemised BDT quotation |
| `POST` | `/api/v1/quotations/[id]/approve` | Owner or `COORDINATOR`+ | Approves quotation and atomically creates `Booking (PENDING_ADVANCE)` |

### Bookings, Payments, Guests, RSVP & Messages

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/bookings` | Authenticated | `CLIENT` sees own; `COORDINATOR`+ sees all |
| `POST` | `/api/v1/bookings/[id]/payments/offline` | Owner or `ADMIN`+ | Submits bank transfer / Banani office receipt proof |
| `PATCH` | `/api/v1/payments/[id]/verify` | `ADMIN`+ | Approves/rejects offline proof; auto-confirms booking when advance met |
| `POST` | `/api/v1/bookings/[id]/payments/initiate` | Owner or `COORDINATOR`+ | Starts `SSLCOMMERZ`, `BKASH`, or `NAGAD` checkout (live or local sandbox) |
| `POST` | `/api/v1/webhooks/payments/[provider]` | HMAC-SHA256 | Idempotent webhook settlement; rejects `401 INVALID_SIGNATURE` & `409 AMOUNT_MISMATCH` |
| `GET` / `POST` | `/api/v1/bookings/[id]/guests` | Owner or `COORDINATOR`+ | Lists guests or adds a single guest |
| `POST` | `/api/v1/bookings/[id]/guests/import` | Owner or `COORDINATOR`+ | Bulk imports up to 2,000 CSV/JSON guest rows |
| `PATCH` | `/api/v1/guests/[guestId]` | Owner or `COORDINATOR`+ | Updates `rsvpStatus`, `tableNo`, `dietaryNotes`, `checkedIn` |
| `GET` / `POST` | `/api/v1/rsvp/[token]` | Public (token-scoped) | Guest self-service RSVP view and confirmation without login |
| `GET` / `POST` | `/api/v1/bookings/[id]/messages` | Owner or `COORDINATOR`+ | Threaded client-coordinator messages + optional WhatsApp template alert |

### Admin CMS & Governance

| Method | Endpoint | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/api/v1/admin/venues` | `ADMIN`+ | Lists all venues (including inactive) or adds a new venue + audit log |
| `PATCH` / `DELETE` | `/api/v1/admin/venues/[id]` | `ADMIN`+ | Updates venue or soft-deactivates it + audit log |
| `PATCH` | `/api/v1/admin/vendors/[id]` | `ADMIN`+ | Sets vendor application to `APPROVED` or `REJECTED` + audit log |
| `GET` | `/api/v1/admin/users` | `ADMIN`+ | Lists users (`passwordHash` stripped) |
| `PATCH` | `/api/v1/admin/users/[id]` | `ADMIN`+ | Updates role or `isActive` (blocks self-deactivation) + audit log |
| `GET` | `/api/v1/admin/audit-logs` | `ADMIN`+ | Queries immutable audit trail (`?entityType=`, `?action=`, `?limit=`) |
