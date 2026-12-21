# Wireframe Document — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-19` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Senior UI/UX Designer |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Homepage (`/`), Event Design Studio (`#planner`), Service Detail (`/services/[slug]`), FAQ (`/faq`), Client Portal (`/my`), Admin Dashboard (`/admin`) |

---

## 1. Layout Grid & Viewport Assumptions

All wireframes below adhere to the `1320px` max-width `.section-container` (`24px` mobile padding, `28px` tablet/desktop padding) across two reference frames:
* **Desktop Reference:** `1440px` viewport (`12-column` grid, `lg:` breakpoint `1024px+`, `xl:` `1280px+`).
* **Mobile Reference:** `390px` viewport (single-column stack, touch targets `>=44px`, bottom-safe spacing for WhatsApp FAB).

---

## 2. Homepage Wireframe (`/`)

### 2.1 Desktop (`1440px`)

```text
+======================================================================================+
| TOP UTILITY BAR (#10243a, 36px)                                                      |
| Ontor Event Management Bangladesh    [Phone] [Email] [My events] [Dhaka] [বাংলা]     |
+--------------------------------------------------------------------------------------+
| MAIN HEADER (#ffffff, sticky, 64px)                                                  |
| (O) Ontor Events    Home  Events v  Design  Services v  Gallery  FAQ  Contact [Start]|
|     MANAGEMENT                                                                [Plan ]|
+======================================================================================+
| HERO SECTION (Full-bleed Stage Photo + Deep Navy/Teal Overlay, ~540px)               |
|                                                                                      |
|  [col-span-7]                                         [col-span-5]                   |
|  YOUR OCCASION · YOUR VISION · OUR EXPERTISE               /-----------------\       |
|                                                           /     (( * ))       \      |
|  Your Event. We Do It                                    |    ONTOR EVENTS     |     |
|  Your Way.                                               |                     |     |
|                                                          |    You Design.      |     |
|  Design your perfect event online. Our Dhaka-based       |    We Deliver.      |     |
|  team reviews your plan and delivers an itemised...      |  Weddings·Corp·Dest |     |
|                                                          | ------------------- |     |
|  [ Start Designing Your Event ] [ Explore Event Ideas ]  | Dhaka·Cox's·Sundar  |     |
|                                                          +---------------------+     |
+======================================================================================+
| NOTICE STRIP (#fff4d9, text #563b0e, centered)                                       |
| Venue preferences are not reservations; bookings require review & approved advance.  |
+======================================================================================+
| #events — OCCASION CATEGORIES GRID (#f7f5f0, 5 columns on xl:)                       |
| DISCOVER YOUR OCCASION / Every Occasion. Beautifully Planned.                        |
| +----------+ +----------+ +----------+ +----------+ +----------+                     |
| |[Img/Grad]| |[Img/Grad]| |[Img/Grad]| |[Img/Grad]| |[Img/Grad]|   (18 total cards   |
| |Weddings  | |Engagement| |Birthdays | |Annivers. | |Reunions  |    wrapping cleanly |
| |Hook text | |Hook text | |Hook text | |Hook text | |Hook text |    into 4 rows)     |
| |Plan ->   | |Plan ->   | |Plan ->   | |Plan ->   | |Plan ->   |                     |
| +----------+ +----------+ +----------+ +----------+ +----------+                     |
+======================================================================================+
| HOW IT WORKS BAND (#10243a, 4 columns)                                               |
|            HOW IT WORKS / Four Simple Steps to Celebrate                             |
| +---------------+  +---------------+  +---------------+  +---------------+           |
| | 01  Design    |  | 02  Submit    |  | 03  Confirm   |  | 04  Celebrate |           |
| | Pick ideas... |  | Share plan... |  | Approve BDT.. |  | Relax while.. |           |
| +---------------+  +---------------+  +---------------+  +---------------+           |
+======================================================================================+
| #planner — EVENT DESIGN STUDIO (#ffffff, 12-col: 5 left / 7 right)  [See Section 3]  |
+======================================================================================+
| #why — WHY CHOOSE ONTOR (#f7f5f0, 4-col grid x 2 rows)                               |
| WHY ONTOR / You Celebrate. We Handle Details.    [Plan My Event] [Get a Free Quote]  |
| ||Personalized  ||Transparent   ||Stress-Free   ||Exceptional Catering               |
| ||Coordination  ||Smart Mgmt    ||All-in-One    ||Dedicated Support                  |
+======================================================================================+
| #services — CORE SERVICES (#ffffff, 4-col grid x 2 rows -> /services/[slug])         |
| [Planning] [Weddings] [Corporate] [Conferences]                                      |
| [Birthdays] [Stage & Decor] [Catering] [Destination]                                 |
+======================================================================================+
| #gallery — FILTERABLE PHOTO GALLERY (#f7f5f0)                                        |
| (All*) (Weddings) (Birthday) (Corporate) (Stage) (Catering) (Cultural) (Special)     |
| [ 4:3 Photo ] [ 4:3 Photo ] [ 4:3 Photo ] [ 4:3 Photo ]                              |
| [ 4:3 Photo ] [ 4:3 Photo ] [ 4:3 Photo ] [ 4:3 Photo ]                              |
+======================================================================================+
| #contact — FINAL CTA BAND (#176b68 Teal, centered)                                   |
| Your Perfect Event Starts Here.  [ Get a Free Quote ] [ Send an Enquiry ]            |
+======================================================================================+
| FOOTER (#10243a, 5-col: Brand[2] | Events[1] | Services[1] | Actions+Newsletter[1])  |
+======================================================================================+
| FLOATING: [Left Sticky Tab: PLAN YOUR EVENT]   [Bottom Toast: Cookie]   [WA FAB (o)] |
+======================================================================================+
```

### 2.2 Mobile (`390px`)

```text
+-----------------------------------+
| Ontor Event Management Bangladesh |
| [Tel]  [My events]      [বাংলা]   |
+-----------------------------------+
| (O) Ontor Events          [ === ] |
+-----------------------------------+
| HERO (#10243a gradient)           |
| YOUR OCCASION · YOUR VISION...    |
| Your Event. We Do It Your Way.    |
| Subtitle copy (3 lines)...        |
| [  Start Designing Your Event   ] |
| [      Explore Event Ideas      ] |
|       /---------------\           |
|      |    (( * ))      |          |
|      |  You Design.    |          |
|      |  We Deliver.    |          |
|      +-----------------+          |
+-----------------------------------+
| [Notice Strip #fff4d9 - 2 lines]  |
+-----------------------------------+
| #events (1-col or 2-col compact)  |
| [Weddings Card]                   |
| [Engagement Card]                 |
| ...                               |
+-----------------------------------+
| #planner (Stacked: Intro -> Form) |
+-----------------------------------+
| #why (1-col gold-bordered cards)  |
+-----------------------------------+
| #services (1-col service cards)   |
+-----------------------------------+
| #gallery (Horizontal wrap pills)  |
| [ 4:3 Photo Card ]                |
+-----------------------------------+
| #contact (Teal CTA stack)         |
+-----------------------------------+
| Footer (Stacked cols + Newsletter)|
|                        [WA FAB(o)]|
+-----------------------------------+
```

---

## 3. Event Design Studio (`#planner`) & Enquiry Modal Wireframe

### 3.1 Planner Studio — Desktop (`12-col`)

```text
+----------------------------------+  +------------------------------------------------+
| [col-span-5]                     |  | [col-span-7] Elevated White Card (shadow-xl)   |
| EVENT DESIGN STUDIO              |  | Design Your Event                          (*) |
| You Imagine It. We Bring It      |  | Step 1 of 2 · Share preferences for free quote |
| to Life.                         |  |------------------------------------------------|
| Intro paragraph explaining free  |  | [Event type            v] [Expected guests 300]|
| itemised BDT quotation...        |  |                                                |
|                                  |  | +--------------------------------------------+ |
| +------------------------------+ |  | | PREFERRED VENUE                        [v] | |
| | [Icon] Find the Perfect      | |  | | Please recommend a venue                   | |
| | Setting for Your Occasion.   | |  | +--------------------------------------------+ |
| | 5-star hotels, convention    | |  | | [Area: All areas v] [Search: Sheraton... ] | |
| | halls, clubs, Cox's Bazar... | |  | | (Please recommend*) (I have my own venue)  | |
| | (Dhaka 22+) (Cox's) (Sundar) | |  | | Matching venues: 19                        | |
| +------------------------------+ |  | | +----------------------------------------+ | |
|                                  |  | | | InterContinental Dhaka  [Maps] [Choose]| | |
|                                  |  | | | Shahbagh · 5-Star · 800+ guests        | | |
|                                  |  | | |----------------------------------------| | |
|                                  |  | | | Sheraton Dhaka          [Maps] [Choose]| | |
|                                  |  | | | Banani · 5-Star · 700+ guests          | | |
|                                  |  | | +----------------------------------------+ | |
|                                  |  | +--------------------------------------------+ |
|                                  |  |                                                |
|                                  |  | [ [ ] Transportation ] [ [ ] Accommodation ]   |
|                                  |  |                                                |
|                                  |  | [      Send My Plan & Get a Free Quote       ] |
|                                  |  |        (Post-submit: Continue in my account ->)|
|                                  |  | Venue preferences are not reservations...      |
+----------------------------------+  +------------------------------------------------+
```

### 3.2 Pre-Filled Enquiry Modal (`max-w-xl`, centered overlay)

```text
+----------------------------------------------------+
| Plan your event with us                        [X] |
| Free, non-binding enquiry · Itemised BDT quotation |
+----------------------------------------------------+
| [Your name *           ] [Phone or WhatsApp *    ] |
| [Email                 ] [Event type (pre-fill) v] |
| [Event date ] [Guests: 300] [Budget (BDT): 500000] |
| [Message & Venue Preferences (auto-populated):   ] |
| [Venue preference: Sheraton Dhaka | Add-ons: ... ] |
| [ ] Send me seasonal event ideas & offers          |
| [                 Send enquiry                   ] |
|----------------------------------------------------|
| Prefer to talk?  [Phone +880 1700...]  [WhatsApp]  |
+----------------------------------------------------+
```

---

## 4. Service Detail Page Wireframe (`/services/[slug]`)

```text
+======================================================================================+
| SERVICE HERO (Full-width gradient / real event photo scrim, max-w-4xl container)     |
| <- All Services                                                                      |
| Wedding Event Management                                                             |
| Holud, Mehndi, Akd, Wedding Reception & Walima crafted with grace.                   |
| [ Get a Free Quote (Gold) ]  [ WhatsApp (Outline Light) ]                            |
| Banani, Dhaka · Free itemised BDT quotation · Dedicated coordinator                  |
+======================================================================================+
| MAIN CONTENT COLUMN (max-w-4xl on #f7f5f0 Ivory)                                     |
|                                                                                      |
| +----------------------------------------------------------------------------------+ |
| | Description Paragraph explaining Ontor's approach and execution standards...     | |
| |                                                                                  | |
| | What is included                                                                 | |
| | (v) Custom Holud, Akd, Reception stages   (v) Entry gates & floral aisles        | |
| | (v) Traditional menu & live counters      (v) Bridal coordination & photo crew   | |
| +----------------------------------------------------------------------------------+ |
|                                                                                      |
| Questions & Answers                                                                  |
| +----------------------------------------------------------------------------------+ |
| | Do you handle multi-day wedding packages?                                    [v] | |
| +----------------------------------------------------------------------------------+ |
| | Can we customize the stage colors and flowers?                               [v] | |
| +----------------------------------------------------------------------------------+ |
| | Do you coordinate out-of-town guest stays?                                   [v] | |
| +----------------------------------------------------------------------------------+ |
|                                                                                      |
| More ways to celebrate (3-col desktop / 1-col mobile cross-sell cards)               |
| +-----------------------+  +-----------------------+  +-----------------------+      |
| | Event Planning        |  | Stage & Decor         |  | Catering              |      |
| | Hook copy...          |  | Hook copy...          |  | Hook copy...          |      |
| | View ->               |  | View ->               |  | View ->               |      |
| +-----------------------+  +-----------------------+  +-----------------------+      |
+======================================================================================+
```

---

## 5. FAQ Page Wireframe (`/faq`)

```text
+--------------------------------------------------------------+
|                       FAQ (Teal Kicker)                      |
|                  Frequently Asked Questions                  |
|   Everything you need to know about quotations & bookings.   |
|                                                              |
| +----------------------------------------------------------+ |
| | Q1: What types of events does Ontor handle?          [v] | |
| +----------------------------------------------------------+ |
| | Q2: Are quotations free and itemised?                [^] | |
| |----------------------------------------------------------| |
| | Yes. Every plan submitted through our Event Design...    | |
| +----------------------------------------------------------+ |
| | Q3–Q10 Expandable <details> Accordion Items...       [v] | |
| +----------------------------------------------------------+ |
|                                                              |
| +----------------------------------------------------------+ |
| | (Deep Navy Card)       Still have questions?             | |
| | Send us an enquiry and our planning team will respond.   | |
| |                  [ Get a Free Quote ]                    | |
| +----------------------------------------------------------+ |
+--------------------------------------------------------------+
```

---

## 6. Client Portal Wireframe (`/my` Auth & `/my/events/[id]`)

### 6.1 Portal Auth Gate (`/my` — Desktop & Mobile Centered)

```text
+--------------------------------------+
|                (( * ))               |
|           My Events Portal           |
| Ontor Event Management · Quotes/RSVP |
|--------------------------------------|
| [Optional Notice Banner #fff4d9]     |
| Email       [ you@example.com      ] |
| Password    [ ••••••••             ] |
| [ (Lock) Sign in (Gold full-width) ] |
|--------------------------------------|
| <- Back to website    Create account |
+--------------------------------------+
```

### 6.2 Authenticated Event Workspace (`/my/events/[id]/quotes` & `/guests`)

```text
+================+=====================================================================+
| PORTAL SIDEBAR | EVENT HEADER: Karim & Nadia Wedding Reception · Ref OEM-2026-0142   |
| (#ffffff)      | Status: [1.Design v] -> [2.Quoted *] -> [3.Approved] -> [4.Confirmed]|
|                +---------------------------------------------------------------------+
| * Overview     | TABS: [Quotations*] [Menus & Decor] [Guests & RSVPs] [Payments] [Msg]|
| * Quotations   +---------------------------------------------------------------------+
| * Menus/Decor  | QUOTATION #Q-2026-088 (Valid until 30 Dec 2026)     [Download PDF]  |
| * Guests/RSVP  | +--------------------------------------+--------+-------+---------+ |
| * Payments     | | Item Description                     | Qty    | Rate  | Total   | |
| * Messages     | |--------------------------------------+--------+-------+---------| |
| * Files        | | Royal Ivory Stage & Floral Aisle     | 1      | 250k  | 250,000 | |
|                | | Kacchi & Live Fuchka (per guest)     | 500    | 1,150 | 575,000 | |
| Coordinator:   | | Photography & Cinematography Crew    | 1      | 85k   |  85,000 | |
| Farhana Rahman | +--------------------------------------+--------+-------+---------+ |
| [WhatsApp]     | Subtotal: BDT 910,000 | Required Advance (40%): BDT 364,000         |
|                | [ Request Changes ]                 [ Approve Quotation (Gold) ]    |
+================+=====================================================================+
* Mobile (<1024px): Sidebar collapses to a sticky bottom 5-icon tab bar (Overview, Quotes, Guests, Payments, Messages).
```

---

## 7. Admin Operations Dashboard Wireframe (`/admin`)

```text
+================+=====================================================================+
| ADMIN SIDEBAR  | TOP BAR: Ontor Ops Command · [Search Enquiries/Clients...] [Profile]|
| (#10243a Navy) +---------------------------------------------------------------------+
| (O) Ontor Ops  | KPI STRIP (4 cards, tabular-nums):                                  |
|                | [New Leads: 14] [Quotes Sent: 9] [Confirmed: 6] [Pipeline: ৳4.8M]   |
| > Dashboard    +---------------------------------------------------------------------+
|   Enquiries 14 | ENQUIRY PIPELINE TABLE               [Filter: Status v] [+ New Quote]|
|   Quotes       | +--------+------------------+----------+-------+--------+---------+ |
|   Bookings     | | Ref    | Client / Phone   | Occasion | Guests| Status | Action  | |
|   Venues (48)  | |--------|------------------+----------+-------+--------+---------| |
|   Gallery      | | #0142  | Tanvir Ahmed     | Wedding  | 500   | NEW    | [Build] | |
|   Vendors      | |        | +880 1711-XXXXXX | Sheraton |       |        | [Quote] | |
|   Settings     | |--------|------------------+----------+-------+--------+---------| |
|                | | #0141  | Apex Corp HR     | AGM      | 300   | QUOTED | [View]  | |
|                | |        | +880 1819-XXXXXX | ICCB     |       |        | [PDF]   | |
|                | +--------+------------------+----------+-------+--------+---------+ |
+================+=====================================================================+
* Mobile Admin (<1024px): Collapsible slide-out Navy drawer + card-based enquiry queue with 1-tap Call/WhatsApp buttons for field coordinators on site.
```
