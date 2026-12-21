# Low-Level Design (LLD) — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-LLD-027` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [HLD](./26-high-level-design.md), [DB Design](./29-database-design-er-diagram.md), [API Spec](./31-api-specification.md), [Frontend Spec](../06-development/42-frontend-development-specification.md), [Backend Spec](../06-development/43-backend-development-specification.md) |

---

## 1. Purpose & Scope

This Low-Level Design (LLD) details the internal module boundaries, deterministic state machines, algorithmic calculation engines, middleware control flow, and class/service contracts for Ontor Event Management. Engineers should implement directly against these specifications.

---

## 2. Backend Service & Module Breakdown

```mermaid
classDiagram
    class EnquiryService {
        +createEnquiry(input: CreateEnquiryDTO, actor?: SessionUser): Promise~EnquiryResult~
        +listEnquiries(filter: EnquiryFilter, actor: SessionUser): Promise~PaginatedResult~
        +assignCoordinator(enquiryId: string, coordinatorId: string, actor: SessionUser): Promise~Enquiry~
        +updateStatus(enquiryId: string, status: EnquiryStatus, notes?: string, actor: SessionUser): Promise~Enquiry~
    }

    class QuotationService {
        +createDraft(input: CreateQuotationDTO, actor: SessionUser): Promise~Quotation~
        +reviseQuotation(quotationId: string, input: ReviseQuotationDTO, actor: SessionUser): Promise~Quotation~
        +sendToClient(quotationId: string, actor: SessionUser): Promise~QuotationWithPdf~
        +approveByClient(quotationId: string, actor: SessionUser): Promise~Booking~
        +requestRevision(quotationId: string, comment: string, actor: SessionUser): Promise~Quotation~
    }

    class QuoteCalculationEngine {
        +calculate(items: QuoteLineInput[], rules: QuotePricingRules): QuoteBreakdown
        +computeLineTotal(item: QuoteLineInput, guestCount: number): number
        +validateAdvanceBounds(grandTotal: number, advancePercent: number): number
    }

    class BookingService {
        +createFromApprovedQuote(tx: PrismaTx, quotation: Quotation): Promise~Booking~
        +recordOfflinePayment(bookingId: string, input: OfflinePaymentDTO, actor: SessionUser): Promise~Payment~
        +verifyPayment(paymentId: string, decision: VerifyDecision, actor: SessionUser): Promise~Booking~
        +cancelBooking(bookingId: string, reason: string, actor: SessionUser): Promise~Booking~
    }

    class GuestRsvpService {
        +addGuest(bookingId: string, input: GuestDTO, actor: SessionUser): Promise~Guest~
        +bulkImportCsv(bookingId: string, rows: GuestDTO[], actor: SessionUser): Promise~ImportSummary~
        +updateRsvpByToken(token: string, status: RsvpStatus, notes?: string): Promise~Guest~
    }

    class AuditService {
        +record(tx: PrismaTx, entry: AuditEntryInput): Promise~void~
    }

    EnquiryService --> AuditService
    QuotationService --> QuoteCalculationEngine
    QuotationService --> BookingService
    QuotationService --> AuditService
    BookingService --> AuditService
```

---

## 3. Event Design Studio (`#planner`) State Machine

The existing `EventPlanner` component (`src/components/EventPlanner.tsx`) manages local React state and opens `EnquiryModal` via `EnquiryContext`. In full-stack production, `#planner` operates as a deterministic state machine that preserves drafts across login/locale switches and cleanly handles submission errors.

```mermaid
stateDiagram-v2
    [*] --> Configuring: Mount (defaults: weddings, 300 guests, recommend venue)
    Configuring --> VenuePickerOpen: Toggle Preferred Venue accordion
    VenuePickerOpen --> FilteringVenues: Change area dropdown or type search query
    FilteringVenues --> VenuePickerOpen: Render matching venues
    VenuePickerOpen --> Configuring: Select curated venue / "Recommend" / "Own venue"
    Configuring --> ModalOpen: Submit Plan (openEnquiry with structured prefill)
    ModalOpen --> Validating: Submit EnquiryModal form
    Validating --> ModalOpen: Zod field errors displayed inline
    Validating --> Submitting: Payload valid + Turnstile token ready
    Submitting --> Submitted: 201 Created (referenceCode returned)
    Submitting --> SubmissionError: 429 Rate Limited / 5xx Network Error
    SubmissionError --> ModalOpen: Retry with preserved form values + Idempotency-Key
    Submitted --> PortalHandoff: Click "Continue in my account" (/my?ref=OEM-...)
    Submitted --> Configuring: Close modal (keeps hasSubmittedOnce=true)
```

### 3.1 Planner Draft Serialization Contract

```typescript
export type VenueSelectionMode = "RECOMMEND" | "CURATED" | "OWN_VENUE" | "UNLISTED";

export interface PlannerDraft {
  occasionSlug: string;           // e.g. "weddings" (maps to OCCASIONS[i].id)
  expectedGuests: number;         // integer 1..100000, default 300
  venueMode: VenueSelectionMode;
  preferredArea: string | null;   // e.g. "Banani" | "Cox's Bazar" | null
  venueId: string | null;         // FK to Venue.id when venueMode === "CURATED"
  customVenueNote: string | null; // Free-text when OWN_VENUE or UNLISTED
  needsTransport: boolean;
  needsAccommodation: boolean;
  updatedAt: string;              // ISO-8601
}
```

* When a visitor clicks **"Send My Plan & Get a Free Quote"**, `EventPlanner` stores `PlannerDraft` in `sessionStorage["ontor-planner-draft"]` and invokes `openEnquiry(draft)`.
* `EnquiryModal` submits the structured fields (`occasionSlug`, `venueId`, `venueMode`, `needsTransport`, `needsAccommodation`) alongside contact fields to `POST /api/v1/enquiries` instead of flattening everything into a single text blob.

---

## 4. Itemised BDT Quote Calculation Engine

Located at `src/lib/pricing/quote-engine.ts`. Pure, side-effect-free TypeScript module shared by `/admin/quotations` live preview and `QuotationService` server persistence.

### 4.1 Pricing Rules & Mathematical Specification

* **Currency Unit:** Whole Bangladeshi Taka (`BDT`, integer). Any percentage multiplication uses `Math.round()` deterministically at the line/summary boundary.
* **Pricing Modes per Line Item:**
  * `FIXED`: `lineTotal = unitPriceBdt * quantity` (e.g., Custom Floral Stage Set × 1).
  * `PER_GUEST`: `lineTotal = unitPriceBdt * (quantity || guestCount)` (e.g., Traditional Kacchi & Dessert Menu × 500 guests).
  * `PER_DAY`: `lineTotal = unitPriceBdt * quantity` (e.g., AC Coach Transport × 2 days).
* **Discount Handling:** Supports `FLAT_BDT` (`0 <= discount <= subtotal`) or `PERCENTAGE` (`0 <= rate <= 50`). Applied before VAT.
* **Service Charge & VAT:** Configurable per quotation (default Bangladesh standard event VAT `15%` or `0%` when tax-exempt/inclusive, plus optional agency coordination fee `0–15%`).
* **Advance Payment Requirement:** Configurable percentage (`20%`–`50%`, default `30%`) rounded to nearest `100 BDT` for clean bank/mobile payment amounts.

### 4.2 Reference TypeScript Implementation Contract

```typescript
export type PricingUnit = "FIXED" | "PER_GUEST" | "PER_DAY";
export type DiscountType = "NONE" | "FLAT_BDT" | "PERCENTAGE";

export interface QuoteLineInput {
  category:
    | "VENUE"
    | "DECOR_STAGE"
    | "CATERING"
    | "AV_LIGHTING"
    | "PHOTOGRAPHY"
    | "TRANSPORT"
    | "ACCOMMODATION"
    | "COORDINATION"
    | "OTHER";
  titleEn: string;
  titleBn?: string;
  pricingUnit: PricingUnit;
  quantity: number;      // positive integer
  unitPriceBdt: number;  // non-negative integer
  isOptional?: boolean;
}

export interface QuotePricingRules {
  guestCount: number;
  discountType: DiscountType;
  discountValue: number;        // BDT if FLAT_BDT, 0..50 if PERCENTAGE
  serviceChargeRatePct: number; // 0..20
  vatRatePct: number;           // 0..15
  advanceRequiredPct: number;   // 10..100 (default 30)
}

export interface QuoteBreakdown {
  lines: Array<QuoteLineInput & { lineTotalBdt: number }>;
  subtotalBdt: number;
  discountBdt: number;
  taxableBaseBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  balanceDueBdt: number;
}

export function calculateQuotation(
  items: QuoteLineInput[],
  rules: QuotePricingRules
): QuoteBreakdown {
  const lines = items.map((item) => {
    const qty = item.pricingUnit === "PER_GUEST" && item.quantity <= 0
      ? rules.guestCount
      : item.quantity;
    return { ...item, quantity: qty, lineTotalBdt: Math.round(qty * item.unitPriceBdt) };
  });

  const subtotalBdt = lines
    .filter((l) => !l.isOptional)
    .reduce((sum, l) => sum + l.lineTotalBdt, 0);

  const rawDiscount =
    rules.discountType === "FLAT_BDT"
      ? rules.discountValue
      : rules.discountType === "PERCENTAGE"
      ? Math.round((subtotalBdt * rules.discountValue) / 100)
      : 0;

  const discountBdt = Math.min(Math.max(0, rawDiscount), subtotalBdt);
  const taxableBaseBdt = subtotalBdt - discountBdt;
  const serviceChargeBdt = Math.round((taxableBaseBdt * rules.serviceChargeRatePct) / 100);
  const vatBdt = Math.round(((taxableBaseBdt + serviceChargeBdt) * rules.vatRatePct) / 100);
  const grandTotalBdt = taxableBaseBdt + serviceChargeBdt + vatBdt;

  const rawAdvance = Math.round((grandTotalBdt * rules.advanceRequiredPct) / 100);
  const advanceRequiredBdt = Math.min(grandTotalBdt, Math.round(rawAdvance / 100) * 100);
  const balanceDueBdt = grandTotalBdt - advanceRequiredBdt;

  return {
    lines,
    subtotalBdt,
    discountBdt,
    taxableBaseBdt,
    serviceChargeBdt,
    vatBdt,
    grandTotalBdt,
    advanceRequiredBdt,
    balanceDueBdt,
  };
}
```

---

## 5. Auth & RBAC Middleware Design

### 5.1 Role Hierarchy & Permission Matrix

| Role | Code | Accessible UI Zones | Scope & Privileges |
| :--- | :--- | :--- | :--- |
| **Client** | `CLIENT` | Public + `/my/*` | Own enquiries, quotations (approve/request revision), bookings, payment slips, guest lists, vendor applications |
| **Coordinator** | `COORDINATOR` | Public + `/admin/*` (operational subset) | View assigned & unassigned leads, draft/send quotations, manage assigned booking guests & timelines; cannot verify payments or delete CMS/users |
| **Admin** | `ADMIN` | Public + `/admin/*` (full ops) | All Coordinator abilities + assign leads, verify offline payments, confirm/cancel bookings, manage Venues/Services/Occasions/Gallery CMS, approve vendors |
| **Super Admin** | `SUPER_ADMIN` | All zones + `/admin/settings` & `/admin/audit` | All Admin abilities + manage staff accounts/roles, export audit logs, rotate integration settings |

### 5.2 Middleware Execution Flow (`src/middleware.ts`)

```mermaid
flowchart TD
    REQ["Incoming HTTP Request"] --> LOCALE["1. Resolve Locale\n(?lang -> cookie -> 'en')"]
    LOCALE --> HEADERS["2. Attach Security Headers\n(CSP, XFO, HSTS, x-request-id)"]
    HEADERS --> ROUTE{"3. Route Classification"}
    ROUTE -->|Public / Static| PASS["Forward Request"]
    ROUTE -->|/api/v1/public or /api/auth| PASS
    ROUTE -->|/my/*| CHECK_CLIENT{"Valid Auth.js Session?"}
    CHECK_CLIENT -->|No| REDIRECT_LOGIN["307 Redirect -> /my/login?callbackUrl=..."]
    CHECK_CLIENT -->|Yes| PASS
    ROUTE -->|/admin/*| CHECK_ADMIN{"Session Role in\n[COORDINATOR, ADMIN, SUPER_ADMIN]?"}
    CHECK_ADMIN -->|No Session| REDIRECT_ADMIN_LOGIN["307 Redirect -> /my/login?callbackUrl=/admin"]
    CHECK_ADMIN -->|CLIENT Role| FORBIDDEN["403 / Redirect to /my?error=forbidden"]
    CHECK_ADMIN -->|Authorized Staff| PASS
```

### 5.3 Server-Side Authorization Guard (`src/lib/auth/rbac.ts`)

Defense-in-depth requires every Route Handler and Server Action to invoke `requireRole()` regardless of Edge Middleware:

```typescript
export type Role = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";

const ROLE_RANK: Record<Role, number> = {
  CLIENT: 1,
  COORDINATOR: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export async function requireRole(allowed: Role[]) {
  const session = await auth();
  if (!session?.user?.id || !session.user.isActive) {
    throw new AppError("UNAUTHORIZED", "Authentication required", 401);
  }
  if (!allowed.includes(session.user.role)) {
    throw new AppError("FORBIDDEN", "Insufficient permissions", 403);
  }
  return session.user;
}

export function assertOwnerOrStaff(resourceOwnerId: string | null, user: SessionUser) {
  if (ROLE_RANK[user.role] >= ROLE_RANK.COORDINATOR) return;
  if (!resourceOwnerId || resourceOwnerId !== user.id) {
    throw new AppError("FORBIDDEN", "Resource ownership mismatch", 403);
  }
}
```

---

## 6. Concurrency, Transactions & Error Handling

### 6.1 Optimistic Locking & Transaction Boundaries

* **Quotation Revision & Approval:** Uses an integer `version` column on `Quotation` and checks `status === "SENT"` inside `prisma.$transaction` to prevent a client from approving a quote simultaneously being edited by a coordinator.
* **Payment Verification → Booking Confirmation:** Inside one Prisma transaction:
  1. Lock/update `Payment.status = "VERIFIED_OFFLINE"`, set `verifiedById` and `verifiedAt`.
  2. Sum all verified payments for `bookingId`.
  3. If `totalVerifiedBdt >= booking.advanceRequiredBdt` and `booking.status === "PENDING_ADVANCE"`, transition `Booking.status = "CONFIRMED"` and set `confirmedAt = new Date()`.
  4. Append `AuditLog` record in the exact same transaction.

### 6.2 Canonical Domain Error Mapping

| `AppError.code` | HTTP Status | Trigger Example |
| :--- | :---: | :--- |
| `VALIDATION_ERROR` | `422` | Invalid BD phone number, guest count `< 1`, malformed line item |
| `UNAUTHORIZED` | `401` | Missing or expired Auth.js session cookie |
| `FORBIDDEN` | `403` | `CLIENT` accessing `/admin` or another client's booking |
| `NOT_FOUND` | `404` | Non-existent `enquiryId`, `slug`, or `quotationId` |
| `CONFLICT` | `409` | Duplicate email signup, approving an expired/already-approved quotation |
| `RATE_LIMITED` | `429` | Exceeding 5 enquiries per 15 min per IP |
| `INTERNAL_ERROR` | `500` | Unhandled DB/runtime error (redacted message, logged to Sentry with `requestId`) |
