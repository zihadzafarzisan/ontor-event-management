# Data Dictionary — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DD-030` |
| **Phase** | Phase 4 — Technical Architecture |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [DB Design & ER Diagram](./29-database-design-er-diagram.md), [API Specification](./31-api-specification.md), [Security Architecture](./32-security-architecture-document.md) |

---

## 1. Enumerations (`PostgreSQL ENUM` Types)

| Enum Name | Allowed Values | Usage |
| :--- | :--- | :--- |
| `UserRole` | `CLIENT`, `COORDINATOR`, `ADMIN`, `SUPER_ADMIN` | RBAC enforcement across `/my`, `/admin`, and `/api/v1/*` |
| `OccasionCategory` | `SOCIAL`, `CORPORATE`, `CULTURAL`, `SPECIAL` | Maps to the 4 occasion clusters in `src/data/site.ts` |
| `VenueSelectionMode` | `RECOMMEND`, `CURATED`, `OWN_VENUE`, `UNLISTED` | Tracks how the client chose a venue in `#planner` |
| `EnquiryStatus` | `NEW`, `UNDER_REVIEW`, `QUOTED`, `CONVERTED`, `CLOSED_LOST`, `SPAM` | Lead triage lifecycle |
| `QuotationStatus` | `DRAFT`, `SENT`, `REVISION_REQUESTED`, `APPROVED`, `REJECTED`, `EXPIRED` | Commercial quote workflow |
| `QuoteCategory` | `VENUE`, `DECOR_STAGE`, `CATERING`, `AV_LIGHTING`, `PHOTOGRAPHY`, `TRANSPORT`, `ACCOMMODATION`, `COORDINATION`, `OTHER` | Line-item grouping in PDF & UI |
| `PricingUnit` | `FIXED`, `PER_GUEST`, `PER_DAY` | Drives `QuoteCalculationEngine` multiplier |
| `DiscountType` | `NONE`, `FLAT_BDT`, `PERCENTAGE` | Discount application rule |
| `BookingStatus` | `PENDING_ADVANCE`, `CONFIRMED`, `IN_PREPARATION`, `COMPLETED`, `CANCELLED`, `REFUNDED` | Confirmed event fulfillment lifecycle |
| `PaymentType` | `ADVANCE`, `INSTALLMENT`, `FINAL_BALANCE`, `REFUND` | Financial classification |
| `PaymentMethod` | `BANK_TRANSFER`, `OFFICE_CASH`, `SSLCOMMERZ`, `BKASH`, `NAGAD` | Phase 1 offline + Phase 2 digital methods |
| `PaymentStatus` | `PENDING_VERIFICATION`, `VERIFIED_OFFLINE`, `INITIATED`, `CAPTURED`, `FAILED`, `REJECTED`, `REFUNDED` | Reconciliation state |
| `RsvpStatus` | `PENDING`, `ATTENDING`, `DECLINED`, `MAYBE` | Client portal guest RSVP tracking |
| `VendorCategory` | `CATERING`, `DECOR_FLORAL`, `PHOTOGRAPHY_VIDEO`, `AV_LIGHTING`, `TRANSPORT`, `HOTEL_VENUE`, `ENTERTAINMENT`, `OTHER` | Partner onboarding classification |
| `VendorStatus` | `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED` | Vendor vetting pipeline |
| `NewsletterStatus` | `PENDING_CONFIRM`, `SUBSCRIBED`, `UNSUBSCRIBED` | Double opt-in email subscription state |

---

## 2. Table Definitions

### 2.1 `users` (`User`)

Stores registered clients and Ontor Event Management staff accounts.

| Column | PostgreSQL Type | Constraints / Default | Index | PII? | Description |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | No | Unique user identifier |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | UK | Yes | Normalized lowercase email address |
| `phone` | `VARCHAR(32)` | `NULL` | `idx_users_phone` | Yes | E.164 Bangladesh/international phone (`+8801...`) |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | — | Yes | Display name |
| `password_hash` | `TEXT` | `NULL` | — | Secret | Argon2id / bcrypt hash (`NULL` for OAuth/magic-link accounts) |
| `role` | `UserRole` | `NOT NULL`, `DEFAULT 'CLIENT'` | `idx_users_role` | No | RBAC role governing portal/admin access |
| `preferred_locale` | `VARCHAR(5)` | `NOT NULL`, `DEFAULT 'en'` | — | No | Preferred UI & email language (`en` or `bn`) |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | — | No | Soft deactivation flag (blocks sign-in immediately) |
| `email_verified_at` | `TIMESTAMPTZ` | `NULL` | — | No | Timestamp of email verification |
| `last_login_at` | `TIMESTAMPTZ` | `NULL` | — | No | Last successful authentication timestamp |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | — | No | Account creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | No | Last profile update timestamp |

---

### 2.2 `occasions` (`Occasion`)

Catalog of 18+ event occasion types displayed on the homepage grid and `#planner` dropdown.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Internal occasion ID |
| `slug` | `VARCHAR(64)` | `NOT NULL`, `UNIQUE` | UK | Matches `OCCASIONS[].id` (e.g., `weddings`, `corporate`, `destination`) |
| `category` | `OccasionCategory` | `NOT NULL` | `idx_occasions_cat` | Cluster (`SOCIAL`, `CORPORATE`, `CULTURAL`, `SPECIAL`) |
| `title_en` | `VARCHAR(120)` | `NOT NULL` | — | English occasion title |
| `title_bn` | `VARCHAR(160)` | `NOT NULL` | — | Bengali occasion title |
| `hook_en` | `VARCHAR(240)` | `NOT NULL` | — | English short card hook |
| `hook_bn` | `VARCHAR(300)` | `NOT NULL` | — | Bengali short card hook |
| `gradient_class` | `VARCHAR(120)` | `NOT NULL` | — | Tailwind fallback gradient |
| `cover_image_url` | `TEXT` | `NULL` | — | Cloudinary/R2 photo URL |
| `service_id` | `TEXT` | `FK -> services(id) ON DELETE SET NULL` | `idx_occasions_svc` | Optional linked service detail page |
| `sort_order` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | `idx_occasions_sort` | Display order |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | — | Visibility toggle |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Last CMS modification |

---

### 2.3 `services` (`Service`)

Stores the 8 core service detail pages (`/services/[slug]`).

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Service ID |
| `slug` | `VARCHAR(80)` | `NOT NULL`, `UNIQUE` | UK | URL slug (e.g., `wedding-event-management`, `catering`) |
| `title_en` / `title_bn` | `VARCHAR(160)` | `NOT NULL` | — | Full localized H1 title |
| `short_title_en` / `short_title_bn` | `VARCHAR(80)` | `NOT NULL` | — | Card & breadcrumb label |
| `tagline_en` / `tagline_bn` | `VARCHAR(260)` | `NOT NULL` | — | Hero subheadline |
| `hook_en` / `hook_bn` | `VARCHAR(240)` | `NOT NULL` | — | Card summary |
| `description_en` / `description_bn` | `TEXT` | `NOT NULL` | — | Detailed service overview |
| `deliverables_json` | `JSONB` | `NOT NULL` | — | Array of `{ en: string, bn: string }` deliverables |
| `faqs_json` | `JSONB` | `NOT NULL` | — | Array of `{ q: {en,bn}, a: {en,bn} }` service FAQs |
| `hero_image_url` | `TEXT` | `NULL` | — | CDN image URL |
| `gradient_class` | `VARCHAR(120)` | `NOT NULL` | — | Fallback hero gradient |
| `sort_order` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | `idx_services_sort` | Display ordering |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | — | Publication toggle |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Last CMS update |

---

### 2.4 `venues` (`Venue`)

Curated directory of 48+ venues across 22 Dhaka areas, Cox's Bazar, and the Sundarbans.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Venue ID |
| `slug` | `VARCHAR(80)` | `NOT NULL`, `UNIQUE` | UK | Stable slug (e.g., `intercontinental`, `iccb`, `sayeman`) |
| `name` | `VARCHAR(180)` | `NOT NULL` | `GIN (pg_trgm)` | Venue display name |
| `area` | `VARCHAR(80)` | `NOT NULL` | `idx_venues_area_active` | Neighborhood / region (e.g., `Banani`, `Gulshan`, `Cox's Bazar`) |
| `venue_type` | `VARCHAR(64)` | `NOT NULL` | — | Category (`5-Star Hotel`, `Convention Hall`, `Beach Resort`, `Cruise Ship`, etc.) |
| `capacity_min` | `INTEGER` | `NOT NULL`, `DEFAULT 50` | — | Minimum practical guest count |
| `capacity_max` | `INTEGER` | `NOT NULL`, `DEFAULT 1000` | — | Maximum guest capacity |
| `capacity_label` | `VARCHAR(32)` | `NOT NULL` | — | UI label (e.g., `1,200+`, `40–100`) |
| `map_url` | `TEXT` | `NOT NULL` | — | Verified Google Maps URL |
| `google_place_id` | `VARCHAR(128)` | `NULL` | — | Phase 2 Google Places identifier |
| `latitude` / `longitude` | `DOUBLE PRECISION` | `NULL` | — | Optional map coordinates |
| `is_partner` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | — | Preferred partner badge for coordinators |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | `idx_venues_area_active` | Directory visibility |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Last update |

---

### 2.5 `gallery_items` (`GalleryItem`)

Portfolio items rendered in `#gallery` with 8-category client/server filtering.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Gallery item ID |
| `slug` | `VARCHAR(80)` | `NOT NULL`, `UNIQUE` | UK | Stable slug (`g1`..`gN`) |
| `title_en` / `title_bn` | `VARCHAR(160)` | `NOT NULL` | — | Localized caption title |
| `subtitle_en` / `subtitle_bn` | `VARCHAR(160)` | `NOT NULL` | — | Location & guest count subtitle (e.g., `Banani · 700 guests`) |
| `category` | `VARCHAR(64)` | `NOT NULL` | `idx_gallery_cat` | Matches `GALLERY_CATEGORIES` (`Weddings`, `Corporate Events`, etc.) |
| `image_url` | `TEXT` | `NULL` | — | Cloudinary/R2 asset URL |
| `blur_data_url` | `TEXT` | `NULL` | — | Base64 LQIP placeholder |
| `gradient_class` | `VARCHAR(120)` | `NOT NULL` | — | Fallback gradient |
| `is_featured` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | — | Homepage inclusion flag |
| `sort_order` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | `idx_gallery_sort` | Display order |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | — | Upload timestamp |

---

### 2.6 `enquiries` (`Enquiry`)

Captures every lead submitted through `#planner` → `EnquiryModal` or direct contact modal.

| Column | PostgreSQL Type | Constraints / Default | Index | PII? | Description |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | No | Enquiry ID |
| `reference_code` | `VARCHAR(24)` | `NOT NULL`, `UNIQUE` | UK | No | Human-readable code (`OEM-2026-0001`) |
| `user_id` | `TEXT` | `FK -> users(id) ON DELETE SET NULL` | `idx_enq_user_created` | No | Linked client account (nullable for guest leads) |
| `assigned_to_id` | `TEXT` | `FK -> users(id) ON DELETE SET NULL` | `idx_enq_assigned_status` | No | Assigned `COORDINATOR` / `ADMIN` |
| `occasion_id` | `TEXT` | `FK -> occasions(id) ON DELETE SET NULL` | — | No | Selected occasion FK |
| `occasion_label` | `VARCHAR(120)` | `NOT NULL` | — | No | Snapshot of selected occasion name |
| `preferred_venue_id` | `TEXT` | `FK -> venues(id) ON DELETE SET NULL` | — | No | Selected curated venue (non-binding preference) |
| `venue_mode` | `VenueSelectionMode` | `NOT NULL`, `DEFAULT 'RECOMMEND'` | — | No | `RECOMMEND`, `CURATED`, `OWN_VENUE`, `UNLISTED` |
| `preferred_area` | `VARCHAR(80)` | `NULL` | — | No | Selected neighborhood/city |
| `custom_venue_note` | `VARCHAR(240)` | `NULL` | — | No | Client's custom venue description |
| `contact_name` | `VARCHAR(120)` | `NOT NULL` | — | Yes | Requester name |
| `contact_phone` | `VARCHAR(32)` | `NOT NULL` | — | Yes | Phone or WhatsApp number |
| `contact_email` | `VARCHAR(255)` | `NULL` | `idx_enq_email` | Yes | Optional contact email |
| `event_date` | `DATE` | `NULL` | `idx_enq_event_date` | No | Target event date |
| `expected_guests` | `INTEGER` | `NOT NULL`, `CHECK (expected_guests BETWEEN 1 AND 100000)` | — | No | Planned headcount |
| `budget_bdt` | `INTEGER` | `NULL`, `CHECK (budget_bdt >= 0)` | — | No | Client indicative budget in BDT |
| `needs_transport` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | — | No | Planner transportation add-on checkbox |
| `needs_accommodation` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | — | No | Planner accommodation add-on checkbox |
| `message` | `TEXT` | `NULL` | — | Yes | Free-text brief, decor & menu notes |
| `locale` | `VARCHAR(5)` | `NOT NULL`, `DEFAULT 'en'` | — | No | Locale active at submission time |
| `utm_source` / `utm_campaign` | `VARCHAR(80)` | `NULL` | — | No | Attribution metadata |
| `status` | `EnquiryStatus` | `NOT NULL`, `DEFAULT 'NEW'` | `idx_enq_status_created` | No | Lead triage status |
| `internal_notes` | `TEXT` | `NULL` | — | No | Staff-only CRM notes |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `idx_enq_status_created` | No | Audit timestamps |

---

### 2.7 `quotations` (`Quotation`) & 2.8 `quotation_items` (`QuotationItem`)

#### `quotations`

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Quotation version ID |
| `quote_number` | `VARCHAR(24)` | `NOT NULL` | `uk_quote_num_ver` | Commercial quote code (`QT-2026-0001`) |
| `version` | `INTEGER` | `NOT NULL`, `DEFAULT 1` | `uk_quote_num_ver` | Immutable revision number (`1`, `2`, …) |
| `enquiry_id` | `TEXT` | `NOT NULL`, `FK -> enquiries(id)` | `idx_quotes_enquiry` | Source enquiry |
| `created_by_id` | `TEXT` | `NOT NULL`, `FK -> users(id)` | — | Coordinator/Admin author |
| `guest_count` | `INTEGER` | `NOT NULL` | — | Quoted guest count |
| `subtotal_bdt` | `INTEGER` | `NOT NULL` | — | Sum of mandatory line totals |
| `discount_type` | `DiscountType` | `NOT NULL`, `DEFAULT 'NONE'` | — | Discount calculation mode |
| `discount_value` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Input discount parameter |
| `discount_bdt` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Computed BDT discount |
| `service_charge_rate_pct` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Agency fee percentage |
| `service_charge_bdt` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Computed service charge |
| `vat_rate_pct` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | VAT percentage |
| `vat_bdt` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Computed VAT in BDT |
| `grand_total_bdt` | `INTEGER` | `NOT NULL` | — | Total payable in BDT |
| `advance_required_pct` | `INTEGER` | `NOT NULL`, `DEFAULT 30` | — | Required advance % |
| `advance_required_bdt` | `INTEGER` | `NOT NULL` | — | Advance amount to confirm booking |
| `status` | `QuotationStatus` | `NOT NULL`, `DEFAULT 'DRAFT'` | `idx_quotes_status_valid` | Lifecycle state |
| `valid_until` | `TIMESTAMPTZ` | `NOT NULL` | `idx_quotes_status_valid` | Expiry date (default +14 days) |
| `terms_notes` | `TEXT` | `NULL` | — | Custom payment & cancellation notes |
| `client_feedback` | `TEXT` | `NULL` | — | Client revision request comment |
| `pdf_storage_key` | `TEXT` | `NULL` | — | Private R2 object key |
| `sent_at` / `approved_at` | `TIMESTAMPTZ` | `NULL` | — | Commercial milestone timestamps |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Record timestamps |

#### `quotation_items`

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Line item ID |
| `quotation_id` | `TEXT` | `NOT NULL`, `FK -> quotations(id) ON DELETE CASCADE` | `idx_qitems_quote` | Parent quotation |
| `category` | `QuoteCategory` | `NOT NULL` | — | Item grouping |
| `title_en` / `title_bn` | `VARCHAR(180)` | `NOT NULL` / `NULL` | — | Bilingual item label |
| `description` | `TEXT` | `NULL` | — | Scope details (e.g., flower types, menu dishes) |
| `pricing_unit` | `PricingUnit` | `NOT NULL`, `DEFAULT 'FIXED'` | — | `FIXED`, `PER_GUEST`, `PER_DAY` |
| `quantity` | `INTEGER` | `NOT NULL`, `CHECK (quantity > 0)` | — | Units or guest count |
| `unit_price_bdt` | `INTEGER` | `NOT NULL`, `CHECK (unit_price_bdt >= 0)` | — | Price per unit in BDT |
| `line_total_bdt` | `INTEGER` | `NOT NULL` | — | Computed `quantity * unit_price_bdt` |
| `is_optional` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | — | Optional add-on excluded from mandatory subtotal |
| `sort_order` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Display order in PDF |

---

### 2.9 `bookings` (`Booking`)

Created automatically when a client approves a quotation; confirmed upon verified advance payment.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Booking ID |
| `booking_code` | `VARCHAR(24)` | `NOT NULL`, `UNIQUE` | UK | Reference (`BK-2026-0001`) |
| `quotation_id` | `TEXT` | `NOT NULL`, `UNIQUE`, `FK -> quotations(id)` | UK | Approved commercial quote |
| `user_id` | `TEXT` | `NOT NULL`, `FK -> users(id)` | `idx_bookings_user` | Client account owner |
| `venue_id` | `TEXT` | `NULL`, `FK -> venues(id)` | — | Confirmed catalog venue (if curated) |
| `venue_address_note` | `TEXT` | `NULL` | — | Custom venue address if BYO |
| `event_date` | `DATE` | `NOT NULL` | `idx_bookings_date_status` | Confirmed event date |
| `event_time_slot` | `VARCHAR(64)` | `NULL` | — | e.g., `Evening (6:00 PM – 11:30 PM)` |
| `confirmed_guests` | `INTEGER` | `NOT NULL` | — | Contracted headcount |
| `total_amount_bdt` | `INTEGER` | `NOT NULL` | — | Locked contract total from quotation |
| `advance_required_bdt` | `INTEGER` | `NOT NULL` | — | Advance threshold for confirmation |
| `total_paid_bdt` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | Aggregated verified payments |
| `status` | `BookingStatus` | `NOT NULL`, `DEFAULT 'PENDING_ADVANCE'` | `idx_bookings_date_status` | Operational state |
| `confirmed_at` | `TIMESTAMPTZ` | `NULL` | — | Timestamp when advance verified |
| `cancelled_at` / `cancel_reason` | `TIMESTAMPTZ` / `TEXT` | `NULL` | — | Cancellation tracking (30-day policy) |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Record timestamps |

---

### 2.10 `payments` (`Payment`)

Unified ledger supporting Phase 1 offline bank/office advance payments and Phase 2 SSLCommerz/bKash/Nagad transactions.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Payment record ID |
| `booking_id` | `TEXT` | `NOT NULL`, `FK -> bookings(id)` | `idx_payments_booking` | Parent booking |
| `verified_by_id` | `TEXT` | `NULL`, `FK -> users(id)` | — | Admin who verified offline payment |
| `amount_bdt` | `INTEGER` | `NOT NULL`, `CHECK (amount_bdt > 0)` | — | Payment amount in BDT |
| `payment_type` | `PaymentType` | `NOT NULL` | — | `ADVANCE`, `INSTALLMENT`, `FINAL_BALANCE`, `REFUND` |
| `method` | `PaymentMethod` | `NOT NULL` | — | `BANK_TRANSFER`, `OFFICE_CASH`, `SSLCOMMERZ`, `BKASH`, `NAGAD` |
| `status` | `PaymentStatus` | `NOT NULL` | `idx_payments_status` | Verification / settlement state |
| `reference_no` | `VARCHAR(100)` | `NULL` | — | Bank deposit slip / cheque / receipt number |
| `gateway_txn_id` | `VARCHAR(128)` | `NULL`, `UNIQUE` | UK | Idempotency key for Phase 2 gateway callbacks |
| `gateway_payload_json` | `JSONB` | `NULL` | — | Sanitized gateway verification response (never stores PAN/CVV) |
| `proof_storage_key` | `TEXT` | `NULL` | — | Private R2 key of uploaded deposit slip |
| `receipt_pdf_key` | `TEXT` | `NULL` | — | Generated BDT payment receipt PDF key |
| `notes` | `TEXT` | `NULL` | — | Verification or rejection remarks |
| `paid_at` / `verified_at` | `TIMESTAMPTZ` | `NULL` | — | Settlement timestamps |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | — | Creation timestamp |

---

### 2.11 `guests` (`Guest` — Client Portal RSVP & Seating)

| Column | PostgreSQL Type | Constraints / Default | Index | PII? | Description |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | No | Guest record ID |
| `booking_id` | `TEXT` | `NOT NULL`, `FK -> bookings(id) ON DELETE CASCADE` | `idx_guests_booking_rsvp` | No | Parent event booking |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | — | Yes | Guest full name |
| `phone` | `VARCHAR(32)` | `NULL` | — | Yes | Phone number |
| `email` | `VARCHAR(255)` | `NULL` | — | Yes | Email address |
| `whatsapp_number` | `VARCHAR(32)` | `NULL` | — | Yes | WhatsApp contact for invite link |
| `rsvp_status` | `RsvpStatus` | `NOT NULL`, `DEFAULT 'PENDING'` | `idx_guests_booking_rsvp` | No | `PENDING`, `ATTENDING`, `DECLINED`, `MAYBE` |
| `plus_ones` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | — | No | Accompanying family members |
| `table_number` | `VARCHAR(32)` | `NULL` | `idx_guests_table` | No | Assigned seating table/zone |
| `dietary_notes` | `VARCHAR(240)` | `NULL` | — | Yes | Vegetarian, diabetic, nut allergy, etc. |
| `rsvp_token` | `VARCHAR(64)` | `NOT NULL`, `UNIQUE` | UK | No | High-entropy token for public guest RSVP self-response |
| `checked_in_at` | `TIMESTAMPTZ` | `NULL` | — | No | On-day arrival check-in timestamp |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | No | Audit timestamps |

---

### 2.12 `vendor_applications` (`VendorApplication`)

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Application ID |
| `business_name` | `VARCHAR(160)` | `NOT NULL` | — | Vendor legal/trade name |
| `contact_person` | `VARCHAR(120)` | `NOT NULL` | — | Primary point of contact |
| `phone` / `email` | `VARCHAR(32)` / `VARCHAR(255)` | `NOT NULL` | `idx_vendor_email` | Business contact details |
| `service_category` | `VendorCategory` | `NOT NULL` | `idx_vendor_cat_status` | Specialty category |
| `coverage_areas` | `VARCHAR(240)` | `NOT NULL` | — | e.g., `Dhaka Metro, Gazipur, Cox's Bazar` |
| `portfolio_url` | `TEXT` | `NULL` | — | Website / Facebook / Instagram link |
| `document_storage_key` | `TEXT` | `NULL` | — | Private R2 key for rate card / trade license PDF |
| `notes` | `TEXT` | `NULL` | — | Vendor pitch & capacity notes |
| `status` | `VendorStatus` | `NOT NULL`, `DEFAULT 'SUBMITTED'` | `idx_vendor_cat_status` | Review status |
| `reviewed_by_id` | `TEXT` | `NULL`, `FK -> users(id)` | — | Admin reviewer |
| `review_notes` | `TEXT` | `NULL` | — | Internal approval/rejection notes |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Timestamps |

---

### 2.13 `newsletter_subscribers` (`NewsletterSubscriber`)

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Subscriber ID |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | UK | Normalized email |
| `locale` | `VARCHAR(5)` | `NOT NULL`, `DEFAULT 'en'` | — | Preferred newsletter language |
| `status` | `NewsletterStatus` | `NOT NULL`, `DEFAULT 'PENDING_CONFIRM'` | `idx_news_status` | Double opt-in status |
| `verify_token` | `VARCHAR(64)` | `NULL`, `UNIQUE` | UK | Single-use confirmation token |
| `unsubscribe_token` | `VARCHAR(64)` | `NOT NULL`, `UNIQUE` | UK | One-click RFC 8058 unsubscribe token |
| `confirmed_at` / `unsubscribed_at` | `TIMESTAMPTZ` | `NULL` | — | Consent audit timestamps |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | — | Initial opt-in timestamp |

---

### 2.14 `audit_logs` (`AuditLog`)

Append-only security and business compliance ledger.

| Column | PostgreSQL Type | Constraints / Default | Index | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PK`, CUID2 | PK | Audit record ID |
| `actor_id` | `TEXT` | `NULL`, `FK -> users(id) ON DELETE SET NULL` | `idx_audit_actor` | Acting user (`NULL` for system/webhook) |
| `action` | `VARCHAR(80)` | `NOT NULL` | `idx_audit_action` | Dotted action code (e.g., `payment.verified`, `quotation.approved`, `user.role_changed`) |
| `entity_type` | `VARCHAR(64)` | `NOT NULL` | `idx_audit_entity` | Model name (`Enquiry`, `Quotation`, `Booking`, `Payment`, `Venue`) |
| `entity_id` | `TEXT` | `NOT NULL` | `idx_audit_entity` | Target record ID |
| `before_json` | `JSONB` | `NULL` | — | Pre-change redacted snapshot |
| `after_json` | `JSONB` | `NULL` | — | Post-change redacted snapshot |
| `ip_address` | `VARCHAR(64)` | `NULL` | — | Client IP (anonymized/retained per privacy policy) |
| `user_agent` | `VARCHAR(300)` | `NULL` | — | Truncated HTTP User-Agent |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | `idx_audit_entity` | Immutable event timestamp |
