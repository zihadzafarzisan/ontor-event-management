# Design System — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-21` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Design Systems & Frontend Lead |
| **Last Updated** | 2026-12-22 |
| **Applies To** | `src/app/globals.css`, `src/components/**`, Tailwind CSS v4 (`@tailwindcss/postcss` `^4.0.14`), `lucide-react` `^0.475.0` |

---

## 1. Design Token Architecture (Tailwind CSS v4 Mapping)

Ontor uses **Tailwind CSS v4** CSS-first theming (`@import "tailwindcss";` + `@theme inline` in `src/app/globals.css`). No `tailwind.config.js` is required; every semantic token maps directly to native Tailwind utility classes (`bg-navy`, `text-gold`, `border-card-border`, etc.).

### 1.1 Color Tokens

| Token Name | CSS Variable | Value | Tailwind Utilities Generated | Semantic Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Navy | `--color-navy` | `#10243a` | `bg-navy`, `text-navy`, `border-navy`, `from-navy` | Primary dark surface, primary text, header/footer |
| Navy Light | `--color-navy-light` | `#1a3552` | `bg-navy-light`, `via-navy-light` | Dark gradient midpoints, dark hover surfaces |
| Gold | `--color-gold` | `#d4b475` | `bg-gold`, `text-gold`, `border-gold`, `ring-gold` | Primary CTA fill, eyebrow on dark, accents |
| Gold Dark | `--color-gold-dark` | `#b47c21` | `outline-gold-dark`, `bg-gold-dark`, `to-gold-dark` | Focus ring on `.btn-gold`, deep marigold gradients |
| Teal | `--color-teal` | `#176b68` | `bg-teal`, `text-teal`, `border-teal`, `focus:border-teal` | Secondary brand accent, links, active borders, CTA band |
| Teal Dark | `--color-teal-dark` | `#115350` | `bg-teal-dark`, `hover:bg-teal-dark` | Teal hover/pressed state |
| Ivory | `--color-ivory` | `#f7f5f0` | `bg-ivory`, `hover:bg-ivory` | Page canvas & alternating section backgrounds |
| Notice BG | `--color-notice-bg` | `#fff4d9` | `bg-notice-bg` | Disclaimer strip & amber callouts |
| Notice Text | `--color-notice-text` | `#563b0e` | `text-notice-text` | High-contrast copy inside notice banners |
| Card Border | `--color-card-border` | `#e0ded8` | `border-card-border`, `divide-card-border` | Universal 1px structural hairline border |

### 1.2 Typography & Layout Tokens

| Token / Utility Class | Definition (`src/app/globals.css`) | Notes |
| :--- | :--- | :--- |
| `--font-sans` | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | Applied globally to `body` with `line-height: 1.6` |
| `.section-container` | `max-width: 1320px; margin-inline: auto; padding-inline: 1.5rem` (`1.75rem` at `>=768px`) | Primary horizontal framing wrapper across all routes |
| `.heading-xl` | `font-size: clamp(2.25rem, 5vw, 4.25rem); letter-spacing: -0.04em; line-height: 1.06` | Homepage Hero `<h1>` |
| `.heading-lg` | `font-size: clamp(1.65rem, 3vw, 2.5rem); letter-spacing: -0.025em; line-height: 1.15` | Section `<h2>` & subpage `<h1>` |

---

## 2. Core Component Library Specification

### 2.1 Buttons

| Variant | Class / Composition | Background / Border | Text Color | Radius & Padding | Usage Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Gold** | `.btn-gold` | `#d4b475` (hover `#c8a45f`) | `#10243a` (`font-semibold`) | `6px`, `0.7rem 1.35rem` | Highest-priority conversion CTA (`Start Planning`, `Send My Plan & Get a Free Quote`, `Approve Quotation`). Max 1–2 visible per viewport. |
| **Outline Light** | `.btn-outline-light` | Transparent / `1px solid rgba(255,255,255,0.45)` | `#ffffff` (`font-medium`) | `6px`, `0.7rem 1.35rem` | Secondary action on dark Navy or Teal surfaces (`Explore Event Ideas`, `WhatsApp`, `Send an Enquiry`). |
| **Outline Navy** | `.btn-outline-navy` | Transparent / `1px solid #10243a` | `#10243a` (hover `#ffffff` on `#10243a`) | `6px`, `0.65rem 1.25rem` | Secondary action on Ivory or White surfaces (`Get a Free Quote` beside Gold button, `Back to site`, `Request Changes`). |
| **Solid Navy Micro** | `rounded bg-navy px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal` | `#10243a` (hover `#176b68`) | `#ffffff` | `4px`–`6px` | Compact in-row actions (`Choose` venue button, `Allow` cookie button, admin table row actions). |
| **Ghost / Icon Button** | `rounded-lg p-1.5 text-navy/60 hover:bg-ivory hover:text-navy` | Transparent (hover `#f7f5f0`) | `#10243a` | `8px` | Modal close `X`, mobile menu toggle, table overflow menu. |
| **Filter Pill / Chip** | Active: `bg-navy text-white border-navy`; Inactive: `bg-white text-navy border-card-border hover:border-teal` | Pill (`rounded-full`) | Active `#ffffff` / Inactive `#10243a` | `9999px`, `px-4 py-1.5` | Gallery category filters (`All`, `Weddings`, etc.), Planner venue fallback pills. |

### 2.2 Cards

| Card Variant | Container Classes | Internal Structure | Used In |
| :--- | :--- | :--- | :--- |
| **Occasion Card** | `rounded-xl border border-card-border bg-white shadow-xs hover:-translate-y-0.5 hover:shadow-md` | `h-24` image/gradient header (`CalendarHeart` icon + category pill) + `p-4` body (`h3`, 2-line hook, `Plan your event →` teal link) | Homepage `#events` (18 cards) |
| **Benefit Card (Gold Spine)** | `rounded-xl border border-card-border border-l-4 border-l-gold bg-white p-5 shadow-xs` | Bold Navy `h3` (`text-sm`) + `text-xs text-navy/70` body copy | Homepage `#why` (8 cards) |
| **Service Card** | `rounded-xl border border-card-border bg-white shadow-xs hover:-translate-y-0.5 hover:shadow-md` | `h-28` (`h-32` on `/services`) visual header (`CheckCircle2` gold icon) + title, hook/tagline, `See details →` link | Homepage `#services` & `/services` Hub |
| **Step Card (Dark Surface)** | `rounded-xl border border-white/15 bg-white/5 p-6 space-y-2` | Gold step numeral (`01`–`04`, `text-2xl font-bold`), White `h3`, `text-white/75` description | Homepage How It Works band |
| **Gallery Tile** | `aspect-[4/3] rounded-xl overflow-hidden relative flex flex-col justify-end p-5 text-white shadow-sm` | Full-bleed photo with bottom Navy scrim (`from-navy/90 via-navy/30 to-transparent`), category gold badge, title, neighborhood + guest subtitle | Homepage `#gallery` |
| **Elevated Form / Auth Sheet** | `rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl` | Header bar + `space-y-5` form fields + primary Gold submit + footer helper note | `#planner`, `/my` Auth Gate |
| **Admin KPI Stat Card** | `rounded-xl border border-card-border bg-white p-5 shadow-xs` | Muted uppercase label (`text-xs text-navy/60`), bold tabular-nums metric (`text-2xl font-bold text-navy`), delta pill | `/admin` Dashboard |

### 2.3 Form Controls

All form elements enforce consistent height (`~42px` on desktop, `44px+` on mobile), `rounded-lg` (`8px`), `1px solid #e0ded8` borders, and `focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20`:

* **Labels:** `block text-xs font-semibold text-navy mb-1.5` (required fields include visible `*` plus `aria-required="true"`).
* **Text, Email, Tel, Date & Number Inputs:** `w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy`. Leading icons (`Users`, `Search`) sit at `left-3` with input padding `pl-9`.
* **Select Dropdowns:** Same geometry as text inputs with `bg-white`. Options always render localized text (`item.title[locale]`) while submitting stable canonical English IDs/keys to the API.
* **Checkboxes (Add-on Tiles):** Wrapped in a full-box clickable `<label className="flex items-center gap-2.5 rounded-xl border border-card-border bg-white p-3.5 cursor-pointer hover:border-teal">` with `h-4 w-4 text-teal focus:ring-teal`.
* **Textarea:** `rows={3}`, same border/focus tokens, resizable vertically (`resize-y`).
* **Dark-Surface Newsletter Input (Footer):** `rounded-md bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-gold`.

### 2.4 Accordions & Disclosures

Ontor standardizes on **two accordion patterns**:
1. **Native HTML5 Disclosure (`<details>` / `<summary>`):** Used on `/faq` and `/services/[slug]` Q&A sections for zero-JS progressive enhancement, built-in keyboard support, and SEO crawlability (`group rounded-xl border border-card-border bg-white p-5 open:shadow-xs`).
2. **Controlled React Accordion (Venue Finder in `#planner`):** Uses `<button type="button" aria-expanded={venueAccordionOpen} aria-controls="venue-finder-panel">` so selecting a venue or fallback pill can programmatically collapse the panel and update the displayed selection summary.

### 2.5 Badges, Status Pills & Alerts

| Component | Styling | Semantic Usage |
| :--- | :--- | :--- |
| **Notice Strip Banner** | `bg-notice-bg text-notice-text border-b border-gold/30 py-3 text-xs sm:text-sm font-medium` | Global non-reservation disclaimer below Hero |
| **Inline Info Alert (`/my`)** | `rounded-lg bg-notice-bg border border-gold/40 p-3 text-xs text-notice-text` | Portal auth notices, quote expiry warnings |
| **Status Badge — `NEW` / `REVIEWING`** | `rounded-full bg-teal/10 text-teal-dark border border-teal/25 px-2.5 py-0.5 text-[11px] font-semibold` | Enquiry pipeline & `/my` tracker |
| **Status Badge — `QUOTED` / `PENDING ADVANCE`** | `rounded-full bg-notice-bg text-notice-text border border-gold/50 px-2.5 py-0.5 text-[11px] font-semibold` | Awaiting client approval or advance payment slip |
| **Status Badge — `CONFIRMED` / `ATTENDING`** | `rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold` | Verified advance payment, confirmed booking, RSVP yes |
| **Status Badge — `CANCELLED` / `DECLINED`** | `rounded-full bg-red-50 text-red-800 border border-red-200 px-2.5 py-0.5 text-[11px] font-semibold` | Rejected slip, cancelled booking, RSVP no |

---

## 3. Iconography System (`lucide-react`)

* **Library:** `lucide-react` (`^0.475.0`), `2px` default stroke width, inline SVG (zero icon font network requests).
* **Size Scale:**
  * `h-3 w-3` (`12px`): Micro inline tags (`Globe`, `MapPin` inside venue rows, `ExternalLink`, `Check`).
  * `h-3.5 w-3.5` / `h-4 w-4` (`14px`–`16px`): Utility bar icons (`Phone`, `Mail`, `User`), CTA icons (`MessageCircle`, `ArrowRight`, `Lock`), form leading icons (`Users`, `Search`).
  * `h-5 w-5` / `h-6 w-6` (`20px`–`24px`): Header emblem (`Sparkles`), card headers (`CalendarHeart`, `CheckCircle2`, `Building2`), WhatsApp FAB (`MessageCircle`), modal close (`X`).
  * `h-9 w-9` / `h-12 w-12` (`36px`–`48px`): Hero arched card emblem (`Sparkles`), modal success confirmation (`CheckCircle2`).
* **Accessibility Rule:** All decorative icons beside visible text must include `aria-hidden="true"`. Icon-only buttons (WhatsApp FAB, modal close `X`, mobile menu toggle) must supply explicit `aria-label`.

---

## 4. Data Tables & BDT Currency Formatting (`/my` & `/admin`)

* **Numeric Alignment:** All BDT monetary columns, guest counts, and quotation totals apply `tabular-nums text-right` so decimal points and thousands separators align vertically.
* **BDT Format Standard:** `BDT 1,25,000` (or `৳125,000` in compact KPI cards, consistent per view) using `Intl.NumberFormat("en-BD")` or `Intl.NumberFormat("bn-BD")` aligned to the active locale.
* **Responsive Tables:** On viewports `<768px`, quotation and guest tables either wrap in `overflow-x-auto` with a sticky left name column or transform into stacked Ivory-bordered summary cards.
