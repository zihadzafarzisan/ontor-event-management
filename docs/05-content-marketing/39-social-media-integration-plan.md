# Social Media Integration Plan — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-39` |
| **Phase** | Phase 5 — Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Approved for Launch |
| **Owner** | Social Media & Digital Growth Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | WhatsApp Business, Facebook, Instagram, YouTube, LinkedIn, OpenGraph Cards, UTM Attribution |

---

## 1. Channel Ecosystem & Role Matrix (Bangladesh Market)

In Bangladesh, **Facebook and WhatsApp dominate consumer event discovery and family group decision-making**, Instagram drives bridal/decor aesthetic inspiration, YouTube closes high-ticket trust with walkthrough reels, and LinkedIn captures Dhaka corporate procurement leads. Every channel funnels directly into either `#planner` (self-serve quote) or WhatsApp Business (assisted quote).

| Channel | Handle / Target Asset | Primary Audience | Content Pillars & Cadence | Primary Conversion Target |
| :--- | :--- | :--- | :--- | :--- |
| **WhatsApp Business** | `+880 1700-000000` (`wa.me/8801700000000`) | Active wedding families, corporate coordinators, NRB clients | Instant quote intake, stage mockup sharing, `/my` portal link delivery, RSVP link sharing | Live consultation → Admin Quote |
| **Facebook Page & Groups** | `fb.com/ontoreventsbd` | Dhaka families (25–55), parents, event hosts across Bangladesh | Bilingual (`BN+EN`) event albums, Holud/Reception stage reveals, seasonal offers, Click-to-WhatsApp & Planner lead ads (`4–5 posts/week`) | `ontorevents.com/#planner` & WhatsApp |
| **Instagram** | `@ontoreventsbd` | Brides/grooms (22–35), NRB couples, boutique birthday hosts | 9:16 Reels (stage time-lapses, floral setups, live fuchka/kacchi pans), Carousel before/afters, Venue Stories Highlights (`4 posts + daily Stories/week`) | Link-in-bio → `#planner` & `/services/wedding-event-management` |
| **YouTube** | `@ontoreventsbd` | High-budget wedding families & corporate event decision-makers | 2–4 min full event walkthrough films, ICCB/hotel setup time-lapses, Shorts (`2 Shorts/week + 2 long-form/month`) | Description links to Service Detail pages |
| **LinkedIn** | `linkedin.com/company/ontor-event-management` | Dhaka HR managers, brand directors, NGO/enterprise procurement | Corporate AGM, exhibition stall fabrication, and Sundarbans offsite case studies (`2 posts/week`, English-primary) | `/services/corporate-events` & `/services/conferences-exhibitions` |

---

## 2. Deep WhatsApp Business Integration

WhatsApp is Ontor's highest-velocity conversion channel and is integrated directly into the web UI (`FloatingUI.tsx`, `EnquiryModal.tsx`, `SiteFooter.tsx`, and `/services/[slug]/page.tsx`).

### 2.1 Context-Aware Pre-Filled WhatsApp Deep Links

Instead of a single generic greeting everywhere, dynamically compose `https://wa.me/8801700000000?text=<encoded>` based on page context so coordinators immediately know what the prospect wants:

| Placement | Pre-Filled Message Template (`en` / `bn` matched to active `locale`) |
| :--- | :--- |
| **Floating FAB / Footer (General)** | `Hello Ontor Event Management, I would like to plan an event.` / `আসসালামু আলাইকুম অন্তর ইভেন্ট ম্যানেজমেন্ট, আমি একটি ইভেন্ট পরিকল্পনা করতে চাই।` |
| **Service Detail Page (`/services/[slug]`)** | `Hello Ontor Events, I am interested in <Service Title> and would like a free BDT quotation.` |
| **Enquiry Modal Success Screen** | `Hello Ontor Events, I just submitted Enquiry #<RefID> for <EventType> (<Guests> guests). Looking forward to the BDT quotation.` |
| **Client Portal (`/my` Coordinator Card)** | `Hello, regarding my Ontor event #<RefID> (<EventTitle>): ...` |

### 2.2 WhatsApp Business Catalog & Quick Replies
* **Business Profile:** Circular Navy/Gold emblem (`512×512`), Banani Dhaka 1213 address, website `https://ontorevents.com`, hours Saturday–Thursday 9:00 AM–6:00 PM (Friday closed).
* **Service Catalog (8 Items):** Mirror all 8 core services with cover photography, BDT custom-quote note (no misleading fixed price), and direct URL to `/services/<slug>`.
* **Automated Away Message (Fridays & After 6 PM):** Polite bilingual auto-reply sharing the online Event Design Studio link (`https://ontorevents.com/#planner`) so prospects can submit their guest count and venue preferences immediately while the office is closed.
* **Phase-2 WhatsApp Cloud API Notifications:** Opt-in transactional templates for: (1) Enquiry Received, (2) Itemised BDT Quotation Ready (with `/my` link), (3) Advance Payment Verified, and (4) Client-initiated Guest RSVP Invites.

---

## 3. OpenGraph, Twitter/X & WhatsApp Link Preview Specification

Because Bangladeshi families frequently share event links inside **WhatsApp and Messenger family groups**, clean link unfurling is critical for referral conversion.

### 3.1 Metadata Tags (`generateMetadata` per route)
Every public route emits complete OpenGraph and Twitter Card metadata:
```tsx
openGraph: {
  type: "website",
  siteName: "Ontor Event Management",
  locale: locale === "bn" ? "bn_BD" : "en_US",
  alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
  url: canonicalUrl,
  title: localizedTitle,
  description: localizedDescription,
  images: [
    {
      url: "https://ontorevents.com/images/og/og-default-en.jpg", // or route-specific og-svc-<slug>.jpg
      width: 1200,
      height: 630,
      alt: "Ontor Event Management — Dhaka, Cox's Bazar & Sundarbans",
    },
  ],
},
twitter: {
  card: "summary_large_image",
  title: localizedTitle,
  description: localizedDescription,
  images: ["https://ontorevents.com/images/og/og-default-en.jpg"],
}
```
* **WhatsApp Unfurl Compliance:** All OG images are served as standard JPEG (`1200×630`, `<=150 KB`, `<300 KB` strict WhatsApp limit) over HTTPS with `Cache-Control: public, max-age=86400` and zero hotlink blocks.
* **Bilingual OG Visuals:** `?lang=bn` requests serve `/images/og/og-default-bn.jpg` with crisp Bengali typography so links shared by Bengali-speaking relatives preview naturally in Bengali.

---

## 4. Standardized UTM Tracking & Attribution Taxonomy

All outbound social bios, paid ad creatives, WhatsApp broadcasts, and email newsletters **must** append standardized lowercase UTM parameters. `EnquiryContext` captures initial landing UTMs into `sessionStorage` and attaches them to `POST /api/enquiries` so `/admin` attributes confirmed BDT bookings back to exact campaigns.

| Parameter | Allowed Values / Pattern | Example |
| :--- | :--- | :--- |
| `utm_source` | `facebook`, `instagram`, `whatsapp`, `linkedin`, `youtube`, `google`, `newsletter` | `facebook` |
| `utm_medium` | `organic_social`, `paid_social`, `cpc`, `messaging`, `email`, `bio_link` | `paid_social` |
| `utm_campaign` | `<season>_<service>_<locale>_<yyyy>` | `winter_wedding_bn_2026` |
| `utm_content` | `<creative-format>_<hook>` | `reel_marigold_holud_stage` |

**Example Campaign URL:**
`https://ontorevents.com/services/wedding-event-management?lang=bn&utm_source=facebook&utm_medium=paid_social&utm_campaign=winter_wedding_bn_2026&utm_content=carousel_royal_ivory`

---

## 5. Social Proof, Pixels & Consent Compliance

1. **Meta Pixel & LinkedIn Insight Tag Gating:** Never fire Meta Pixel (`PageView`, `Lead`) or LinkedIn Insight Tag on initial page load unless `ontor-cookie-choice === "accepted"`. When consented, fire Meta `Lead` strictly upon `POST /api/enquiries` `201 Created` (deduplicated with Meta Conversions API `event_id` in Phase 2).
2. **Site-to-Social Footer Links:** Include accessible social profile icon links (`Facebook`, `Instagram`, `YouTube`, `LinkedIn`, `WhatsApp`) in `SiteFooter.tsx` (`rel="noopener noreferrer"`, explicit `aria-label` in `en`/`bn`) and include them inside the `LocalBusiness` JSON-LD `sameAs` array for Google Knowledge Graph verification.
3. **Zero Heavy Third-Party Embeds:** Do **not** embed raw Instagram/Facebook iframe feeds on the homepage (they degrade mobile LCP by 1.5s–3s and break privacy consent). Instead, curate top social highlights into `/admin/gallery` as native optimized WebP tiles with optional outbound *"See more on Instagram"* links.
