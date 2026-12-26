# Database Guide (PostgreSQL + Prisma 6)

> Compact schema and operations reference aligned with `prisma/schema.prisma` and `prisma/seed.ts`. For the full ER diagram and column dictionary, see [29-database-design-er-diagram.md](../04-technical-architecture/29-database-design-er-diagram.md) and [30-data-dictionary.md](../04-technical-architecture/30-data-dictionary.md).

## 1. Engine & Conventions

- **Database:** PostgreSQL 16 (Neon, Supabase, or local Postgres).
- **ORM:** Prisma 6 (`prisma/schema.prisma`, singleton client at `src/server/db/prisma.ts`).
- **Primary Keys:** Non-enumerable CUID strings (`@id @default(cuid())`).
- **Currency:** Integer Bangladeshi Taka (`Int`) suffixed with `Bdt` (zero floating-point rounding drift).
- **Bilingual Catalog Columns:** Explicit `En` / `Bn` columns (`titleEn`, `titleBn`, `hookEn`, `hookBn`) for native SQL filtering and indexing.
- **Timestamps:** UTC `DateTime` (`createdAt`, `updatedAt`), formatted in **BST (UTC+6)** in UI views.

## 2. Core Data Models (`prisma/schema.prisma`)

| Group | Model | Purpose & Key Unique / Indexed Fields |
| :--- | :--- | :--- |
| **Identity** | `User` | Accounts for clients & staff (`email` unique, `role` enum, `passwordHash`, `preferredLocale`, `isActive`) |
| **Auth Support** | `Account`, `Session`, `VerificationToken` | Standard OAuth/session and verification token tables |
| **Catalog** | `Occasion` | 18 event categories (`slug` unique, `category` enum, linked `serviceId`) |
| **Catalog** | `Service` | 8 core services (`slug` unique, `deliverablesJson`, `faqsJson`) |
| **Catalog** | `Venue` | 48+ curated Dhaka/Cox's Bazar/Sundarbans venues (`slug` unique, indexed `(area, isActive)`) |
| **Catalog** | `GalleryItem` | Portfolio showcase items (`slug` unique, indexed `(category, sortOrder)`) |
| **Commerce** | `Enquiry` | Lead records from `#planner` / modal (`referenceCode` unique `OEM-YYYY-NNNN`, `venueMode`, `status`) |
| **Commerce** | `Quotation` | Versioned BDT quotes (`quoteNumber` unique `QT-YYYY-NNNN`, `version`, `validUntil`, totals in BDT) |
| **Commerce** | `QuotationItem` | Line items under a quotation (`pricingUnit`: `FIXED` / `PER_GUEST` / `PER_DAY`, `isOptional`) |
| **Commerce** | `Booking` | Confirmed event linked 1:1 to an approved `Quotation` (`bookingCode` unique `BK-YYYY-NNNN`, `status`) |
| **Commerce** | `Payment` | Offline slips and online gateway transactions (`transactionRef`, `status`, `amountBdt`, `verifiedById`) |
| **Operations** | `Guest` | Booking guest list & RSVPs (`rsvpToken` unique, `rsvpStatus`, `tableNo`, `dietaryNotes`, `checkedInAt`) |
| **Ecosystem** | `VendorApplication` | Partner onboarding requests (`businessName`, `category`, `serviceAreas`, `status`) |
| **Marketing** | `NewsletterSubscriber` | Double opt-in email list (`email` unique, `confirmToken`, `confirmedAt`) |
| **Governance** | `AuditLog` | Immutable security and admin mutation trail (`actorId`, `action`, `entityType`, `entityId`) |

## 3. Enums

- `Role`: `CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN`
- `OccasionCategory`: `SOCIAL`, `CORPORATE`, `CULTURAL`, `SPECIAL`
- `VenueMode`: `RECOMMEND`, `CURATED`, `OWN_VENUE`, `UNLISTED`
- `EnquiryStatus`: `NEW`, `UNDER_REVIEW`, `QUOTED`, `CONVERTED`, `CLOSED_LOST`, `SPAM`
- `QuotationStatus`: `DRAFT`, `SENT`, `REVISION_REQUESTED`, `APPROVED`, `REJECTED`, `EXPIRED`
- `PricingUnit`: `FIXED`, `PER_GUEST`, `PER_DAY`
- `BookingStatus`: `PENDING_ADVANCE`, `CONFIRMED`, `IN_PREPARATION`, `COMPLETED`, `CANCELLED`, `REFUNDED`
- `PaymentStatus`: `PENDING_VERIFICATION`, `PENDING_ONLINE`, `VERIFIED_OFFLINE`, `PAID_ONLINE`, `REJECTED`, `FAILED`, `REFUNDED`
- `RsvpStatus`: `INVITED`, `ATTENDING`, `DECLINED`, `MAYBE`

## 4. Prisma Commands (PowerShell 5.1)

```powershell
# 1. Validate schema (requires DATABASE_URL in env or .env)
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ontor_events?schema=public"
npx prisma validate

# 2. Generate typed Prisma Client (no live DB needed)
npm run db:generate

# 3. Push schema to a live PostgreSQL database
npm run db:push

# 4. Run idempotent seed (8 services, 18 occasions, 48 venues, 8 gallery items, demo users)
npm run db:seed
```

## 5. Modular Repository Map (`src/server/repositories/`)

All database access is split by domain and re-exported from `src/server/data/store.ts`:
- `health.repo.ts`, `users.repo.ts`, `venues.repo.ts`, `enquiries.repo.ts`, `quotations.repo.ts`, `bookings-payments.repo.ts`, `guests.repo.ts`, `marketing-vendors.repo.ts`
- Phase 2 repositories: `password-reset.repo.ts`, `rsvp.repo.ts`, `online-payments.repo.ts`, `messages.repo.ts`, `audit-logs.repo.ts`, `admin-venues.repo.ts`, `admin-vendors.repo.ts`, `admin-users.repo.ts` (barrel: `admin-cms.repo.ts`).
