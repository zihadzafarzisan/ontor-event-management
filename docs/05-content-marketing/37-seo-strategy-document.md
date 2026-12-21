# SEO Strategy Document: Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-37` |
| **Phase** | Phase 5: Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Approved for Engineering & Content |
| **Owner** | SEO & Technical Growth Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | `ontorevents.com` (EN & BN), Technical SEO, JSON-LD Structured Data, Local Dhaka SEO, AI Search (`llms.txt`) |

---

## 1. SEO Objectives & Market Positioning

Capture high-intent commercial organic searches in **Dhaka, Cox's Bazar, and nationwide Bangladesh** (plus overseas NRB families in the UK, US, Canada, and the Middle East planning weddings in Dhaka) across both **English** and **Bengali** queries, turning organic traffic into Event Design Studio (`#planner`) submissions and Service Detail quote enquiries.

### 1.1 12-Month Organic KPI Targets
* Rank **Top 5** on Google Bangladesh (`google.com.bd`) for `>=15` high-intent Dhaka event management and wedding/corporate keywords within 9 months.
* Achieve **100% indexation** of all public EN + BN routes (Homepage, `/services`, 8 `/services/[slug]`, `/faq`, 5 legal pages) with **0 `hreflang` return-tag errors** in Google Search Console.
* Pass all Core Web Vitals on Mobile (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.05`).

---

## 2. Bilingual Keyword Clusters (Dhaka & Bangladesh: EN + BN)

| Cluster | Target Landing Page | Primary English Keywords | Primary Bengali Keywords (`bn`) | Search Intent |
| :--- | :--- | :--- | :--- | :--- |
| **Core Brand & General** | `/` | event management company in Dhaka, event planner Bangladesh, event management Banani Gulshan, online event quotation BDT | ঢাকার সেরা ইভেন্ট ম্যানেজমেন্ট, ইভেন্ট ম্যানেজমেন্ট কোম্পানি বাংলাদেশ, ইভেন্ট প্ল্যানার ঢাকা | High commercial |
| **Weddings & Holud** | `/services/wedding-event-management` | wedding planner Dhaka, wedding event management Bangladesh, holud stage decoration Dhaka, walima management Dhaka | বিয়ের ইভেন্ট ম্যানেজমেন্ট ঢাকা, হলুদ স্টেজ ডেকোরেশন ঢাকা, ওয়ালিমা আয়োজন, বিবাহ ইভেন্ট প্ল্যানার | High transactional |
| **Corporate Events** | `/services/corporate-events` | corporate event management Dhaka, AGM organizer Bangladesh, product launch agency Dhaka, dealer meet management | কর্পোরেট ইভেন্ট ম্যানেজমেন্ট ঢাকা, এজিএম আয়োজন, অফিস পার্টি ও গালা ডিনার | B2B procurement |
| **Conferences & Expos** | `/services/conferences-exhibitions` | exhibition stall fabrication ICCB, conference organizer Dhaka, BCFCC Purbachal expo management, seminar AV setup Dhaka | এক্সিবিশন স্টল নির্মাণ ঢাকা, আইসিসিবি ট্রেড ফেয়ার, সেমিনার ও সম্মেলন ব্যবস্থাপনা | B2B high-ticket |
| **Birthday Parties** | `/services/birthday-parties` | birthday party planner Dhaka, 1st birthday decoration Dhaka, rooftop birthday event Dhanmondi Gulshan | জন্মদিনের পার্টি প্ল্যানার ঢাকা, প্রথম জন্মদিন ডেকোরেশন, বাসায় জন্মদিন সাজসজ্জা | High local social |
| **Stage & Decoration** | `/services/event-decoration` | wedding stage decoration price in Bangladesh, floral stage design Dhaka, event decor company Banani | ইভেন্ট ডেকোরেশন ঢাকা, বিয়ের স্টেজ সাজসজ্জা খরচ, ফ্লোরাল স্টেজ ডিজাইন | Visual + quote |
| **Catering & Hospitality** | `/services/catering` | wedding catering service Dhaka, kacchi catering Banani Gulshan, corporate buffet catering Bangladesh, live fuchka stall Dhaka | ওয়েডিং ক্যাটারিং সার্ভিস ঢাকা, বিয়ের কাচ্চি ক্যাটারিং, কর্পোরেট বুফে ক্যাটারিং | High transactional |
| **Destination Events** | `/services/destination-events` | destination wedding Cox's Bazar, corporate retreat Sundarbans ship, Inani beach wedding planner Bangladesh | কক্সবাজার ডেস্টিনেশন ওয়েডিং, সুন্দরবন কর্পোরেট ট্যুর, কক্সবাজার রিসোর্ট ইভেন্ট | Niche high-value |
| **Planning & FAQs** | `/services/event-planning` & `/faq` | how much does wedding management cost in Dhaka, event management quotation BDT, BYO venue decorator Dhaka | ইভেন্ট ম্যানেজমেন্ট খরচ কত, বিয়ের বাজেট কোটেশন বাংলাদেশ | Informational → lead |

---

## 3. Bilingual URL, Canonical & `hreflang` Architecture

To ensure Google indexes both English and Bengali pages without duplicate-content dilution (mirroring the proven `?lang=en` / `?lang=bn` pattern identified in `docs/reverse-engineering-myeventbd.md`, or Next.js App Router locale routing):

1. **Server-Side Locale Rendering:** Next.js middleware resolves `?lang=bn` (or `/bn` prefix if configured in Phase 2) and passes `x-locale` to Server Components so crawlers receive full Bengali `<title>`, `<meta name="description">`, `<h1>`, and body copy in the initial HTML payload, never relying solely on `localStorage`.
2. **Reciprocal `hreflang` Tags (emitted via Next.js `generateMetadata` `alternates.languages`):**
   ```html
   <link rel="canonical" href="https://ontorevents.com/services/wedding-event-management" />
   <link rel="alternate" hreflang="en" href="https://ontorevents.com/services/wedding-event-management" />
   <link rel="alternate" hreflang="bn" href="https://ontorevents.com/services/wedding-event-management?lang=bn" />
   <link rel="alternate" hreflang="x-default" href="https://ontorevents.com/services/wedding-event-management" />
   ```
3. **Crawl Hygiene (`robots.txt`):**
   ```text
   User-agent: *
   Allow: /
   Disallow: /admin
   Disallow: /my
   Disallow: /api
   Disallow: /rsvp

   Sitemap: https://ontorevents.com/sitemap.xml
   ```

---

## 4. Structured Data (JSON-LD Schema.org Specification)

Inject validated JSON-LD `<script type="application/ld+json">` blocks in Server Components across key templates:

### 4.1 Global `LocalBusiness` / `EventVenue` Partner & `WebSite` (Homepage `/`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": "https://ontorevents.com/#organization",
      "name": "Ontor Event Management",
      "alternateName": "অন্তর ইভেন্ট ম্যানেজমেন্ট",
      "url": "https://ontorevents.com",
      "logo": "https://ontorevents.com/icons/icon-512.png",
      "image": "https://ontorevents.com/images/og/og-default-en.jpg",
      "telephone": "+8801700000000",
      "email": "contact@ontorevents.com",
      "priceRange": "BDT",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Banani",
        "addressLocality": "Dhaka",
        "postalCode": "1213",
        "addressCountry": "BD"
      },
      "areaServed": [
        { "@type": "City", "name": "Dhaka" },
        { "@type": "Place", "name": "Cox's Bazar" },
        { "@type": "Place", "name": "Sundarbans, Khulna" }
      ],
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://ontorevents.com/#website",
      "url": "https://ontorevents.com",
      "name": "Ontor Event Management",
      "inLanguage": ["en", "bn"],
      "publisher": { "@id": "https://ontorevents.com/#organization" }
    }
  ]
}
```

### 4.2 Per-Route Schema Mapping

| Route | Required Schema.org Types | Key Properties |
| :--- | :--- | :--- |
| `/` | `LocalBusiness` + `WebSite` | Banani address, Sat–Thu hours, `areaServed`, `inLanguage: ["en", "bn"]` |
| `/services` | `CollectionPage` + `BreadcrumbList` + `ItemList` | Lists all 8 core services with canonical URLs |
| `/services/[slug]` | `Service` + `FAQPage` + `BreadcrumbList` | `serviceType`, `provider` (`#organization`), `areaServed`, `offers` (`priceCurrency: "BDT"`, free quote description), plus all 3 page-specific Q&As |
| `/faq` | `FAQPage` + `BreadcrumbList` | All 10 localized `Question` / `Answer` pairs (`acceptedAnswer`) |
| `Event` Showcase *(Phase 2 Case Studies)* | `Event` / `CreativeWork` | Featured public showcase metadata (never exposing private client personal data) |

---

## 5. AI Search & LLM Discoverability (`llms.txt`)

To surface Ontor accurately in ChatGPT Search, Perplexity, Gemini, and Claude answers when users ask *"Who are the best event management companies in Dhaka with transparent BDT quotes?"*:

* Add `<link rel="describedby" href="https://ontorevents.com/llms.txt" type="text/markdown" />` in `<head>` (`src/app/layout.tsx`).
* Serve `/llms.txt` as a concise, authoritative Markdown file containing:
  * Company summary, Banani Dhaka address, phone/WhatsApp, email, and Sat–Thu hours.
  * Summary of the 8 core services with direct canonical URLs.
  * Coverage across 22+ Dhaka neighborhoods, Cox's Bazar, and the Sundarbans.
  * Clear explanation of the lead model: online Event Design Studio (`#planner`), free itemised BDT quotations, non-reservation venue preference policy, and offline advance confirmation.
  * Links to `/faq`, `/booking-payment-policy`, and `/cancellation-refund-policy`.

---

## 6. On-Page & Technical SEO Checklist

| Check | Specification |
| :--- | :--- |
| **Title Tag Formula** | EN: `<Page Title> \| Ontor Event Management Dhaka` (`<=60 chars`); BN: `<পৃষ্ঠার শিরোনাম> \| অন্তর ইভেন্ট ম্যানেজমেন্ট ঢাকা` |
| **Meta Description Formula** | `140–155 chars` summarizing service + Dhaka/BD coverage + `"Free itemised BDT quotation"` CTA hook |
| **Google Business Profile (GBP)** | Claim & verify Banani, Dhaka 1213 location; primary category `Event Management Company`; secondary categories `Wedding Planner`, `Event Planner`, `Caterer`; upload 20+ geotagged event photos; sync Sat–Thu hours; enable WhatsApp chat link |
| **Internal Linking** | Homepage `#events` → `#planner`; Homepage `#services` → all 8 `/services/[slug]`; each `/services/[slug]` → 3 related services + `/services` breadcrumb; Footer → top 7 occasions, all 8 services, `/faq`, legal pages |
| **Sitemap Automation** | `src/app/sitemap.ts` dynamically emits all static & dynamic routes with `lastModified`, `priority`, and `alternates.languages` (`en`, `bn`) |
| **Performance / CWV** | Zero render-blocking web fonts (system UI stack), `next/image` WebP/AVIF, static generation for service & FAQ routes, zero third-party marketing scripts before cookie consent |
