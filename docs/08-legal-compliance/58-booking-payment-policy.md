# Booking & Payment Policy — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-LEG-058` |
| **Phase** | Phase 8 — Legal & Compliance |
| **Version** | 1.0.0 (Draft for Legal & Finance Review) |
| **Status** | Phase 1 Active (Offline Payments); Phase 2 Online Gateways Specified |
| **Last Updated** | 2026-12-22 |
| **Owner** | Finance & Operations Lead, Ontor Event Management Bangladesh |
| **Currency** | Bangladeshi Taka (**BDT / ৳**) |

> [!CAUTION]
> **Legal & Tax Review Notice:** Review VAT, AIT (Advance Income Tax), corporate procurement invoicing clauses, and Bangladesh Bank MFS/PSP compliance (for Phase 2) with a Dhaka Chartered Accountant and Bangladesh legal counsel prior to production launch.

---

## 1. End-to-End Booking Lifecycle

Ontor Event Management operates on a **custom itemised quotation** model — we do not auto-book dates or charge instant shopping-cart checkouts without team verification.

```mermaid
flowchart LR
    A["1. Free Enquiry<br/>(#planner / Modal)"] --> B["2. Team Review &<br/>Venue/Vendor Check"]
    B --> C["3. Itemised BDT Quote<br/>(Valid 7 Days)"]
    C --> D["4. Written / Portal<br/>Quote Approval"]
    D --> E["5. Advance Payment<br/>Verification"]
    E --> F["6. Booking Confirmed<br/>& Crew Assigned"]
```

1. **Free Enquiry (`Non-Binding`):** You submit your event preferences via `#planner`, Enquiry Modal, phone, or WhatsApp.
2. **Feasibility Review:** Our Banani planning team verifies venue availability, date capacity (especially Nov–Mar peak season), and vendor logistics.
3. **Itemised BDT Quotation:** You receive a transparent line-by-line BDT quotation in `/my` and by email, clearly showing:
   * Base service & production costs (Decor, Stage, Catering, AV, Photography, Coordination, Transport/Accommodation).
   * Third-party venue pass-through charges (if Ontor is booking the venue on your behalf).
   * Applicable **VAT** and **Service Charge** (where applicable under Bangladesh NBR rules).
   * Explicit **Quotation Expiry Date** and required **Advance Payment Tier**.
4. **Quotation Approval:** You review and approve the quotation inside the **Client Portal (`/my`)** (or via signed PDF/email confirmation) before its expiry date.
5. **Advance Payment & Confirmation:** Your event date and production crew are formally **locked and confirmed** only after Ontor Event Management verifies receipt of the required advance payment and issues an official **Payment Receipt & Booking Confirmation**.

---

## 2. Advance Payment Tiers & Milestone Schedules (BDT)

Payment schedules vary by event scale and third-party vendor commitments. Your exact schedule is stated on your approved quotation; standard tiers are below:

### 2.1 Standard Social & Family Events (Weddings, Holud, Birthdays, Anniversaries)

| Milestone | Percentage of Approved BDT Total | Due Timing | Purpose |
| :--- | :---: | :--- | :--- |
| **1. Booking Advance** | **40%** | Upon quotation approval (within quote validity) | Locks event date, dedicated coordinator, and secures priority venue/catering slots |
| **2. Production & Pre-Event Milestone** | **40%** | **15 days** prior to event date (or upon final stage mockup & guest count sign-off) | Releases floral imports, stage fabrication, AV rigging, and caterer procurement |
| **3. Final Balance Settlement** | **20%** | **3 days** prior to event date (or before final load-in for approved repeat clients) | Final crew dispatch, live counters, and event-day readiness |

### 2.2 Corporate, Conference & Institutional Events

| Milestone | Percentage of Approved BDT Total | Due Timing | Notes |
| :--- | :---: | :--- | :--- |
| **1. Mobilization Advance** | **50%** | Upon Purchase Order (PO) / Quotation Approval | Required before exhibition stall fabrication, LED walls, or hotel ballroom deposits |
| **2. Pre-Event Confirmation** | **30%** | **7 business days** prior to event | Covers catering confirmation and delegate kits |
| **3. Post-Event Balance (PO Clients Only)** | **20%** | Within **7–15 business days** post-event against final VAT invoice (`Mushak 6.3` where applicable) | Available only to vetted corporate/institutional clients with signed PO; otherwise settled pre-event |

### 2.3 Destination Events (Cox's Bazar & Sundarbans) & Rush Bookings (`< 14 Days`)
* **Destination Events:** **50% Advance** upon confirmation (required to hold resort room blocks or chartered Sundarbans river vessels), **50% Final Balance** at least **21 days** before departure.
* **Rush Bookings (`<= 14 days` notice):** **60% Advance** immediately upon approval and **40% Final Balance** at least **72 hours** prior to event start.

---

## 3. Accepted Payment Methods (Phase 1 vs Phase 2)

### 3.1 Phase 1 — Verified Offline Payments (Current Launch Model)
> **No online card or wallet payments are processed directly on the website in Phase 1.** This ensures every booking is human-reviewed for venue availability before money changes hands.

Accepted Phase 1 channels:
1. **Bank Transfer (BEFTN / NPSB / RTGS):** Direct transfer to Ontor Event Management Bangladesh's official corporate bank account (exact account details appear solely on your official BDT quotation/invoice — never transfer to personal accounts).
2. **Account Payee Cheque / Pay Order:** Payable to **Ontor Event Management Bangladesh** (booking confirmation occurs upon cheque clearance).
3. **In-Person Payment at Banani Office:** Cash (within Bangladesh regulatory cash limits) or bank deposit slip verification at our Banani, Dhaka 1213 office during business hours (Saturday–Thursday, 9:00 AM–6:00 PM BST), with an immediate numbered printed/digital receipt.

*Verification Workflow:* After paying via bank transfer, clients upload the transfer slip/reference in `/my` or share via official email/WhatsApp. Finance verifies bank credit within **1 business day** and updates the booking status to **`CONFIRMED`**.

### 3.2 Phase 2 — Online Payment Gateways (Planned Roadmap)
When Phase 2 launches, authenticated clients in `/my` will additionally be able to settle approved quotation milestones online via Bangladesh-regulated gateways:
* **SSLCommerz** (Visa, Mastercard, American Express, local bank internet banking).
* **bKash** (Merchant Checkout API — tokenized/official merchant flow).
* **Nagad** (Merchant Gateway API).

**Phase 2 Safeguards:**
* Online payment links activate **only** for active, non-expired, approved quotations.
* Gateway convenience/MDR fees (typically 1.5%–2.5%, if passed through) will be disclosed transparently before checkout confirmation.
* All transactions verify server-side webhook signatures and store idempotent transaction IDs; Ontor never stores card numbers or MFS PINs.

---

## 4. Taxes, VAT, Extra Charges & Scope Changes

1. **BDT Transparency:** Quotations explicitly state whether line items are **VAT-inclusive** or **VAT-exclusive** (standard Bangladesh VAT rates apply to event management, catering, and hotel venues). Corporate clients deducting AIT must submit the official AIT challan within statutory timelines.
2. **Guest Count Adjustments:** Final catering headcount must be confirmed **7 days** before the event. Increases above confirmed headcount on event day are billed at the agreed per-plate rate plus emergency sourcing surcharge if applicable.
3. **Overtime / Venue Extensions:** Events running beyond the contracted venue/crew hours (e.g., past 11:30 PM / midnight hall curfews in Dhaka) incur venue overtime penalties and crew extension fees billed as a post-event supplementary invoice.
4. **Late Payment:** Failure to settle milestone payments by the due date may result in suspension of fabrication, release of unguaranteed third-party holds, or booking cancellation under [59-cancellation-refund-policy.md](./59-cancellation-refund-policy.md).

---

## 5. Receipts & Billing Support

Official receipts and BDT invoices are downloadable from `/my` and emailed from `contact@ontorevents.com`. Always verify that payment instructions originate from `@ontorevents.com` or your authenticated `/my` portal.
