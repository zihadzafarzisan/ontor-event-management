# Information Architecture (IA) — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-16` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Lead Information Architect & UX Designer |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Public Website, Service Taxonomy, Venue Directory, Client Portal (`/my`), Admin Dashboard (`/admin`) |

---

## 1. IA Strategy & Structural Philosophy

Ontor Event Management is architected as a **Lead-Generation-First Planning Platform** rather than an e-commerce store with rigid SKU carts. Visitors arrive with diverse mental models—some search by **life occasion** (*"Holud"*, *"Birthday"*, *"AGM"*), others by **service capability** (*"Stage Decoration"*, *"Catering"*), and others by **geography** (*"Gulshan banquet hall"*, *"Cox's Bazar resort"*).

The Information Architecture resolves all three mental models into a **single converging funnel**:
1. **Discovery Layer:** 18 Occasion tiles, 8 Service Detail pages, Filterable Gallery (8 categories), and FAQ knowledge base.
2. **Configuration Layer:** The interactive **Event Design Studio (`#planner`)** with 25 areas, curated venues, guest scaling, and transport/accommodation toggles.
3. **Conversion Layer:** Pre-filled **Enquiry Modal** (`Plan your event with us`) + direct Phone/WhatsApp escape hatches.
4. **Fulfillment & Retention Layer:** Authenticated **Client Portal (`/my`)** for quotation approval, menu selection, guest RSVP management, and messaging, mirrored by the internal **Admin Operations Dashboard (`/admin`)**.

---

## 2. Top-Level Navigation Architecture

### 2.1 Dual-Tier Global Header (`SiteHeader`)

| Tier | Zone | Elements (Left → Right) | Visibility Rules |
| :--- | :--- | :--- | :--- |
| **Tier 1: Top Utility Bar** (`bg-navy`, `text-xs`) | Left | Legal brand identity: `Ontor Event Management Bangladesh` (`text-gold`) | Always visible |
| **Tier 1: Top Utility Bar** | Right | Phone (`tel:+8801700000000`), Email (`contact@ontorevents.com`), `My events` (`/my`), Location (`Dhaka, Bangladesh`), Language Switcher (`বাংলা` / `English`) | Phone number text `sm+`; Email `md+`; Location `lg+`; My events & Locale toggle always visible |
| **Tier 2: Main Navigation Bar** (`bg-white`, sticky) | Left | Emblem + `Ontor Events / MANAGEMENT` wordmark → `/` | Always visible |
| **Tier 2: Main Navigation Bar** | Center (`lg+`) | `Home` (`/`), `Events` (dropdown), `Design Your Event` (`/#planner`), `Our Services` (dropdown → `/services`), `Gallery` (`/#gallery`), `FAQ` (`/faq`), `Contact` (`/#contact`) | Desktop `>=1024px` (`lg:flex`) |
| **Tier 2: Main Navigation Bar** | Right | Primary CTA `Start Planning` (`.btn-gold`, opens `EnquiryModal`) + Mobile Hamburger (`<1024px`) | CTA visible `sm+` in header and full-width inside mobile drawer |

### 2.2 Navigation Dropdown Groupings

* **`Events` Dropdown (Desktop & Mobile Expandable):**
  Groups the **18 Occasions** into 4 logical domains (with quick links to `#planner?occasion=<id>` and footer anchor `View all 18 occasions →` to `/#events`):
  1. **Social & Family (6):** Weddings & Receptions, Engagement Ceremonies, Birthday Parties, Anniversaries, Reunions, Religious & Family Gatherings.
  2. **Corporate & Business (6):** Corporate Events, Conferences & Seminars, Exhibitions & Trade Fairs, Product Launches, Award Ceremonies, Government & Institutional.
  3. **Cultural, Campus & Sports (4):** Cultural Programmes, School/College/University Events, Sports Events, Bangladeshi Festivals.
  4. **Destination & Custom (2):** Destination Events (Cox's Bazar & Sundarbans), Custom Events.
* **`Our Services` Dropdown:**
  Top hub link `All Services Overview` (`/services`), followed by all **8 dedicated service detail routes** (`/services/<slug>`).

---

## 3. Core Content Taxonomies

### 3.1 Occasion Taxonomy (18 Items Across 4 Categories)

| Category ID | Category Label (`en` / `bn`) | Occasion ID | Occasion Title (`en`) | Linked Service Slug |
| :--- | :--- | :--- | :--- | :--- |
| `social` | Social & Milestones / পারিবারিক ও সামাজিক | `weddings` | Weddings & Receptions | `wedding-event-management` |
| `social` | Social & Milestones | `engagements` | Engagement Ceremonies | `wedding-event-management` |
| `social` | Social & Milestones | `birthdays` | Birthday Parties | `birthday-parties` |
| `social` | Social & Milestones | `anniversaries` | Anniversaries | `event-planning` |
| `social` | Social & Milestones | `reunions` | Reunions | `event-planning` |
| `social` | Social & Milestones | `religious` | Religious & Family Gatherings | `catering` / `event-planning` |
| `corporate` | Corporate & Institutional / কর্পোরেট ও প্রাতিষ্ঠানিক | `corporate` | Corporate Events | `corporate-events` |
| `corporate` | Corporate & Institutional | `conferences` | Conferences & Seminars | `conferences-exhibitions` |
| `corporate` | Corporate & Institutional | `exhibitions` | Exhibitions & Trade Fairs | `conferences-exhibitions` |
| `corporate` | Corporate & Institutional | `launches` | Product Launches | `corporate-events` |
| `corporate` | Corporate & Institutional | `awards` | Award Ceremonies | `corporate-events` |
| `corporate` | Corporate & Institutional | `government` | Government & Institutional | `conferences-exhibitions` |
| `cultural` | Cultural, Campus & Sports / সাংস্কৃতিক ও শিক্ষাপ্রতিষ্ঠান | `cultural` | Cultural Programmes | `event-decoration` |
| `cultural` | Cultural, Campus & Sports | `campus` | School, College & University | `event-planning` |
| `cultural` | Cultural, Campus & Sports | `sports` | Sports Events | `event-planning` |
| `cultural` | Cultural, Campus & Sports | `festivals` | Bangladeshi Festivals | `event-decoration` |
| `special` | Destination & Custom / ডেস্টিনেশন ও কাস্টম | `destination` | Destination Events | `destination-events` |
| `special` | Destination & Custom | `custom` | Custom Events | `event-planning` |

### 3.2 Service Taxonomy (8 Core Capabilities)

| # | URL Slug | Short Title | Full Page Title (`en`) | Primary Conversion Trigger |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `event-planning` | Event Planning | Event Planning & Coordination | Pre-fills modal with `Event Planning` |
| 2 | `wedding-event-management` | Weddings | Wedding Event Management | Pre-fills modal with `Weddings` |
| 3 | `corporate-events` | Corporate Events | Corporate Event Management | Pre-fills modal with `Corporate Events` |
| 4 | `conferences-exhibitions` | Conferences & Expos | Conferences, Seminars & Exhibitions | Pre-fills modal with `Conferences & Expos` |
| 5 | `birthday-parties` | Birthday Parties | Birthday Party Planning | Pre-fills modal with `Birthday Parties` |
| 6 | `event-decoration` | Stage & Decor | Event Decoration & Stage Design | Pre-fills modal with `Stage & Decor` |
| 7 | `catering` | Catering | Event Catering & Hospitality | Pre-fills modal with `Catering` |
| 8 | `destination-events` | Destination Events | Destination Events: Cox's Bazar & Sundarbans | Pre-fills modal with `Destination Events` |

### 3.3 Geographic & Venue Directory Taxonomy

The Event Design Studio (`#planner`) organizes venues along three orthogonal facets:
* **Facet 1 — Area (25 structured options):**
  * *Dhaka Prime Commercial & Residential (22):* Banani, Gulshan, Baridhara, Uttara, Dhanmondi, Mirpur, Bashundhara R/A, Purbachal, Bailey Road, Shahbagh, Karwan Bazar, Motijheel, Niketon, Mohakhali, Agargaon, Mohammadpur, Wari, Lalmatia, Khilgaon, Cantonment, Keraniganj, Narayanganj.
  * *Destination Regions (2):* Cox's Bazar, Sundarbans (Khulna).
  * *Escape Hatch (1):* `My area is not listed`.
* **Facet 2 — Venue Type (8 standardized tags):** `5-Star Hotel`, `Boutique Hotel`, `Convention Hall`, `Convention Center`, `Exhibition Center`, `Club Hall`, `Private Club`, `Beach Resort`, `Cruise Ship`.
* **Facet 3 — Fallback Selection States:**
  * Default: `"Please recommend a venue"` (lowers friction for early-stage planners).
  * Bring-Your-Own: `"I have my own venue"` (homes, apartment rooftops, office auditoriums, private lawns).
  * Curated Venue: Selecting any venue from the live-searchable directory (19 seed venues in `src/data/site.ts`, expanding to 48+ database-managed venues in Prisma `Venue` table) with capacity range and outbound `View on Google Maps` link.

### 3.4 Gallery Taxonomy (8 Filter Categories)

`All` · `Weddings` · `Birthday Parties` · `Corporate Events` · `Stage Decoration` · `Catering` · `Cultural Events` · `Special Celebrations`.

---

## 4. Homepage Vertical Content Hierarchy

The homepage (`/`) follows a disciplined 9-band narrative arc designed to convert cold visitors within 90 seconds:

```mermaid
flowchart TD
    B1["1. Hero Band (Navy/Teal Photo Overlay + Arched Brand Card)\nPrimary CTAs: Start Designing (#planner) | Explore Ideas (#events)"]
    B2["2. Notice Strip (#fff4d9)\nNon-reservation & advance-payment policy disclosure"]
    B3["3. Occasion Categories Grid (#events)\n18 Occasion Cards in 5-col desktop grid -> anchor to #planner"]
    B4["4. How It Works Band (Deep Navy)\n01 Design -> 02 Submit -> 03 Confirm -> 04 Celebrate"]
    B5["5. Interactive Event Design Studio (#planner)\nEvent Type, Guests, Venue Finder Accordion, Add-ons -> Opens Enquiry Modal"]
    B6["6. Why Choose Ontor (#why)\n8 Gold-Bordered Trust Cards + Dual CTAs"]
    B7["7. Core Services Grid & Deep-Links (#services)\n8 Service Cards linking to /services/[slug]"]
    B8["8. Filterable Inspiration Gallery (#gallery)\n8 Client-side Category Pills + 4-col Photo Grid"]
    B9["9. Final CTA Band (#contact, Solid Teal) + Dark Navy Footer\nDirect Quote CTA, Enquiry Trigger, Newsletter, Contact & Legal"]

    B1 --> B2 --> B3 --> B4 --> B5 --> B6 --> B7 --> B8 --> B9
```

---

## 5. Authenticated Application IA (`/my` & `/admin`)

### 5.1 Client Portal IA (`/my`)

Authenticated clients access a focused PWA-ready workspace organized into **7 operational tabs** inside a selected Event Project:

| Module | Route | Information Objects & Actions |
| :--- | :--- | :--- |
| **Auth Gate** | `/my` | Sign in, Create Account, Magic Link / Forgot Password, Language Toggle |
| **Events Overview** | `/my/events` | Cards for active enquiries, draft designs, confirmed bookings, past events; CTA `Start New Event Plan` |
| **Quotations & Invoices** | `/my/events/[id]/quotes` | Itemised BDT line items, validity countdown, PDF download, `Request Revision` or `Approve Quotation` action |
| **Menu & Decor Choices** | `/my/events/[id]/choices` | Selected catering courses (kacchi/polao/live counters), dietary/allergy notes, stage mockup approval gallery |
| **Guest & RSVP Manager** | `/my/events/[id]/guests` | Guest table (Name, Phone, Email, WhatsApp, Side/Group, RSVP Status, Table Assignment, Arrival Check-in), CSV import, shareable RSVP link |
| **Payments & Receipts** | `/my/events/[id]/payments` | Advance payment schedule, bank transfer / office deposit instructions, uploaded slip status, verified receipts (Phase 2: bKash/Nagad/SSLCommerz pay button) |
| **Messages & Files** | `/my/events/[id]/messages` | Direct coordinator thread, uploaded reference boards (Pinterest/floor plans), signed contracts |
| **Vendor Applications** | `/my/vendors/apply` | Separate intake form for photographers, florists, caterers, and AV crews applying to Ontor's vetted roster |

### 5.2 Admin Operations Dashboard IA (`/admin`)

Role-based internal workspace (`SUPER_ADMIN`, `COORDINATOR`, `FINANCE`, `CONTENT_EDITOR`):
* `/admin` — Executive KPI overview (New enquiries, pending quotes, expiring quotes, upcoming 14-day events, BDT pipeline value).
* `/admin/enquiries` — Lead inbox with status pipeline (`NEW` → `REVIEWING` → `QUOTED` → `APPROVED` → `CONFIRMED` → `COMPLETED` / `ARCHIVED`).
* `/admin/quotes` — Itemised BDT Quotation Builder (catalog templates, per-guest multipliers, VAT/service charge toggles, expiry date, PDF generator, send to `/my` + email/WhatsApp).
* `/admin/bookings` — Confirmed event calendar, advance payment verification ledger, coordinator assignment, run-of-show checklist.
* `/admin/venues` — Curated Venue Directory CRUD (areas, capacity, Google Maps URL, featured ordering).
* `/admin/gallery` — Portfolio photography uploader, category tagging, EN/BN caption editor, publish toggle.
* `/admin/vendors` — Incoming vendor applications review, status approval, category directory.

---

## 6. Bilingual URL & Locale Strategy (`en` / `bn`)

### 6.1 Current Architecture (Phase 1 Scaffold) & Production Target

| Aspect | Phase 1 Immediate Behavior (`LocaleContext.tsx`) | Production SEO Target (Next.js App Router) |
| :--- | :--- | :--- |
| **Default Locale** | English (`en`), persisted in `localStorage` key `ontor-locale` | English (`en`) at canonical root `/` (or `?lang=en`) |
| **Bengali Access** | Instant zero-reload client switch via top utility bar button (`বাংলা`) | Indexable `?lang=bn` query parameter (parity with benchmark `hreflang`) OR `/bn/...` subpath via Next.js middleware (`x-locale` header + `ontor-locale` cookie) so SSR HTML renders Bengali text directly to crawlers |
| **Document `lang` Sync** | Updates React context (`locale`) | Synchronizes `<html lang="en">` / `<html lang="bn">` dynamically and server-side so screen readers switch pronunciation engines |
| **Metadata & `hreflang`** | Static default metadata in `layout.tsx` | `generateMetadata()` emits localized `<title>`, `<meta name="description">`, `og:locale` (`en_US` / `bn_BD`), and reciprocal `<link rel="alternate" hreflang="en" />`, `hreflang="bn"`, and `hreflang="x-default"` |
| **URL Slugs** | English semantic slugs (`/services/wedding-event-management`) retained across both locales | Always keep English ASCII slugs across both `en` and `bn` views to prevent broken percent-encoded Bengali URLs in WhatsApp/Facebook shares |
| **Data Schema** | `LocalizedText = { en: string; bn: string }` | Database tables store JSONB `{ en, bn }` or sibling `titleEn` / `titleBn` columns with mandatory EN fallback if BN is empty |

### 6.2 Search & Findability Rules

* **Anchor Stability:** Core homepage sections use permanent fragment IDs (`#events`, `#planner`, `#why`, `#services`, `#gallery`, `#contact`) so deep links from subpages (`/services/*`, `/faq`) and external WhatsApp campaigns land accurately with `scroll-margin-top: 112px` compensating for the sticky dual-tier header.
* **Cross-Linking Rules:** Every Occasion card maps to `#planner` (pre-selecting that occasion); every Service Detail page displays **3 related service cross-sell cards**; every Legal and FAQ page concludes with a dark Navy or Teal conversion block triggering `EnquiryModal`.
