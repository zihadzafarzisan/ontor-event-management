# Website Administration Manual (`/admin`)

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-69` |
| **Version** | `1.0.0` |
| **Status** | Approved for Staff Training |
| **Owner** | Banani Operations Manager & Product Lead |
| **Last Updated** | `2026-12-22` |
| **Audience** | Event Coordinators (`COORDINATOR`), Operations Admins (`ADMIN`), Leadership (`SUPER_ADMIN`) |

---

## 1. Accessing the Admin Dashboard & Role Permissions

The **Ontor Event Management Admin Dashboard** is located at `https://www.ontorevents.com/admin`.

### Signing In
1. Navigate to `https://www.ontorevents.com/admin` (redirects to the Auth.js secure login screen if unauthenticated).
2. Enter your corporate email (`<name>@ontorevents.com`) and password (minimum 12 characters + MFA when enabled).
3. **Security Rule:** Never share admin credentials between Banani staff members. Every quotation edit, payment recording, and status change is recorded in the immutable `AuditLog` under your individual user ID. Always click **Sign Out** when stepping away from shared office computers.

### Role-Based Access Control (RBAC) Matrix

| Module / Action | `COORDINATOR` | `ADMIN` | `SUPER_ADMIN` |
| --- | :---: | :---: | :---: |
| View & Triage Assigned Enquiries | Yes | All | All |
| Create & Send Itemised BDT Quotations | Draft / Send | Yes | Yes |
| Record Offline Advance Payments & Confirm Bookings | Request only | Yes | Yes |
| Edit Venues, Services, Occasions & Gallery CMS | Propose / Draft | Publish | Publish & Delete |
| View Client Guest/RSVP Lists & Messages | Assigned events | All | All |
| Review & Approve Vendor Applications | View only | Yes | Yes |
| Manage Staff Accounts, Roles & Audit Logs | No | View Logs | Full Control |

---

## 2. Daily Operations Workflow (Banani Office — Sat–Thu, 09:00–18:00 BST)

### 2.1 Managing Incoming Enquiries (`/admin/enquiries`)
Every time a visitor completes the **Event Design Studio (`#planner`)** or **Enquiry Modal**, a new lead appears under `/admin/enquiries` with status **`NEW`** and triggers an instant email alert to `contact@ontorevents.com`.

**Step-by-Step Lead Triage (Target Response SLA: <= 2 business hours):**
1. Open `/admin/enquiries` and filter by Status = `NEW`.
2. Click the enquiry reference (e.g., `ENQ-2026-0412`) to inspect:
   * **Contact Info:** Customer name, Bangladesh phone/WhatsApp number, email, preferred language (`English` or `বাংলা`).
   * **Event Blueprint:** Occasion type (e.g., *Weddings & Receptions*, *Corporate Events*), target date, expected guest count, estimated BDT budget, and optional `Transportation` / `Accommodation` flags.
   * **Venue Preference:** Selected curated venue (e.g., *Radisson Blu Dhaka Water Garden* or *ICCB*), neighborhood preference, or *"I have my own venue"*.
3. **Assign Owner:** Click **Assign Coordinator** and select the responsible event coordinator.
4. **Initial Outreach:** Contact the client via WhatsApp (one-click link inside the enquiry card) or phone in their preferred language (`EN` or `BN`) to clarify stage style, catering menu (e.g., *kacchi vs. buffet*), and venue availability.
5. **Update Status Lifecycle:**
   * `NEW` -> `CONTACTED` -> `QUOTED` -> `APPROVED` -> `CONFIRMED` (advance received) -> `COMPLETED` (or `LOST` / `ARCHIVED`).
6. Log brief internal call notes in the **Internal Notes** tab (never visible to the client).

---

### 2.2 Building & Issuing Itemised BDT Quotations (`/admin/quotations`)
Ontor Event Management operates on **transparent, itemised quotations in Bangladeshi Taka (BDT / `৳`)** with an explicit validity expiry date (standard: **14 days**, or **7 days** during peak Nov–Mar dates).

**Step-by-Step Quote Issuance:**
1. Inside an Enquiry record, click **Create Quotation** (or navigate to `/admin/quotations/new`).
2. Verify header details: Client name, Event type, Event date, Guest count, Venue name (clearly flagged as *"Subject to venue availability upon advance payment"*), and **Valid Until Date**.
3. Add **Itemised Line Items** grouped by category:
   * *Venue & Hall Coordination* (if applicable)
   * *Stage Design & Floral Decoration* (e.g., Holud floral stage, fairy-light tunnel, entrance gate)
   * *Catering & Live Counters* (unit price per guest x guest count, e.g., `350 x ৳1,450`)
   * *AV, Lighting & Photography*
   * *Transportation & Accommodation* (if toggled in `#planner`)
   * *Event Coordination & Floor Management Fee*
4. Add applicable **VAT / Service Charge** lines (clearly separated per Bangladesh corporate procurement requirements) and specify the **Advance Payment Requirement** (typically **30%–50%** of total BDT to lock date and vendors).
5. Click **Preview PDF** and verify totals, Bengali/English client greeting, and non-reservation terms.
6. Click **Publish & Send to Client**:
   * Automatically emails the itemised quote link & PDF via Resend.
   * Makes the quotation visible inside the customer's **Client Portal (`/my`)** with an **Approve Quotation** button.
7. **Revisions:** Never overwrite an already-sent quote. Click **Create Revision (`v2`)** so the full negotiation history remains auditable.

---

### 2.3 Recording Offline Advance Payments & Confirming Bookings (`/admin/bookings`)
> **Phase 1 Policy:** No online card/MFS payments are processed on the website in Phase 1. Bookings move to **`CONFIRMED`** only after Banani finance verifies cleared funds (Bank Transfer / BEFTN / NPSB / Cheque / Official Office Receipt / Verified Merchant bKash/Nagad).

1. When a client approves a quotation in `/my` (or via WhatsApp/email confirmation), the booking appears in `/admin/bookings` as **`PENDING_ADVANCE`**.
2. Once Finance verifies the payment slip or bank statement:
   * Open the Booking record -> **Payments Tab** -> click **Record Payment**.
   * Enter **Amount (BDT)**, **Payment Method** (`Bank Transfer`, `bKash Merchant`, `Nagad Merchant`, `Cash at Banani Office`, `Cheque`), **Transaction / Receipt Reference**, **Received Date (BST)**, and upload a scan/screenshot of the receipt to private R2 storage.
3. Click **Confirm Booking**. The system updates the booking status to **`CONFIRMED`**, emails the official payment receipt to the client, and unlocks post-booking coordination tabs in `/my`.
4. Track subsequent milestone payments (e.g., 2nd installment 14 days pre-event, final settlement prior to event day) in the same ledger.

---

## 3. Content Management System (CMS) Operations

### 3.1 Managing the Curated Venue Directory (`/admin/venues`)
1. Go to `/admin/venues` to view all curated venues across the 25 supported areas (22 Dhaka neighborhoods + Cox's Bazar + Sundarbans, Khulna).
2. **Adding a Venue:** Click **Add Venue** and enter:
   * Official Venue Name (e.g., *Senamalancha Convention Center*)
   * Area (select exact match from the 25 canonical areas)
   * Venue Type (`5-Star Hotel`, `Convention Hall`, `Club`, `Resort`, `Cruise Vessel`, `Outdoor Lawn`)
   * Capacity string (e.g., `800–1,200`)
   * Verified **Google Maps URL** (test the link before saving!)
   * Status (`ACTIVE` or `HIDDEN`)
3. Saving automatically calls `revalidateTag("venues")` so the live search inside `#planner` updates within seconds.

### 3.2 Managing the Photo Gallery (`/admin/gallery`)
1. Go to `/admin/gallery` -> click **Upload Photo**.
2. **Image Guidelines:** Upload crisp, landscape (`4:3` or `16:9`) event photos (minimum `1600px` wide, max `5 MB`, JPEG/PNG/WebP — Cloudflare R2/Cloudinary automatically converts to WebP/AVIF). Confirm client photography release exists per [60-ip-asset-licensing-register.md](../08-legal-compliance/60-ip-asset-licensing-register.md).
3. Enter **both English and Bengali** Title and Subtitle (mandatory — publishing is blocked if Bengali text is missing).
4. Assign one of the 7 filterable categories (`Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`).
5. Click **Publish** to display immediately in `#gallery`.

### 3.3 Managing Services, Occasions & FAQs (`/admin/services` & `/admin/faqs`)
* Use `/admin/services` to edit deliverables, taglines, and service-specific FAQs for the 8 core service detail pages (`/services/<slug>`).
* Always edit both **EN** and **BN** tabs before clicking **Save & Revalidate**.
* Do **not** alter existing service URL slugs (`wedding-event-management`, `catering`, etc.) without coordinating with Engineering & SEO, as changing slugs breaks Google search rankings.

---

## 4. Managing Client Portal Data & Vendor Applications

* **Guest & RSVP Exports (`/admin/bookings/<id>/guests`):** Coordinators can view client-uploaded guest lists (name, phone, WhatsApp, RSVP status, table assignment, arrival notes) and click **Export CSV** for venue security and catering headcount sign-off.
* **Vendor Applications (`/admin/vendors`):** Catering partners, floral decorators, photographers, and AV suppliers who apply via `/my` appear here. Admins review portfolio links, trade license documents, and mark applications as `UNDER_REVIEW`, `APPROVED_PARTNER`, or `REJECTED`.

---

## 5. Admin Troubleshooting & Escalation

| Issue | Immediate Staff Action | Escalation |
| --- | --- | --- |
| Customer says they did not receive their quote email | Check `/admin/quotations/<id>` delivery log; ask customer to check Gmail *Promotions/Spam*; click **Resend Email** or download PDF and share via WhatsApp | Log P3 ticket with Tech Support if Resend shows `BOUNCED` |
| Wrong BDT amount sent on a quotation | Immediately mark old quote `SUPERSEDED`, issue Revision `v2`, and notify client via phone/WhatsApp | Operations Manager |
| Website shows error or `/admin` will not load | Check internet connection first; test on mobile 4G; do not retry payment recording blindly | Call On-Call Tech Lead immediately (P1/P2 per Doc 72) |
