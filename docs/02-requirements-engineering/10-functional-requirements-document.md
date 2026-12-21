# Functional Requirements Document (FRD) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-10` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Business Analyst & Lead Full-Stack Engineer, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Purpose

This Functional Requirements Document (FRD) translates the SRS (`OEM-DOC-09`) into detailed, screen-by-screen and module-by-module functional behavior, field validations, state transitions, and edge-case rules across all **8 core functional modules** of the Ontor Event Management platform.

---

## 2. Module 1: Event Design Studio (`#planner`)

### 2.1 Functional Behavior
* **Layout:** Two-column desktop section (Left: bilingual intro copy + banquet hall visual + non-reservation reassurance; Right: elevated white card `#ffffff` with `#e0ded8` border). Stacks vertically on mobile (`<1024px`).
* **Occasion Selector:** Dropdown populated with all **18 occasions** grouped by category (`Social & Milestones`, `Corporate & Institutional`, `Cultural, Campus & Sports`, `Travel & Bespoke`). Clicking any Occasion Card in `#events` smoothly scrolls to `#planner` and sets this dropdown value.
* **Expected Guest Count:** Numeric input (`type="number"`, `min=1`, `max=100000`, default `300`). Quick-select helper chips optional (`50`, `150`, `300`, `600`, `1000+`). Values outside `1–100000` show inline validation error in active locale.
* **Add-On Toggles:** Two checkboxes with localized labels:
  * `Transportation` (AC coaches, microbuses, guest airport transfers)
  * `Accommodation` (Hotel room blocks in Dhaka, Cox's Bazar resorts, or vessel cabins)
* **Primary Action (`Send My Plan & Get a Free Quote`):** Serializes the current planner state (`occasionId`, `guestCount`, `venueMode`, `selectedVenueId`, `customVenueArea`, `customVenueName`, `needsTransport`, `needsAccommodation`) and opens the **Enquiry Modal** pre-populated with a visible read-only summary chip of the user's design.

---

## 3. Module 2: Curated Venue Directory (Inside `#planner`)

### 3.1 Functional Behavior
* **Collapsible Accordion:** Defaults to collapsed showing current selection badge: *"Please recommend a venue"* (or selected venue name).
* **Area Filter Dropdown (25 Options):**
  * 22 Dhaka areas: `Banani`, `Gulshan`, `Baridhara`, `Uttara`, `Dhanmondi`, `Mirpur`, `Bashundhara R/A`, `Purbachal`, `Bailey Road`, `Shahbagh`, `Karwan Bazar`, `Motijheel`, `Niketon`, `Mohakhali`, `Agargaon`, `Mohammadpur`, `Wari`, `Lalmatia`, `Khilgaon`, `Cantonment`, `Keraniganj`, `Narayanganj`.
  * Destination areas: `Cox's Bazar`, `Sundarbans, Khulna`.
  * Fallback option: `My area is not listed`.
* **Live Venue Search:** Debounced (`150ms`) client/API search filtering active venues (initial 19 seeded venues scaling to 48+ via Admin CMS) by venue name, neighborhood area, or venue type (`5-Star Hotel`, `Boutique Hotel`, `Convention Hall`, `Exhibition Center`, `Club Hall`, `Private Club`, `Beach Resort`, `Cruise Ship`).
* **Venue Result Card:** Displays Venue Name, Area tag, Venue Type, Capacity badge (e.g., `1,200+`, `5,000+`, `40–100`), `View on Google Maps` link (opens new tab), and `Choose this venue` button (toggles active gold/navy highlight and collapses or confirms selection).
* **Explicit Fallback Actions:**
  1. **Please recommend a venue:** Resets `venueMode = "RECOMMEND"` (clears specific venue).
  2. **Venue or area not listed?:** Sets `venueMode = "UNLISTED"` and reveals a text input for preferred area/venue name.
  3. **I have my own venue:** Sets `venueMode = "OWN_VENUE"` and reveals an optional text input for home/rooftop/club location notes.
* **Empty Search State:** If live search returns 0 venues, displays localized empty message with one-click shortcuts to *"Venue or area not listed?"* and *"Please recommend a venue"*.

---

## 4. Module 3: Event Enquiry Modal & Itemised BDT Quotation Flow

### 4.1 Enquiry Modal Field Specification

| Field | Input Type | Required | Validation Rule |
| --- | --- | :---: | --- |
| `name` | Text | Yes | Min 2 chars, max 120 chars, trimmed |
| `phoneOrWhatsapp` | Tel | Yes | Valid Bangladesh (`+8801XXXXXXXXX`, `01XXXXXXXXX`) or international E.164 phone (`7–20` digits) |
| `email` | Email | No (Recommended) | RFC 5322 valid email if provided; needed for email quote & `/my` auto-linking |
| `eventType` | Select (18 options) | Yes | Must match valid `Occasion.id`; pre-filled from `#planner` |
| `eventDate` | Date | No | If provided, must be `>= today` (BST timezone) |
| `guestCount` | Number | Yes | Integer `1–100,000`; pre-filled from `#planner` |
| `budgetBdt` | Number | No | Integer `>= 10000`, `step="1000"`, formatted helper showing BDT (`৳`) |
| `message` | Textarea | No | Max 2,000 chars |
| `newsletterOptIn` | Checkbox | No | Boolean; if `true` and `email` present, queues double opt-in |
| `_website` (Honeypot) | Hidden text | No | Must be empty; non-empty silently drops spam submission |

### 4.2 Submission & Post-Submit Experience
1. Disables submit button and shows localized loading spinner to prevent double submissions.
2. Persists `Enquiry` record in PostgreSQL with status `NEW` and reference code `OEM-YYYY-NNNN`.
3. Dispatches confirmation email to user (if email supplied) and internal ops alert to `contact@ontorevents.com`.
4. Replaces modal body with confirmation panel showing Reference Code, Banani office SLA (`Sat–Thu, 9:00 AM–6:00 PM`), WhatsApp shortcut, and **`Continue in my account`** button linking to `/my/register?ref=OEM-YYYY-NNNN`.

### 4.3 Quotation Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> NEW : Client submits Enquiry
  NEW --> REVIEWING : Coordinator opens / assigns
  REVIEWING --> QUOTED : Coordinator publishes Itemised BDT Quote
  QUOTED --> REVIEWING : Client requests revision (v2)
  QUOTED --> APPROVED : Client approves quote in /my
  QUOTED --> EXPIRED : Expiry date passed without approval
  APPROVED --> CONFIRMED : Admin verifies offline/online Advance Payment
  CONFIRMED --> COMPLETED : Event successfully executed
  NEW --> CANCELLED : Spam / Client withdraws
  REVIEWING --> CANCELLED : Client withdraws
  APPROVED --> CANCELLED : Cancelled prior to advance
  CONFIRMED --> CANCELLED : Cancellation policy (30-day rule) applied
```

---

## 5. Module 4: Bilingual UI (`en` / `bn`)

* **Locale Resolution Priority:** (1) Explicit URL query `?lang=en|bn` (updates cookie), (2) `oem_locale` cookie, (3) default `"en"`.
* **Instant Switching:** Clicking `বাংলা` or `English` in the top utility bar updates `oem_locale` cookie, toggles document `<html lang="bn">` or `<html lang="en">`, and re-renders all navigation labels, hero text, notice strip, 18 occasions, planner labels/options, 8 benefits, 8 services, gallery categories/captions, FAQs, modals, and footer copy without wiping unsaved `#planner` form selections.
* **Number & Currency Formatting:** BDT totals support clear localized formatting (`৳ 4,50,000` / `৪,৫০,০০০ টাকা`) using South Asian lakh/crore grouping (`en-IN` / `bn-BD` `Intl.NumberFormat`).
* **SEO Alternates:** Every public route emits `<link rel="alternate" hreflang="en" ...>` and `<link rel="alternate" hreflang="bn" ...>`.

---

## 6. Module 5: Services Hub & 8 Service Detail Pages

* **Hub Route (`/services`):** Displays hero introduction and 8 structured service cards with photo, localized title, hook, key deliverables preview, and `See details` link.
* **Detail Route (`/services/[slug]`):** Renders strictly for the 8 configured slugs (`event-planning`, `wedding-event-management`, `corporate-events`, `conferences-exhibitions`, `birthday-parties`, `event-decoration`, `catering`, `destination-events`):
  1. Breadcrumb: `Home / Services / [Service Title]`
  2. Header block: H1 Title, Tagline, Description, Primary CTA (`Get a Free Quote` → opens Enquiry Modal pre-selected with relevant occasion), Secondary CTA (`WhatsApp us` → pre-filled WhatsApp message mentioning that service).
  3. Trust strip reinforcing Banani office support and free itemised BDT quotations.
  4. **What's Included (Deliverables):** 4+ concrete localized bullet deliverables.
  5. **Service FAQs:** 3 expandable `<details>` Q&As tailored to the service.
  6. **Explore Related Services (Cross-Sell):** 3 cards linking to complementary services (e.g., Wedding page cross-sells Event Decoration, Catering, and Destination Events).
  7. Bottom teal (`#176b68`) CTA band.

---

## 7. Module 6: Filterable Photo Gallery (`#gallery`)

* **Category Filter Bar:** 8 pill buttons (`All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`) with active state (`aria-pressed="true"`, Navy `#10243a` fill with white text).
* **Grid Display:** Responsive 1-col (mobile), 2-col (tablet), 4-col (desktop) grid showing image, localized title, and localized subtitle (e.g., `Banani · 700 guests` / `বনানী · ৭০০ অতিথি`). Caption note: *"Photos of our own events."*
* **Lightbox Modal:** Clicking any gallery card opens an accessible modal displaying full-resolution photo, caption, category badge, Next/Previous keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`), and a `Plan a similar event` CTA that pre-selects the matching occasion in `#planner`.

---

## 8. Module 7: Client Portal (`/my`)

| Sub-Route | Functional Capabilities |
| --- | --- |
| `/my/login`, `/my/register`, `/my/forgot-password` | Auth.js email/password authentication, inline validation, bilingual toggle, automatic linkage of prior enquiries matching verified email. |
| `/my` (Dashboard) | Summary KPI cards (Active Enquiries, Pending Quotes, Confirmed Bookings, Confirmed Guests), list of client's events with live lifecycle badges. |
| `/my/events/[id]` (Event Detail) | Full view of submitted `#planner` choices, assigned coordinator contact, notice banner, menu/dietary preference form, and tabbed access to Quotations, Guests, Messages, and Files. |
| `/my/events/[id]/quotes` | Itemised BDT line-item table, version selector (`v1`, `v2`), expiry countdown, `Download PDF`, `Request Revision` comment box, and `Approve Quotation` button (revealing Bank Transfer / Banani Office advance instructions in Phase 1; SSLCommerz/bKash/Nagad button in Phase 2). |
| `/my/events/[id]/guests` | Full CRUD table for guests (`Name`, `Phone`, `Email`, `WhatsApp`, `RSVP Status`, `Party Size`, `Table #`, `Arrival Status`), live RSVP counters (`Confirmed / Pending / Declined`), search/filter, and `Export CSV`. |
| `/my/events/[id]/messages` & `files` | Chronological coordinator chat thread with unread badge; file gallery for uploading decor inspirations and downloading Ontor stage mockups / advance receipts (PDF/JPG/PNG/WebP, max 10MB). |

---

## 9. Module 8: Admin Operations Dashboard (`/admin`)

| Sub-Route | Authorized Roles | Functional Capabilities |
| --- | --- | --- |
| `/admin` (Overview) | `ADMIN`, `COORDINATOR`, `EDITOR` | KPI tiles (New Enquiries Today, Overdue >24h Unquoted, Active Quotes Value in BDT, Confirmed Upcoming Events), upcoming calendar list. |
| `/admin/enquiries` & `/admin/enquiries/[id]` | `ADMIN`, `COORDINATOR` | Filter by status, occasion, date range, assignee, search by ref/phone/name; assign coordinator; edit verified event date/venue notes; view internal activity & audit log; change status. |
| `/admin/quotations/new` & `[id]` | `ADMIN`, `COORDINATOR` | Interactive itemised BDT line-item builder (auto-calculating subtotals, optional VAT/discount, advance % required), set validity expiry date, clone/increment version (`v2`), generate branded PDF, click `Send to Client` (changes enquiry to `QUOTED` and triggers Resend email). |
| `/admin/payments` | `ADMIN`, `COORDINATOR` | View approved quotations awaiting advance; log offline payment (`BANK_TRANSFER`, `OFFICE_CASH`, `CHEQUE`, BDT amount, reference number, paid date, receipt scan upload); confirming required advance marks event `CONFIRMED` and emails receipt to client. |
| `/admin/venues` | `ADMIN`, `EDITOR` | Full CRUD for curated venue directory (name, 25-area enum, type, capacity text, Google Maps URL, active toggle) with instant cache revalidation. |
| `/admin/gallery`, `/admin/services`, `/admin/faqs` | `ADMIN`, `EDITOR` | Bilingual CMS forms requiring both `en` and `bn` text fields, CDN image uploader for gallery/services, drag/numeric sort order, publish/unpublish toggle. |
| `/admin/users` | `ADMIN` only | Manage staff accounts, assign/revoke roles (`ADMIN`, `COORDINATOR`, `EDITOR`), view audit trail. |
