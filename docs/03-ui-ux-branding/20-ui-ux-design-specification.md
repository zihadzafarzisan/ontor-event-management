# UI/UX Design Specification — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-20` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Lead UI/UX Designer |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Next.js 15 + Tailwind CSS v4 Frontend (`src/app/**`, `src/components/**`) |

---

## 1. Layout Grid, Container & Breakpoint System

Ontor Event Management uses a mobile-first fluid container (`.section-container` in `src/app/globals.css`) built on Tailwind CSS v4 breakpoints:

| Breakpoint | Min Width | Container Max-Width | Horizontal Padding | Primary Layout Adaptations |
| :--- | :--- | :--- | :--- | :--- |
| **Default (Mobile)** | `0px` | `100%` | `1.5rem` (`24px`) | Single-column stack; hamburger menu; full-width `.btn-gold` CTAs; left sticky tab hidden; WhatsApp FAB `bottom-5 right-5`. |
| **`sm`** | `640px` | `100%` | `1.5rem` (`24px`) | Top bar shows phone digits; Header shows `Start Planning` button; 2-col forms, occasions, steps, benefits, services, gallery. |
| **`md`** | `768px` | `100%` | `1.75rem` (`28px`) | Top bar reveals email; section vertical padding increases (`py-16` → `py-20`); Hero padding expands (`py-24`); Left-edge vertical `Plan your event` tab appears; 3-col occasion grid & service hub. |
| **`lg`** | `1024px` | `100%` | `1.75rem` (`28px`) | Desktop nav bar replaces mobile drawer; Top bar shows `Dhaka, Bangladesh`; Hero splits `7/5`; Event Design Studio splits `5/7`; 4-col steps, benefits, services, gallery; 5-col footer; `/my` and `/admin` switch to sidebar layout. |
| **`xl`** | `1280px` | `1320px` (capped) | `1.75rem` (`28px`) | Occasion grid expands to `5 columns` (`xl:grid-cols-5`) matching full-width showcase density. |

### 1.1 Vertical Rhythm & Spacing Scale

Ontor adheres to an **8px spatial rhythm** (with `4px` micro-steps for badges and form label gaps):

| Spatial Role | Tailwind Token | Pixels | Application |
| :--- | :--- | :--- | :--- |
| **Section Vertical Padding (Standard)** | `py-16 md:py-20` | `64px` / `80px` | `#events`, `#planner`, `#why`, `#services`, `#gallery`, `/services`, `/faq` |
| **Hero Vertical Padding** | `py-16 md:py-24` | `64px` / `96px` | Homepage hero section |
| **Compact Band Padding** | `py-12 md:py-16` | `48px` / `64px` | How It Works Navy band, Final Teal CTA band, Footer (`py-14`) |
| **Section Internal Stack** | `space-y-10` / `space-y-8` | `40px` / `32px` | Gap between section header block and card grid |
| **Grid Gutters** | `gap-4` / `gap-5` / `gap-6` | `16px` / `20px` / `24px` | `16px` for dense 5-col occasions/benefits/gallery; `20px` for 4-col steps/services; `24px` for 3-col Services Hub; `40px` (`gap-10`) for asymmetric Hero & Planner splits |
| **Card Padding** | `p-4`, `p-5`, `p-6 md:p-8` | `16px`, `20px`, `24px`–`32px` | Occasion cards (`16px`), Benefit/FAQ cards (`20px`), Planner & Modal sheets (`24px`–`32px`) |
| **Anchor Scroll Compensation** | `scroll-margin-top: 7rem` | `112px` | Applied to `#events`, `#planner`, `#why`, `#services`, `#gallery`, `#contact` so sticky Top Bar (`36px`) + Main Header (`64px`) never obscure section headings |

---

## 2. Elevation, Surfaces & Corner Radius Hierarchy

| Level | Surface | Border | Radius | Shadow | Used By |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Level 0 (Canvas)** | `#f7f5f0` Ivory / `#ffffff` White | `border-y border-card-border` on alternating white bands | `0` | None | Alternating page sections |
| **Level 1 (Flat Card)** | `#ffffff` | `1px solid #e0ded8` | `12px` (`rounded-xl`) | `shadow-xs` | Occasion cards, Benefit cards (`border-l-4 border-l-gold`), Service cards, FAQ `<details>` |
| **Level 2 (Interactive Lift)** | `#ffffff` | `1px solid #e0ded8` (or `#176b68` on hover) | `12px` (`rounded-xl`) | `shadow-md` + `-translate-y-0.5` | Hovered Occasion, Service, and Services Hub cards |
| **Level 3 (Feature Panel)** | `#ffffff` | `1px solid #e0ded8` | `16px` (`rounded-2xl`) | `shadow-xl` | Event Design Studio form card, `/my` Auth card, Desktop dropdown menus, Cookie Toast |
| **Level 4 (Glassmorphic Arch)** | `rgba(255,255,255,0.10)` + `backdrop-blur-md` | `1px solid rgba(212,180,117,0.40)` | `140px 140px 12px 12px` | `shadow-2xl` | Hero Arched Brand Card |
| **Level 5 (Modal Sheet)** | `#ffffff` over `rgba(16,36,58,0.70)` + `backdrop-blur-xs` | `1px solid #e0ded8` | `16px` (`rounded-2xl`) | `shadow-2xl` | `EnquiryModal`, Quote Approval Dialog, Guest Import Modal |

### 2.1 Z-Index Layering Stack

| Layer | Tailwind Class | Numeric Value | Components |
| :--- | :--- | :--- | :--- |
| Base Content | `z-0` / `relative` | `0` | Page sections, cards, hero overlays |
| Modal Sticky Header | `z-10` | `10` | `EnquiryModal` internal sticky title bar |
| Floating Widgets | `z-30` | `30` | Left-edge `Plan your event` tab, Bottom-right WhatsApp FAB |
| Sticky Header & Consent Toast | `z-40` | `40` | `SiteHeader` (and desktop dropdowns), Bottom-center Cookie Toast |
| Modal & Drawer Overlays | `z-50` | `50` | `EnquiryModal`, Admin confirmation dialogs, Mobile full-screen lightbox |

---

## 3. Micro-Interactions & Motion Specification

All transitions respect `@media (prefers-reduced-motion: reduce)` by disabling translations and keeping instant opacity swaps.

| Element | Trigger | Animation / Visual Response | Duration & Easing |
| :--- | :--- | :--- | :--- |
| **Primary Gold CTA (`.btn-gold`)** | Hover / Active / Focus | Background shifts `#d4b475` → `#c8a45f`; `focus-visible` shows `2px solid #b47c21` outline with `2px` offset | `150ms ease` |
| **Outline Light Button (`.btn-outline-light`)** | Hover | Fill shifts to `rgba(255,255,255,0.12)`; border intensifies to `#ffffff` | `150ms ease` |
| **Outline Navy Button (`.btn-outline-navy`)** | Hover | Inverts cleanly to `#10243a` background with `#ffffff` text | `150ms ease` |
| **Occasion & Service Cards** | Hover | Card lifts `-2px` (`-translate-y-0.5`), shadow deepens `shadow-xs` → `shadow-md`, title shifts Navy → Teal, trailing `ArrowRight` nudges `+2px` (`translate-x-0.5`) | `150ms–200ms ease-out` |
| **Header Dropdown Menus** | Hover / Keyboard Focus-Within | Opacity `0` → `100`, visibility `invisible` → `visible` (must also respond to `focus-within` and `Escape` key for keyboard users) | `150ms ease` |
| **Venue Finder Accordion (`#planner`)** | Click | `ChevronDown` rotates `0deg` → `180deg`; venue search drawer expands cleanly; selecting a venue collapses the drawer and highlights the selected venue name in bold Navy | `200ms ease` |
| **FAQ `<details>` Accordions** | Toggle | Native browser disclosure with `group-open:rotate-180` chevron rotation and `open:shadow-xs` elevation | `150ms ease` |
| **Gallery Filter Pills** | Click | Instant active pill swap (`bg-navy text-white border-navy`), client-side grid re-filters immediately without network spinner | `150ms ease` |
| **WhatsApp FAB** | Hover | Scales `1.0` → `1.05` (`hover:scale-105`) | `150ms ease` |

---

## 4. Modal, Drawer & Interactive Form Specifications

### 4.1 `EnquiryModal` Specification

* **Container:** Centered flex overlay (`p-4`), max width `576px` (`max-w-xl`), max height `90vh` with internal scroll (`overflow-y-auto`) and sticky header (`top-0 z-10 bg-white border-b`).
* **Backdrop & Dismissal:** Clicking the Navy `70%` backdrop, pressing `Escape`, or clicking the `X` close button dismisses the modal and returns focus to the triggering element.
* **Auto-Prefill Contract (`EnquiryContext`):**
  * `eventType`: Hydrated from `#planner` select, Occasion Card click, or Service Detail `shortTitle.en`.
  * `guests`: Hydrated from `#planner` guest input (default `300`).
  * `message`: Hydrated with pipe-delimited planner summary (`Venue preference: <venue> | Preferred area: <area> | Add-ons: Transportation, Accommodation`).
* **Field Grid:**
  * Row 1 (`sm:grid-cols-2`): `Your name *` (required), `Phone or WhatsApp *` (required, `type="tel"`, Bangladesh phone format hint `+8801XXXXXXXXX`).
  * Row 2 (`sm:grid-cols-2`): `Email` (`type="email"`), `Event type` (`<select>` with all 18 occasions).
  * Row 3 (`sm:grid-cols-3`): `Event date` (`type="date"`, `min={today}`), `Guests` (`1`–`100000`), `Budget (BDT)` (`step="1000"`, `min="0"`).
  * Row 4: `Message & Venue Preferences` (`textarea`, 3 rows).
  * Row 5: Optional newsletter checkbox.
  * Footer Action: Full-width `.btn-gold` (`Send enquiry`), followed by divider and inline Phone + WhatsApp fallback links.

### 4.2 Interactive States Matrix (Every Component Must Handle All 5 States)

| State | Visual Specification | Example Locations |
| :--- | :--- | :--- |
| **Default / Idle** | Crisp `#e0ded8` border, `#ffffff` input surface, `#10243a` text, placeholder at `50%` opacity | Planner inputs, Modal inputs, `/my` Auth form |
| **Focus (`:focus-visible`)** | Inputs: `border-teal` (`#176b68`) + `ring-2 ring-teal/25`; Gold buttons: `outline: 2px solid #b47c21; outline-offset: 2px`; Dark-surface links: `outline: 2px solid #d4b475` | All interactive inputs, buttons, accordions, nav links |
| **Loading / Submitting** | Button disables (`disabled:opacity-65 cursor-not-allowed`), shows inline `16px` spinner + localized label (`Sending...` / `পাঠানো হচ্ছে...`); data tables in `/my` and `/admin` render Ivory shimmer skeletons (`animate-pulse bg-ivory`) | Enquiry submit, Quote PDF download, Portal tables |
| **Empty State** | Centered muted Navy (`text-navy/65`) guidance message + clear recovery CTA button (never a blank white box) | Venue search with 0 matches, `/my/events` with 0 active events, `/my/events/[id]/guests` before adding guests |
| **Error & Success Feedback** | **Error:** Red border (`border-red-600`), `#fef2f2` inline banner with `AlertCircle` icon and field-level hint (`aria-invalid="true"`). **Success:** Teal `CheckCircle2` icon (`h-12 w-12`), summary reference ID, and clear next-step CTAs (`WhatsApp`, `Track in /my`, `Back to site`). | Form validation, API `500`/network offline, Enquiry capture, Quotation approved |

---

## 5. Responsive & Mobile Ergonomics Rules

1. **Touch Targets:** Every interactive control on touch viewports (`<1024px`) must meet a minimum `44px × 44px` hit box (header menu icon, language toggle padding, gallery filter pills, venue `Choose` & `Maps` buttons, modal close `X`).
2. **Prevent iOS Input Zoom:** Keep input font size `>=16px` (`text-base sm:text-sm`) on mobile forms in `#planner`, `EnquiryModal`, and `/my` so Safari iOS does not aggressively zoom the viewport when typing a phone number.
3. **Floating Layer Clearance:** Footer bottom padding on mobile reserves `pb-20` so the bottom-right `52px × 52px` WhatsApp FAB (`h-13 w-13`) and Cookie Toast never overlap copyright text or the Newsletter `Subscribe` button.
4. **Bengali Text Expansion Budget:** Bengali labels average `15%–25%` wider than concise English equivalents. All buttons use `inline-flex flex-wrap` or generous horizontal padding without fixed pixel widths, and header nav items wrap or transition to the mobile drawer cleanly at `1024px` (`lg`).
