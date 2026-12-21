# Backend Development Specification: Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-BE-043` |
| **Phase** | Phase 6: Development |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TDD](../04-technical-architecture/25-technical-design-document.md), [LLD](../04-technical-architecture/27-low-level-design.md), [Data Dictionary](../04-technical-architecture/30-data-dictionary.md), [API Spec](../04-technical-architecture/31-api-specification.md) |

---

## 1. Backend Architecture & Layering Rules

All server-side code executes on the **Node.js 22 runtime** inside Next.js 15 App Router Route Handlers (`/api/v1/*`) and Server Actions (`src/server/actions/*`). Every server module imports `"server-only"` and adheres to a strict 3-layer separation:

```text
HTTP Request / Server Action
  │
  ▼
[1. Transport Layer]  src/app/api/v1/**/route.ts  |  src/server/actions/*.ts
    • Extract session via auth()
    • Check Upstash rate limit & Turnstile (public writes)
    • Parse & validate input via Zod (src/lib/validators/*)
    • Delegate to Domain Service & serialize response envelope
  │
  ▼
[2. Domain Service Layer]  src/server/services/*.service.ts
    • Enforce RBAC & resource ownership (requireRole / assertOwnerOrStaff)
    • Execute business rules, state-machine checks & QuoteCalculationEngine
    • Coordinate Prisma $transaction & AuditService.record()
    • Schedule post-commit async jobs (PDF, Resend, WhatsApp) via Next.js after()
  │
  ▼
[3. Repository Layer]  src/server/repositories/*.repo.ts
    • Encapsulate Prisma queries, select/include projections & pagination
    • Return strongly typed domain records (never expose passwordHash)
```

---

## 2. Shared API Handler Wrapper (`src/lib/api/handler.ts`)

Every Route Handler wraps its logic in `withApiHandler` to guarantee uniform logging, `X-Request-Id` propagation, and error mapping:

```typescript
import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { randomUUID } from "crypto";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";

export function withApiHandler<T>(
  fn: (req: Request, ctx: { requestId: string; params: Promise<Record<string, string>> }) => Promise<NextResponse<T>>
) {
  return async (req: Request, routeCtx: { params: Promise<Record<string, string>> }) => {
    const requestId = req.headers.get("x-request-id") ?? randomUUID();
    const start = Date.now();
    try {
      const response = await fn(req, { requestId, params: routeCtx.params });
      response.headers.set("X-Request-Id", requestId);
      return response;
    } catch (err) {
      return mapErrorToResponse(err, requestId, req.url, Date.now() - start);
    }
  };
}

function mapErrorToResponse(err: unknown, requestId: string, url: string, durationMs: number) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "One or more fields failed validation.",
          details: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
          requestId,
        },
      },
      { status: 422, headers: { "X-Request-Id": requestId } }
    );
  }
  if (err instanceof AppError) {
    return NextResponse.json(
      { error: { code: err.code, message: err.message, details: err.details, requestId } },
      { status: err.statusCode, headers: { "X-Request-Id": requestId } }
    );
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "A record with this unique value already exists.", requestId } },
      { status: 409, headers: { "X-Request-Id": requestId } }
    );
  }
  logger.error({ requestId, url, durationMs, err }, "Unhandled API error");
  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "An unexpected server error occurred.", requestId } },
    { status: 500, headers: { "X-Request-Id": requestId } }
  );
}
```

---

## 3. Prisma Data Layer & Connection Management

### 3.1 Singleton Prisma Client (`src/lib/db/prisma.ts`)

Prevents hot-reload connection leaks in local dev and configures pooled connections in production:

```typescript
import "server-only";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

### 3.2 Reference Code Generation

Human-readable sequential business identifiers (`OEM-2026-0042`, `QT-2026-0042`, `BK-2026-0042`) are generated using PostgreSQL `SEQUENCE` objects (`CREATE SEQUENCE enquiry_seq START 1;`) queried inside the same transaction via `prisma.$queryRaw`, avoiding race conditions under concurrent requests.

### 3.3 Catalog Caching & Revalidation

Catalog reads (`getActiveOccasions`, `getActiveServices`, `getActiveVenues`, `getFeaturedGallery`) wrap Prisma queries in `unstable_cache` with tags (`["catalog"]`, `["venues"]`) and `revalidate: 3600`. Any Admin CMS write calls `revalidateTag("catalog")` or `revalidateTag("venues")` immediately after commit.

---

## 4. PDF Quotation & Payment Receipt Generation (`src/lib/pdf/`)

### 4.1 Architecture

* **Engine:** `@react-pdf/renderer` running exclusively in Node.js Route Handlers (`export const runtime = "nodejs";`).
* **Fonts:** Bundle static `Inter` (Latin) and `NotoSansBengali` (Bengali script) `.ttf` files under `src/lib/pdf/fonts/` so bilingual titles (`titleEn` / `titleBn`) render identically on Windows, macOS, and Linux serverless containers with zero network fetches at PDF build time.
* **Template Layout (`QuotationPdfDocument.tsx`):**
  1. Brand Header: Deep Navy (`#10243a`) masthead, Warm Gold (`#d4b475`) divider, Ontor Event Management Banani address, phone (`+880`), email, quote number (`QT-2026-0042 v1`), issue date, and **Valid Until** date.
  2. Client & Event Metadata Box: Client name, phone, occasion, target date, guest count, preferred venue (with explicit non-reservation disclaimer).
  3. Itemised Line-Item Table: Grouped by category (`Stage & Decor`, `Catering`, `AV & Lighting`, etc.) showing Pricing Unit, Qty, Unit Price (BDT), and Line Total (BDT). Optional add-ons appear in a clearly separated section.
  4. Financial Summary Box: Subtotal, Discount, Service Charge, VAT, **Grand Total (BDT)**, **Advance Required (BDT)**, and Balance Due.
  5. Payment Instructions & Terms: Bank transfer details (Phase 1) + 30-day cancellation policy summary.
* **Storage & Delivery:** `QuotationService.sendToClient()` renders the PDF `Buffer`, uploads it to private Cloudflare R2 at `quotations/{quoteNumber}-v{version}.pdf` with `Content-Type: application/pdf`, saves `pdfStorageKey` on `Quotation`, and serves downloads via 15-minute presigned R2 GET URLs after ownership verification.

---

## 5. Async Email & Notification Workers

### 5.1 Non-Blocking Post-Commit Dispatch

Using Next.js 15 `after()` (from `next/server`) inside Route Handlers ensures the client receives an immediate `201 Created` response while transactional emails and WhatsApp dispatches execute reliably in the background:

```typescript
import { after } from "next/server";

// Inside POST /api/v1/enquiries after DB commit:
after(async () => {
  await NotificationService.dispatchEnquiryNotifications(enquiry.id);
});
```

### 5.2 Notification Reliability & Retry

* Every outbound email is sent via `ResendProvider` (`src/lib/email/resend.ts`) using React Email templates (`EnquiryReceivedEmail`, `OpsNewLeadEmail`, `QuotationReadyEmail`, `BookingConfirmedEmail`).
* Failures are caught, logged with `requestId` to Sentry, and recorded in `AuditLog` (`action: "notification.failed"`) so Operations staff can trigger a manual resend from `/admin/leads/{id}` or `/admin/quotations/{id}`.
* **Scheduled Cron Jobs (Vercel Cron / GitHub Scheduled Dispatch calling signed `/api/v1/internal/cron/*`):**
  * **Daily 03:00 Asia/Dhaka (`quotation-expiry`):** Transitions `SENT` quotations past `validUntil` to `EXPIRED` and notifies assigned coordinators.
  * **Daily 09:00 Asia/Dhaka (`event-reminders`):** Sends 7-day and 48-hour operational checklists for upcoming `CONFIRMED` bookings.

---

## 6. Server Actions vs Route Handlers Decision Rule

| Use Case | Preferred Mechanism | Rationale |
| :--- | :--- | :--- |
| Public REST endpoints, webhook receivers, presigned uploads, PDF download URLs, mobile/external readiness | **Route Handlers (`/api/v1/*`)** | Standard HTTP semantics, clean OpenAPI/Swagger documentation, `Idempotency-Key` & rate-limit headers, external webhook compatibility. |
| Internal `/my` & `/admin` form mutations with immediate RSC revalidation | **Server Actions (`src/server/actions/*`)** wrapping the exact same Domain Services | Reduces client boilerplate and integrates natively with `revalidatePath` / `revalidateTag` and React 19 `useActionState`. |

Both mechanisms invoke the **exact same** Zod validators and `src/server/services/*` methods, with zero duplicate business logic.
