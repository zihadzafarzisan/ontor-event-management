# Analytics & KPI Document — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-38` |
| **Phase** | Phase 5 — Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Growth Analytics & Product Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Public Website Funnel, Client Portal (`/my`), Admin Revenue Operations (`/admin`), GA4 & Plausible |

---

## 1. Measurement Strategy & Privacy-First Architecture

Ontor Event Management operates a **dual-layer measurement architecture** that balances marketing attribution with strict user privacy:

1. **Privacy-First Core Analytics (Plausible Analytics — Cookieless):** Tracks aggregate pageviews, referrers, UTM campaigns, language split (`en` vs. `bn`), and core funnel goals without personal cookies or cross-site tracking.
2. **Conversion & Attribution Analytics (Google Analytics 4 — Consent-Gated):** Loads *only* after the user clicks **Allow** on the Cookie Consent Toast (`ontor-cookie-choice="accepted"`). Powers Google Ads remarketing, Meta/Google conversion modeling, and granular funnel drop-off diagnostics.
3. **Server-Side Revenue Truth (PostgreSQL + `/admin` Analytics):** Authoritative tracking of `Enquiry` → `Quotation` → `Approved` → `Confirmed Booking` and realized BDT value, immune to ad-blockers.

---

## 2. End-to-End Conversion Funnel Definition

```mermaid
flowchart LR
    S1["Stage 1: Visit\nLanding / Discovery\n(100% Baseline)"]
    S2["Stage 2: Engage\nPlanner Interact / Venue Search /\nService View"]
    S3["Stage 3: Intent\nEnquiryModal Opened\n(from Planner, Header, Service, Tab)"]
    S4["Stage 4: Lead\nEnquiry Submitted\n(or WhatsApp/Phone Click)"]
    S5["Stage 5: Quoted\nAdmin Issues Itemised\nBDT Quotation"]
    S6["Stage 6: Approved\nClient Approves Quote\nin /my Portal"]
    S7["Stage 7: Confirmed\nAdvance Payment Verified\n(Realized BDT Revenue)"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7
```

---

## 3. Master KPI Framework & Launch Benchmarks

| Category | KPI Name | Formula / Definition | Launch Target (Quarter 1–2) | Data Source |
| :--- | :--- | :--- | :--- | :--- |
| **Acquisition** | Qualified Organic Sessions (BD + NRB) | Non-bounce sessions from Dhaka/Bangladesh & NRB geo hubs | `>=3,500 / month` by Month 6 | Plausible / GSC |
| **Engagement** | Planner Activation Rate | `%` of Homepage visitors interacting with `#planner` fields | `>=22%` | GA4 / Plausible |
| **Engagement** | Venue Finder Usage Rate | `%` of `#planner` users expanding the Preferred Venue accordion | `>=55%` | GA4 / Plausible |
| **Conversion** | Planner-to-Modal Progression | `enquiry_modal_open (source=planner)` / `planner_start` | `>=45%` | GA4 / Plausible |
| **Conversion** | Modal Completion Rate | `enquiry_submit_success` / `enquiry_modal_open` | `>=35%` | GA4 + Server DB |
| **Conversion** | Overall Site-to-Lead Rate | `(Enquiries + Qualified WhatsApp Starts)` / Total Sessions | `>=4.5%` | GA4 + WhatsApp |
| **Operations SLA** | First Response Time (Lead → Contact) | Median business hours from `enquiry.createdAt` to coordinator first touch | `<=4 business hours` | `/admin` DB |
| **Operations SLA** | Quote Turnaround Time | Median business hours from `enquiry.createdAt` to `quote.issuedAt` | `<=24 business hours` | `/admin` DB |
| **Commercial** | Quote-to-Booking Win Rate | `Confirmed Bookings` / `Issued Quotations` | `>=28%` | `/admin` DB |
| **Commercial** | Average Event Value (AEV) | Mean confirmed BDT contract value (segmented: Wedding vs. Corporate vs. Birthday) | Wedding `>=৳450k`; Corp `>=৳350k`; Bday `>=৳65k` | `/admin` DB |
| **Portal Adoption** | `/my` Portal Activation | `%` of quoted clients who sign into `/my` to view/approve quotes or manage RSVPs | `>=60%` | Server DB |
| **Bilingual Health** | Bengali Conversion Parity | Ratio of `bn` lead conversion rate vs. `en` lead conversion rate | `>=0.85` (ensuring zero UX friction in Bengali) | Plausible / Server DB |

---

## 4. Event Tracking Schema (GA4 & Plausible Custom Events)

All frontend events pass through a single typed wrapper `src/lib/analytics.ts` (`trackEvent(name, props)`) which automatically attaches `locale` (`en` | `bn`), `page_path`, and UTM parameters while stripping PII (never send client names, phone numbers, or emails to GA4/Plausible).

| Event Name | Trigger Point | Required Properties | Funnel Stage |
| :--- | :--- | :--- | :--- |
| `locale_switched` | User clicks `বাংলা` / `English` toggle | `from_locale`, `to_locale`, `page_path` | Global |
| `occasion_card_click` | Click on any of 18 `#events` cards | `occasion_id`, `occasion_category` (`social`/`corporate`/`cultural`/`special`) | Discovery |
| `gallery_filter_select` | Click on `#gallery` category pill | `gallery_category` (`Weddings`, `Catering`, etc.) | Discovery |
| `service_detail_view` | Pageview on `/services/[slug]` | `service_slug`, `referrer_type` | Discovery |
| `planner_start` | First field change inside `#planner` (fired once per session) | `initial_event_type` | Planner |
| `planner_venue_accordion_open` | Expand Preferred Venue drawer | `event_type`, `guest_bucket` (`<100`, `100-300`, `300-800`, `800+`) | Planner |
| `planner_venue_filter` | Area select or debounced (`800ms`) venue search | `selected_area`, `has_search_query`, `match_count` | Planner |
| `planner_venue_select` | Click `Choose` or fallback pill (`recommend` / `own`) | `selection_mode` (`curated`/`recommend`/`byo`), `venue_id` (if curated), `area` | Planner |
| `planner_venue_map_click` | Click outbound `Maps` link on a venue row | `venue_id`, `area` | Planner |
| `planner_submit` | Click `Send My Plan & Get a Free Quote` | `event_type`, `guest_bucket`, `selection_mode`, `has_transport`, `has_accommodation` | Planner → Modal |
| `enquiry_modal_open` | `EnquiryModal` opens | `trigger_source` (`header_cta`, `planner`, `service_detail`, `sticky_tab`, `footer`, `faq`, `why_section`), `prefilled_event_type` | Modal |
| `enquiry_submit_error` | Client or server validation failure in modal | `error_fields` (e.g. `phone`, `name`), `error_type` (`validation`/`network`) | Modal |
| `generate_lead` *(GA4 recommended)* | Successful `POST /api/enquiries` response | `event_type`, `guest_bucket`, `budget_tier_bdt`, `trigger_source`, `locale`, `currency: "BDT"`, `value` (estimated lead score) | Lead Confirmed |
| `whatsapp_click` | Click WhatsApp FAB, Service Hero WA button, Modal WA link, or Footer WA | `placement` (`fab`, `service_hero`, `modal_fallback`, `modal_success`, `footer`), `service_slug` | Lead Alternate |
| `phone_click` | Click `tel:+8801700000000` | `placement` (`top_bar`, `modal_fallback`, `footer`) | Lead Alternate |
| `newsletter_subscribe` | Successful footer newsletter signup | `locale` | Nurture |
| `portal_quote_approved` *(Server Event)* | Client approves quote in `/my` | `occasion_category`, `quote_bdt_tier`, `days_since_enquiry` | Approval |
| `booking_confirmed` *(Server Event)* | Admin verifies advance payment | `occasion_category`, `confirmed_bdt_value`, `utm_source`, `utm_campaign` | Revenue |

---

## 5. Executive & Operational Dashboards

### 5.1 Live Admin Revenue & Pipeline Dashboard (`/admin`)
Built directly into the Next.js Admin shell querying PostgreSQL materialized views:
* **Top KPI Row (Current 30 Days vs. Prior 30 Days):** New Enquiries, Quotes Issued, Confirmed Bookings, Confirmed Pipeline Value (`৳ BDT`).
* **Funnel Drop-Off Bar:** `Enquiries → Reviewed → Quoted → Approved → Confirmed` with exact conversion percentages.
* **SLA Watchlist:** Highlighted amber rows (`#fff4d9`) for any `NEW` enquiry untouched `>4 hours` or `QUOTED` lead expiring within `48 hours`.
* **Top Performing Occasions & Areas:** Ranked breakdown of leads and confirmed BDT value by occasion (e.g. Weddings vs. Corporate) and Dhaka neighborhood (Gulshan, Banani, Uttara, Bashundhara, Cox's Bazar).

### 5.2 Marketing Attribution Dashboard (Looker Studio / Plausible Shared View)
Reviewed weekly every Sunday morning (start of the Bangladesh workweek):
* Channel ROI table (`Organic EN`, `Organic BN`, `Facebook/Instagram Ads`, `Google Search Ads`, `WhatsApp Direct`, `LinkedIn Corporate`) mapped against `generate_lead` count and server-side `booking_confirmed` BDT value.
* Device & Locale Diagnostics: Mobile vs. Desktop conversion gap and `en` vs. `bn` planner drop-off comparison.
