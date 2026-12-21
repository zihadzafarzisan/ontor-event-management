# Interactive Prototype Specification — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-22` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Usability Validation |
| **Owner** | Lead UX Designer & Frontend Architect |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Live Next.js 15 Interactive Prototype (`npm run dev`), Figma Companion Flows, Usability Testing Program |

---

## 1. Prototype Strategy (Code-First Live Prototype)

Rather than maintaining a stale static click-through deck, Ontor Event Management uses the **live Next.js 15 App Router scaffold (`src/app/**`, `src/components/**`)** as the canonical high-fidelity interactive prototype, backed by deterministic data in `src/data/site.ts`. This allows real Bangladeshi prospective clients and internal Dhaka coordinators to test actual fluid typography, Bengali script toggling, live venue search filtering, and mobile touch ergonomics on real Android and iOS devices before backend APIs are wired.

---

## 2. Clickable Prototype Flows & State Coverage

### 2.1 Prototype Flow Matrix

| Flow ID | Prototype Journey | Interactive Controls Exercised | Prototype States Covered |
| :--- | :--- | :--- | :--- |
| **PT-01** | **Bilingual Homepage Exploration** | Top-bar language toggle (`বাংলা` ↔ `English`), Desktop `Events` & `Our Services` hover dropdowns, Mobile drawer (`<1024px`), Cookie Toast (`Allow` / `No, thanks`) | EN default, BN live switch, localStorage persistence across reload, mobile drawer open/close |
| **PT-02** | **Event Design Studio → Pre-Filled Quote Modal** | Occasion dropdown (18 items), Guest count input (`1–100000`), Venue Accordion toggle, Area dropdown (25 areas), Live venue search input (`Sheraton`, `ICCB`, `Resort`), Quick fallback pills (`Please recommend`, `I have my own venue`), Google Maps external link, Add-on checkboxes (`Transportation`, `Accommodation`), Submit button | Default collapsed venue, expanded filtered list, 0-match empty state, venue selected highlight, modal hydrated with pipe-delimited summary, form submitted confirmation + `Continue in my account →` reveal |
| **PT-03** | **Service Discovery & Cross-Sell Loop** | `/services` Hub grid → `/services/wedding-event-management` (or any of 8 slugs) → Expand 3 `<details>` FAQs → Click `Get a Free Quote` (auto-fills `Weddings`) → Click related cross-sell card | All 8 dynamic routes, pre-filled modal per service, 404 fallback for invalid slug |
| **PT-04** | **Gallery Filtering & Floating Conversion Triggers** | Click 8 category pills (`All`, `Weddings`, `Corporate Events`, `Catering`, etc.), click Left-edge vertical `Plan your event` sticky tab, click Bottom-right WhatsApp FAB | Active pill Navy inversion, filtered grid count transition, modal open with empty prefill from floating tab |
| **PT-05** | **FAQ Self-Service & Portal Auth Gate** | Navigate `/faq` → Expand/collapse `<details>` items → Click `Get a Free Quote`; Navigate `/my` → Submit email/password or click `Create an account` | Accordion multi-open behavior, `/my` Notice Cream preview banner (`#fff4d9`) |
| **PT-06** | **Phase-2 Mocked Portal & Admin Click-Through** *(Figma / Staging Preview)* | `/my/events/[id]/quotes` Approve Quotation modal, `/my/events/[id]/guests` RSVP status toggle, `/admin/quotes/new` line-item BDT total calculation | Quotation `QUOTED` → `APPROVED` transition, BDT subtotal & 40% advance auto-calculation, Admin payment slip verification toggle |

---

## 3. Prototype State Machine (`#planner` & `EnquiryModal`)

```mermaid
stateDiagram-v2
    [*] --> PlannerIdle
    PlannerIdle --> VenueFinderOpen : Click Preferred Venue header
    VenueFinderOpen --> VenueFiltering : Select Area or Type Search
    VenueFiltering --> VenueEmptyState : 0 matches
    VenueEmptyState --> VenueFiltering : Clear filter or click BYO pill
    VenueFiltering --> PlannerConfigured : Click Choose Venue / Fallback Pill
    VenueFinderOpen --> PlannerConfigured : Click Fallback Pill
    PlannerIdle --> PlannerConfigured : Edit Event Type / Guests / Add-ons
    PlannerConfigured --> ModalOpenPrefilled : Click Send My Plan & Get a Free Quote
    ModalOpenPrefilled --> ModalValidationError : Submit with missing Name or Phone
    ModalValidationError --> ModalOpenPrefilled : Correct required inputs
    ModalOpenPrefilled --> ModalSuccess : Valid submit
    ModalOpenPrefilled --> PlannerConfigured : Click X or Esc (state preserved)
    ModalSuccess --> PlannerPostSubmit : Click Back to site (reveals /my link)
    ModalSuccess --> WhatsAppHandoff : Click WhatsApp button
```

---

## 4. Usability Testing Script & Protocol

### 4.1 Participant Recruitment Profile (8–10 Participants)

Conduct moderated 30-minute remote or in-person (Banani office) sessions with representative Dhaka & expatriate Bangladeshi users across **Android mobile (`60%`)** and **Desktop (`40%`)**:
* **3 Wedding Planners/Families:** Planning a Holud/Reception in Dhaka within 6–12 months (1 Bengali-first user, 2 bilingual users).
* **2 Corporate HR / Admin Managers:** Organizing a 300–1,000 person AGM, dealer meet, or ICCB exhibition.
* **2 Social / Birthday / Destination Organizers:** Planning a Dhanmondi rooftop birthday or Cox's Bazar reunion.
* **2 Internal Event Coordinators:** Testing lead readability and quotation workflow expectations.

### 4.2 Moderated Task Scenarios

| Task # | Persona Focus | Exact Task Prompt Given to Participant | Target Success Metric |
| :--- | :--- | :--- | :--- |
| **T1** | First Impression & Trust | *"Spend 20 seconds on the homepage without scrolling past the notice strip. In your own words, what does Ontor Event Management do, and can you book a hotel hall instantly here?"* | `>=90%` accurately identify custom BDT quote model and understand venue preferences are **not** instant reservations. |
| **T2** | Planner + Curated Venue | *"You are planning a 500-guest Wedding Reception in Banani or Gulshan and need hotel accommodation for out-of-town relatives. Use the site to find a 5-star hotel in Banani and submit a quote request."* | `>=85%` complete in `<90s` without moderator hints; verify pre-fill carries `Sheraton Dhaka`, `500`, and `Accommodation` into modal. |
| **T3** | BYO Venue + Bengali Mode | *"Switch the website into Bengali. Imagine you want to host a 120-guest Birthday Party on your own Dhanmondi apartment rooftop. Request a quote for that."* | `>=90%` locate `বাংলা` toggle in `<15s` and select `"আমার নিজস্ব ভেন্যু আছে"` inside the venue accordion. |
| **T4** | Corporate Service Verification | *"You work in HR and need to confirm whether Ontor provides formal corporate invoices and LED walls for an AGM. Find the answer and locate how to get a quote."* | `>=85%` navigate to `/services/corporate-events` and expand the FAQ within `<60s`. |
| **T5** | Mobile Recovery & Escape Hatch | *"On your phone, suppose you have a rough budget of 6 lakh BDT but prefer chatting instead of filling out a long form. Show how you would reach Ontor immediately."* | `100%` spot either the bottom-right WhatsApp FAB or the modal WhatsApp/Phone footer within `<10s`. |

### 4.3 Quantitative Benchmarks & Exit Criteria

The interactive prototype passes Phase 3 UX sign-off and clears for Phase 6 full-stack build when all thresholds are met:
* **Task Completion Rate (Unassisted):** `>=85%` across T1–T5.
* **Median Time to First Quote Submission (T2):** `<=75 seconds` on desktop, `<=95 seconds` on mobile.
* **System Usability Scale (SUS) Score:** `>=78 / 100`.
* **Zero Critical Usability Blockers:** No participant loses form progress when switching languages, fails to dismiss the cookie toast on a `390px` viewport, or misunderstands the non-reservation notice.

### 4.4 Post-Session Debrief Questions
1. *Was there any moment where you expected to see a fixed package price instead of requesting a free BDT quotation?*
2. *In Bengali mode, did any button label or event title feel unnatural or hard to read?*
3. *After submitting your plan, what would make you most likely to log into the "My Events" portal versus continuing on WhatsApp?*
