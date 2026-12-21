# Use Case Document — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-12` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Business Analyst & System Architect, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. System Actors

| Actor ID | Actor Name | Description |
| --- | --- | --- |
| **ACT-01** | **Public Visitor (Unauthenticated)** | Any prospective customer browsing `ontorevents.com` in English or Bengali, designing an event in `#planner`, and submitting enquiries or newsletter opt-ins. |
| **ACT-02** | **Registered Client (`/my`)** | Authenticated customer managing event plans, approving itemised BDT quotations, uploading reference files, messaging coordinators, and tracking guest RSVPs. |
| **ACT-03** | **Event Coordinator (`/admin`)** | Ontor Banani staff member triaging enquiries, checking venue availability, issuing versioned BDT quotations, and communicating with clients. |
| **ACT-04** | **Operations Admin (`/admin`)** | Senior Ontor administrator with full privileges: verifying offline advance payments, confirming bookings, managing staff RBAC, and overseeing CMS content. |
| **ACT-05** | **Content Editor (`/admin`)** | Ontor marketing/content staff managing bilingual Venues, Gallery items, Services, and FAQs. |
| **ACT-06** | **External Services (System Actor)** | Resend Email API, Cloudflare R2/Cloudinary Media CDN, and (Phase 2) SSLCommerz/bKash/Nagad Payment Gateways. |

---

## 2. Use Case Overview Diagram

```mermaid
flowchart LR
  V["ACT-01: Public Visitor"] --> UC01["UC-01: Design Event & Submit Enquiry"]
  V --> UC02["UC-02: Filter Venues & BYO Fallback"]
  V --> UC03["UC-03: Browse Services, Gallery & Toggle EN/BN"]
  V --> UC04["UC-04: Newsletter Double Opt-In"]

  C["ACT-02: Registered Client"] --> UC05["UC-05: Register / Login & Link Enquiries"]
  C --> UC06["UC-06: Review & Approve BDT Quotation"]
  C --> UC07["UC-07: Manage Guest List, RSVPs & Files"]

  CO["ACT-03: Event Coordinator"] --> UC08["UC-08: Triage Enquiry & Build BDT Quote"]
  AD["ACT-04: Operations Admin"] --> UC09["UC-09: Verify Advance Payment & Confirm Booking"]
  ED["ACT-05: Content Editor"] --> UC10["UC-10: Manage Bilingual Venues & Gallery CMS"]
```

---

## 3. Detailed Use Case Specifications (`UC-01` – `UC-10`)

### `UC-01`: Design Event in Studio (`#planner`) & Submit Free Quote Enquiry
* **Primary Actor:** `ACT-01` (Public Visitor) | **Supporting Actor:** `ACT-06` (Resend)
* **Preconditions:** Visitor is on homepage (`/`) in either `en` or `bn` locale.
* **Main Success Flow:**
  1. Visitor selects an occasion from 18 options (or arrives via clicking an Occasion Card in `#events`).
  2. Visitor enters expected guest count (`1–100,000`, default `300`).
  3. Visitor optionally chooses a preferred venue (see `UC-02`) and toggles `Transportation` and/or `Accommodation`.
  4. Visitor clicks `Send My Plan & Get a Free Quote`.
  5. System opens the Enquiry Modal pre-filled with occasion, guests, venue intent, and add-ons.
  6. Visitor enters `Name`, `Phone/WhatsApp`, optional `Email`, `Event date`, `Budget (BDT)`, and `Message`, then clicks `Send enquiry`.
  7. System validates input via Zod, verifies rate limit and honeypot, saves `Enquiry` (`status=NEW`, code `OEM-YYYY-NNNN`) in PostgreSQL, and sends localized confirmation email + Banani ops alert via Resend.
  8. System displays confirmation screen with reference code and `Continue in my account` CTA.
* **Alternate / Exception Flows:**
  * *A1 (Validation Error):* Missing name/phone, invalid phone format, or past date → inline localized errors shown; form state retained.
  * *A2 (Rate Limit Exceeded):* >10 submissions/min/IP → HTTP `429` friendly message suggesting direct WhatsApp/phone contact.
  * *A3 (Email Service Transient Failure):* Enquiry still commits to PostgreSQL; failed email job queued for retry and flagged in logs so zero leads are lost.
* **Postconditions:** Structured enquiry persisted in DB; Banani team alerted.

---

### `UC-02`: Search Curated Venues or Choose Venue Fallback
* **Primary Actor:** `ACT-01` (Public Visitor)
* **Preconditions:** Visitor is interacting with `#planner`.
* **Main Success Flow:**
  1. Visitor expands `Preferred venue` accordion (default: *"Please recommend a venue"*).
  2. Visitor selects a neighborhood from the 25-option `Preferred area` dropdown (e.g., `Gulshan`, `Cantonment`, `Cox's Bazar`) and/or types keywords into `Search venues`.
  3. System filters active curated venues in real time, displaying name, area, type, capacity, `View on Google Maps`, and `Choose this venue`.
  4. Visitor optionally opens Google Maps in a new tab to verify location.
  5. Visitor clicks `Choose this venue`; system stores `venueMode=CURATED` and `venueId`.
* **Alternate Flows:**
  * *A1 (Own Venue):* Visitor clicks *"I have my own venue"* → `venueMode=OWN_VENUE`; optional address/notes field captured.
  * *A2 (Unlisted Venue/Area):* Visitor clicks *"Venue or area not listed?"* or selects `My area is not listed` → `venueMode=UNLISTED`; free-text input captured.
  * *A3 (Zero Search Matches):* System shows localized empty state with one-click buttons for *Unlisted* or *Recommend*.
* **Postconditions:** Non-binding venue intent attached to the user's event draft.

---

### `UC-03`: Switch Bilingual Locale (`en`/`bn`) & Explore Services / Gallery
* **Primary Actor:** `ACT-01` (Public Visitor)
* **Preconditions:** Any public route loaded.
* **Main Success Flow:**
  1. Visitor clicks `বাংলা` (or `English`) in the utility bar.
  2. System sets `oem_locale` cookie, updates `<html lang>`, and re-renders page copy in chosen language without resetting `#planner` draft state.
  3. Visitor navigates to `/services/[slug]` (e.g., `/services/wedding-event-management`) to review deliverables and 3 FAQs, or filters `#gallery` across 8 categories and opens the lightbox.
  4. Visitor clicks `Get a Free Quote` or `Plan a similar event` to enter the pre-filled Enquiry Modal.
* **Alternate Flow:**
  * *A1 (Invalid Service Slug):* System renders localized `404` page with link back to `/services` and `#planner`.
* **Postconditions:** Locale preference persists across all pages and subsequent visits.

---

### `UC-04`: Subscribe to Newsletter (Double Opt-In)
* **Primary Actor:** `ACT-01` (Public Visitor) | **Supporting Actor:** `ACT-06` (Resend)
* **Preconditions:** Visitor is in website footer or Enquiry Modal.
* **Main Success Flow:**
  1. Visitor enters valid email address and submits.
  2. System stores subscriber (`status=PENDING`) with a hashed single-use token (24h TTL) and emails confirmation link via Resend.
  3. Visitor clicks verification link (`GET /api/newsletter/verify?token=...`).
  4. System updates status to `CONFIRMED` and displays confirmation screen with unsubscribe info.
* **Alternate Flow:**
  * *A1 (Already Confirmed):* System responds politely without duplicating records or leaking sensitive state.
  * *A2 (Expired Token):* System offers a one-click `Resend verification email` button.
* **Postconditions:** Verified consent-backed subscriber stored.

---

### `UC-05`: Register / Sign In to Client Portal (`/my`) & Auto-Link Enquiries
* **Primary Actor:** `ACT-02` (Registered Client)
* **Preconditions:** User navigates to `/my` or clicks `Continue in my account` after enquiry submission.
* **Main Success Flow:**
  1. User completes registration (`Name`, `Email`, `Phone`, `Password` ≥ 8 chars) or logs in with existing credentials.
  2. System hashes password (bcrypt/Argon2), creates `User` (`role=CLIENT`), verifies email, and establishes an Auth.js HTTP-only session cookie.
  3. System queries unlinked `Enquiry` records matching the verified email and associates them to `user.id`.
  4. System redirects user to `/my` showing their event timeline and status cards.
* **Alternate Flow:**
  * *A1 (Forgot Password):* User requests reset link → receives 30-minute single-use token via Resend → sets new password.
  * *A2 (Invalid Credentials):* Generic error returned (`Invalid email or password`); rate limit enforced after 5 failed attempts.
* **Postconditions:** Authenticated client session active with linked event records.

---

### `UC-06`: Review, Revise, or Approve Itemised BDT Quotation
* **Primary Actor:** `ACT-02` (Registered Client) | **Supporting Actor:** `ACT-03` (Coordinator), `ACT-06` (Resend)
* **Preconditions:** Client is authenticated in `/my` and a coordinator has published at least one quotation (`status=SENT`).
* **Main Success Flow:**
  1. Client opens `/my/events/[id]/quotes` and reviews itemised BDT line items, grand total, expiry date, and required advance amount.
  2. Client downloads PDF copy if sharing with family or corporate finance.
  3. Client clicks `Approve Quotation` and confirms non-reservation & 30-day cancellation terms checkbox.
  4. System validates quotation is not expired, updates quotation & event status to `APPROVED`, logs audit entry, emails Banani operations, and reveals verified Phase 1 bank transfer / Banani office advance instructions (or Phase 2 online gateway button).
* **Alternate Flows:**
  * *A1 (Request Revision):* Client enters revision notes (e.g., *"Swap live pitha counter for kebab station"*); system notifies coordinator and returns enquiry to `REVIEWING` for `v2`.
  * *A2 (Expired Quotation):* System disables approval and prompts client to click `Request Refreshed Quote`.
* **Postconditions:** Written digital approval captured; event awaits advance payment verification.

---

### `UC-07`: Manage Guest List, Table Plan, Menu Notes & Files in `/my`
* **Primary Actor:** `ACT-02` (Registered Client) | **Supporting Actor:** `ACT-06` (Media CDN)
* **Preconditions:** Client is authenticated and owns the target event.
* **Main Success Flow:**
  1. Client opens `/my/events/[id]/guests` and adds/edits guest records (`Name`, `Phone`, `WhatsApp`, `RSVP`, `Party Size`, `Table #`, `Arrival Status`).
  2. System persists updates and recalculates live headcount totals (`Confirmed` vs. `Quoted Guest Count` warning if confirmed exceeds quoted).
  3. Client exports guest manifest as UTF-8 CSV or uploads stage reference images (≤ 10MB) under `/files`.
* **Alternate Flow:**
  * *A1 (Headcount Exceeds Quote):* System displays non-blocking advisory banner suggesting coordinator notification for catering adjustment.
* **Postconditions:** Updated guest list and event files visible to both client and assigned coordinator.

---

### `UC-08`: Triage Enquiry & Build Itemised BDT Quotation (`/admin`)
* **Primary Actor:** `ACT-03` (Event Coordinator) | **Supporting Actor:** `ACT-06` (Resend)
* **Preconditions:** Coordinator authenticated with `COORDINATOR` or `ADMIN` role.
* **Main Success Flow:**
  1. Coordinator opens `/admin/enquiries`, filters `NEW` leads (prioritizing `>24h SLA` items), and assigns enquiry to self (`status=REVIEWING`).
  2. Coordinator verifies offline venue availability and catering rates with partners.
  3. Coordinator opens Quotation Builder, adds itemised BDT line items (Venue, Decor, Catering, AV, Transport, Accommodation, Coordination Fee), sets validity expiry date and required advance %, and previews PDF.
  4. Coordinator clicks `Publish to Client`.
  5. System versions the quote (`v1`), saves server-verified totals, transitions enquiry to `QUOTED`, and dispatches Resend notification with `/my` deep-link.
* **Alternate Flow:**
  * *A1 (Revision Needed):* Coordinator clicks `Create Revision (v2)`, cloning `v1` line items while archiving `v1` as `SUPERSEDED`.
* **Postconditions:** Auditable, immutable versioned BDT quote delivered to client.

---

### `UC-09`: Record Verified Offline Advance Payment & Confirm Booking
* **Primary Actor:** `ACT-04` (Operations Admin) | **Supporting Actor:** `ACT-06` (Media CDN, Resend)
* **Preconditions:** Event is in `APPROVED` status; client has completed bank transfer or Banani office advance payment.
* **Main Success Flow:**
  1. Admin opens `/admin/payments` and selects the approved event.
  2. Admin enters BDT amount received, payment method (`BANK_TRANSFER`, `OFFICE_CASH`, `CHEQUE`), transaction reference, date, and uploads bank slip / office receipt scan.
  3. Admin clicks `Verify & Confirm Booking`.
  4. System creates `PaymentRecord` (`status=VERIFIED`), writes `AuditLog`, recalculates remaining balance, sets event status to `CONFIRMED`, and emails confirmation + digital receipt to client.
* **Alternate Flow:**
  * *A1 (Partial Advance Received):* System logs payment as `PARTIAL` and keeps booking in `APPROVED` until required threshold is met (unless Admin explicitly approves custom waiver with mandatory reason note).
* **Postconditions:** Booking officially confirmed with verifiable financial audit trail.

---

### `UC-10`: Manage Curated Venues, Services & Gallery via Bilingual CMS
* **Primary Actor:** `ACT-05` (Content Editor) or `ACT-04` (Operations Admin)
* **Preconditions:** Staff authenticated with `EDITOR` or `ADMIN` role.
* **Main Success Flow:**
  1. Editor navigates to `/admin/venues` or `/admin/gallery`.
  2. Editor creates or edits a record, supplying required `en` and `bn` text fields, category/area metadata, and optimized image upload to CDN.
  3. Editor clicks `Save & Publish`.
  4. System validates bilingual completeness, writes to PostgreSQL, records `AuditLog`, and invokes Next.js `revalidatePath` so public site updates immediately.
* **Alternate Flow:**
  * *A1 (Missing Bengali Field):* Form blocks save and highlights missing `bn` input.
  * *A2 (Deactivating Venue):* Editor toggles `isActive=false`; venue disappears from `#planner` search while remaining intact on historical enquiries/bookings.
* **Postconditions:** Live public catalog updated without code deployment.
