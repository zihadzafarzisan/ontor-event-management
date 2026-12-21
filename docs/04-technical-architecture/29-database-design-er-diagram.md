# Database Design & ER Diagram: Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DB-029` |
| **Phase** | Phase 4: Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [Data Dictionary](./30-data-dictionary.md), [API Specification](./31-api-specification.md), [Backend Dev Spec](../06-development/43-backend-development-specification.md) |

---

## 1. Database Architecture Overview

Ontor Event Management uses **PostgreSQL 16** (hosted on Neon or Supabase with PgBouncer connection pooling) managed through **Prisma ORM (`prisma/schema.prisma`)**. The relational schema models the complete operational lifecycle across **14 core domain tables** plus standard Auth.js v5 session/verification tables (`Account`, `Session`, `VerificationToken`):

1. **Identity & Access:** `User` (4 roles: `CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`).
2. **Bilingual Catalog & CMS:** `Occasion`, `Service`, `Venue`, `GalleryItem`.
3. **Lead-to-Booking Commerce Core:** `Enquiry`, `Quotation`, `QuotationItem`, `Booking`, `Payment`.
4. **Event Operations & Ecosystem:** `Guest` (RSVPs & seating), `VendorApplication`, `NewsletterSubscriber`.
5. **Governance & Compliance:** `AuditLog`.

### Design Conventions

* **Primary Keys:** CUID2 / UUID strings (`@id @default(cuid())`), which are URL-safe, non-enumerable, and collision-free across serverless instances.
* **Monetary Fields:** Whole Bangladeshi Taka (`Int`) suffixed with `Bdt` (e.g., `grandTotalBdt`, `amountBdt`) to avoid floating-point drift.
* **Bilingual Content:** Explicit `En` / `Bn` paired columns on catalog tables (`titleEn`, `titleBn`, `hookEn`, `hookBn`) so PostgreSQL indexes and full-text search work natively on both scripts.
* **Soft Deletion vs Immutability:** Financial & compliance records (`Quotation`, `Booking`, `Payment`, `AuditLog`) are never hard-deleted; catalog items use `isActive: Boolean` and `deletedAt: DateTime?`.
* **Timestamps:** All timestamps stored as UTC `TIMESTAMPTZ` (`createdAt`, `updatedAt`).

---

## 2. Entity-Relationship Diagram (Mermaid `erDiagram`)

```mermaid
erDiagram
    User ||--o{ Enquiry : "submits (client)"
    User ||--o{ Enquiry : "assigned_to (coordinator)"
    User ||--o{ Quotation : "created_by (staff)"
    User ||--o{ Payment : "verified_by (admin)"
    User ||--o{ Booking : "owns (client)"
    User ||--o{ VendorApplication : "reviewed_by (admin)"
    User ||--o{ AuditLog : "actor"

    Occasion ||--o{ Enquiry : "categorizes"
    Service ||--o{ Occasion : "linked_service"
    Venue ||--o{ Enquiry : "preferred_venue"
    Venue ||--o{ Booking : "confirmed_venue"

    Enquiry ||--o{ Quotation : "generates"
    Quotation ||--|{ QuotationItem : "contains"
    Quotation ||--o| Booking : "converts_to"

    Booking ||--o{ Payment : "receives"
    Booking ||--o{ Guest : "manages_rsvps"

    User {
        string id PK
        string email UK
        string phone
        string fullName
        string passwordHash
        enum role "CLIENT|COORDINATOR|ADMIN|SUPER_ADMIN"
        string preferredLocale "en|bn"
        boolean isActive
        datetime emailVerifiedAt
        datetime createdAt
    }

    Occasion {
        string id PK
        string slug UK
        enum category "SOCIAL|CORPORATE|CULTURAL|SPECIAL"
        string titleEn
        string titleBn
        string hookEn
        string hookBn
        string serviceId FK
        int sortOrder
        boolean isActive
    }

    Service {
        string id PK
        string slug UK
        string titleEn
        string titleBn
        string shortTitleEn
        string shortTitleBn
        json deliverablesJson
        json faqsJson
        int sortOrder
        boolean isActive
    }

    Venue {
        string id PK
        string slug UK
        string name
        string area
        string venueType
        int capacityMin
        int capacityMax
        string capacityLabel
        string mapUrl
        boolean isPartner
        boolean isActive
    }

    GalleryItem {
        string id PK
        string slug UK
        string titleEn
        string titleBn
        string subtitleEn
        string subtitleBn
        string category
        string imageUrl
        int sortOrder
        boolean isFeatured
    }

    Enquiry {
        string id PK
        string referenceCode UK "OEM-YYYY-NNNN"
        string userId FK
        string assignedToId FK
        string occasionId FK
        string preferredVenueId FK
        string contactName
        string contactPhone
        string contactEmail
        date eventDate
        int expectedGuests
        int budgetBdt
        enum venueMode "RECOMMEND|CURATED|OWN_VENUE|UNLISTED"
        string preferredArea
        string customVenueNote
        boolean needsTransport
        boolean needsAccommodation
        enum status "NEW|UNDER_REVIEW|QUOTED|CONVERTED|CLOSED_LOST|SPAM"
        datetime createdAt
    }

    Quotation {
        string id PK
        string quoteNumber UK "QT-YYYY-NNNN"
        int version
        string enquiryId FK
        string createdById FK
        int guestCount
        int subtotalBdt
        int discountBdt
        int serviceChargeBdt
        int vatBdt
        int grandTotalBdt
        int advanceRequiredBdt
        enum status "DRAFT|SENT|REVISION_REQUESTED|APPROVED|REJECTED|EXPIRED"
        datetime validUntil
        string pdfStorageKey
        datetime approvedAt
    }

    QuotationItem {
        string id PK
        string quotationId FK
        enum category
        string titleEn
        string titleBn
        enum pricingUnit "FIXED|PER_GUEST|PER_DAY"
        int quantity
        int unitPriceBdt
        int lineTotalBdt
        boolean isOptional
        int sortOrder
    }

    Booking {
        string id PK
        string bookingCode UK "BK-YYYY-NNNN"
        string quotationId FK "UK"
        string userId FK
        string venueId FK
        date eventDate
        string eventTimeSlot
        int confirmedGuests
        int totalAmountBdt
        int advanceRequiredBdt
        int totalPaidBdt
        enum status "PENDING_ADVANCE|CONFIRMED|IN_PREPARATION|COMPLETED|CANCELLED|REFUNDED"
        datetime confirmedAt
    }

    Payment {
        string id PK
        string bookingId FK
        string verifiedById FK
        int amountBdt
        enum paymentType "ADVANCE|INSTALLMENT|FINAL_BALANCE|REFUND"
        enum method "BANK_TRANSFER|OFFICE_CASH|SSLCOMMERZ|BKASH|NAGAD"
        enum status "PENDING_VERIFICATION|VERIFIED_OFFLINE|INITIATED|CAPTURED|FAILED|REJECTED|REFUNDED"
        string referenceNo
        string gatewayTxnId UK
        string proofStorageKey
        datetime verifiedAt
    }

    Guest {
        string id PK
        string bookingId FK
        string fullName
        string phone
        string email
        string whatsappNumber
        enum rsvpStatus "PENDING|ATTENDING|DECLINED|MAYBE"
        int plusOnes
        string tableNumber
        string dietaryNotes
        string rsvpToken UK
        datetime checkedInAt
    }

    VendorApplication {
        string id PK
        string businessName
        string contactPerson
        string phone
        string email
        enum serviceCategory
        string coverageAreas
        string portfolioUrl
        string documentStorageKey
        enum status "SUBMITTED|UNDER_REVIEW|APPROVED|REJECTED"
        string reviewedById FK
        datetime createdAt
    }

    NewsletterSubscriber {
        string id PK
        string email UK
        string locale "en|bn"
        enum status "PENDING_CONFIRM|SUBSCRIBED|UNSUBSCRIBED"
        string verifyToken UK
        datetime confirmedAt
        datetime unsubscribedAt
    }

    AuditLog {
        string id PK
        string actorId FK
        string action
        string entityType
        string entityId
        json beforeJson
        json afterJson
        string ipAddress
        string userAgent
        datetime createdAt
    }
```

---

## 3. Relationship Integrity & Cascade Rules

| Parent → Child | Foreign Key | On Delete Policy | Business Justification |
| :--- | :--- | :--- | :--- |
| `User` → `Enquiry` (`userId`) | `enquiries_user_id_fkey` | `SET NULL` | Guest enquiries can exist without accounts; deleting/anonymizing a user preserves aggregate business records. |
| `User` → `Enquiry` (`assignedToId`) | `enquiries_assigned_to_id_fkey` | `SET NULL` | Reassigning/deactivating a coordinator must never delete client leads. |
| `Enquiry` → `Quotation` | `quotations_enquiry_id_fkey` | `RESTRICT` | Prevents accidental removal of an enquiry with issued commercial quotes. |
| `Quotation` → `QuotationItem` | `quotation_items_quotation_id_fkey` | `CASCADE` | Line items belong strictly to their parent quotation version. |
| `Quotation` → `Booking` | `bookings_quotation_id_fkey` | `RESTRICT` | 1:1 commercial link; an approved quote tied to a booking is immutable. |
| `Booking` → `Payment` | `payments_booking_id_fkey` | `RESTRICT` | Financial ledger entries cannot be orphaned or silently cascaded away. |
| `Booking` → `Guest` | `guests_booking_id_fkey` | `CASCADE` | Guest RSVP list belongs exclusively to the parent event booking. |
| `User` → `AuditLog` | `audit_logs_actor_id_fkey` | `SET NULL` | Audit history remains intact even if a staff user record is archived. |

---

## 4. Indexing, Partitioning & Query Performance Strategy

### 4.1 Critical Composite Indexes

* `Enquiry`: `@@index([status, createdAt(sort: Desc)])` (Admin lead triage queue), `@@index([assignedToId, status])` (Coordinator my-leads view), `@@index([userId, createdAt(sort: Desc)])` (Client `/my` portal).
* `Venue`: `@@index([area, isActive])`, plus PostgreSQL `pg_trgm` GIN index on `name` and `area` for sub-15ms live search in `#planner`.
* `Quotation`: `@@unique([quoteNumber, version])`, `@@index([enquiryId, status])`, `@@index([validUntil, status])` (scheduled expiry job).
* `Booking`: `@@index([eventDate, status])` (Operations calendar & peak-season capacity view), `@@index([userId, status])`.
* `Payment`: `@@index([bookingId, status])`, `@@unique([gatewayTxnId])` (Phase 2 webhook idempotency).
* `Guest`: `@@index([bookingId, rsvpStatus])`, `@@index([bookingId, tableNumber])`.
* `AuditLog`: `@@index([entityType, entityId, createdAt(sort: Desc)])`, `@@index([actorId, createdAt(sort: Desc)])`.

### 4.2 Seeding & Migration Lifecycle

1. `prisma/seed.ts` imports `OCCASIONS`, `SERVICES`, `VENUES`, and `GALLERY_ITEMS` directly from `src/data/site.ts` using idempotent `upsert` keyed by `slug`, so database records match the existing frontend scaffold.
2. Schema changes are always generated via `npx prisma migrate dev --name <descriptive_name>` locally and applied in staging/production via `npx prisma migrate deploy` (never `db push` in production).
3. `AuditLog` growth (> 1M rows in Phase 3) is designed for yearly PostgreSQL range partitioning on `createdAt`.
