# User Flow Document — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-18` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Senior UX Designer |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Public Conversion Funnel, Service Discovery, Client Portal (`/my`), Admin Operations (`/admin`) |

---

## 1. Flow Overview & Conversion Principles

Every user flow on Ontor Event Management is engineered around three principles derived from Bangladeshi event-buying behavior:
1. **Zero Forced Sign-Up Before Enquiry:** Users explore all 18 occasions, filter curated venues, and submit a full event plan without creating an account. Account creation (`/my`) is offered *after* submission to track quotations and RSVPs.
2. **Pre-Filled Context Preservation:** Selections made on an occasion card, service page, or inside `#planner` automatically hydrate the `EnquiryModal` fields so users never type the same detail twice.
3. **Human Escape Hatches Everywhere:** At every decision point (especially budget or custom venue hesitation), a direct **WhatsApp** or **Phone** fallback sits one tap away.

---

## 2. Flow 1 — Event Design Studio (`#planner`) to Free BDT Quote

**Primary Actor:** Prospective Host (Wedding Family, Corporate HR, Birthday Organizer, Destination Planner)  
**Entry Points:** Homepage Hero `Start Designing Your Event`, Nav `Design Your Event`, Occasion Card `Plan your event →`, Final CTA `Get a Free Quote`  
**Success Outcome:** Validated enquiry persisted in PostgreSQL, reference ID generated (e.g. `OEM-2026-0142`), confirmation email + WhatsApp alert sent, and optional `/my` portal invite unlocked.

```mermaid
flowchart TD
    START(["Visitor lands on Homepage or scrolls to #planner"])
    STEP1["Select Event Type\n(18 Occasions dropdown; pre-selected if arriving from Occasion Card)"]
    STEP2["Enter Expected Guests\n(Default: 300; Range: 1–100,000)"]
    STEP3{"Open Preferred Venue\nAccordion?"}
    DEF_VEN["Keep Default:\n'Please recommend a venue'"]
    VEN_FILTER["Filter by Area (25 options)\nand/or Live Search (Sheraton, ICCB, Resort...)"]
    VEN_PICK{"Venue Choice"}
    PICK_CUR["Click 'Choose' on Curated Venue\n(Optional: 'Maps' opens Google Maps in new tab)"]
    PICK_BYO["Click Quick Pill:\n'I have my own venue'"]
    PICK_REC["Click Quick Pill:\n'Please recommend a venue'"]
    ADDONS["Toggle Optional Add-ons:\n[ ] Transportation  [ ] Accommodation"]
    SUBMIT_PLAN["Click 'Send My Plan & Get a Free Quote'"]
    OPEN_MODAL["EnquiryModal opens pre-filled with:\nEvent Type, Guests, Venue/Area/Add-ons in Message"]
    FILL_MODAL["Fill Required Contact Fields:\nName*, Phone/WhatsApp*, Email, Event Date, Budget (BDT)"]
    VALIDATE{"Client & Server\nValidation Pass?"}
    ERR_STATE["Inline field errors highlighted in red\nFocus moves to first invalid input"]
    SUBMIT_API["POST /api/enquiries\nPersist Enquiry + Send Resend Email + Admin Alert"]
    SUCCESS["Modal Success State:\nRef ID + 'Chat on WhatsApp' + 'Track in /my Portal'"]
    POST_LINK["Planner reveals 'Continue in my account ->' link"]

    START --> STEP1 --> STEP2 --> STEP3
    STEP3 -- "No" --> DEF_VEN --> ADDONS
    STEP3 -- "Yes" --> VEN_FILTER --> VEN_PICK
    VEN_PICK -- "Directory Match" --> PICK_CUR --> ADDONS
    VEN_PICK -- "Own Space" --> PICK_BYO --> ADDONS
    VEN_PICK -- "Need Advice" --> PICK_REC --> ADDONS
    ADDONS --> SUBMIT_PLAN --> OPEN_MODAL --> FILL_MODAL --> VALIDATE
    VALIDATE -- "No" --> ERR_STATE --> FILL_MODAL
    VALIDATE -- "Yes" --> SUBMIT_API --> SUCCESS --> POST_LINK
```

### Edge Cases & Recovery Paths (Flow 1)
* **No Venues Match Search Filter:** Empty state inside the venue list displays *"No venues match that filter. Select 'I have my own venue' or describe it in the quote note."* with one-click reset.
* **Modal Dismissed Accidentally:** Closing `EnquiryModal` preserves all `#planner` inputs in component state; re-clicking `Send My Plan & Get a Free Quote` restores the exact prefill.
* **Network Failure on Submit:** Modal retains all user input, displays an inline retry alert, and offers a pre-populated `WhatsApp` link carrying the user's event summary so the lead is never lost.

---

## 3. Flow 2 — Service Discovery & Inspiration Exploration

**Primary Actor:** Research-stage Visitor comparing wedding, corporate, decor, catering, or destination capabilities  
**Entry Points:** Organic search (Google EN/BN), Header `Our Services` dropdown, Homepage `#services` grid, Homepage `#gallery`

```mermaid
flowchart TD
    ENTRY(["Visitor enters via Search, Nav, or Homepage"])
    PATH{"Discovery Mode"}
    HUB["/services Hub\nScan 8 core services with taglines"]
    DETAIL["/services/[slug]\nHero + Tagline + Deliverables Checklist + 3 FAQs"]
    GAL["Homepage #gallery\nFilter by 8 categories\n(All, Weddings, Corporate, Catering...)"]
    FAQ_P["/faq Page\nExpand 10+ policy & pricing accordions"]
    EVAL{"Ready to Enquire?"}
    XSELL["Click 1 of 3 'More ways to celebrate'\nRelated Service Cards"]
    CTA_Q["Click 'Get a Free Quote'\nOpens EnquiryModal pre-filled with Service Name"]
    CTA_WA["Click 'WhatsApp'\nOpens wa.me with service-specific greeting"]
    CONVERT(["Lead Captured"])

    ENTRY --> PATH
    PATH -- "Browse All" --> HUB --> DETAIL
    PATH -- "Direct SEO Landing" --> DETAIL
    PATH -- "Visual Proof" --> GAL --> EVAL
    PATH -- "Policy Questions" --> FAQ_P --> EVAL
    DETAIL --> EVAL
    EVAL -- "Explore Adjacent Service" --> XSELL --> DETAIL
    EVAL -- "Request Quote" --> CTA_Q --> CONVERT
    EVAL -- "Instant Chat" --> CTA_WA --> CONVERT
```

---

## 4. Flow 3 — Client Portal (`/my`): Quotation Approval & Guest RSVP Management

**Primary Actor:** Authenticated Client (`CLIENT` role)  
**Preconditions:** Client submitted an enquiry (or registered at `/my`) and received a notification that their itemised BDT quotation is ready.

```mermaid
flowchart TD
    AUTH_IN(["Client opens /my or clicks Email/WhatsApp Quote Link"])
    IS_AUTH{"Active Session?"}
    LOGIN["Sign In (Email + Password / Magic Link)\nor Create Account linked by email/phone"]
    DASH["/my/events Dashboard\nView Active Event Card & Status Stepper"]
    TAB{"Select Event Module"}

    Q_VIEW["/my/events/[id]/quotes\nInspect Itemised BDT Line Items & Validity Date"]
    Q_DEC{"Client Decision"}
    Q_REV["Submit Revision Note\n(e.g., adjust guest count or swap decor tier)\n-> Status: REVISION_REQUESTED"]
    Q_APP["Accept Terms & Click 'Approve Quotation'\n-> Status: APPROVED"]
    PAY_INST["/my/events/[id]/payments\nView Advance Amount (BDT) + Bank/Office Instructions\nUpload Transfer Slip (Phase 2: Online bKash/SSLCommerz)"]
    PAY_WAIT["Status: ADVANCE_SUBMITTED\nAwaiting Finance Verification"]
    CONFIRMED(["Booking Confirmed!\nOfficial Receipt & Coordinator Run-of-Show Unlocked"])

    G_VIEW["/my/events/[id]/guests\nAdd Guests / Import CSV / Assign Tables"]
    G_SHARE["Copy / Send Personalized WhatsApp RSVP Link\n(/rsvp/[token])"]
    G_RESP["Guest submits RSVP (Attending / Declined / Dietary Notes)"]
    G_SYNC["Live Headcount & Table Utilization Updates in /my"]

    M_VIEW["/my/events/[id]/choices\nSelect Menu Items + Approve Stage Mockups"]

    AUTH_IN --> IS_AUTH
    IS_AUTH -- "No" --> LOGIN --> DASH
    IS_AUTH -- "Yes" --> DASH
    DASH --> TAB
    TAB -- "Quotations" --> Q_VIEW --> Q_DEC
    Q_DEC -- "Need Changes" --> Q_REV --> DASH
    Q_DEC -- "Approve" --> Q_APP --> PAY_INST --> PAY_WAIT --> CONFIRMED
    TAB -- "Guest List & RSVPs" --> G_VIEW --> G_SHARE --> G_RESP --> G_SYNC
    TAB -- "Menus & Decor" --> M_VIEW
```

---

## 5. Flow 4 — Admin Operations (`/admin`): Enquiry Triage to Confirmed Booking

**Primary Actor:** Ontor Event Coordinator (`COORDINATOR`) & Finance Officer (`FINANCE`)  
**Trigger:** New enquiry arrives from `#planner` or `EnquiryModal` (`POST /api/enquiries`).

```mermaid
flowchart TD
    NEW_LEAD(["New Enquiry Notification\n(Email + /admin/enquiries badge)"])
    TRIAGE["Coordinator opens /admin/enquiries/[id]\nReviews Occasion, Guests, Venue Pref, Date, Budget"]
    CHECK_VEN{"Venue Availability &\nFeasibility Check"}
    CONTACT["Call / WhatsApp Client for clarifications\nLog call notes in Enquiry Timeline"]
    BUILD_Q["Open /admin/quotes/new\nAdd Itemised BDT Line Items:\nVenue, Stage/Decor, Catering (x guests), AV, Transport, Hotel"]
    SET_TERMS["Set Quote Expiry (e.g. 7 days)\n& Required Advance % (e.g. 30–50%)"]
    PREVIEW["Generate Branded BDT PDF\nReview Totals & Taxes"]
    SEND_Q["Click 'Issue Quotation'\nStatus -> QUOTED\nAuto-publishes to /my + Sends Email/WhatsApp Link"]
    CLIENT_ACT{"Client Action"}
    REVISE["Duplicate Quote -> v2\nAdjust line items & re-issue"]
    APPROVE["Client Approves Quote\nUploads Bank/Office Advance Slip"]
    FIN_CHECK{"Finance Verifies\nAdvance Payment?"}
    REJECT_SLIP["Flag Slip Issue\nNotify Client to Re-upload"]
    CONFIRM_BK["Mark Advance VERIFIED\nStatus -> CONFIRMED\nAuto-generate Receipt PDF & Lock Event Calendar"]

    NEW_LEAD --> TRIAGE --> CHECK_VEN
    CHECK_VEN -- "Need Clarification" --> CONTACT --> BUILD_Q
    CHECK_VEN -- "Clear Scope" --> BUILD_Q
    BUILD_Q --> SET_TERMS --> PREVIEW --> SEND_Q --> CLIENT_ACT
    CLIENT_ACT -- "Requests Revision" --> REVISE --> SEND_Q
    CLIENT_ACT -- "Approves & Pays Advance" --> APPROVE --> FIN_CHECK
    FIN_CHECK -- "Mismatch" --> REJECT_SLIP --> APPROVE
    FIN_CHECK -- "Verified" --> CONFIRM_BK
```

---

## 6. Cross-Cutting Interaction Flows

### 6.1 Bilingual Language Switch Flow
1. User clicks `বাংলা` (or `English`) in the Top Utility Bar (`SiteHeader`).
2. `LocaleContext.toggleLocale()` updates state, writes `ontor-locale` to `localStorage` (and cookie for SSR parity), and updates `document.documentElement.lang`.
3. Every visible component—navigation, hero, 18 occasion titles, planner labels, modal copy, FAQs, and footer—re-renders in place without losing scroll position or partially filled form values.

### 6.2 Cookie / Storage Consent Flow
1. On first visit (`!localStorage.getItem("ontor-cookie-choice")`), `FloatingUI` slides in the bottom-center toast.
2. Clicking **Allow** sets `ontor-cookie-choice="accepted"` and enables optional analytics scripts (GA4/Plausible).
3. Clicking **No, thanks** sets `ontor-cookie-choice="declined"`, suppresses marketing/analytics tags, and keeps only strictly necessary locale/session storage.
4. Users can reopen cookie preferences anytime from the site footer `Cookie Preferences` trigger.
