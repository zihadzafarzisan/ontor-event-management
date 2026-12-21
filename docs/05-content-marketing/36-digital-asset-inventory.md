# Digital Asset Inventory — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-36` |
| **Phase** | Phase 5 — Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Production Readiness Specification |
| **Owner** | Creative Producer & Frontend Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | `/public/images/**`, `/public/icons/**`, Object Storage / CDN (`assets.ontorevents.com`), OG Cards |

---

## 1. Asset Directory Structure & Naming Convention

All production visual assets are stored in `public/images/` (static marketing core) or Cloudflare R2 / S3 CDN (dynamic `/admin` gallery uploads) using strict lowercase kebab-case naming:

```text
public/
├── icons/
│   ├── favicon.ico               (16x16, 32x32, 48x48 multi-res)
│   ├── icon.svg                  (Scalable Navy/Gold Sparkle emblem)
│   ├── apple-touch-icon.png      (180x180)
│   ├── icon-192.png              (192x192 PWA /my manifest)
│   └── icon-512.png              (512x512 PWA /my maskable icon)
├── images/
│   ├── hero/
│   │   ├── hero-dhaka-wedding-stage.webp
│   │   └── planner-banquet-hall.webp
│   ├── occasions/                (18 files: occ-<id>.webp)
│   ├── services/                 (8 files: svc-<slug>.webp)
│   ├── gallery/                  (24+ files: gal-<category>-<nn>.webp)
│   └── og/
│       ├── og-default-en.jpg     (1200x630)
│       ├── og-default-bn.jpg     (1200x630)
│       └── og-svc-<slug>.jpg     (8 service social cards, 1200x630)
```

**Naming Rule:** `<prefix>-<canonical-slug>[-<variant>].<ext>` — strictly lowercase ASCII (`a-z`, `0-9`, `-`), no spaces, no Bengali characters in filenames, and descriptive slugs for Google Image SEO.

---

## 2. Complete Visual Asset Register

### 2.1 Hero, Planner & Brand Assets (7 Assets)

| Asset ID | Target Path | Aspect / Dimensions | Max File Budget | Format | Source / Licensing Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AST-HERO-01` | `/images/hero/hero-dhaka-wedding-stage.webp` | `16:9` (`1920×1080`, `2x` `2560×1440`) | `<=180 KB` | WebP / AVIF (`next/image`) | Original Ontor wedding stage shoot (requires signed client media release) |
| `AST-PLAN-01` | `/images/hero/planner-banquet-hall.webp` | `4:3` (`1200×900`) | `<=110 KB` | WebP | Original Ontor banquet setup in Banani/Gulshan |
| `AST-BRAND-01` | `/icons/icon.svg` | `1:1` vector (`512×512` viewBox) | `<=4 KB` | SVG | Owned IP (Ontor circular Navy/Gold emblem) |
| `AST-BRAND-02` | `/icons/icon-192.png` & `/icons/icon-512.png` | `192×192`, `512×512` | `<=25 KB` | PNG-24 | Owned IP (PWA `/my` app icons) |
| `AST-BRAND-03` | `/icons/apple-touch-icon.png` & `favicon.ico` | `180×180`, multi-ICO | `<=15 KB` | PNG / ICO | Owned IP |
| `AST-OG-EN` | `/images/og/og-default-en.jpg` | `1200×630` | `<=140 KB` | JPEG (sRGB) | Branded Navy/Gold template with headline `"Your Event. We Do It Your Way."` |
| `AST-OG-BN` | `/images/og/og-default-bn.jpg` | `1200×630` | `<=140 KB` | JPEG (sRGB) | Branded Navy/Gold template with Bengali headline `"আপনার আয়োজন। আমরা সাজাই আপনার মতো করে।"` |

### 2.2 18 Occasion Card Visuals (`OCCASIONS` in `src/data/site.ts`)

Target render geometry: `h-24` to `h-32` card header (`aspect-[16/10]` source at `640×400` px, `<=45 KB` WebP each; existing CSS gradients act as `blurDataURL` / fallback while images load).

| # | Occasion ID | Canonical Filename | Visual Subject Direction | Localized Alt Text (`en`) |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `weddings` | `occ-weddings.webp` | Royal ivory floral wedding reception stage in Dhaka | Illuminated royal ivory wedding reception stage with floral arch |
| 2 | `engagements` | `occ-engagements.webp` | Pastel floral ring-exchange backdrop with warm fairy lights | Floral engagement ceremony backdrop with gold seating |
| 3 | `birthdays` | `occ-birthdays.webp` | Organic balloon arch & styled birthday cake table | Custom birthday celebration backdrop with balloon garland and dessert table |
| 4 | `anniversaries` | `occ-anniversaries.webp` | Candlelit gold-and-ivory milestone dinner table | Candlelit silver anniversary dinner table with floral centerpieces |
| 5 | `reunions` | `occ-reunions.webp` | Festive evening batch reunion lawn with string lights | Outdoor alumni reunion gathering under warm overhead string lights |
| 6 | `religious` | `occ-religious.webp` | Tasteful white-and-gold draped Milad / Iftar hospitality hall | Serene white and gold floral hospitality setup for family religious gathering |
| 7 | `corporate` | `occ-corporate.webp` | Crisp hotel ballroom AGM stage with dual projection screens | Corporate AGM ballroom setup with branded podium and theatre seating |
| 8 | `conferences` | `occ-conferences.webp` | Keynote speaker on wide LED wall stage | Conference keynote stage with high-resolution LED wall and panel seating |
| 9 | `exhibitions` | `occ-exhibitions.webp` | Custom fabricated corporate trade booth at ICCB | Custom branded trade fair exhibition booth with illuminated signage |
| 10 | `launches` | `occ-launches.webp` | Dramatic spotlight product reveal stage with media pit | Product launch stage reveal with spotlight beams and press backdrop |
| 11 | `awards` | `occ-awards.webp` | Gala award ceremony stage with gold lighting & trophy podium | Corporate gala award ceremony stage with warm gold lighting |
| 12 | `government` | `occ-government.webp` | Protocol-grade formal conference hall & national dais | Formal institutional summit hall with protocol dais and press desks |
| 13 | `cultural` | `occ-cultural.webp` | Live concert/theatre stage with professional sound truss | Cultural evening stage with truss lighting and live performance setup |
| 14 | `campus` | `occ-campus.webp` | University convocation / fest main gate & stage | University campus festival main stage and branded entrance arch |
| 15 | `sports` | `occ-sports.webp` | Tournament start/finish branding gate & trophy dais | Sports tournament branding arch and prize distribution podium |
| 16 | `festivals` | `occ-festivals.webp` | Pahela Baishakh marigold & terracotta artisan stall decor | Vibrant Bangladeshi Pahela Baishakh festival decor with marigold garlands |
| 17 | `destination` | `occ-destination.webp` | Golden-hour Cox's Bazar beachfront ceremony canopy | Sunset beachfront wedding canopy setup in Cox's Bazar |
| 18 | `custom` | `occ-custom.webp` | Bespoke outdoor chandelier lounge & custom table styling | Bespoke custom event lounge with chandeliers and floral installations |

### 2.3 8 Core Service Cover Images & OG Cards (`SERVICES`)

Target dimensions: Card & Hero cover `1600×900` (`<=140 KB` WebP) + matching `1200×630` OG JPEG (`<=120 KB`).

| # | Service Slug | Cover Filename | OG Filename | Photographic Focus |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `event-planning` | `svc-event-planning.webp` | `og-svc-event-planning.jpg` | Floor coordinator with headset inspecting ballroom run-of-show before doors open |
| 2 | `wedding-event-management` | `svc-wedding-event-management.webp` | `og-svc-wedding-event-management.jpg` | Grand Bangladeshi wedding reception entrance tunnel & floral stage |
| 3 | `corporate-events` | `svc-corporate-events.webp` | `og-svc-corporate-events.jpg` | Executive gala dinner & branded corporate stage at a 5-star Dhaka hotel |
| 4 | `conferences-exhibitions` | `svc-conferences-exhibitions.webp` | `og-svc-conferences-exhibitions.jpg` | Bustling ICCB/BCFCC exhibition hall with custom fabricated booths |
| 5 | `birthday-parties` | `svc-birthday-parties.webp` | `og-svc-birthday-parties.jpg` | Playful themed rooftop/hall birthday setup with cake pedestal & balloons |
| 6 | `event-decoration` | `svc-event-decoration.webp` | `og-svc-event-decoration.jpg` | Close-to-wide view of handcrafted marigold Holud & floral mirror stage |
| 7 | `catering` | `svc-catering.webp` | `og-svc-catering.jpg` | Traditional copper handi kacchi buffet & live fuchka/dessert counter |
| 8 | `destination-events` | `svc-destination-events.webp` | `og-svc-destination-events.jpg` | Cox's Bazar twilight beach dinner & Sundarbans river cruise deck |

### 2.4 Filterable Gallery Photography (`GALLERY_ITEMS` — 8 Launch Minimum, 24+ Target)

Target dimensions: `aspect-[4/3]`, `1200×900` master (`<=120 KB` WebP via `next/image` responsive `srcset`). Current 8 seed items (`g1`–`g8`) transition from CSS gradient concept tiles to verified Ontor photography:

| Gallery ID | Category | Filename | Caption Subtitle (`en`) |
| :--- | :--- | :--- | :--- |
| `g1` | Weddings | `gal-weddings-01-royal-ivory-stage.webp` | Banani · 700 guests |
| `g2` | Weddings | `gal-weddings-02-marigold-holud.webp` | Gulshan · 350 guests |
| `g3` | Corporate Events | `gal-corporate-01-tech-summit-iccb.webp` | ICCB · 1,400 attendees |
| `g4` | Birthday Parties | `gal-birthday-01-rooftop-first-bday.webp` | Dhanmondi · 90 guests |
| `g5` | Stage Decoration | `gal-decor-01-floral-mirror-aisle.webp` | Cantonment · 900 guests |
| `g6` | Catering | `gal-catering-01-live-kacchi-lounge.webp` | Bashundhara · 600 guests |
| `g7` | Cultural Events | `gal-cultural-01-baishakh-evening.webp` | Shahbagh · 500 guests |
| `g8` | Special Celebrations | `gal-special-01-silver-anniversary.webp` | Baridhara · 220 guests |

*Growth Target:* Expand to **3 photos per category (24 total)** before peak winter wedding campaign launch, managed via `/admin/gallery`.

---

## 3. UI Icon Inventory (`lucide-react`)

All UI iconography is tree-shaken inline SVG from `lucide-react` (`^0.475.0`, MIT License) — zero custom sprite sheets or icon font downloads:
* **Navigation & Chrome:** `Sparkles`, `Phone`, `Mail`, `User`, `MapPin`, `Globe`, `ChevronDown`, `Menu`, `X`, `Clock`, `MessageCircle`, `ArrowLeft`, `ArrowRight`.
* **Planner & Conversion:** `Building2`, `Users`, `Search`, `ExternalLink`, `Check`, `CheckCircle2`, `CalendarHeart`, `Lock`.
* **Portal & Admin Extensions (Phase 2):** `FileText`, `Download`, `Upload`, `Calendar`, `CreditCard`, `Send`, `Plus`, `Filter`, `AlertCircle`, `Trash2`, `Edit3`.

---

## 4. Image Optimization, Performance & Licensing Rules

### 4.1 Next.js Image Optimization Rules
* Use `next/image` with `formats: ['image/avif', 'image/webp']` configured in `next.config.ts`.
* Hero LCP image (`AST-HERO-01`) sets `priority` and `fetchPriority="high"` with `sizes="100vw"`.
* Below-the-fold occasion, service, and gallery grids lazy-load (`loading="lazy"`) with accurate `sizes` (`(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 20vw`) and retain their exact `gradient` class on the parent container so layout shift (`CLS`) stays `0.00`.
* Strip EXIF GPS/camera metadata on upload in `/admin/gallery` to protect client residential privacy (especially home/rooftop events).

### 4.2 Rights, Model Releases & Attribution Compliance
1. **Original Event Photography:** Every photo published to `/#gallery` or `/services/*` must have a recorded entry in the IP & Asset Licensing Register (`60-ip-asset-licensing-register.md`) confirming either (a) client photo-usage permission in the event contract, or (b) empty-hall pre-guest capture where no identifiable attendees appear.
2. **Zero Unlicensed Web Scrapes:** Never copy venue photos from 5-star hotel websites or competitors (`myeventbd.com`). Venue rows in `#planner` link out to Google Maps rather than hotlinking hotel imagery.
3. **Typography & Icons:** System UI fonts require no commercial webfont license; `lucide-react` is MIT-licensed; Phase-2 optional Google Fonts (`Hind Siliguri` / `Noto Sans Bengali`) are SIL Open Font License (OFL) 1.1.
