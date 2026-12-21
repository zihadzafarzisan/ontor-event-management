# Product Requirements Document (PRD) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-08` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Product Owner, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Product Vision & Positioning

**Ontor Event Management** is a bilingual (`English` / `বাংলা`) full-service digital event planning platform for **Dhaka, Cox's Bazar, and the Sundarbans**. Guided by the core promise — *"Your Event. We Do It Your Way."* / *"You Design. We Deliver."* — the product eliminates opaque event pricing and chaotic WhatsApp-only coordination by turning online event inspiration into structured, free, itemised Bangladeshi Taka (`BDT`) quotations and end-to-end digital event management.

---

## 2. Target Users & Core Jobs-to-Be-Done (JTBD)

| Persona | Core Job-to-Be-Done | Primary Product Surface |
| --- | --- | --- |
| **Wedding Family (`PER-01`)** | Compare Dhaka banquet venues, review stage/catering capabilities in English or Bengali, receive a transparent itemised BDT quote, and track 300–1,200+ guest RSVPs | Homepage, `#planner`, `#gallery`, `/services/wedding-event-management`, `/my` |
| **Corporate Admin (`PER-02`)** | Source a reliable full-service partner for AGMs, expos (ICCB/BCFCC), or launches and obtain procurement-ready itemised BDT proposals quickly | `/services/corporate-events`, `/services/conferences-exhibitions`, `#planner`, `/my` |
| **Birthday / Home Host (`PER-03`)** | Plan a themed home/rooftop celebration using their own venue with clear deliverables and quick WhatsApp/form communication | `/services/birthday-parties`, `#planner` ("I have my own venue"), WhatsApp FAB |
| **Destination Organizer (`PER-04`)** | Bundle Cox's Bazar beach resorts or Sundarbans cruise vessels with Dhaka group transport and event production for Nov–Mar retreats | `/services/destination-events`, `#planner` (Transport + Accommodation), `/my` |
| **Operations Admin (`PER-05`)** | Triage web enquiries, assemble versioned itemised BDT quotations, verify offline advance payments, and curate venues/gallery items without developer tickets | `/admin` Dashboard |

---

## 3. Product Architecture & Core Experience Modules

### 3.1 Public Conversion Experience (`/`)
1. **Top Utility Bar:** Brand label (`Ontor Event Management Bangladesh`), direct Phone (`+880 1700-000000`), Email (`contact@ontorevents.com`), `My events` (`/my`), location (`Banani, Dhaka`), and instant **`English` / `বাংলা`** language switcher.
2. **Primary Navigation Header:** Emblem + wordmark, `Home`, `Events` (4-category grouped dropdown), `Design Your Event` (`#planner`), `Our Services` (8-service dropdown), `Gallery`, `About`, `FAQ`, `Contact`, and gold `Start Planning` CTA (collapsing to accessible mobile menu at `<=1023px`).
3. **Hero & Notice Strip:** Full-bleed hero with dual CTAs (`Start Designing Your Event` → `#planner`, `Explore Event Ideas` → `#events`), arched glassmorphic brand badge (*"You Design. We Deliver."*), followed immediately by the warm amber Notice Strip (`#fff4d9`): *"Venue preferences are not reservations; bookings require team review and an approved advance payment."*
4. **18 Occasion Categories Grid (`#events`):** 5-column desktop grid covering:
   * *Social & Milestones (6):* Weddings & Receptions, Engagement Ceremonies, Birthday Parties, Anniversaries, Reunions, Religious & Family Gatherings.
   * *Corporate & Institutional (6):* Corporate Events, Conferences & Seminars, Exhibitions & Trade Fairs, Product Launches, Award Ceremonies, Government & Institutional.
   * *Cultural, Campus & Sports (4):* Cultural Programmes, School/College/University, Sports Events, Bangladeshi Festivals.
   * *Travel & Bespoke (2):* Destination Events (Cox's Bazar & Sundarbans), Custom Events.
   Clicking any card scrolls to `#planner` with that occasion pre-selected.
5. **How It Works Band:** 4-step narrative (**01 Design → 02 Submit → 03 Confirm → 04 Celebrate**).
6. **Event Design Studio (`#planner`):** Signature interactive builder:
   * Event type selector (18 occasions).
   * Expected guest count numeric input (`1` to `100,000`, default `300`).
   * Expandable Preferred Venue selector (default: *"Please recommend a venue"*) with **25 area options** (22 Dhaka neighborhoods + `Cox's Bazar`, `Sundarbans, Khulna`, `My area is not listed`), live search over curated venues (InterContinental Dhaka, Pan Pacific Sonargaon, Le Méridien, Radisson Blu, Westin, Sheraton, Amari, ICCB, BCFCC, Sena Kunja, RAOWA, Gulshan Club, Dhaka Club, Officers' Club, BICC, Midtown Dhanmondi, Sayeman, Sea Pearl, Sundarbans Cruise — scaling to 48+ via Admin), `View on Google Maps` external links, `Choose this venue` action, plus *"Venue or area not listed?"* and *"I have my own venue"* fallbacks.
   * Optional add-on checkboxes: `Transportation` and `Accommodation`.
   * Primary gold CTA: `Send My Plan & Get a Free Quote` → opens pre-filled Enquiry Modal.
7. **Why Choose Ontor (`#why`):** 8 benefit cards with gold left accent border (`Personalized for You`, `Transparent Pricing`, `Stress-Free Planning`, `Exceptional Catering`, `Professional Coordination`, `Smart Event Management`, `Everything in One Place`, `Dedicated Support`).
8. **Services Hub & 8 Service Detail Pages (`/services`, `/services/[slug]`):** Consistent conversion template (breadcrumb → hero + tagline → `Get a Free Quote` + `WhatsApp us` → deliverables → 3 FAQs → 3 cross-sell services → bottom CTA) for `event-planning`, `wedding-event-management`, `corporate-events`, `conferences-exhibitions`, `birthday-parties`, `event-decoration`, `catering`, and `destination-events`.
9. **Filterable Photo Gallery (`#gallery`):** 8 category filter pills (`All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`) with venue/guest metadata and full-image preview modal.
10. **Persistent Conversion & Compliance Chrome:** Left-edge vertical `Plan your event` sticky tab, bottom-right floating WhatsApp Business FAB, bottom cookie consent banner (`No, thank you` / `Allow`), and rich dark-navy (`#10243a`) footer with double opt-in newsletter form.

### 3.2 Client Self-Service Portal (`/my`)
Authenticated via **Auth.js** (Email + Password / Magic Link / Forgot Password), allowing clients to:
* Track all submitted Event Plans & Enquiries with live status badges (`New`, `Reviewing`, `Quoted`, `Approved`, `Confirmed`, `Completed`).
* Review itemised BDT quotations, download formal PDF quotes, request revisions, or click **Approve Quotation** (displaying verified offline advance payment instructions in Phase 1; launching SSLCommerz/bKash/Nagad checkout in Phase 2).
* Manage **Guest Lists & RSVPs** (guest name, phone, email, WhatsApp, RSVP status, table assignment, arrival/transport status) with CSV export.
* Submit menu & dietary notes, exchange coordinator messages, view/download stage mockups and receipts.

### 3.3 Admin Operations Dashboard (`/admin`)
Protected by Role-Based Access Control (`ADMIN`, `COORDINATOR`, `EDITOR`):
* **Enquiry Pipeline:** Filterable list & status board with SLA aging indicator (`>24h unquoted`), coordinator assignment, and internal notes.
* **Itemised BDT Quotation Builder:** Create multi-line BDT quotes (Venue, Stage/Decor, Catering per-plate × guests, AV/Lighting, Transport, Accommodation, Agency Coordination Fee, Discount/VAT), set expiry date, version revisions, and generate downloadable PDF + email alert to client.
* **Advance Payment & Booking Confirmation Ledger:** Record offline bank transfer/office receipt details (amount in BDT, reference ID, payment method, receipt upload) to confirm bookings.
* **Bilingual Catalog CMS:** Add/edit/archive Venues (scaling 19 → 48+), Services, Gallery photos, and FAQs with mandatory `en` and `bn` fields.

---

## 4. Product Principles & Non-Goals

### Principles
* **Zero Forced Login Before Value:** Never gate `#planner`, venue search, or enquiry submission behind authentication.
* **True Bilingual Parity:** Bengali (`bn`) is a first-class experience, not a machine-translated afterthought.
* **Radical Clarity on Reservations:** Never imply instant venue lock; always communicate human verification + advance payment confirmation.

### Non-Goals (Phase 1)
* Fixed e-commerce "Add to Cart" event packages without coordinator review.
* Real-time automated hotel/hall inventory API integration.
* Self-serve third-party vendor bidding marketplace.

---

## 5. Product Success Metrics (North Star & Funnel KPIs)

| Funnel Stage | KPI | Target (Month 3) | Target (Month 6) |
| --- | --- | :---: | :---: |
| **Acquisition** | Monthly Organic & Social Unique Visitors | 4,000 | 10,000 |
| **Engagement** | `#planner` Start Rate (% of homepage sessions) | ≥ 22% | ≥ 28% |
| **Conversion** | Enquiry Modal Submission Rate (from `#planner`) | ≥ 45% | ≥ 50% |
| **Operations** | Median Enquiry-to-BDT-Quote Turnaround Time | ≤ 24 hrs | ≤ 16 hrs |
| **Revenue** | Enquiry-to-Confirmed-Booking Conversion Rate | ≥ 15% | ≥ 18% |
| **Retention / Utility** | Confirmed Clients Active in `/my` Portal | ≥ 50% | ≥ 65% |
