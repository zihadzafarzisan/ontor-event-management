# Admin Dashboard Specification — Ontor Event Management (`/admin`)

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-ADM-044` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Route Prefix** | `/admin/*` (No-index, dynamic SSR, RBAC-gated) |
| **Related Docs** | [LLD](../04-technical-architecture/27-low-level-design.md), [API Specification](../04-technical-architecture/31-api-specification.md), [Security Architecture](../04-technical-architecture/32-security-architecture-document.md) |

---

## 1. Purpose & Operational Design Principles

The `/admin` Operations Dashboard is the internal command center used by Ontor Event Management's Banani, Dhaka team to convert online `#planner` enquiries into confirmed, well-orchestrated events. It replaces ad-hoc spreadsheets and scattered WhatsApp threads with a single audited workspace.

### Core UX Requirements

* **Fast Triage:** Coordinators must be able to review a new lead, open a WhatsApp follow-up, and draft a first BDT quotation in under 5 minutes.
* **Financial Accuracy:** Every quotation total, advance requirement, and payment verification is computed server-side and recorded in `AuditLog`.
* **Desktop-First with Mobile Field Readiness:** Primary data entry (Quote Builder, CMS) is optimized for desktop/laptop; Lead Triage, Booking Run-of-Show, and Guest Check-In work smoothly on coordinators' phones on-site at venues.

---

## 2. Admin Module Map & Navigation Architecture

| Module | Route | Primary Purpose | Target Users |
| :--- | :--- | :--- | :--- |
| **Executive Overview** | `/admin` | KPI cards (New Leads, Pending Quotes, Pending Offline Payments, Upcoming 30-Day Confirmed Events, Confirmed BDT Pipeline) & SLA alerts | All staff |
| **Lead Triage & CRM** | `/admin/leads` & `/admin/leads/[id]` | Filterable enquiry inbox, coordinator assignment, status updates, internal CRM notes, one-click WhatsApp follow-up, "Create Quotation" CTA | `COORDINATOR`+ |
| **Quotation Builder** | `/admin/quotations` & `/admin/quotations/new` | Multi-line BDT item builder, reusable package presets (Wedding, Corporate, Birthday), live calculation preview, versioning (`v1`→`v2`), PDF preview & "Send to Client" | `COORDINATOR`+ |
| **Booking & Payment Ledger** | `/admin/bookings` & `/admin/bookings/[id]` | Confirmed & pending-advance events calendar, offline bank slip viewer & verify/reject controls, Phase 2 gateway transaction log, guest RSVP summary & check-in console | `COORDINATOR` (view), `ADMIN`+ (verify/status) |
| **Catalog & Content CMS** | `/admin/cms/venues`, `/services`, `/occasions`, `/gallery` | CRUD for 48+ curated venues (with Maps URL validation), 8 services (deliverables & FAQs in EN/BN), 18 occasions, and portfolio gallery uploads with instant ISR cache revalidation | `ADMIN`+ |
| **Vendor Directory** | `/admin/vendors` | Review partner applications (caterers, florists, AV, transport), view R2 portfolio PDFs, approve/reject with notes | `ADMIN`+ |
| **Newsletter & Leads Export** | `/admin/newsletter` | Double opt-in subscriber counts by locale (`en`/`bn`), CSV export for seasonal campaigns | `ADMIN`+ |
| **Staff & Roles** | `/admin/users` | Invite staff accounts, assign `COORDINATOR` / `ADMIN` / `SUPER_ADMIN` roles, deactivate compromised/offboarded staff | `SUPER_ADMIN` |
| **Audit Logs** | `/admin/audit-logs` | Searchable, append-only timeline of all sensitive mutations (`beforeJson` / `afterJson` diff viewer) + CSV/JSON export | `ADMIN` (view), `SUPER_ADMIN` (export) |

---

## 3. RBAC Permissions Matrix

Every UI control and backend endpoint enforces this exact permission matrix (`C` = Create, `R` = Read, `U` = Update, `D` = Delete/Deactivate, `Own` = Assigned records only):

| Capability / Resource | `CLIENT` | `COORDINATOR` | `ADMIN` | `SUPER_ADMIN` |
| :--- | :---: | :---: | :---: | :---: |
| Access `/admin/*` shell | Deny (`403`) | Allow | Allow | Allow |
| View Enquiries (Leads) | Own (`/my` only) | Assigned + Unassigned | All | All |
| Assign Coordinator to Lead | Deny | Deny | Allow | Allow |
| Update Lead Status & Internal Notes | Deny | Assigned | All | All |
| Draft / Revise / Send Quotations | Deny | Assigned Leads | All | All |
| Download Quotation PDF | Own | Assigned | All | All |
| View Bookings & Guest Lists | Own (`/my` only) | Assigned | All | All |
| **Verify / Reject Offline Payments** | Deny | **Deny** | **Allow** | **Allow** |
| Confirm / Cancel / Refund Booking | Deny | Deny | Allow | Allow |
| Manage Venues, Services, Occasions, Gallery CMS | Deny | Read-only | `C / R / U / D` | `C / R / U / D` |
| Review & Approve Vendor Applications | Deny | Read-only | `R / U` | `R / U` |
| Manage Staff Accounts & Role Changes | Deny | Deny | Deny | `C / R / U / D` |
| View Audit Logs | Deny | Deny | Read-only | Read + Export |

---

## 4. Detailed Module Functional Specifications

### 4.1 Lead Triage Queue (`/admin/leads`)

* **Views:** Tabbed status filter (`NEW`, `UNDER_REVIEW`, `QUOTED`, `CONVERTED`, `CLOSED_LOST`, `SPAM`) + search by `referenceCode`, client name, phone, or area + filter by occasion, event date window, and assigned coordinator.
* **SLA Indicators:** Highlights any `NEW` lead older than **4 business hours** (Sat–Thu 09:00–18:00 `Asia/Dhaka`) with an amber warning badge and **24 hours** with a crimson badge.
* **Lead Detail Panel (`/admin/leads/[id]`):**
  * Displays structured `#planner` choices (occasion, expected guests, venue mode, curated venue + Maps link, transport/accommodation flags, client budget BDT).
  * One-click **"Open WhatsApp"** pre-populated with reference code and event summary.
  * Activity timeline showing status changes, internal coordinator notes, and all linked quotation versions.

### 4.2 Interactive Itemised BDT Quote Builder (`/admin/quotations/new?enquiryId=...`)

* **Auto-Hydration:** Pre-populates `guestCount`, `occasionLabel`, and venue context from the parent `Enquiry`.
* **Reusable Line-Item Templates:** One-click insertion of standard Dhaka event templates (e.g., *"Standard 500-Guest Wedding Reception"*, *"Corporate AGM + LED Wall Package"*, *"Cox's Bazar 2-Day Retreat"*) that coordinators then customize.
* **Line-Item Grid:** Drag-and-drop `sortOrder`, category selector (`QuoteCategory`), bilingual `titleEn` + optional `titleBn`, `pricingUnit` (`FIXED` / `PER_GUEST` / `PER_DAY`), `quantity`, `unitPriceBdt`, and `isOptional` toggle.
* **Live BDT Financial Sidebar:** Powered by `calculateQuotation()` (`src/lib/pricing/quote-engine.ts`) showing real-time Subtotal, Discount, Service Charge, VAT, Grand Total, Advance Required (default 30%), and Balance Due.
* **Versioning & Immutability:** Once a quotation transitions to `SENT`, its line items are locked. Clicking **"Create Revision"** clones the quote into `version + 1` as a new `DRAFT` while marking the prior version superseded upon send.
* **Preview & Send:** Coordinator can preview the generated A4 PDF before clicking **"Send to Client"**, which stores the final PDF in R2, emails the client in their preferred locale (`en`/`bn`), and logs `quotation.sent`.

### 4.3 Booking & Payment Verification Ledger (`/admin/bookings`)

* **Pending Verification Queue:** Dedicated badge count in the `/admin` sidebar showing uploaded client bank deposit slips awaiting `ADMIN` review.
* **Verification Workflow:**
  1. `ADMIN` opens pending `Payment` record, previews the uploaded deposit slip (via 15-min signed R2 URL), and cross-checks bank statement reference number and BDT amount.
  2. Clicking **"Verify Payment"** requires a confirmation modal (showing exact BDT amount and booking code).
  3. Server atomically updates `Payment.status = "VERIFIED_OFFLINE"`, recalculates `Booking.totalPaidBdt`, transitions `Booking.status = "CONFIRMED"` when `totalPaidBdt >= advanceRequiredBdt`, generates a BDT Payment Receipt PDF, emails the client, and writes an `AuditLog` entry.
  4. Clicking **"Reject Proof"** requires a mandatory reason note (`notes`) emailed to the client so they can re-upload a clear slip.

### 4.4 Catalog CMS (`/admin/cms/*`)

* **Venues CMS:** Add/edit/archive venues with Zod-validated Google Maps URL (`https://maps.google.com/...` or `https://goo.gl/maps/...`), capacity range, neighborhood (`AREAS`), and partner toggle. Saving invokes `revalidateTag("venues")` so `#planner` updates within seconds.
* **Services & Occasions CMS:** Side-by-side English (`en`) and Bengali (`bn`) editor tabs for titles, taglines, deliverables lists, and FAQs, with live character-count hints to preserve card grid symmetry.
* **Gallery CMS:** Drag-and-drop photo uploader to Cloudinary/R2 with category tagging (`GALLERY_CATEGORIES`), bilingual captions, and featured-order sorting.

---

## 5. Admin Security & Audit Controls

* All `/admin/*` responses emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store`.
* Session idle timeout for `COORDINATOR` / `ADMIN` / `SUPER_ADMIN` is **8 hours** (shorter than `CLIENT` 14-day sliding sessions), with immediate revocation when `User.isActive` is toggled to `false`.
* Destructive actions (cancelling a confirmed booking, deactivating a staff user, rejecting a payment) require explicit reason input persisted in `AuditLog.afterJson`.
