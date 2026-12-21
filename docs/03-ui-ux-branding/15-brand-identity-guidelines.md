# Brand Identity Guidelines — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-15` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | UI/UX & Brand Design Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Web Platform (`ontorevents.com`), Client Portal (`/my`), Admin Dashboard (`/admin`), Print/PDF Quotations, Social & WhatsApp Collateral |

---

## 1. Brand Foundation & Positioning

**Ontor Event Management** (`Ontor Event Management Bangladesh`, short name: **Ontor Events**) is a Dhaka-headquartered full-service event design and orchestration company operating across Dhaka (Banani, Gulshan, Baridhara, Uttara, Dhanmondi, Bashundhara R/A, Purbachal, Cantonment, and 14+ additional areas), Cox's Bazar, and the Sundarbans.

The word **Ontor (অন্তর)** translates to *"heart"* or *"inner spirit"* in Bengali. The brand identity bridges **warm Bangladeshi hospitality** with **structured, transparent executive production**—moving effortlessly between family milestone celebrations (Holud, Akd, Wedding Receptions, Walima, Birthdays, Anniversaries) and high-protocol corporate/institutional events (AGMs, ICCB/BCFCC expos, conferences, government summits).

### 1.1 Brand Essence & Core Taglines

| Element | English (`en`) | Bengali (`bn`) | Usage Context |
| :--- | :--- | :--- | :--- |
| **Legal Name** | Ontor Event Management Bangladesh | অন্তর ইভেন্ট ম্যানেজমেন্ট বাংলাদেশ | Top utility bar, legal footers, formal BDT invoices |
| **Primary Brand Name** | Ontor Event Management | অন্তর ইভেন্ট ম্যানেজমেন্ট | Page titles, Schema.org `LocalBusiness`, footer wordmark |
| **Short Name** | Ontor Events | অন্তর ইভেন্টস | Header lockup, hero glassmorphic arch card, social handles |
| **Hero Eyebrow** | Your occasion · Your vision · Our expertise | আপনার আয়োজন · আপনার স্বপ্ন · আমাদের দক্ষতা | Above primary hero `<h1>` |
| **Primary Headline** | Your Event. We Do It Your Way. | আপনার আয়োজন। আমরা সাজাই আপনার মতো করে। | Homepage Hero `<h1>` |
| **Signature Sub-tagline** | You Design. We Deliver. | আপনি সাজান। আমরা বাস্তবায়ন করি। | Hero arched card, quotation PDF covers, email signatures |
| **Value Promise** | Design your perfect event online. Our Dhaka-based team reviews your plan and delivers an itemised BDT quotation with end-to-end execution. | অনলাইনে আপনার স্বপ্নের ইভেন্ট ডিজাইন করুন। আমাদের টিম আপনার পরিকল্পনা পর্যালোচনা করে বিস্তারিত বাজেটসহ সম্পূর্ণ আয়োজন সম্পন্ন করবে। | Homepage subtitle, OG description, pitch decks |
| **Operational Disclaimer** | Venue preferences are not reservations; bookings require team review and an approved advance payment. | ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; টিম রিভিউ এবং অনুমোদিত অগ্রিম পেমেন্টের মাধ্যমে বুকিং নিশ্চিত হয়। | Notice strip (`#fff4d9`), planner footer, site footer |

### 1.2 Brand Pillars

1. **Heartfelt Craftsmanship:** Culturally authentic styling for Bangladeshi traditions (marigold Holud courtyards, royal ivory receptions, Pahela Baishakh evenings) paired with modern architectural staging.
2. **Radical Price Clarity:** Every inquiry receives a free, itemised quotation in Bangladeshi Taka (**BDT / ৳**) with zero hidden fees or coercive cart checkouts.
3. **Single-Point Calm:** One dedicated coordinator oversees venue liaison, floral fabrication, catering, AV engineering, transportation, and guest accommodation.
4. **Digital-First Planning:** Visitors design their event interactively online (`#planner`) in English or Bengali and manage quotations, menus, and guest RSVPs in the `/my` Client Portal.

---

## 2. Logo System & Emblem Specification

### 2.1 Primary Emblem & Lockup Anatomy

The Ontor Event Management brand mark pairs a **Circular Sparkle Emblem** with a two-tier geometric wordmark:

* **Emblem Container:** Perfect circle (`border-radius: 9999px`) filled with Deep Navy (`#10243a`) and ringed with Warm Gold (`#d4b475` at 40% opacity, `2px` ring on light backgrounds; `1px` ring on dark backgrounds; solid `2px` `#d4b475` border inside the hero glassmorphic arch).
* **Central Symbol:** Crisp four-point ceremonial sparkle motif (`Sparkles` icon, stroke width `2px`, rendered in Warm Gold `#d4b475`), representing celebration, lighting design, and meticulous execution.
* **Header Lockup (Horizontal):**
  * Left: `40px × 40px` (`h-10 w-10`) circular emblem.
  * Gap: `10px` (`gap-2.5`).
  * Right Stack (`leading-tight`):
    * Line 1: **Ontor Events** — `16px` (`text-base`), Bold (`700`), tracking `-0.025em`, Deep Navy (`#10243a`).
    * Line 2: **MANAGEMENT** — `11px` (`text-[11px]`), Medium (`500`), uppercase, tracking `0.05em`, Muted Teal (`#176b68`).
* **Footer Lockup (Reversed on Dark Navy):**
  * Circular emblem background shifts to translucent white (`rgba(255,255,255,0.10)`) with `1px` `#d4b475/40` ring and `#d4b475` sparkle icon.
  * Wordmark renders in Pure White (`#ffffff`) at `18px` (`text-lg`), Bold (`700`) displaying full `Ontor Event Management`.
* **Hero Arched Card Emblem (Display Variant):**
  * Centered `80px × 80px` (`h-20 w-20`) Deep Navy circle with `2px` solid Warm Gold border and `36px` (`h-9 w-9`) gold sparkle mark, seated inside a glassmorphic arch (`border-radius: 140px 140px 12px 12px`, `bg-white/10`, `backdrop-blur-md`, `border-gold/40`).

### 2.2 Clear Space, Minimum Sizes & Usage Rules

| Context | Minimum Emblem Diameter | Minimum Lockup Width | Mandatory Clear Space |
| :--- | :--- | :--- | :--- |
| Desktop Web Header | `40px` | `156px` | `12px` all sides (`0.3×` emblem height) |
| Mobile Web Header | `36px` | `140px` | `8px` all sides |
| Favicon / PWA App Icon | `16px` (favicon) / `192px` & `512px` (PWA) | Emblem only (no text) | `15%` safe padding inside maskable circle |
| PDF Quotations & Invoices | `14mm` | `52mm` | `5mm` all sides |
| Stage Backdrops / Event Signage | `200mm` | `750mm` | `50mm` all sides |

**Logo Misuse Prohibitions (Never Do):**
* Never place Warm Gold (`#d4b475`) text directly on Warm Ivory (`#f7f5f0`) or Pure White (`#ffffff`)—contrast fails WCAG AA (`1.9:1`). Use Gold Dark (`#b47c21`) for accents/focus rings or Deep Navy (`#10243a`) / Muted Teal (`#176b68`) for text.
* Never stretch, skew, apply drop-shadows to the wordmark text, or substitute the Deep Navy base with pure black (`#000000`).
* Never use the sparkle emblem on a busy wedding photograph without an intervening Deep Navy badge or dark navy scrim (`rgba(16, 36, 58, 0.75)`).

---

## 3. Official Color System

All brand colors are codified in `src/app/globals.css` under Tailwind CSS v4 `@theme inline` tokens and must be used consistently across web, portal, admin, and print artifacts.

### 3.1 Core Brand & Surface Palette

| Swatch Name | CSS Custom Property | Hex Value | RGB | Primary Role & Meaning |
| :--- | :--- | :--- | :--- | :--- |
| **Deep Navy** | `--color-navy` | `#10243a` | `16, 36, 58` | Primary brand dark, body typography, top utility bar, footer, hero base, modal backdrop (`70%`), primary dark controls. Conveys authority and Dhaka executive polish. |
| **Navy Light** | `--color-navy-light` | `#1a3552` | `26, 53, 82` | Gradient mid-stop in hero, planner venue card, wedding occasion tiles, and elevated dark surfaces on hover. |
| **Warm Gold** | `--color-gold` | `#d4b475` | `212, 180, 117` | Primary conversion CTA fill (`.btn-gold`), hero eyebrow, emblem sparkle, benefit card left border (`4px`), step numbers (`01`–`04`), dark-surface accent text. Conveys celebratory prestige. |
| **Gold Hover** | *(utility in `.btn-gold:hover`)* | `#c8a45f` | `200, 164, 95` | Hover fill state for primary gold buttons. |
| **Gold Dark** | `--color-gold-dark` | `#b47c21` | `180, 124, 33` | Keyboard focus ring (`outline: 2px solid #b47c21`), warm marigold gradients, high-visibility accent strokes. |
| **Muted Teal** | `--color-teal` | `#176b68` | `23, 107, 104` | Secondary accent, section eyebrow labels, interactive link hovers, checkmarks, final CTA band background (`#contact`), input focus borders. Conveys calm hospitality and coastal/Sundarbans destination heritage. |
| **Teal Dark** | `--color-teal-dark` | `#115350` | `17, 83, 80` | Pressed/hover state for teal surfaces and dark gradient terminals. |
| **Warm Ivory** | `--color-ivory` | `#f7f5f0` | `247, 245, 240` | Default page canvas (`<body>`), alternating section rhythm (Events, Why Choose Us, Gallery, FAQ, Services Hub, `/my` portal). Eliminates sterile clinical white glare. |
| **Pure White** | `#ffffff` | `#ffffff` | `255, 255, 255` | Elevated card surfaces, main navigation bar, Event Design Studio section (`#planner`), Services Grid (`#services`), modal sheets, reversed text on Navy/Teal. |
| **Notice Cream** | `--color-notice-bg` | `#fff4d9` | `255, 244, 217` | Disclaimer banner fill (non-reservation policy) and informational callouts inside `/my`. |
| **Notice Amber Text** | `--color-notice-text` | `#563b0e` | `86, 59, 14` | High-contrast body copy inside Notice Cream callouts (`9.2:1` contrast ratio). |
| **Card Border** | `--color-card-border` | `#e0ded8` | `224, 222, 216` | Universal `1px` hairline border for cards, form inputs, accordions, dividers, and section separators. |

### 3.2 Semantic & Channel Support Colors

| Role | Hex | Foreground | Usage |
| :--- | :--- | :--- | :--- |
| **WhatsApp Action FAB** | `#25D366` | `#ffffff` | Floating bottom-right WhatsApp quick-chat button only. |
| **Success / Confirmed** | `#15803d` (bg `#ecfdf5`) | `#14532d` | Approved quotation badge, confirmed booking status, RSVP attending pill in `/my` & `/admin`. |
| **Warning / Expiring Quote** | `#fff4d9` (border `#d4b475`) | `#563b0e` | Pending advance payment, quote expiring in `<72h`, non-reservation reminder. |
| **Error / Validation / Cancelled** | `#b91c1c` (bg `#fef2f2`) | `#991b1b` | Form validation errors, rejected vendor applications, cancelled bookings. |
| **Info / In Review** | `#e6f4f3` (border `#176b68/30`) | `#115350` | New enquiry under coordinator review, venue availability check in progress. |

### 3.3 Section Cadence & Color Ratio Rule

To preserve visual calm across long scrolling pages, Ontor enforces a **60 / 30 / 10** color proportion:
* **60% Neutral Canvas:** Alternating Warm Ivory (`#f7f5f0`) and Pure White (`#ffffff`) bands separated by `1px` `#e0ded8` borders.
* **30% Structural Anchors:** Deep Navy (`#10243a`) in the top utility bar, hero gradient, How It Works band, and site footer, paired with Muted Teal (`#176b68`) in the final CTA band (`#contact`).
* **10% Conversion & Ceremonial Accent:** Warm Gold (`#d4b475`) reserved strictly for primary CTAs (`.btn-gold`), step numerals, benefit left borders, and brand emblems so every gold element signals an actionable path or signature mark.

---

## 4. Typography & Bilingual Script System

### 4.1 Font Family Strategy (Zero-Blocking System Stack)

Ontor prioritizes instant first-contentful-paint on Dhaka 4G/mobile connections by avoiding render-blocking third-party font CDNs on the marketing shell:

```css
--font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

**Bengali (`bn`) Script Pairing & Rendering Rules:**
* On Windows, macOS, Android, and iOS, `system-ui` automatically resolves Bengali Unicode (`U+0980–U+09FF`) to native OS Bengali typefaces (`Nirmala UI` on Windows, `Kohinoor Bangla` on macOS/iOS, `Noto Sans Bengali` on Android).
* For branded PDF quotations (server-rendered) and optional Phase-2 `next/font/google` enhancement when `locale === "bn"`, pair with **Hind Siliguri** or **Noto Sans Bengali** (`subset: ["bengali"]`, `display: "swap"`) to guarantee consistent matra (মাত্রা) alignment and conjunct (যুক্তবর্ণ) legibility across legacy Android handsets.
* **Bengali Line-Height Adjustment:** Because Bengali vowels (কার) and diacritics extend above and below the Latin x-height, headings in Bengali must avoid overly tight leading (minimum `line-height: 1.25` for display headings and `1.7` for body copy; letter-spacing resets to `0` for `html[lang="bn"]` since negative tracking breaks Bengali ligatures).

### 4.2 Type Scale & Fluid Clamp Hierarchy

| Token / Class | Size (Desktop / Fluid) | Weight | Line Height | Letter Spacing (`en` / `bn`) | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.heading-xl` | `clamp(2.25rem, 5vw, 4.25rem)` (`36px`–`68px`) | `700` Bold | `1.06` (`1.22` bn) | `-0.04em` / `0em` | Homepage Hero `<h1>` |
| `.heading-lg` | `clamp(1.65rem, 3vw, 2.5rem)` (`26.4px`–`40px`) | `700` Bold | `1.15` (`1.28` bn) | `-0.025em` / `0em` | Section `<h2>`, Subpage `<h1>` (`/services`, `/faq`, Service Detail) |
| **Card / Subhead H3** | `1.125rem`–`1.25rem` (`18px`–`20px`) | `700` Bold | `1.3` | `-0.015em` / `0em` | Planner card heading, Modal title, Step headings, Service Hub cards |
| **Body Lead** | `1rem`–`1.125rem` (`16px`–`18px`) | `400` Regular | `1.6` (`1.7` bn) | `0` | Hero subtitle, Service Detail tagline, intro paragraphs |
| **Body Base** | `0.875rem`–`1rem` (`14px`–`16px`) | `400` Regular | `1.6` (`1.7` bn) | `0` | Descriptions, FAQ answers, form inputs, table cells |
| **Compact Card Copy** | `0.75rem`–`0.875rem` (`12px`–`14px`) | `400` / `500` | `1.45`–`1.6` | `0` | Occasion hooks, benefit descriptions, venue metadata |
| **Eyebrow / Kicker** | `0.75rem` (`12px`) | `700` Bold | `1.2` | `0.10em`–`0.20em` / `0.02em` | Section labels (`text-teal` on light, `text-gold` on dark), uppercase in `en` only |
| **Micro / Badge / Caption** | `0.6875rem` (`11px`) | `500` / `600` | `1.3` | `0.05em` / `0` | Category pills, helper disclaimers, language toggle, footer copyright |

---

## 5. Photography, Graphic Motifs & Visual Tone

### 5.1 Signature Graphic Motifs

1. **The Ceremonial Arch (`border-radius: 140px 140px 12px 12px`):** Inspired by Mughal/Bengali architectural arches and wedding mandap/stage gateways. Used on the Hero glassmorphic brand card and featured print covers.
2. **Gold Accent Spine (`border-l-4 border-l-gold`):** Applied to the 8 "Why Ontor Event Management" benefit cards to signal editorial authority without heavy borders.
3. **Curated Navy-Teal-Gold Gradients:** Used as atmospheric overlays on photography and as zero-CLS placeholder backgrounds (`OCCASIONS[i].gradient`, `SERVICES[i].gradient`, `GALLERY_ITEMS[i].gradient`) prior to image load.

### 5.2 Photography Direction

* **Authenticity Mandate:** Every public gallery asset must depict real Ontor-executed events (caption: *"Photos of our own events"* / *"আমাদের নিজস্ব আয়োজনের ছবি"*). Stock Western banquet imagery is prohibited.
* **Color Grading:** Warm candlelit highlights (`3200K–4000K` tungsten warmth matching Warm Gold `#d4b475`) balanced against deep evening shadows (`#10243a`), avoiding oversaturated neon magenta or blown-out whites.
* **Subject Framing:**
  * *Weddings:* Wide architectural stage views with floral aisles, marigold Holud backdrops, and candid guest hospitality—avoiding intrusive close-ups of unconsented guests' faces.
  * *Corporate:* Crisp LED-wall keynotes, clean branded podiums, well-lit exhibition booths at ICCB/BCFCC, and uniformed registration desks.
  * *Catering:* Steaming copper handi kacchi, ornate dessert lounges, and hygienic live fuchka/pitha counters.
  * *Destination:* Golden-hour Cox's Bazar beachfront setups and Sundarbans river cruiser decks.

---

## 6. Bilingual Tone of Voice & Editorial Personality (`en` & `bn`)

Ontor speaks like a **seasoned, calm, warm senior event director in Banani, Dhaka**: courteous, structured, and transparent—never pushy, slangy, or robotic.

### 6.1 Voice Attributes

| Attribute | We Sound Like… | We Never Sound Like… |
| :--- | :--- | :--- |
| **Warm & Respectful** | *"Share your vision online and receive a free, transparent quotation tailored to your guest count."* | *"HURRY!! Book now before slots fill up!! Limited offer!!"* |
| **Culturally Grounded** | *"Holud, Akd, wedding & walima seamlessly orchestrated."* / *"Traditional kacchi, polao, roast & live fuchka counters."* | Generic copy that ignores Bangladeshi wedding rituals, BDT pricing, or Dhaka neighborhoods. |
| **Transparent & Honest** | *"Venue preferences are not reservations; bookings require team review and an approved advance payment."* | Implying instant hotel booking or hiding service charges until a phone call. |
| **Action-Oriented & Calm** | *"You Design. We Deliver."* / *"Four Simple Steps to Celebrate."* | Dense bureaucratic prose or passive voice. |

### 6.2 English vs. Bengali Localization Rules

* **Register in Bengali (`bn`):** Use standard, polite modern Bengali (**চলিত ভাষা** with respectful **আপনি / আপনার** pronouns throughout—never informal *তুমি*).
* **Loanword Handling:** Retain widely understood Dhaka event terms naturally transliterated in Bengali script where appropriate so copy feels authentic rather than stiffly archaic:
  * *Quotation* → **কোটেশন** (or বিস্তারিত বাজেট)
  * *Venue* → **ভেন্যু**
  * *Stage* → **স্টেজ**
  * *Catering* → **ক্যাটারিং**
  * *Corporate* → **কর্পোরেট**
  * *Budget (BDT)* → **বাজেট (BDT)** or **টাকা (৳)**
* **Numerals & Currency:**
  * English UI: `BDT 500,000` or `৳5,00,000` (South Asian comma grouping optional in quotes, standard commas in UI tables).
  * Bengali UI: Use Bengali numerals in prose and stats (`১৮টি ইভেন্ট`, `৭০০ অতিথি`, `ধাপ ১ / ২`), while keeping form numeric inputs (`type="number"`) standard ASCII digits for universal keyboard compatibility.
* **No Machine-Translated Idioms:** Never literally translate *"From soup to nuts"* or *"Bang for your buck"*. Express concepts natively (e.g., *"সব সেবা এক ছাদের নিচে"* for *"Everything in One Place"*).

---

## 7. Brand Governance & Application Matrix

| Touchpoint | Required Logo Variant | Primary Palette | Typography |
| :--- | :--- | :--- | :--- |
| **Marketing Website (`ontorevents.com`)** | Horizontal Header Lockup + Reversed Footer Lockup | Ivory `#f7f5f0`, White `#ffffff`, Navy `#10243a`, Gold `#d4b475`, Teal `#176b68` | System UI + `clamp()` scale |
| **Client Portal (`/my`)** | Compact Header Lockup + Centered Auth Emblem | Ivory canvas, White cards, Navy headers, Teal active states | System UI (`14px` base for dense tables/RSVPs) |
| **Admin Dashboard (`/admin`)** | Compact Reversed Sidebar Lockup (`Ontor Ops`) | Navy sidebar (`#10243a`), Ivory workspace (`#f7f5f0`), White data panels | System UI + Tabular numerals (`tabular-nums`) for BDT quotes |
| **Itemised BDT Quotation PDF** | Full Header Lockup (`Ontor Event Management Bangladesh`) | White print page, Navy table header, Gold summary rule, Notice Cream terms box | Inter / Noto Sans Bengali embedded for PDF fidelity |
| **WhatsApp Business Profile** | Circular Navy/Gold Sparkle Emblem (`512×512`) | Navy `#10243a` + Gold `#d4b475` | Plain text templates aligned to EN/BN voice guide |
