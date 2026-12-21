# Business Requirements Document (BRD) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-02` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Business Analyst & Product Owner, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Purpose & Business Context

This Business Requirements Document (BRD) defines the high-level business capabilities, operational rules, and commercial outcomes required for the **Ontor Event Management** web platform. Operating from **Banani, Dhaka 1213** with coverage across **Dhaka, Cox's Bazar, and the Sundarbans**, Ontor Event Management delivers end-to-end event planning across 18 social, corporate, cultural, and destination occasion types.

The business operates on a **consultative, custom-quotation model**—not a rigid e-commerce shopping cart. Every client interaction must smoothly capture event parameters, set transparent expectations regarding venue availability and advance payments, and empower coordinators to produce itemised Bangladeshi Taka (BDT) proposals rapidly.

---

## 2. Business Goals & Target Operational Model

* **Lead-First Conversion:** Turn anonymous website visitors into structured, high-context enquiries through the interactive **Event Design Studio (`#planner`)** without mandatory upfront registration.
* **Single Digital Ecosystem:** Bridge public discovery, client collaboration (`/my`), and internal execution (`/admin`) inside one unified PostgreSQL-backed Next.js 15 application.
* **Cultural & Linguistic Authenticity:** Support seamless switching between **English (`en`)** and **Bengali (`bn`)** across all customer-facing screens, reflecting Bangladesh's bilingual consumer and corporate base.
* **Phased Payment Evolution:** Support zero-gateway-fee verified offline advance payments (bank transfer / Banani office) in Phase 1, architected cleanly to plug in **SSLCommerz, bKash, and Nagad** in Phase 2.

---

## 3. Master Business Requirements (`BR-01` – `BR-15`)

| Req ID | Requirement Name | Business Requirement Description | Priority | Target Phase | Success Metric / Verification |
| --- | --- | --- | --- | --- | --- |
| **BR-01** | **Interactive Event Design Studio (`#planner`)** | The platform must provide an interactive, login-free Event Design Studio on the homepage allowing visitors to choose an occasion (18 options), enter expected guest count (`1–100,000`, default `300`), specify a venue preference, toggle Transportation and Accommodation add-ons, and launch a pre-filled quotation request. | Must Have | Phase 1 | ≥ 45% of engaged `#planner` users submit an enquiry |
| **BR-02** | **Curated Venue Directory & BYO Fallback** | The platform must offer a searchable, filterable curated directory of premier venues across 22 Dhaka neighborhoods, Cox's Bazar, and Sundarbans (Khulna), with capacity hints and Google Maps links, plus explicit fallbacks for *"Please recommend a venue"*, *"Venue or area not listed"*, and *"I have my own venue"*. | Must Have | Phase 1 | 100% of enquiries capture structured venue intent (curated ID, recommend, or BYO) |
| **BR-03** | **Free Itemised BDT Quotation Workflow** | Every valid enquiry must be routed to Ontor operations staff to produce a free, non-binding, itemised quotation denominated in Bangladeshi Taka (`BDT` / `৳`) with explicit line items (venue, decor, catering, AV, transport, accommodation, service fee) and a quotation expiry date. | Must Have | Phase 1 | Median quote turnaround ≤ 24 business hours; 0 hidden-fee disputes |
| **BR-04** | **Full Bilingual Experience (`en` / `bn`)** | Every public page, navigation item, occasion card, service detail page, planner control, FAQ, policy page, and transactional notification must support instant toggling between English (`en`) and Bengali (`bn`) without losing user context. | Must Have | Phase 1 | 100% key coverage across `en` and `bn`; 0 untranslated strings in QA |
| **BR-05** | **18 Occasion Showcase & 8 Dedicated Service Pages** | The platform must showcase all 18 event occasions grouped into 4 categories (Social & Milestones, Corporate & Institutional, Cultural/Campus/Sports, Travel & Bespoke) and provide a `/services` hub plus 8 dedicated conversion-focused service detail pages with deliverables, FAQs, and cross-sell links. | Must Have | Phase 1 | All 18 occasions map to `#planner`; all 8 `/services/[slug]` pages live & indexed |
| **BR-06** | **Filterable Event Portfolio Gallery** | The platform must display curated real-event photography filterable across 8 categories (`All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`) with venue/guest-count captions to build buyer trust. | Must Have | Phase 1 | ≥ 30% of homepage visitors interact with gallery filters before submitting |
| **BR-07** | **Omnichannel Direct Consultation** | Visitors must be able to initiate enquiries through multiple low-friction entry points: `#planner` CTA, persistent left-edge `Plan your event` sticky tab, floating WhatsApp Business FAB (`+880 1700-000000`), direct `tel:` / `mailto:` links, and Banani office hours display (`Sat–Thu, 9:00 AM–6:00 PM`). | Must Have | Phase 1 | 100% channel reachability across desktop and mobile devices |
| **BR-08** | **Client Self-Service Portal (`/my`)** | Authenticated clients must have a secure portal (`/my`) to view submitted event designs, compare and approve itemised BDT quotations, submit menu/decor preferences, exchange coordinator messages, access shared files/mockups, view payment records, and manage guest lists (name, phone, WhatsApp, RSVP, table, arrival). | Must Have | Phase 1 | ≥ 65% of booked clients adopt `/my` for quote approval & guest management |
| **BR-09** | **Internal Admin Operations Dashboard (`/admin`)** | Ontor staff must have a role-restricted dashboard (`/admin`) to manage the enquiry-to-booking pipeline (`New → Reviewing → Quoted → Approved → Confirmed → Completed / Cancelled`), assemble itemised BDT quotes, record offline payments, and update venues, gallery items, services, and FAQs without engineering intervention. | Must Have | Phase 1 | 100% of enquiries processed inside `/admin`; zero ad-hoc spreadsheet tracking |
| **BR-10** | **Phased Advance Payment Confirmation** | In Phase 1, bookings must be confirmed only after written quotation approval and staff-verified offline advance payment (bank transfer or Banani office receipt). The data model and UI must support seamless activation of **SSLCommerz, bKash, and Nagad** online advance payments in Phase 2. | Must Have (P1 Offline) / Should Have (P2 Online) | Phase 1 & Phase 2 | 100% of confirmed bookings linked to a verified payment ledger record |
| **BR-11** | **Non-Reservation Disclaimer & Policy Transparency** | The platform must prominently display the booking disclaimer (*"Venue preferences are not reservations; bookings require team review and an approved advance payment"*) in the homepage notice strip, planner, FAQs, and Terms, alongside a transparent 30-day cancellation/refund policy and cookie consent control. | Must Have | Phase 1 | Zero legal/dispute escalations caused by misunderstood venue holds |
| **BR-12** | **Newsletter Lead Capture & Double Opt-In** | The platform must provide a footer newsletter subscription form and an optional newsletter opt-in checkbox inside the enquiry modal, enforcing double opt-in email confirmation and one-click unsubscribe compliance. | Should Have | Phase 1 | ≥ 8% non-converting visitor email capture rate; < 1% spam complaints |
| **BR-13** | **Destination Event Logistics Support** | The platform must explicitly support out-of-Dhaka destination events in **Cox's Bazar** (beach resorts such as Sayeman & Sea Pearl) and the **Sundarbans, Khulna** (chartered river cruise vessels), capturing group transportation and hotel/accommodation needs for peak Nov–Mar planning. | Must Have | Phase 1 | ≥ 15% of Q4–Q1 enquiries include destination or transport/accommodation add-ons |
| **BR-14** | **Local SEO & AI/Search Discoverability** | The platform must implement server-rendered metadata, `hreflang` alternates (`en`/`bn`), OpenGraph tags, XML sitemaps, and Schema.org JSON-LD (`LocalBusiness`, `WebSite`, `Service`, `FAQPage`) targeting Dhaka wedding, corporate, catering, and destination event searches. | Must Have | Phase 1 | Top-10 organic rankings for ≥ 15 priority Dhaka event management keywords within 6 months |
| **BR-15** | **Peak-Season Reliability & Data Privacy** | The platform must sustain 99.9% uptime and fast 4G mobile load times during peak Nov–Mar wedding surges while protecting client PII (names, phone numbers, guest lists, budgets) via encrypted transport, role-based access, and audit logging. | Must Have | Phase 1 | 99.9% uptime; 0 unauthorized PII exposures; LCP ≤ 2.5s in Dhaka |

---

## 4. Core Business Rules

1. **BR-RULE-01 (Non-Binding Venue Preference):** Selecting a venue in `#planner` records client preference only; it never holds or reserves venue inventory.
2. **BR-RULE-02 (BDT Currency Standard):** All budget inputs (`step="1000"`), itemised quotation line items, advance amounts, and invoices are denominated in whole Bangladeshi Taka (`BDT`).
3. **BR-RULE-03 (Quotation Validity Window):** Every issued itemised quotation carries an explicit expiry date (default: 7 calendar days for peak Nov–Mar dates, 14 calendar days off-peak) after which venue and catering pricing must be re-validated.
4. **BR-RULE-04 (Booking Confirmation Trigger):** An event transitions from `Approved` to `Confirmed` only when an authorized Operations Admin records a verified advance payment (typically 30%–50% depending on venue and lead time).
5. **BR-RULE-05 (Guest Account Optionality):** Visitors must be able to complete `#planner` and submit an enquiry without creating an account; upon submission, the confirmation screen offers a frictionless *"Continue in my account"* path linking the enquiry via email/phone verification.
6. **BR-RULE-06 (Operating Hours SLA):** Standard response SLA is measured against Banani office operating hours (**Saturday–Thursday, 9:00 AM–6:00 PM BST; Friday closed**).

---

## 5. Business Process Flow (As-Is vs. To-Be)

| Stage | Current Manual Process (As-Is) | Target Platform Process (To-Be) |
| --- | --- | --- |
| **1. Discovery** | Prospect sees Facebook post or referral; calls/messages WhatsApp without structured brief. | Prospect explores 18 occasions, 8 services, gallery, and designs event in `#planner` (EN or BN). |
| **2. Intake** | Coordinator asks 10–15 repetitive questions over phone/chat; details lost across devices. | Pre-filled enquiry modal captures occasion, date, guests, venue preference, budget, and add-ons into PostgreSQL. |
| **3. Quoting** | Coordinator manually builds Excel/Word quote over 2–4 days and sends static PDF on WhatsApp. | Coordinator uses `/admin` itemised BDT quote builder with templates; client notified via email and views/approves in `/my`. |
| **4. Booking** | Advance transfer confirmed informally via chat screenshots; no centralized receipt ledger. | Client transfers advance (Phase 1 offline / Phase 2 SSLCommerz, bKash, Nagad); Admin verifies & issues digital confirmation. |
| **5. Execution** | Guest lists, menu notes, and stage mockups scattered across WhatsApp groups. | Client and coordinator collaborate inside `/my` (guest RSVPs, table plan, menu choices, stage mockup files). |

---

## 6. Business Stakeholders Sign-Off Criteria

This BRD is considered fulfilled when every requirement `BR-01` through `BR-15` is traced forward into the PRD (`OEM-DOC-08`), SRS (`OEM-DOC-09`), FRD (`OEM-DOC-10`), and Requirements Traceability Matrix (`OEM-DOC-13`), and validated via User Acceptance Testing (`OEM-DOC-54`) prior to production cutover.
