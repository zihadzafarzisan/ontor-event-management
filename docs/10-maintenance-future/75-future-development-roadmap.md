# Future Development Roadmap (Phase 2 & Phase 3)

| Field | Value |
| --- | --- |
| **Document ID** | `ONTOR-OPS-75` |
| **Version** | `1.0.0` |
| **Status** | Approved Strategic Roadmap |
| **Owner** | Product Director & Lead Architect |
| **Last Updated** | `2026-12-22` |
| **Horizon** | Post-MVP (`Q2 2027 – Q4 2028`, Releases `v1.1` -> `v3.0`) |

---

## 1. Strategic Vision

**Phase 1 (`v1.0.0`)** establishes **Ontor Event Management** as a high-converting, bilingual (`en`/`bn`) digital event-planning front end and operations platform for Dhaka, Cox's Bazar, and the Sundarbans.

**Phase 2 (`v2.0.0`)** removes friction between quotation approval and confirmed booking by introducing **Bangladesh online advance payments (SSLCommerz, bKash, Nagad)** and **WhatsApp Cloud API automation**.

**Phase 3 (`v3.0.0`)** transforms Ontor from an agency website into Bangladesh's leading **AI-assisted, end-to-end event commerce and visual design ecosystem**.

---

## 2. Roadmap Timeline Diagram

```mermaid
flowchart LR
    P1["Phase 1: MVP Launch\n(v1.0.0 — Completed)\nBilingual Planner, 48 Venues,\nItemised BDT Quotes, /my & /admin"]
    P15["Phase 1.5: Conversion Polish\n(v1.1.0 — T+60 Days)\nTestimonials, Starting Price Tiers,\nBangla PDF Quotes, Referral Codes"]
    P2["Phase 2: Payments & Automation\n(v2.0.0 — T+3 to 6 Months)\nSSLCommerz / bKash / Nagad,\nWhatsApp Cloud API, Smart RSVP QR"]
    P3["Phase 3: AI, 3D & Marketplace\n(v3.0.0 — T+7 to 12+ Months)\nAI BDT Budget Estimator,\n3D Stage Previews, Vendor Marketplace,\nInstallable Mobile PWA"]

    P1 --> P15 --> P2 --> P3
```

---

## 3. Phase 1.5 — Post-Launch Quick Wins (`v1.1.0`, Launch + 30–60 Days)

| Feature | Business Value | Technical Scope |
| --- | --- | --- |
| **Verified Client Testimonials & Event Counter** | Boosts trust above benchmark competitor (`myeventbd.com` lacks homepage reviews) | New `Testimonial` Prisma model, `/admin/testimonials` CMS, bilingual homepage band |
| **Optional Starting-Price Range Guides** | Helps budget-conscious Dhaka families self-qualify before enquiry | Configurable BDT range badges per service (e.g., *"Birthday setups starting from ৳35,000"*) |
| **Bilingual (Bengali + English) PDF Quotations** | Serves Bengali-preferring family elders and local corporate procurement | Embedded Noto Sans Bengali font subset in PDF renderer (`@react-pdf/renderer` / Playwright PDF) |
| **Multi-Event Bundle Planner** | Bangladeshi weddings span Holud + Akd + Reception + Walima (2–4 dates) | Allow adding multiple sub-events inside one `#planner` submission and unified BDT quotation |

---

## 4. Phase 2 — Online Payments, WhatsApp Cloud API & Smart Guest Tech (`v2.0.0`, Months 3–6)

### 4.1 Bangladesh Online Payment Gateways (`SSLCommerz`, `bKash`, `Nagad`)
* **Capability:** Once a client approves their itemised BDT quotation in `/my`, they can pay the agreed advance (30%–50%) or subsequent installments online using **bKash Tokenized Checkout**, **Nagad Merchant API**, or **SSLCommerz** (Visa, Mastercard, AMEX, DBBL Nexus, Citytouch, Upay).
* **Architecture & Compliance:**
  * Server-side webhook verification (`IPN` + server-to-server validation call before mutating `Payment.status = PAID`).
  * Idempotency keys on all payment intents to prevent duplicate charges.
  * Automatic BDT payment receipt PDF generation, VAT invoice numbering, and accounting CSV export for Banani finance.
  * Retain offline Bank Transfer / Banani Office payment option for high-value corporate POs (`> ৳5,00,000`).

### 4.2 Official WhatsApp Business Cloud API Integration
* **Capability:** Automated, opt-in WhatsApp template notifications in English or Bengali:
  * Instant acknowledgement upon submitting `#planner` enquiry.
  * Direct WhatsApp delivery when a new itemised BDT quotation is ready in `/my` (with PDF attachment).
  * Quote expiry reminders (`48 hours` before expiry) and advance payment receipts.
  * Event-day coordinator check-in updates for hosts.
* **Admin Inbox Sync:** Log WhatsApp delivery status inside `/admin/enquiries/<id>` so coordinators never lose context.

### 4.3 Digital Guest Invitations & QR Gate Check-In (`/my/guests`)
* Generate bilingual digital invitation links (shareable via WhatsApp) so guests RSVP directly into the client's `/my` dashboard with dietary preferences and plus-one counts.
* Optional QR code gate check-in mode for corporate AGMs, conferences (ICCB/BCFCC), and large wedding receptions.

### 4.4 Venue Availability & Calendar Sync
* Internal Banani **Master Event Calendar** in `/admin/calendar` preventing crew/equipment double-booking across simultaneous Dhaka weddings and Cox's Bazar destination retreats.

---

## 5. Phase 3 — AI, 3D Visualization, Vendor Marketplace & Mobile PWA (`v3.0.0`, Months 7–15)

### 5.1 AI Event Budget Estimator (BDT)
* **User Experience:** Interactive conversational / slider estimator inside `#planner` powered by historical anonymized Ontor quotation data + LLM reasoning (e.g., Gemini API).
* **Example Output:** *"For a 400-guest Wedding Reception in Gulshan/Banani with fresh floral stage, traditional kacchi catering, and photography, typical budgets range from ৳8,50,000 – ৳12,50,000."*
* Feeds directly into a draft itemised quotation in `/admin` to cut coordinator quote preparation time by **60%**.

### 5.2 Interactive 3D & AI Stage Concept Previews
* Allow couples and corporate brand teams to preview stage themes (Holud Marigold, Royal Ivory & Gold, Modern LED Corporate Gala) matched to approximate hall dimensions and lighting palettes before fabrication begins.
* WebGL / Three.js lightweight viewer or curated AI-assisted concept board generator with human designer sign-off.

### 5.3 Curated Vendor Marketplace & Partner Portal (`/vendor`)
* Expand Phase 1's `/my` vendor application form into a dedicated **Partner Portal** where approved Dhaka caterers, photographers, florists, AV crews, and Cox's Bazar resorts manage their own availability calendars, submit sub-quotes for Ontor RFQs, and track payout milestones.

### 5.4 Installable Mobile PWA & Offline Floor-Manager Mode
* Upgrade `/my` and `/admin` into a full **Progressive Web App (PWA)** (`manifest.webmanifest`, service worker caching, push notifications) so:
  * Clients install **Ontor Events** on Android/iOS home screens to manage RSVPs and checklists effortlessly.
  * Banani on-site floor managers can view run-of-show timelines, vendor contacts, and guest QR check-in lists **offline** inside concrete convention halls with poor mobile reception.

---

## 6. Prioritization & Investment Summary

| Phase | Target Window | Primary KPI Target | Estimated Engineering Effort |
| --- | --- | --- | --- |
| **Phase 1.5 (`v1.1.0`)** | Months 1–2 post-launch | `+15%` `#planner` -> Enquiry conversion rate | `2–3` sprints |
| **Phase 2 (`v2.0.0`)** | Months 3–6 post-launch | `>= 40%` of advance payments collected online; `< 30 min` median quote delivery | `6–8` sprints |
| **Phase 3 (`v3.0.0`)** | Months 7–15 post-launch | `2x` coordinator capacity per peak season; vendor marketplace GMV stream | `10–14` sprints |
