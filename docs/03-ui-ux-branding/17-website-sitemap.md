# Website Sitemap — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-17` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Lead Information Architect |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Next.js 15 App Router (`src/app/**`), `sitemap.xml`, `robots.txt`, `llms.txt` |

---

## 1. Visual Sitemap Diagram

```mermaid
flowchart TD
    ROOT["Ontor Event Management\nontorevents.com (en / bn)"]

    ROOT --> HOME["/ (Homepage)\n#events | #planner | #why | #services | #gallery | #contact"]
    ROOT --> SERVICES["/services\nServices Hub (8 Core Services)"]
    ROOT --> FAQ["/faq\nFrequently Asked Questions (10+ Q&As)"]
    ROOT --> LEGAL["Legal & Policy Pages"]
    ROOT --> PORTAL["/my\nClient Portal (Auth Required)"]
    ROOT --> ADMIN["/admin\nAdmin Dashboard (RBAC Protected)"]
    ROOT --> SYSTEM["System & Discovery Endpoints"]

    SERVICES --> S1["/services/event-planning"]
    SERVICES --> S2["/services/wedding-event-management"]
    SERVICES --> S3["/services/corporate-events"]
    SERVICES --> S4["/services/conferences-exhibitions"]
    SERVICES --> S5["/services/birthday-parties"]
    SERVICES --> S6["/services/event-decoration"]
    SERVICES --> S7["/services/catering"]
    SERVICES --> S8["/services/destination-events"]

    LEGAL --> L1["/privacy-policy"]
    LEGAL --> L2["/terms"]
    LEGAL --> L3["/cookie-policy"]
    LEGAL --> L4["/booking-payment-policy"]
    LEGAL --> L5["/cancellation-refund-policy"]

    PORTAL --> P_AUTH["/my (Sign In / Sign Up / Reset)"]
    PORTAL --> P_DASH["/my/events (My Events Dashboard)"]
    PORTAL --> P_QUOTES["/my/events/[id]/quotes (BDT Quotes & Approval)"]
    PORTAL --> P_MENU["/my/events/[id]/choices (Menus & Decor)"]
    PORTAL --> P_GUESTS["/my/events/[id]/guests (Guest List & RSVPs)"]
    PORTAL --> P_PAY["/my/events/[id]/payments (Advance Ledger)"]
    PORTAL --> P_MSG["/my/events/[id]/messages (Coordinator Chat & Files)"]
    PORTAL --> P_VEND["/my/vendors/apply (Vendor Application)"]

    ADMIN --> A_HOME["/admin (KPI Overview)"]
    ADMIN --> A_ENQ["/admin/enquiries (Lead Pipeline)"]
    ADMIN --> A_QUOTE["/admin/quotes (BDT Quote Builder)"]
    ADMIN --> A_BOOK["/admin/bookings (Confirmed Events & Payments)"]
    ADMIN --> A_VEN["/admin/venues (Venue Directory CMS)"]
    ADMIN --> A_GAL["/admin/gallery (Portfolio Gallery CMS)"]
    ADMIN --> A_VEND["/admin/vendors (Vendor Roster Review)"]

    SYSTEM --> SYS1["/sitemap.xml"]
    SYSTEM --> SYS2["/robots.txt"]
    SYSTEM --> SYS3["/llms.txt"]
    SYSTEM --> SYS4["/rsvp/[token] (Public Guest RSVP Link)"]
```

---

## 2. Complete Route Inventory & Technical Specification

### 2.1 Public Marketing Routes (Indexable)

| Route Path | Page Name | Rendering Mode | Bilingual (`en`/`bn`) | XML Sitemap Priority | Change Freq | Primary Conversion Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Homepage | SSR / ISR (`3600s`) | Full (`?lang=en` / `?lang=bn`) | `1.0` | `weekly` | Event Design Studio (`#planner`) → `EnquiryModal` |
| `/services` | Services Hub | Static / ISR | Full | `0.9` | `monthly` | Click into 8 service pages or open `EnquiryModal` |
| `/services/event-planning` | Event Planning & Coordination | Static (`generateStaticParams`) | Full | `0.9` | `monthly` | `Get a Free Quote` (pre-fills Event Planning) / WhatsApp |
| `/services/wedding-event-management` | Wedding Event Management | Static (`generateStaticParams`) | Full | `0.9` | `monthly` | `Get a Free Quote` (pre-fills Weddings) / WhatsApp |
| `/services/corporate-events` | Corporate Event Management | Static (`generateStaticParams`) | Full | `0.9` | `monthly` | `Get a Free Quote` (pre-fills Corporate Events) / WhatsApp |
| `/services/conferences-exhibitions` | Conferences, Seminars & Exhibitions | Static (`generateStaticParams`) | Full | `0.85` | `monthly` | `Get a Free Quote` (pre-fills Conferences & Expos) / WhatsApp |
| `/services/birthday-parties` | Birthday Party Planning | Static (`generateStaticParams`) | Full | `0.85` | `monthly` | `Get a Free Quote` (pre-fills Birthday Parties) / WhatsApp |
| `/services/event-decoration` | Event Decoration & Stage Design | Static (`generateStaticParams`) | Full | `0.85` | `monthly` | `Get a Free Quote` (pre-fills Stage & Decor) / WhatsApp |
| `/services/catering` | Event Catering & Hospitality | Static (`generateStaticParams`) | Full | `0.85` | `monthly` | `Get a Free Quote` (pre-fills Catering) / WhatsApp |
| `/services/destination-events` | Destination Events (Cox's Bazar & Sundarbans) | Static (`generateStaticParams`) | Full | `0.85` | `monthly` | `Get a Free Quote` (pre-fills Destination Events) / WhatsApp |
| `/faq` | Frequently Asked Questions | Static / ISR | Full | `0.8` | `monthly` | `Get a Free Quote` (`EnquiryModal`) |
| `/about` *(Phase 2)* | About Ontor & Leadership Team | Static | Full | `0.7` | `quarterly` | Office visit / Enquiry trigger |

### 2.2 Legal & Compliance Routes (Indexable, Low Priority)

| Route Path | Page Name | Rendering Mode | Linked From | Sitemap Priority |
| :--- | :--- | :--- | :--- | :--- |
| `/privacy-policy` | Privacy Policy | Static | Footer, Enquiry Modal, `/my` Sign Up | `0.3` |
| `/terms` | Terms & Conditions | Static | Footer, Quotation PDFs, `/my` Quote Approval | `0.3` |
| `/cookie-policy` | Cookie & Storage Policy | Static | Footer, Cookie Consent Toast | `0.3` |
| `/booking-payment-policy` | Booking & Payment Policy | Static | Notice Banner link, FAQ, `/my` Payments | `0.4` |
| `/cancellation-refund-policy` | Cancellation & Refund Policy | Static | FAQ, Quotation Approval modal, Footer | `0.4` |

### 2.3 Client Portal Routes (`/my`, `noindex, nofollow`)

| Route Path | View Purpose | Auth Requirement | Layout Shell |
| :--- | :--- | :--- | :--- |
| `/my` | Client Portal Sign In / Registration / Password Reset | Public (redirects to `/my/events` if signed in) | Marketing header/footer or clean Portal Auth shell |
| `/my/events` | List of client's enquiries, quotes, and confirmed events | Authenticated (`CLIENT` role) | Portal App Shell (Sidebar / Bottom Nav on mobile) |
| `/my/events/[id]` | Event summary dashboard (status stepper, coordinator card, countdown) | Authenticated (owner check) | Portal Event Shell |
| `/my/events/[id]/quotes` | Itemised BDT quotations, version history, Approve / Request Changes | Authenticated (owner check) | Portal Event Shell |
| `/my/events/[id]/choices` | Catering menu selection, dietary notes, stage decor preview approval | Authenticated (owner check) | Portal Event Shell |
| `/my/events/[id]/guests` | Guest directory, RSVP statuses, table assignment, WhatsApp invite share | Authenticated (owner check) | Portal Event Shell |
| `/my/events/[id]/payments` | Advance payment instructions, transfer receipt upload, ledger history | Authenticated (owner check) | Portal Event Shell |
| `/my/events/[id]/messages` | Threaded messages with assigned coordinator + file attachments | Authenticated (owner check) | Portal Event Shell |
| `/my/vendors/apply` | Vendor onboarding application (caterers, florists, AV, photographers) | Public or Authenticated | Portal / Public Form Shell |
| `/rsvp/[token]` | Tokenized public guest RSVP response card (no login needed) | Signed unguessable token (`noindex`) | Minimal Branded Invitation Shell |

### 2.4 Admin Operations Routes (`/admin`, `noindex, nofollow`, RBAC Protected)

| Route Path | View Purpose | Permitted Roles |
| :--- | :--- | :--- |
| `/admin` | Executive dashboard: conversion funnel, active events, BDT revenue pipeline | `SUPER_ADMIN`, `COORDINATOR`, `FINANCE` |
| `/admin/enquiries` | Enquiry inbox, search/filter by status/date/occasion, assign coordinator | `SUPER_ADMIN`, `COORDINATOR` |
| `/admin/enquiries/[id]` | Full enquiry detail, planner payload, client history, `Create Quote` button | `SUPER_ADMIN`, `COORDINATOR` |
| `/admin/quotes` | Quotation list (Draft, Sent, Expiring Soon, Approved, Expired) | `SUPER_ADMIN`, `COORDINATOR`, `FINANCE` |
| `/admin/quotes/new` & `[id]` | Interactive BDT line-item quotation composer + PDF preview + Send | `SUPER_ADMIN`, `COORDINATOR` |
| `/admin/bookings` | Confirmed bookings schedule, payment verification, run-of-show status | `SUPER_ADMIN`, `COORDINATOR`, `FINANCE` |
| `/admin/venues` | Curated Venue Directory CMS (add/edit 48+ Dhaka/Cox's Bazar/Sundarbans venues) | `SUPER_ADMIN`, `CONTENT_EDITOR` |
| `/admin/gallery` | Portfolio image upload, category assignment, bilingual title/subtitle | `SUPER_ADMIN`, `CONTENT_EDITOR` |
| `/admin/vendors` | Vendor application review queue, approval/rejection, contact directory | `SUPER_ADMIN`, `COORDINATOR` |
| `/admin/settings` | Brand contact info, seasonal notices, office hours, staff role management | `SUPER_ADMIN` |

### 2.5 Technical, Error & Machine-Readable Routes

| Route Path | Purpose | Crawling Directive |
| :--- | :--- | :--- |
| `/sitemap.xml` | Dynamically generated XML sitemap including all public routes and `xhtml:link` EN/BN alternates | `Allow` |
| `/robots.txt` | Allows public marketing routes; disallows `/admin`, `/my`, `/api`, `/rsvp` | Public |
| `/llms.txt` | AI-readable structured markdown summary of Ontor services, Dhaka venues, pricing model, and contact info | `Allow` |
| `/manifest.webmanifest` | PWA manifest for `/my` portal (`icon-192.png`, `icon-512.png`, `#10243a` theme color) | Public |
| `/not-found` (`404`) | Branded 404 recovery page with quick links to `#planner`, `/services`, and `/faq` | `noindex` |
| `/error` (`500`) | Graceful recovery page with retry action and direct WhatsApp/Phone fallback | `noindex` |

---

## 3. Global Modal, Anchor & Persistent Layer Map

Certain high-value surfaces exist across routes rather than occupying standalone URLs:

1. **Global Enquiry Modal (`EnquiryModal` via `EnquiryContext`):** Mounted in `Providers.tsx` and invocable from Header `Start Planning`, Planner `Send My Plan & Get a Free Quote`, Service Detail `Get a Free Quote`, Footer `Send an enquiry`, FAQ CTA, and Left-edge Sticky Tab.
2. **Homepage Section Anchors:** `/#events`, `/#planner`, `/#why`, `/#services`, `/#gallery`, `/#contact`.
3. **Persistent Floating Layer (`FloatingUI`):**
   * Left-edge vertical tab (`Plan your event`) — desktop/tablet (`md+`), hidden on `/admin` and `/my/*`.
   * Bottom-right WhatsApp FAB (`#25D366`) — public routes only, hidden on `/admin`.
   * Bottom-center Cookie Consent Toast — dismissed upon localStorage selection (`ontor-cookie-choice`).

---

## 4. Redirect & Canonicalization Policy

* Trailing slashes normalized (`trailingSlash: false` in Next.js config): `/services/` → `308` to `/services`.
* Legacy or mistyped slugs redirect cleanly (e.g., `/weddings` → `/services/wedding-event-management`, `/corporate` → `/services/corporate-events`, `/contact` → `/#contact`, `/planner` → `/#planner`).
* All HTTP traffic enforces HTTPS (`301`) and `www.ontorevents.com` redirects (`301`) to apex `https://ontorevents.com`.
