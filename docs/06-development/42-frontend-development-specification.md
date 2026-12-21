# Frontend Development Specification — Ontor Event Management

| Metadata Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-FE-042` |
| **Phase** | Phase 6 — Development |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Technical Architecture & Development Lead |
| **Last Updated** | 2026-12-22 |
| **Related Docs** | [TDD](../04-technical-architecture/25-technical-design-document.md), [LLD](../04-technical-architecture/27-low-level-design.md), [Coding Standards](./41-coding-standards-document.md), [Admin Dashboard Spec](./44-admin-dashboard-specification.md) |

---

## 1. Frontend Architecture & RSC Boundary Strategy

The existing scaffold (`src/app/page.tsx` → `HomeClient`, `src/app/services/[slug]/page.tsx`) currently marks large page trees as `"use client"` to access `useLocale()` and `useEnquiry()`. To achieve production Core Web Vitals (`LCP <= 2.5s`, initial JS `<= 160 KB` gzipped) and full bilingual SEO indexing, production routes adopt a **Server Shell + Interactive Client Islands** architecture.

### 1.1 Component Tree & Rendering Boundaries

```mermaid
flowchart TB
    ROOT["RootLayout (RSC)\nReads ontor_locale cookie, sets <html lang>"] --> PROV["Providers (Client)\nSessionProvider + LocaleProvider + EnquiryProvider"]
    PROV --> HDR["SiteHeader (Client Island)\nNav dropdowns, Locale toggle, Mobile drawer"]
    PROV --> MAIN["Route Content (<main>)"]
    PROV --> FTR["SiteFooter (RSC + NewsletterForm Client Island)"]
    PROV --> MODAL["EnquiryModal (Client Island)\nReact Hook Form + Zod + Turnstile"]
    PROV --> FLOAT["FloatingUI (Client Island)\nSticky Plan Tab, WhatsApp FAB, Cookie Toast"]

    MAIN --> HOME["HomePage (RSC / ISR 3600s)\nFetches catalog from Prisma"]
    HOME --> HERO["Hero, Notice Strip, Occasions, Steps, Why, Services (RSC)"]
    HOME --> PLANNER["EventPlanner (Client Island)\nArea/Search venue filter + PlannerDraft"]
    HOME --> GALLERY["GalleryGrid (Client Island)\n8-category filter + Lightbox"]

    MAIN --> SVC["ServiceDetailPage (RSC / ISR 3600s)\ngenerateStaticParams + JSON-LD"]
    SVC --> SVC_CTA["ServiceCtaBar (Client Island)\nopenEnquiry + WhatsApp trigger"]

    MAIN --> MY["/my/* Client Portal (Dynamic RSC)\nServer auth check + scoped data fetch"]
    MY --> MY_ISLANDS["QuoteApprovalCard, PaymentSlipUpload, GuestRsvpTable (Client)"]

    MAIN --> ADM["/admin/* Operations Dashboard (Dynamic RSC)\nServer role check"]
    ADM --> ADM_ISLANDS["LeadTriageBoard, QuoteBuilder, VenueCmsEditor (Client)"]
```

### 1.2 Route-by-Route Rendering Matrix

| Route | Rendering Mode | Auth Requirement | Primary Interactive Client Islands |
| :--- | :--- | :--- | :--- |
| `/` | RSC + ISR (`3600s`, tag `catalog`) | Public | `EventPlanner`, `GalleryGrid`, `EnquiryModal`, `FloatingUI` |
| `/services` & `/services/[slug]` | RSC + ISR (`generateStaticParams`) | Public | `ServiceCtaBar` (opens pre-filled `EnquiryModal`) |
| `/faq` | RSC + ISR (`3600s`) | Public | Native HTML `<details>`/`<summary>` (0 KB JS!) |
| `/privacy-policy`, `/terms`, `/cookie-policy` | Static RSC | Public | None |
| `/vendors/apply` | RSC + Client Form | Public | `VendorApplicationForm` (R2 presigned file upload + Turnstile) |
| `/rsvp/[token]` | Dynamic RSC | Public (Token) | `GuestRsvpForm` (attending/declined, plus-ones, dietary notes) |
| `/my` & `/my/*` | Dynamic SSR (`force-dynamic`) | `CLIENT`+ | `QuoteApprovalCard`, `OfflinePaymentForm`, `GuestManagerTable`, `CsvGuestImporter` |
| `/admin` & `/admin/*` | Dynamic SSR (`force-dynamic`) | `COORDINATOR`+ | `LeadTriageBoard`, `QuoteBuilder`, `PaymentVerifier`, `CatalogCmsForm` |

---

## 2. Bilingual i18n Architecture (`en` / `bn`)

### 2.1 Server-Side Locale Resolution (`src/lib/i18n/server.ts`)

```typescript
import "server-only";
import { cookies } from "next/headers";
import type { Locale, LocalizedText } from "@/data/site";

export const LOCALE_COOKIE = "ontor_locale";

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return value === "bn" ? "bn" : "en";
}

export function pickText(copy: LocalizedText, locale: Locale): string {
  return copy[locale] || copy.en;
}
```

### 2.2 Client Context Upgrade (`src/components/LocaleContext.tsx`)

* Accepts `initialLocale: Locale` from `RootLayout` so the very first SSR HTML matches client state (zero hydration warning or EN→BN flash).
* `setLocale(next)` updates React state, writes `document.cookie = "ontor_locale=" + next + "; path=/; max-age=31536000; SameSite=Lax"`, mirrors to `localStorage["ontor-locale"]`, and calls `router.refresh()` so RSC content re-renders in the chosen language.
* **Bengali Formatting Helpers (`src/lib/i18n/format.ts`):**
  * `formatBdt(amountBdt, locale)` → `"৳ 5,00,000"` (`en-BD` Indian/South Asian lakh-crore grouping) or `"৳ ৫,০০,০০০"` (`bn-BD`).
  * `formatDhakaDate(isoDate, locale)` → formatted strictly in `timeZone: "Asia/Dhaka"`.

---

## 3. State Management & Custom Hooks Architecture

Ontor Event Management avoids heavy global state libraries (no Redux/MobX). State is separated into four clean categories:

| State Category | Mechanism | Examples |
| :--- | :--- | :--- |
| **Server / Remote Data** | RSC initial props + Server Actions + `router.refresh()` (TanStack Query only for high-frequency admin tables if needed) | Venues, Enquiries, Quotations, Bookings, Guests |
| **Cross-Page UI Context** | React Context (`LocaleContext`, `EnquiryContext`) | Active `locale`, `EnquiryModal` open state & structured `PlannerDraft` prefill |
| **Form State** | React Hook Form + `@hookform/resolvers/zod` | `EnquiryModal`, `QuoteBuilder`, `GuestForm`, `VendorApplicationForm` |
| **URL Search State** | Next.js `useSearchParams` + `router.replace` | `/admin/leads?status=NEW&area=Banani`, `/my/bookings/[id]/guests?rsvp=ATTENDING` |

### 3.1 Core Custom Hooks (`src/hooks/`)

| Hook | Purpose & Contract |
| :--- | :--- |
| `useLocale()` | Returns `{ locale, setLocale, toggleLocale }` synced with `ontor_locale` cookie. |
| `useEnquiry()` | Returns `{ isOpen, prefill: EnquiryPrefill, openEnquiry(draft), closeEnquiry() }`. Extended from `src/components/EnquiryContext.tsx` to carry structured `occasionSlug`, `venueMode`, `venueId`, `preferredArea`, `needsTransport`, `needsAccommodation`. |
| `useDebounce<T>(value, delayMs)` | Debounces `#planner` venue search input (`150 ms`) and admin search bars (`300 ms`). |
| `useDirectUpload()` | Encapsulates `POST /api/v1/uploads/presign` → `PUT` to R2 with upload progress percentage, MIME/size pre-check (`<= 10 MB`), and abort support. |
| `useFocusTrap(isOpen, containerRef)` | Traps Tab/Shift+Tab keyboard focus inside `EnquiryModal` and Admin drawers and closes on `Escape` (WCAG 2.2 AA). |

---

## 4. Key Interactive Component Specifications

### 4.1 `EventPlanner` (`src/components/EventPlanner.tsx`)

* **Props:** `occasions: OccasionDTO[]`, `venues: VenueDTO[]`, `areas: string[]` passed from `HomePage` RSC (eliminating client bundle bloat from hardcoded catalog arrays).
* **Behavior:**
  * Selecting an occasion card in `#events` updates URL hash `#planner?occasion=weddings` and pre-selects that occasion inside `EventPlanner`.
  * Area dropdown + live debounced search filters `venues` by `name`, `area`, and `venueType`.
  * Quick fallback chips: `"Please recommend a venue"` (`RECOMMEND`) and `"I have my own venue"` (`OWN_VENUE`).
  * Submit button persists `PlannerDraft` to `sessionStorage` and calls `openEnquiry(draft)`.

### 4.2 `EnquiryModal` (`src/components/EnquiryModal.tsx`)

* Upgrades existing local-state form to **React Hook Form + Zod (`createEnquirySchema`)**:
  * Validates Bangladesh phone formats (`/^(?:\+?88)?01[3-9]\d{8}$/`) as well as international E.164 numbers for diaspora clients planning Dhaka weddings.
  * Generates a stable `Idempotency-Key` UUID per modal session to prevent double submissions on flaky mobile connections.
  * Embeds invisible **Cloudflare Turnstile** widget (`turnstileToken`).
  * On `201 Created`: renders confirmation state showing assigned `referenceCode` (`OEM-2026-NNNN`), contextual WhatsApp button (`buildWhatsAppEnquiryUrl`), and `"Continue in my account →"` (`/my?ref=OEM-...`).

### 4.3 Design System Primitives (`src/components/ui/`)

All reusable components share Tailwind v4 tokens from `src/app/globals.css`:
* `Button` (`gold`, `navy`, `outline-navy`, `outline-light`, `ghost`, `danger` + `isLoading` spinner)
* `StatusBadge` (maps `EnquiryStatus`, `QuotationStatus`, `BookingStatus`, `PaymentStatus`, `RsvpStatus` to accessible high-contrast pill colors)
* `Modal` / `SlideOverDrawer` (focus-trapped, ESC-closeable, `aria-modal="true"`)
* `DataTable` (TanStack Table wrapper with mobile card collapse at `< 768px`)
* `EmptyState` & `ErrorBanner` (localized `en`/`bn` copy with retry action and `requestId` display)

---

## 5. Performance, Image & Accessibility Engineering Checklist

1. **Images:** Enable `next/image` optimization in `next.config.ts` with `remotePatterns` for `res.cloudinary.com` and `media.ontorevents.com`; set `priority` ONLY on the hero LCP image; supply `sizes` on every responsive grid card; provide `blurDataURL` placeholders.
2. **Code Splitting:** Dynamically import heavy Admin/Portal-only libraries (`QuoteBuilder`, `CsvGuestImporter`, `AnalyticsCharts`) via `next/dynamic` with `loading` skeletons so public visitors never download them.
3. **Accessibility:** Preserve visible focus outlines (`#b47c21` gold focus ring), `44×44px` minimum touch targets on mobile buttons, `aria-live="polite"` announcements for venue match counts and form submission results, and semantic heading hierarchy (`h1` → `h2` → `h3`).
