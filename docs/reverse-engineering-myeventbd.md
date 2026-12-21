# Reverse Engineering Report: MyEventBD (`https://myeventbd.com/`)

> **Branch:** `feature/reverse-engineering`  
> **Date:** 2026-12-22  
> **Scope:** Public-facing UI/UX, information architecture, user flows, design system, and observable frontend/stack hints (no forms submitted, no accounts created, no non-public endpoints probed).

---

## 1. Overview

* **Platform:** **MyEventBD** — the online event-planning front end for **Event Management Solutions Bangladesh (EMS BD)**, a Dhaka-based full-service event management company (12 years of experience).
* **Taglines & Value Proposition:**
  * Primary H1: *"Your Event. We Do It Your Way."*
  * Sub-tagline: *"You Design. We Deliver."* / *"Your occasion · Your vision · Our expertise"*
  * Core Promise: *"Design your perfect event online. Our experts bring it to life."* — visitors pick an occasion, guest count, venue preference, and add-ons online to receive a free, itemised quotation in BDT.
  * Booking disclaimer: *"Venue preferences are not reservations; bookings require review and an approved advance payment."*
* **Public Contact & Branding Details:**
  * Office: Level 4, House 7, Road 17, Banani, Dhaka 1213, Bangladesh
  * Phone & WhatsApp: `+880 1680-072195`
  * Email: `contact@myeventbd.com`
  * Hours: Saturday–Thursday, 9:00 AM–5:00 PM (Friday closed)
  * Sister Companies ("Our Group"): GVS Bangladesh, Hire Bangladesh, Dhaka Assets Developer, Bangladesh Exports, MMRAHIM, Banguradeshu.

---

## 2. Homepage Structure (Top to Bottom)

1. **Top Utility Bar (`.top`, dark navy):**
   * Left: `Event Management Solutions Bangladesh`
   * Right: Phone (`tel:`), Email (`mailto:`), `My events` (`/my/`), `Dhaka, Bangladesh`, Language switcher (`English` / `বাংলা`).
2. **Main Header (`.header`, white):**
   * Circular navy/gold emblem + wordmark, desktop nav links & `<details>` dropdowns, `Start Planning` gold CTA (collapses to `Menu` button at `<=1023px`).
3. **Hero Section (`.hero.has-photo`):**
   * Full-bleed wedding stage photo with dark navy gradient overlay.
   * Left: Gold uppercase eyebrow, H1, subtitle, dual CTAs (`Start Designing Your Event` → `#planner`, `Explore Event Ideas` → `#events`).
   * Right: Arched glassmorphic card (`border-radius: 140px 140px 12px 12px`) with emblem and *"You Design. We Deliver."*
4. **Notice Strip (`.notice`, `#fff4d9`):**
   * Non-reservation / advance-payment confirmation disclaimer.
5. **Occasion Categories Grid (`#events`, 5-col desktop):**
   * **18 occasion cards** with photo, icon, title, short hook, and *"Plan your event →"* link to `#planner`:
     * **Social & Milestones:** Weddings & Receptions, Engagement Ceremonies, Birthday Parties, Anniversaries, Reunions, Religious & Family Gatherings.
     * **Corporate & Institutional:** Corporate Events, Conferences & Seminars, Exhibitions & Trade Fairs, Product Launches, Award Ceremonies, Government & Institutional Events.
     * **Cultural, Campus & Sports:** Cultural Programmes, School, College & University Events, Sports Events, Bangladeshi Festivals.
     * **Travel & Bespoke:** Destination Events (Cox's Bazar & Sundarbans), Custom Events.
6. **How It Works Band (`.steps-band`, 4-col):**
   * **1. Design** → **2. Submit** → **3. Confirm** → **4. Celebrate**
7. **Event Design Studio (`#planner`, 2-col):**
   * Left: Intro copy + banquet hall photo.
   * Right: Elevated white planner card (Event type, Expected guests, Preferred venue accordion/search, optional Transportation & Accommodation checkboxes, *"Send My Plan & Get a Free Quote"* button).
8. **Why Choose MyEventBD (`#why`, 4-col benefits grid):**
   * **8 benefit cards** with left gold accent border: `Personalized for You`, `Transparent Pricing`, `Stress-Free Planning`, `Exceptional Catering`, `Professional Coordination`, `Smart Event Management`, `Everything in One Place`, `Dedicated Support`.
   * *Note:* No numeric stats counter section or testimonials carousel on the homepage.
9. **Services & Deep-Links (`#services`):**
   * **8 service cards** with photos and *"Plan this with us →"* links.
   * **"Find Your Perfect Fit" list:** 8 horizontal link rows pointing to dedicated `/services/...` pages (`See details`).
10. **Filterable Photo Gallery (`#gallery`):**
    * **8 client-side filter buttons:** `All`, `Weddings`, `Birthday Parties`, `Corporate Events`, `Stage Decoration`, `Catering`, `Cultural Events`, `Special Celebrations`.
    * Caption note: *"Photos of our own events."*
11. **Final CTA Band (`#contact`, solid teal `#176b68`):**
    * *"Your Perfect Event Starts Here."* + *"Get a Free Quote"* (`#planner`).
12. **Footer (`.site-footer`, dark navy `#10243a`):**
    * Brand summary, Quick links (9), Events (8), Services (8), Contact block + enquiry modal trigger + `?FAQ` link + newsletter form, Connected Businesses (6 cards), copyright, cookie choices button.
13. **Persistent Floating UI:**
    * Left-edge vertical sticky tab: `Plan your event` (opens enquiry modal).
    * Bottom-right floating WhatsApp FAB.
    * Bottom-center cookie consent toast (`No, thank you` / `Allow`).

---

## 3. Navigation & Public Pages

* **Primary Nav:** `Home`, `Events` (2-level `<details>` dropdown: Social & Family, Corporate & Business, Religious & Cultural, Special & Custom), `Design Your Event`, `Our Services` (dropdown), `Gallery`, `About`, `Our Group`, `Contact`, `Start Planning`.
* **`/services/` (Services Hub):** Overview of all 8 core services.
* **8 Service Detail Pages** (shared conversion template):
  * `/services/event-planning/`
  * `/services/wedding-event-management/`
  * `/services/corporate-events/`
  * `/services/conferences-exhibitions/`
  * `/services/birthday-parties/`
  * `/services/event-decoration/`
  * `/services/catering/`
  * `/services/destination-events/`
  * *Shared template:* Breadcrumb → H1 + tagline → `Get a Free Quote` + `WhatsApp us` → trust line → deliverables list → 3 FAQs → 3 cross-sell cards → bottom CTA.
* **`/faq/`:** 10 expandable Q&As (events, BDT quotes, pricing factors, booking flow, lead time, BYO venue, transport/hotels, offline payment safety, 30-day cancellation/refund policy, coverage).
* **`/my/` (Client Portal Auth Gate):** Sign in, Create account, Forgot password, language toggle. Per `/privacy-policy/`, the portal covers event designs, quotations, menu choices, messages, files, bookings/payment records, **guest management** (name, phone, email, WhatsApp, RSVP, table, arrival), and **vendor applications**.
* **`/privacy-policy/` & `/terms/`:** Documents non-binding enquiries, itemised BDT quotations with expiry dates, advance payment confirmation, and confirms **no online payments are taken at present**.
* **`/?lang=bn`:** Full English/Bengali (`en`/`bn`) localization across nav, hero, cards, planner, benefits, services, gallery, and footer.

---

## 4. User Flows & Interactive Features

* **Lead-Gen First (No Cart / No Fixed Packages):** All flows funnel into custom itemised BDT quotations and offline advance payment.
* **Event Design Studio (`#planner`) → Enquiry Modal:**
  1. Select `Event type` (18 options) and `Expected guests` (`1–100000`, default `300`).
  2. Expand `Preferred venue` (default: *"Please recommend a venue"*):
     * `Preferred area` dropdown (22 Dhaka neighborhoods + `Cox's Bazar`, `Sundarbans, Khulna`, `My area is not listed`).
     * Live `Search venues` input filtering **48 curated venues** (hotels, convention halls, clubs), each with `View on Google Maps` + `Choose this venue`.
     * Fallbacks: *"Venue or area not listed?"* and *"I have my own venue"*.
  3. Toggle optional `Transportation` and `Accommodation` checkboxes.
  4. Click `Send My Plan & Get a Free Quote` → opens pre-filled **`Plan your event with us` modal** and reveals a `Continue in my account` CTA.
* **Enquiry Modal (`[data-enquiry-form]`):**
  * Fields: `Your name *`, `Phone or WhatsApp *`, `Email`, `Event type`, `Event date`, `Guests`, `Budget (BDT)` (`step="1000"`), `Message`, newsletter opt-in, `Send enquiry`, plus Phone/WhatsApp fallback.
* **Newsletter Form (Footer):** Email input + double opt-in confirmation note.

---

## 5. Visual Design System

| Token / Role | Value |
| --- | --- |
| Primary Dark / Text (`--navy`) | `#10243a` |
| Primary CTA / Accent (`--gold`) | `#d4b475` (focus `#b47c21`) |
| Secondary Accent (`--teal`) | `#176b68` |
| Background Ivory (`--ivory`) | `#f7f5f0` alternating with `#ffffff` |
| Notice Strip | `#fff4d9` (text `#563b0e`) |
| Card Borders | `#e0ded8` / `#dedbd4` (`12px–14px` radius) |
| Buttons | Solid gold, `6px` radius |
| Typography | `16px/1.6 system-ui, sans-serif` (no external web fonts) |
| Display Headings | `h1`: `clamp(36px, 5vw, 68px)`, `-0.04em` tracking; `h2`: `clamp(25px, 3vw, 40px)` |
| Container | `max-width: 1320px`, `28px` horizontal padding, `65px` section padding |

---

## 6. Observable Frontend & Tech Stack Hints

* **CMS / Backend:** WordPress 6.5+ / PHP 8.3 with custom theme (`wp-theme-myeventbd-preview` v0.18.4) and custom plugin (`myeventbd-platform` v0.20.0).
* **Frontend:** Vanilla CSS + semantic HTML5 (`<details>`/`<summary>`, `<figure>`, `<article>`, `clamp()`). No Tailwind, Bootstrap, Elementor, or external font/icon CDNs detected.
* **Client Portal (`/my/`):** Separate PWA-style app shell (`app.css`, `icon-192.png`/`icon-512.png`) backed by a custom WP REST namespace (`/wp-json/meb/v1/portal/me`).
* **SEO & Discoverability:** Schema.org JSON-LD (`LocalBusiness` + `WebSite` with `inLanguage: ["en", "bn"]`), `hreflang` alternates (`?lang=en`, `?lang=bn`), OpenGraph/Twitter tags, and `<link rel="describedby" href="https://myeventbd.com/llms.txt">`.

---

## 7. Ideas & Architecture Takeaways for Ontor Event Management

* **Interactive Event Planner → Pre-filled Quote Modal** is the centerpiece conversion loop (low friction, works without forced login).
* **Curated Venue Directory** with neighborhood filter + live search + Google Maps links + BYO venue fallback.
* **Bilingual (`en` / `bn`) Support** built in from day one.
* **Service Detail Page Template** reusing a consistent conversion skeleton (hero → deliverables → FAQs → cross-sells → CTA).
* **Optional Enhancements** beyond MyEventBD's current Phase 1 scope:
  * Client testimonials / social proof & event count stats.
  * Transparent starting-price ranges or tier packages (if desired).
  * Online advance payment integration (bKash / Nagad / SSLCommerz).
  * Built-in client portal for RSVP/guest tracking and quotation approval.
