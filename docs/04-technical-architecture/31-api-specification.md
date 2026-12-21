# API Specification — Ontor Event Management (`/api/v1`)

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-API-031` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Base URL** | `https://ontorevents.com/api/v1` (Local: `http://localhost:3000/api/v1`) |
| **Related Docs** | [LLD](./27-low-level-design.md), [Data Dictionary](./30-data-dictionary.md), [Security Architecture](./32-security-architecture-document.md), [Backend Dev Spec](../06-development/43-backend-development-specification.md) |

---

## 1. API Conventions & Contracts

### 1.1 Transport, Versioning & Headers

* **Protocol:** HTTPS (TLS 1.3), JSON request & response bodies (`Content-Type: application/json; charset=utf-8`).
* **Versioning:** URI path prefix `/api/v1/*`. Breaking changes increment major version (`/api/v2/*`).
* **Authentication:** Auth.js v5 HTTP-only session cookie (`__Secure-authjs.session-token` in production). All protected routes validate CSRF/origin and server-side RBAC.
* **Correlation & Idempotency Headers:**
  * Response includes `X-Request-Id` (UUIDv4) for support & Sentry correlation.
  * Mutation requests (`POST /enquiries`, `POST /payments/*`, `POST /quotations/{id}/approve`) accept optional `Idempotency-Key` (UUIDv4, cached 24 hours).

### 1.2 Standard Response Envelopes

**Success (Single Resource or Collection):**
```json
{
  "data": { "id": "enq_01j...", "referenceCode": "OEM-2026-0042" },
  "meta": {
    "requestId": "6c4e182e-5f44-4d6e-9f44-90f1a2d33b81",
    "timestamp": "2026-12-22T10:15:00.000Z"
  }
}
```

**Paginated Collection (`meta.pagination`):**
```json
{
  "data": [],
  "meta": {
    "requestId": "...",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 148,
      "totalPages": 8
    }
  }
}
```

**Error Envelope:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields failed validation.",
    "details": [
      { "field": "contactPhone", "message": "Enter a valid Bangladesh phone number (+8801XXXXXXXXX)." }
    ],
    "requestId": "6c4e182e-5f44-4d6e-9f44-90f1a2d33b81"
  }
}
```

---

## 2. Endpoint Master Catalog

### 2.1 System & Public Catalog Endpoints

| Method | Path | Auth / Role | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | 60/min | Liveness + PostgreSQL/Redis readiness probe |
| `GET` | `/api/v1/catalog` | Public | 120/min | Returns active occasions, services, areas & featured gallery (`?locale=en\|bn`) |
| `GET` | `/api/v1/venues` | Public | 120/min | Searchable curated venues (`?area=Banani&q=Sheraton&minCapacity=300`) |
| `POST` | `/api/v1/newsletter/subscribe` | Public + Turnstile | 5/hr/IP | Initiates double opt-in newsletter subscription |
| `GET` | `/api/v1/newsletter/confirm` | Public (token) | 20/hr/IP | Confirms subscription via `?token=...` |
| `POST` | `/api/v1/vendors/apply` | Public + Turnstile | 5/hr/IP | Submits vendor partnership application |

### 2.2 Authentication & Profile Endpoints

| Method | Path | Auth / Role | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `*` | `/api/auth/[...nextauth]` | Public | 10/15m/IP | Auth.js v5 sign-in, sign-out, session, callback handlers |
| `POST` | `/api/v1/auth/register` | Public + Turnstile | 5/15m/IP | Creates `CLIENT` account & sends verification email |
| `POST` | `/api/v1/auth/forgot-password` | Public | 5/15m/IP | Issues 30-min signed password reset link (non-enumerating 200) |
| `POST` | `/api/v1/auth/reset-password` | Public (token) | 5/15m/IP | Resets password & invalidates existing sessions |
| `GET` | `/api/v1/me` | Authenticated | 60/min | Returns current user profile, role, and summary counts |
| `PATCH` | `/api/v1/me` | Authenticated | 20/min | Updates name, phone, and `preferredLocale` |

### 2.3 Enquiries & Lead Management

| Method | Path | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/enquiries` | Public or Authenticated + Turnstile | Creates enquiry from `#planner` / `EnquiryModal`; auto-links `userId` if signed in |
| `GET` | `/api/v1/enquiries` | Authenticated | `CLIENT`: own enquiries; `COORDINATOR`+: filtered lead queue (`?status=NEW&area=...&q=...`) |
| `GET` | `/api/v1/enquiries/:id` | Owner or `COORDINATOR`+ | Full enquiry detail including linked quotations |
| `PATCH` | `/api/v1/enquiries/:id` | `COORDINATOR`+ | Update triage `status`, `internalNotes`, or assign `assignedToId` (`ADMIN`+) |

### 2.4 Quotations & PDF Export

| Method | Path | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/quotations` | `COORDINATOR`+ | Create itemised BDT quotation draft for an enquiry |
| `GET` | `/api/v1/quotations/:id` | Owner or `COORDINATOR`+ | Retrieve quotation breakdown and line items |
| `PATCH` | `/api/v1/quotations/:id` | `COORDINATOR`+ | Edit `DRAFT` quotation or create incremented version |
| `POST` | `/api/v1/quotations/:id/send` | `COORDINATOR`+ | Locks version, renders PDF to R2, sets `SENT`, emails client |
| `GET` | `/api/v1/quotations/:id/pdf` | Owner or `COORDINATOR`+ | Returns short-lived (15 min) signed R2 download URL for quotation PDF |
| `POST` | `/api/v1/quotations/:id/approve` | Owner (`CLIENT`) | Approves valid `SENT` quote & creates `Booking (PENDING_ADVANCE)` in one TX |
| `POST` | `/api/v1/quotations/:id/request-revision` | Owner (`CLIENT`) | Sets `REVISION_REQUESTED` with client comment & notifies coordinator |

### 2.5 Bookings, Payments & Guests (RSVPs)

| Method | Path | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/bookings` | Authenticated | `CLIENT`: own bookings; `COORDINATOR`+: operational calendar & ledger |
| `GET` | `/api/v1/bookings/:id` | Owner or `COORDINATOR`+ | Booking summary, quotation snapshot, payments, guest counts |
| `PATCH` | `/api/v1/bookings/:id/status` | `ADMIN`+ | Advance to `IN_PREPARATION`, `COMPLETED`, or `CANCELLED` |
| `POST` | `/api/v1/bookings/:id/payments/offline` | Owner or `ADMIN`+ | Submit Phase 1 bank transfer / office receipt proof (`PENDING_VERIFICATION`) |
| `PATCH` | `/api/v1/payments/:id/verify` | `ADMIN`+ | Approve (`VERIFIED_OFFLINE`) or reject payment; auto-confirms booking if advance met |
| `POST` | `/api/v1/bookings/:id/payments/initiate` | Owner (`CLIENT`) | **Phase 2:** Initiates SSLCommerz / bKash / Nagad checkout session |
| `POST` | `/api/v1/webhooks/payments/:provider` | Gateway HMAC / IPN | **Phase 2:** Server-to-server payment confirmation webhook |
| `GET` | `/api/v1/bookings/:id/guests` | Owner or `COORDINATOR`+ | Paginated guest list (`?rsvpStatus=ATTENDING&q=...`) |
| `POST` | `/api/v1/bookings/:id/guests` | Owner or `COORDINATOR`+ | Add individual guest |
| `POST` | `/api/v1/bookings/:id/guests/import` | Owner or `COORDINATOR`+ | Bulk import up to 2,000 guests from validated JSON/CSV payload |
| `PATCH` | `/api/v1/guests/:guestId` | Owner or `COORDINATOR`+ | Update RSVP, table assignment, dietary note, or check-in |
| `POST` | `/api/v1/rsvp/:rsvpToken` | Public (signed token) | Guest self-service RSVP response without requiring account login |

### 2.6 Uploads & Admin CMS / Governance

| Method | Path | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/uploads/presign` | Authenticated (or Vendor flow) | Issues short-lived R2 PUT URL with strict MIME & 10 MB size policy |
| `POST` / `PATCH` / `DELETE` | `/api/v1/admin/venues(/:id)` | `ADMIN`+ | CRUD curated venues + triggers `revalidateTag("venues")` |
| `POST` / `PATCH` | `/api/v1/admin/services/:id` | `ADMIN`+ | Update service deliverables/FAQs + `revalidateTag("catalog")` |
| `POST` / `PATCH` / `DELETE` | `/api/v1/admin/gallery(/:id)` | `ADMIN`+ | Manage portfolio photography + `revalidateTag("catalog")` |
| `GET` / `PATCH` | `/api/v1/admin/vendors(/:id)` | `ADMIN`+ | Review & approve/reject vendor applications |
| `GET` / `PATCH` | `/api/v1/admin/users(/:id)` | `SUPER_ADMIN` | Staff role assignment & account activation/deactivation |
| `GET` | `/api/v1/admin/audit-logs` | `ADMIN`+ (`SUPER_ADMIN` export) | Filterable immutable audit log viewer |

---

## 3. Concrete Request & Response Schemas

### 3.1 `POST /api/v1/enquiries`

**Request Body:**
```json
{
  "contactName": "Tanvir Ahmed",
  "contactPhone": "+8801712345678",
  "contactEmail": "tanvir@example.com",
  "occasionSlug": "weddings",
  "eventDate": "2026-12-18",
  "expectedGuests": 500,
  "budgetBdt": 1500000,
  "venueMode": "CURATED",
  "preferredArea": "Banani",
  "preferredVenueId": "ven_sheraton",
  "customVenueNote": null,
  "needsTransport": true,
  "needsAccommodation": true,
  "message": "Looking for ivory-gold reception stage with traditional kacchi catering.",
  "newsletterOptIn": true,
  "locale": "en",
  "turnstileToken": "0.xK9a..."
}
```

**Response (`201 Created`):**
```json
{
  "data": {
    "id": "enq_01j9v2k8n4m2p",
    "referenceCode": "OEM-2026-0042",
    "status": "NEW",
    "occasionLabel": "Weddings & Receptions",
    "expectedGuests": 500,
    "createdAt": "2026-12-22T10:15:00.000Z"
  },
  "meta": {
    "requestId": "6c4e182e-5f44-4d6e-9f44-90f1a2d33b81",
    "timestamp": "2026-12-22T10:15:00.120Z"
  }
}
```

### 3.2 `POST /api/v1/quotations`

**Request Body:**
```json
{
  "enquiryId": "enq_01j9v2k8n4m2p",
  "guestCount": 500,
  "discountType": "FLAT_BDT",
  "discountValue": 25000,
  "serviceChargeRatePct": 10,
  "vatRatePct": 15,
  "advanceRequiredPct": 30,
  "validUntil": "2027-01-05T17:59:59.000Z",
  "termsNotes": "30% advance confirms date and floral production. Balance due 7 days prior.",
  "items": [
    {
      "category": "DECOR_STAGE",
      "titleEn": "Royal Ivory Floral Stage & Entry Tunnel",
      "titleBn": "রয়্যাল আইভরি ফ্লোরাল স্টেজ ও এন্ট্রি টানেল",
      "pricingUnit": "FIXED",
      "quantity": 1,
      "unitPriceBdt": 280000,
      "isOptional": false
    },
    {
      "category": "CATERING",
      "titleEn": "Traditional Kacchi, Roast & Live Fuchka Menu",
      "titleBn": "ঐতিহ্যবাহী কাচ্চি, রোস্ট ও লাইভ ফুচকা মেনু",
      "pricingUnit": "PER_GUEST",
      "quantity": 500,
      "unitPriceBdt": 1450,
      "isOptional": false
    }
  ]
}
```

**Response (`201 Created`):**
```json
{
  "data": {
    "id": "qt_01j9v5a1b2c3",
    "quoteNumber": "QT-2026-0042",
    "version": 1,
    "status": "DRAFT",
    "subtotalBdt": 1005000,
    "discountBdt": 25000,
    "serviceChargeBdt": 98000,
    "vatBdt": 161700,
    "grandTotalBdt": 1239700,
    "advanceRequiredBdt": 371900,
    "validUntil": "2027-01-05T17:59:59.000Z"
  },
  "meta": {
    "requestId": "9a1f...",
    "timestamp": "2026-12-22T11:02:11.000Z"
  }
}
```

---

## 4. Standardized Error Code Registry

| Error Code | HTTP | Retryable? | Client UX Action |
| :--- | :---: | :---: | :--- |
| `VALIDATION_ERROR` | `422` | No | Map `details[].field` onto inline form field errors |
| `TURNSTILE_FAILED` | `400` | Yes | Reset Turnstile widget and prompt resubmission |
| `UNAUTHORIZED` | `401` | No | Redirect user to `/my` sign-in preserving `callbackUrl` |
| `FORBIDDEN` | `403` | No | Show permission denied notice; never expose record existence |
| `NOT_FOUND` | `404` | No | Display localized resource-not-found state |
| `QUOTATION_EXPIRED` | `409` | No | Offer "Request Updated Quotation" button |
| `INVALID_STATE_TRANSITION` | `409` | No | Refresh entity state and show current status |
| `RATE_LIMITED` | `429` | Yes | Display `Retry-After` countdown banner + WhatsApp fallback |
| `STORAGE_UNAVAILABLE` | `503` | Yes | Retry upload with exponential backoff |
| `INTERNAL_ERROR` | `500` | Yes | Show generic apology with `requestId` for Banani support desk |
