# User Stories & Acceptance Criteria — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-11` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Product Owner & QA Lead, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Story Conventions

Each user story follows the standard format (*As a [persona], I want [action], so that [benefit]*) paired with testable **Given / When / Then** acceptance criteria mapped directly to Functional Requirements (`FR-01`–`FR-20`).

---

## 2. Epic 1: Bilingual Discovery & Homepage Experience

### `US-01`: Switch Between English and Bengali Seamlessly (`FR-01`)
* **Story:** As a wedding family member (`PER-01`), I want to toggle the entire website between English and Bengali (`বাংলা`) at any time so my parents can read event options and disclaimers comfortably.
* **Acceptance Criteria:**
  * **Given** I am viewing the homepage in English (`en`) and have selected `Weddings & Receptions` and `500` guests in `#planner`,
  * **When** I click `বাংলা` in the top utility bar,
  * **Then** the UI immediately updates all navigation links, hero text, notice strip, occasion cards, planner labels, benefits, services, gallery captions, and footer text to Bengali (`bn`), sets `<html lang="bn">`, stores `oem_locale=bn` in a cookie, and preserves my unsaved `#planner` selections.

### `US-02`: Explore 18 Occasion Categories and Jump Into Planner (`FR-02`)
* **Story:** As a prospective client (`PER-01`, `PER-02`), I want to browse all 18 occasion categories on the homepage and click my occasion to start planning immediately.
* **Acceptance Criteria:**
  * **Given** I am on the homepage viewing the `#events` grid showing 18 occasion cards,
  * **When** I click *"Plan your event →"* on the `Corporate Events` card,
  * **Then** the page smoothly scrolls to `#planner` and the `Event type` dropdown is automatically pre-selected to `Corporate Events`.

---

## 3. Epic 2: Event Design Studio (`#planner`) & Curated Venue Directory

### `US-03`: Filter and Search Curated Dhaka & Destination Venues (`FR-03`, `FR-04`)
* **Story:** As a corporate admin (`PER-02`) or destination organizer (`PER-04`), I want to filter venues by Dhaka neighborhood or Cox's Bazar/Sundarbans and search live by name so I can indicate my preferred venue in my plan.
* **Acceptance Criteria:**
  * **Given** I expand the `Preferred venue` accordion inside `#planner`,
  * **When** I select `Bashundhara R/A` in `Preferred area` or type `"ICCB"` into `Search venues`,
  * **Then** the venue list dynamically filters to display `International Convention City Bashundhara (ICCB)` with its type (`Convention Hall`), capacity (`5,000+`), a `View on Google Maps` link opening in a new tab, and a `Choose this venue` button.
  * **And When** I click `Choose this venue`,
  * **Then** the venue card highlights as selected and the accordion summary updates from *"Please recommend a venue"* to `International Convention City Bashundhara (ICCB)`.

### `US-04`: Use Own Venue or Request Recommendation (`FR-05`)
* **Story:** As a birthday party host (`PER-03`), I want to indicate that I am hosting the event on my own apartment rooftop so Ontor knows not to include hall rental in my quotation.
* **Acceptance Criteria:**
  * **Given** I have expanded the `Preferred venue` accordion in `#planner`,
  * **When** I click *"I have my own venue"* and type `"Uttara Sector 7 Apartment Rooftop"`,
  * **Then** any previously selected curated venue is cleared, `venueMode` is set to `OWN_VENUE`, and my rooftop note is carried automatically into the Enquiry Modal when I submit my plan.

### `US-05`: Add Destination Transportation & Accommodation (`FR-03`)
* **Story:** As a destination retreat organizer (`PER-04`), I want to check Transportation and Accommodation add-ons alongside my Cox's Bazar or Sundarbans selection so they are included in my itemised BDT quote.
* **Acceptance Criteria:**
  * **Given** I have selected `Destination Events`, `120` guests, and `Sayeman Beach Resort` (`Cox's Bazar`) in `#planner`,
  * **When** I check both `Transportation` and `Accommodation` and click `Send My Plan & Get a Free Quote`,
  * **Then** the Enquiry Modal opens displaying a summary badge containing `Destination Events · 120 guests · Sayeman Beach Resort · Transportation · Accommodation`.

---

## 4. Epic 3: Enquiry Submission, Services, Gallery & Newsletter

### `US-06`: Submit Pre-Filled Event Enquiry Without Forced Login (`FR-06`, `FR-07`)
* **Story:** As a first-time visitor (`PER-01`), I want to submit my event plan and contact details without creating an account first so I can receive a free itemised BDT quote quickly.
* **Acceptance Criteria:**
  * **Given** the pre-filled Enquiry Modal is open,
  * **When** I enter a valid `Your name`, `Phone or WhatsApp` (`+880 1711-234567`), optional `Email`, `Event date` (future date), and `Budget (BDT)` (`800000`) and click `Send enquiry`,
  * **Then** `POST /api/enquiries` returns HTTP `201` with a reference code (e.g., `OEM-2026-0001`), the enquiry is saved in PostgreSQL, Resend dispatches confirmation email to me and an alert to Banani operations, and the modal displays a confirmation screen with a `Continue in my account` CTA.
  * **And Given** I leave `Phone or WhatsApp` blank or enter a past `Event date`,
  * **When** I click `Send enquiry`,
  * **Then** submission is blocked and localized inline validation errors appear next to the invalid fields.

### `US-07`: Browse Dedicated Service Detail Pages (`FR-08`)
* **Story:** As a corporate HR manager (`PER-02`), I want to review exact deliverables and FAQs for Corporate Events before requesting a quote.
* **Acceptance Criteria:**
  * **Given** I navigate to `/services/corporate-events`,
  * **When** the page loads,
  * **Then** I see breadcrumb navigation, localized H1 and tagline, `Get a Free Quote` and `WhatsApp us` buttons, the 4 core deliverables, 3 expandable service FAQs, 3 cross-sell service cards, and a bottom CTA band.

### `US-08`: Filter Portfolio Gallery and Inspect Photos (`FR-09`)
* **Story:** As a bride's family coordinator (`PER-01`), I want to filter the gallery to `Stage Decoration` and `Catering` to evaluate Ontor's real work quality.
* **Acceptance Criteria:**
  * **Given** I am viewing `#gallery` with `All` active,
  * **When** I click the `Stage Decoration` filter pill,
  * **Then** only items categorized as `Stage Decoration` remain visible, the active pill reflects `aria-pressed="true"`, and clicking an item opens a keyboard-accessible lightbox (`Escape` closes) with a `Plan a similar event` CTA.

### `US-09`: Subscribe to Newsletter via Double Opt-In (`FR-12`)
* **Story:** As an early-stage event planner, I want to subscribe to Ontor's seasonal offers and tips with explicit email confirmation.
* **Acceptance Criteria:**
  * **Given** I enter `farhana@example.com` into the footer newsletter form and click Subscribe,
  * **When** `POST /api/newsletter/subscribe` succeeds,
  * **Then** my record is stored as `PENDING`, a verification link is emailed via Resend, and clicking that link transitions my status to `CONFIRMED` and displays a confirmation message.

### `US-10`: Control Cookie Preferences & Access Omnichannel Help (`FR-10`, `FR-11`)
* **Story:** As a privacy-conscious visitor, I want to decline optional cookies while still being able to reach Ontor on WhatsApp or review cancellation policies.
* **Acceptance Criteria:**
  * **Given** I visit the site for the first time,
  * **When** I click `No, thank you` on the cookie banner,
  * **Then** the banner dismisses, optional analytics scripts do not load, my choice persists across reloads, and the floating WhatsApp FAB, left `Plan your event` tab, `/faq`, `/privacy-policy`, and `/terms` remain fully operational.

---

## 5. Epic 4: Client Self-Service Portal (`/my`)

### `US-11`: Register, Log In, and Link Prior Guest Enquiries (`FR-13`)
* **Story:** As a client (`PER-01`) who submitted an enquiry as a guest, I want to create a `/my` account and immediately see my submitted event plan.
* **Acceptance Criteria:**
  * **Given** I previously submitted enquiry `OEM-2026-0012` using `farhana@example.com`,
  * **When** I register at `/my/register` with `farhana@example.com` and verify my email,
  * **Then** I am signed in via an Auth.js HTTP-only session cookie and `OEM-2026-0012` automatically appears in my `/my` dashboard.

### `US-12`: Review and Approve an Itemised BDT Quotation (`FR-14`)
* **Story:** As a corporate or wedding client (`PER-01`, `PER-02`), I want to inspect every BDT line item of my quotation, download a PDF for family/CFO review, and formally approve it online.
* **Acceptance Criteria:**
  * **Given** a coordinator has published quotation `v1` (non-expired, grand total `৳ 8,50,000`, required advance `৳ 2,55,000`) for my enquiry,
  * **When** I open `/my/events/[id]/quotes` and click `Approve Quotation`,
  * **Then** the quotation status changes to `APPROVED`, an audit log entry is created, Banani ops is notified via email, and the UI displays official bank transfer & Banani office advance payment instructions (Phase 1) along with a `Download PDF` option.
  * **And Given** the quotation's `expiresAt` timestamp is in the past,
  * **Then** the `Approve Quotation` button is disabled and a `Request Updated Quote` action is shown instead.

### `US-13`: Manage Event Guest List, Table Numbers & RSVPs (`FR-15`)
* **Story:** As a wedding host (`PER-01`), I want to maintain my guest list with WhatsApp numbers, RSVP statuses, and table assignments in `/my` and export it before the event.
* **Acceptance Criteria:**
  * **Given** I am signed into `/my/events/[id]/guests`,
  * **When** I add a guest (`Name: Uncle Kamal`, `WhatsApp: +8801712000000`, `Party Size: 4`, `RSVP: CONFIRMED`, `Table: VIP-01`),
  * **Then** the guest persists in PostgreSQL, the summary bar increments `Confirmed Guests` by `4`, and clicking `Export CSV` downloads a UTF-8 CSV containing all filtered guests.

### `US-14`: Exchange Messages & Share Stage Reference Files (`FR-16`)
* **Story:** As a birthday or wedding host (`PER-01`, `PER-03`), I want to upload stage inspiration photos and message my coordinator in one thread so nothing gets lost.
* **Acceptance Criteria:**
  * **Given** I am on `/my/events/[id]/messages`,
  * **When** I upload a `2.4 MB` JPG stage reference and post a message,
  * **Then** the file uploads securely to R2/Cloudinary CDN, appears in the event file gallery, and my coordinator sees the message in `/admin/enquiries/[id]`.
  * **And When** I attempt to upload an `.exe` file or a file `> 10 MB`,
  * **Then** the upload is rejected with a clear validation error.

---

## 6. Epic 5: Admin Operations Dashboard (`/admin`)

### `US-15`: Triage Enquiry Pipeline with RBAC & SLA Alerts (`FR-17`)
* **Story:** As an Operations Coordinator (`PER-05`), I want to view all incoming enquiries sorted by urgency and assign them to coordinators so no lead waits longer than 24 hours.
* **Acceptance Criteria:**
  * **Given** I am logged in with role `COORDINATOR` or `ADMIN`,
  * **When** I open `/admin/enquiries`,
  * **Then** I see all enquiries with status filters, search by ref/phone/name, and a highlighted `>24h SLA` badge on any `NEW` or `REVIEWING` enquiry older than 24 business hours.
  * **And Given** a `CLIENT` user navigates to `/admin` or calls `GET /api/admin/enquiries`,
  * **Then** the server responds with HTTP `403 Forbidden` (or redirects `/admin` to `/my`).

### `US-16`: Build & Publish Versioned Itemised BDT Quotations (`FR-18`)
* **Story:** As an Operations Coordinator (`PER-05`), I want to assemble an itemised BDT quotation with per-category line items and send it directly to the client's portal and email.
* **Acceptance Criteria:**
  * **Given** I am editing enquiry `OEM-2026-0042` in `/admin/quotations/new`,
  * **When** I add line items (e.g., Stage & Floral Decor `৳ 1,80,000`, Kacchi Catering `500 × ৳ 850 = ৳ 4,25,000`, Sound & Lighting `৳ 65,000`), set a 7-day expiry date and 30% required advance, and click `Publish to Client`,
  * **Then** the server recalculates and persists the exact totals (`৳ 6,70,000` grand total, `৳ 2,01,000` advance), generates a branded PDF, transitions the enquiry to `QUOTED`, and emails the client via Resend.

### `US-17`: Verify Offline Advance Payment & Confirm Booking (`FR-19`)
* **Story:** As an Operations Admin (`PER-05`), I want to record a client's bank transfer receipt so the event officially transitions to `CONFIRMED`.
* **Acceptance Criteria:**
  * **Given** an enquiry is in `APPROVED` status with required advance `৳ 2,01,000`,
  * **When** I open `/admin/payments`, enter `Amount: 201000`, `Method: BANK_TRANSFER`, `Reference: EBL-998812`, upload the receipt scan, and click `Verify & Confirm Booking`,
  * **Then** a `PaymentRecord` is saved with `status: VERIFIED`, an `AuditLog` entry records my staff ID, the booking status transitions to `CONFIRMED`, and the client receives a booking confirmation email and updated balance due inside `/my`.

### `US-18`: Manage Curated Venues & Gallery in Both Languages (`FR-20`)
* **Story:** As a Content Editor (`PER-05`), I want to add new Dhaka convention halls and real event gallery photos with English and Bengali titles without touching code.
* **Acceptance Criteria:**
  * **Given** I am logged into `/admin/venues` or `/admin/gallery` as `EDITOR` or `ADMIN`,
  * **When** I submit a new venue (`Name`, `Area`, `Type`, `Capacity`, `Google Maps URL`) or gallery item (`en` & `bn` titles/subtitles, category, photo),
  * **Then** the record is saved to PostgreSQL, Next.js cache revalidation runs automatically, and the new item appears immediately in `#planner` venue search or `#gallery`.
  * **And When** I leave the Bengali (`bn`) title empty on a gallery item,
  * **Then** validation blocks publishing until both `en` and `bn` text are supplied.
