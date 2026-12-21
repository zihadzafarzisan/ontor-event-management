# Accessibility Guidelines — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-23` |
| **Phase** | Phase 3 — UI/UX & Branding |
| **Version** | `1.0.0` |
| **Status** | Mandatory Engineering Standard |
| **Owner** | UI/UX Lead & Frontend Accessibility Champion |
| **Last Updated** | 2026-12-22 |
| **Standard Targeted** | **W3C WCAG 2.2 Level AA** (EN & BN Bilingual Web, Client Portal `/my`, Admin `/admin`) |

---

## 1. Accessibility Commitment & Scope

Ontor Event Management serves multi-generational Bangladeshi families (including older parents reviewing wedding plans on smartphones), corporate procurement officers using keyboard-driven workflows, and users on low-bandwidth mobile connections. Every public page, interactive planner control, modal dialog, client portal screen, and admin workflow must conform to **WCAG 2.2 Level AA**.

---

## 2. Verified Color Contrast Matrix (WCAG 2.2 AA)

Minimum required contrast ratios: **4.5:1** for normal text (`<18pt` / `<24px`), **3.0:1** for large text (`>=24px` regular or `>=18.66px` bold) and non-text UI components/focus indicators.

| Foreground Color | Background Color | Contrast Ratio | WCAG 2.2 Status | Approved Usage / Remediation Rule |
| :--- | :--- | :--- | :--- | :--- |
| Deep Navy `#10243a` | Pure White `#ffffff` | **15.5 : 1** | **AAA Pass** | Body text, headings, form inputs, navigation |
| Deep Navy `#10243a` | Warm Ivory `#f7f5f0` | **14.3 : 1** | **AAA Pass** | Page canvas headings, FAQ text, `/my` portal |
| Deep Navy `#10243a` | Warm Gold `#d4b475` | **8.4 : 1** | **AAA Pass** | Primary `.btn-gold` button label |
| Deep Navy `#10243a` | Gold Hover `#c8a45f` | **7.2 : 1** | **AAA Pass** | `.btn-gold:hover` button label |
| Pure White `#ffffff` | Deep Navy `#10243a` | **15.5 : 1** | **AAA Pass** | Top bar, Hero, How It Works, Footer |
| Warm Gold `#d4b475` | Deep Navy `#10243a` | **8.4 : 1** | **AAA Pass** | Top bar brand name, Hero eyebrow, Step numbers, Footer column headers |
| Pure White `#ffffff` | Muted Teal `#176b68` | **6.2 : 1** | **AA Pass** | Final CTA band (`#contact`), Teal banner cards |
| Muted Teal `#176b68` | Pure White `#ffffff` | **6.2 : 1** | **AA Pass** | Eyebrow labels, links (`See details`), checkmarks |
| Muted Teal `#176b68` | Warm Ivory `#f7f5f0` | **5.7 : 1** | **AA Pass** | Section kickers on Ivory canvas |
| Notice Text `#563b0e` | Notice Cream `#fff4d9` | **9.2 : 1** | **AAA Pass** | Global disclaimer banner & `/my` notices |
| Gold Dark `#b47c21` | Pure White `#ffffff` | **3.5 : 1** | **AA Large/UI Only** | Focus outline (`2px solid #b47c21`) & graphical accents ONLY; **never** use for `<18px` body text |
| Warm Gold `#d4b475` | Pure White `#ffffff` | **1.9 : 1** | **FAIL** | **Prohibited** for text on light backgrounds; decorative `4px` left border on `#why` cards is non-text decorative ornament only |
| Pure White `#ffffff` | WhatsApp `#25D366` | **1.9 : 1** (icon fill) | **Caution** | For WCAG non-text contrast (`>=3:1`), use darkened `#128C7E` or `#166534` fill for the WhatsApp FAB icon surface or add a crisp `#10243a` ring and dark icon (`#0b2e13`) so the chat glyph exceeds `4.5:1` |

### 2.1 Opacity & Scrim Enforcement
* Text rendered at `text-navy/60` (`#10243a` at 60% over `#ffffff` ≈ `#707c89`) evaluates to **4.1:1**, which marginally fails `4.5:1` for small `11px–12px` helper copy. **Engineering Remediation:** Enforce a minimum opacity floor of **`text-navy/70`** (`5.7:1` on White, `5.2:1` on Ivory) for all readable captions, placeholders, and helper disclaimers, and **`text-white/80`** (`10.2:1`) on Deep Navy surfaces.
* Full-bleed hero and gallery photos must include a dark gradient scrim (`rgba(16, 36, 58, 0.78)` minimum behind text zones) so white overlay text consistently maintains `>=7:1` contrast regardless of bright floral or sunlit areas in the underlying photo.

---

## 3. Keyboard Navigation & Focus Management

Every workflow (browsing dropdowns, configuring `#planner`, submitting `EnquiryModal`, filtering `#gallery`, managing `/my` RSVPs) must be 100% operable via keyboard alone (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, Arrow keys).

### 3.1 Mandatory Keyboard Contracts

1. **Skip-to-Main-Content Link:** First focusable element inside `RootLayout` (`<a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn-gold">Skip to main content</a>`) jumping past the dual-tier sticky header to `<main id="main-content">`.
2. **Focus Visibility (WCAG 2.4.7 & 2.4.11 Focus Not Obscured):**
   * Never apply `outline-none` without replacing it with an explicit high-contrast focus ring (`focus-visible:outline-2 focus-visible:outline-gold-dark focus-visible:outline-offset-2` or `focus-visible:ring-2 focus-visible:ring-teal`).
   * Because `SiteHeader` is sticky (`~100px` tall), apply `scroll-padding-top: 112px` on `html` so keyboard-tabbed elements scrolled into view are never hidden underneath the sticky header (WCAG 2.2 SC 2.4.11).
3. **Header Dropdown Menus (`Events` & `Our Services`):**
   * Current hover-only `group-hover:visible` menus in `SiteHeader.tsx` must be enhanced with `group-focus-within:visible group-focus-within:opacity-100`, `aria-expanded`, `aria-haspopup="true"`, and `Escape` key dismissal so keyboard-only users can open and traverse submenus reliably.
4. **Modal Dialog Focus Trap (`EnquiryModal`):**
   * Opening `EnquiryModal` saves `document.activeElement`, shifts initial focus to `#enquiry-modal-title` (or first required input `Your name`), traps `Tab` / `Shift+Tab` inside the modal sheet, sets `inert` on background `<main>` / `<header>` / `<footer>`, closes on `Escape`, and restores focus to the triggering button upon close.
5. **Venue Finder Accordion (`#planner`):**
   * Trigger button exposes `aria-expanded={venueAccordionOpen}` and `aria-controls="venue-finder-drawer"`.
   * Live search match count (`Matching venues: N`) renders inside an `aria-live="polite" aria-atomic="true"` status region so screen reader users hear updated result counts as they filter.

---

## 4. Semantic HTML & ARIA Specification

| Component | Required Semantic Markup & ARIA Attributes |
| :--- | :--- |
| **Document Landmarks** | `<header role="banner">`, `<nav aria-label="Primary navigation">`, `<main id="main-content">`, `<footer role="contentinfo">`, `<section aria-labelledby="...">` |
| **Heading Hierarchy** | Strictly one `<h1>` per page; no skipped heading levels (`h1` → `h2` → `h3`). Card titles inside `<section>` with `<h2>` always use `<h3>`. |
| **Form Labels & Errors** | Every `<input>`, `<select>`, and `<textarea>` in `EventPlanner.tsx`, `EnquiryModal.tsx`, `SiteFooter.tsx`, and `/my/page.tsx` must explicitly bind `<label htmlFor="field-id">` to `id="field-id"`. Invalid fields bind `aria-invalid="true"` and `aria-describedby="field-error-id"`. |
| **Gallery Filter Bar** | Wrap filter buttons in `<div role="group" aria-label="Filter gallery by category">`; each pill declares `aria-pressed={galleryFilter === category}`. Announce filtered count via visually hidden `aria-live="polite"` text. |
| **Cookie Consent Toast** | `<aside role="region" aria-label="Cookie preferences">` with clear focus order; do not steal focus on initial page load. |
| **External Links** | Outbound `target="_blank"` links (`Google Maps`, `WhatsApp`) include `rel="noopener noreferrer"` and screen-reader suffix `(opens in a new tab)` / `(নতুন ট্যাবে খুলবে)`. |
| **Images & Media** | Real event photographs include descriptive, localized `alt` text (e.g., `"Royal Ivory wedding stage with warm floral arch at Banani hall for 700 guests"`). Purely decorative icons carry `aria-hidden="true"`. |

---

## 5. Bilingual Bengali (`bn`) Script Accessibility & Legibility

1. **Dynamic `<html lang>` Attribute (WCAG 3.1.1):**
   * `LocaleProvider` must synchronize `document.documentElement.lang = locale` (`"en"` or `"bn"`) on mount and on every `toggleLocale()` call (and SSR middleware must emit the initial `lang` attribute) so NVDA, JAWS, TalkBack, and VoiceOver switch speech synthesizers automatically.
   * Inline language-switch buttons and mixed-language brand terms declare `lang="bn"` or `lang="en"` (WCAG 3.1.2 Language of Parts)—for example, `<button lang="bn">বাংলা</button>` when the page is in English.
2. **Bengali Typography Legibility:**
   * Apply a CSS rule `[lang="bn"] { letter-spacing: 0 !important; }` on headings and eyebrows. Negative letter-spacing (`-0.04em` on `.heading-xl`) or wide uppercase tracking (`0.2em`) breaks Bengali matra (মাত্রা) joins and splits compound conjuncts (যুক্তবর্ণ).
   * Increase minimum line-height for `[lang="bn"]` to `1.25` on display headings and `1.7` on paragraphs so upper *ikar/okar* and lower *ukar/rifola* marks never clip or collide across wrapped lines.
   * Never apply `text-transform: uppercase` to Bengali text (harmless visually in Unicode, but remove wide `tracking-widest` when `locale === "bn"`).
3. **Form Input Accessibility for Bangladeshi Users:**
   * Phone inputs use `type="tel" inputMode="tel" autoComplete="tel"` accepting both `+8801XXXXXXXXX` and local `01XXXXXXXXX` formats without brittle regex rejections.
   * Guest count and BDT budget inputs use `inputMode="numeric"` so mobile numeric keypads open automatically.

---

## 6. WCAG 2.2 New Criteria & Touch Target Compliance

| WCAG 2.2 Criterion | Requirement | Ontor Implementation |
| :--- | :--- | :--- |
| **2.5.8 Target Size (Minimum)** | Interactive targets at least `24×24 CSS px` (Ontor enforces `44×44 px` on mobile) | Header controls, language button (`min-h-[32px]` desktop / `min-h-[44px]` mobile), venue `Choose`/`Maps` buttons, modal close `X`, gallery pills |
| **2.4.11 Focus Not Obscured** | Focused elements must not be completely hidden by sticky headers or floating banners | `scroll-padding-top: 112px` for sticky header; Cookie Toast positioned cleanly at bottom without blocking submit buttons |
| **3.3.7 Redundant Entry** | Information already entered by the user must be auto-populated | `#planner` selections automatically pre-populate `EnquiryModal` (`eventType`, `guests`, `venue`, `add-ons`) |
| **3.3.8 Accessible Authentication** | Do not require cognitive function tests (puzzles) to log into `/my` | Support password managers (`autoComplete="current-password"`), paste-enabled fields, and Email Magic Link sign-in |
| **2.3.3 / Reduced Motion** | Honor OS reduced motion setting | Wrap hover lifts (`-translate-y-0.5`), FAB scale, and smooth scrolling in `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }` |

---

## 7. Automated & Manual Accessibility Verification Gate

Before any release to production:
1. **Automated CI Gate:** Run `@axe-core/playwright` across `/`, `/services`, `/services/wedding-event-management`, `/faq`, `/my`, and open `EnquiryModal` in both `en` and `bn` locales — **0 Critical and 0 Serious violations** allowed.
2. **Lighthouse Accessibility Score:** `>=95 / 100` on both Desktop and Mobile audits.
3. **Manual Assistive Tech Check:** Verify full keyboard completion of `#planner` → `EnquiryModal` and spot-check with NVDA (Windows) and VoiceOver (iOS) in both English and Bengali modes.
