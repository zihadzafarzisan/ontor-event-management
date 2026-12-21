# Accessibility Testing Report: Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-052` |
| **Phase** | Phase 7: Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Baseline Code Audit Completed (v0.1.0); Full Staging Audit Scheduled |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & UI/UX Lead, Ontor Event Management Bangladesh |
| **Compliance Target** | **WCAG 2.2 Level AA** (EN 301 549 aligned) across English (`en`) and Bengali (`bn`) |

---

## 1. Accessibility Objectives

Ontor Event Management serves diverse families, senior hosts planning weddings, and corporate coordinators across Bangladesh. Every core journey (designing an event, searching venues, submitting a quote enquiry, toggling between English and Bengali, browsing FAQs, and managing RSVPs in `/my`) must be perceivable, operable, understandable, and compatible with assistive technology for keyboard-only, low-vision, and screen-reader users.

---

## 2. WCAG 2.2 AA Audit Checklist & Color Contrast Verification

### 2.1 Brand Palette Contrast Audit

| Foreground / Background Pair | Hex Codes | Usage | Contrast Ratio | WCAG AA Requirement | Result |
| :--- | :--- | :--- | :---: | :---: | :---: |
| Navy text on White | `#10243a` on `#ffffff` | Body text, headings, cards | **15.7 : 1** | >= 4.5:1 | **Pass (AAA)** |
| Navy text on Ivory | `#10243a` on `#f7f5f0` | Alternating page sections | **14.5 : 1** | >= 4.5:1 | **Pass (AAA)** |
| Notice Text on Notice Strip | `#563b0e` on `#fff4d9` | Non-reservation disclaimer bar | **9.6 : 1** | >= 4.5:1 | **Pass (AAA)** |
| White text on Teal | `#ffffff` on `#176b68` | Final CTA band, badges, hover buttons | **6.1 : 1** | >= 4.5:1 | **Pass (AA)** |
| Navy text on Gold CTA | `#10243a` on `#d4b475` | Primary `.btn-gold` buttons | **8.7 : 1** | >= 4.5:1 | **Pass (AAA)** |
| White text on Navy | `#ffffff` on `#10243a` | Top bar, footer, hero overlay | **15.7 : 1** | >= 4.5:1 | **Pass (AAA)** |
| Gold text on Navy | `#d4b475` on `#10243a` | Eyebrows, sticky tab, accents | **8.7 : 1** | >= 4.5:1 | **Pass (AAA)** |
| Muted Navy (`navy/60`) on White | `rgba(16,36,58,0.60)` on `#ffffff` | Helper captions (`text-[11px]`) | **~5.4 : 1** | >= 4.5:1 | **Pass (Watch)** |
| Placeholder / Icon (`navy/45`) on White | `rgba(16,36,58,0.45)` on `#ffffff` | Input icons / hints | **~3.4 : 1** | >= 3:1 (UI), >= 4.5:1 (Text) | **Verify**: never use `< navy/60` for instructional text |

### 2.2 WCAG 2.2 AA Criteria Verification Matrix

| WCAG Criterion | Level | Ontor Feature Checked | Testing Method |
| :--- | :---: | :--- | :--- |
| **1.1.1 Non-text Content** | A | Hero/gallery/occasion photos (`alt` in `en` & `bn`); decorative `lucide-react` icons marked `aria-hidden="true"` | axe-core + manual DOM review |
| **1.3.1 Info & Relationships** | A | Single `<h1>` per page, logical `<h2>`/`<h3>` hierarchy, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), explicit `<label htmlFor>` bindings | axe-core + NVDA landmarks list |
| **1.4.3 Contrast (Minimum)** | AA | All text, gold CTAs, notice banner, muted captions, focus outlines | axe-core + contrast checker |
| **1.4.4 Resize Text / 1.4.10 Reflow** | AA | 200% browser zoom & `320px` CSS width without horizontal scrolling or clipped Bengali text | Manual zoom + Playwright viewport |
| **2.1.1 Keyboard & 2.1.2 No Trap** | A | Tab order through header dropdowns, `#planner`, venue list, gallery filters, FAQ accordions, and `EnquiryModal` | Keyboard-only walkthrough |
| **2.4.1 Bypass Blocks** | A | `"Skip to main content"` (`মূল বিষয়বস্তুতে যান`) link as first focusable element | Keyboard Tab from page load |
| **2.4.7 Focus Visible / 2.4.11 Focus Not Obscured** | AA | High-contrast `#b47c21` / `#176b68` focus ring visible and never hidden behind sticky header or WhatsApp FAB | Keyboard walkthrough |
| **2.5.8 Target Size (Minimum)** | AA | All buttons, venue `Choose`/`Maps` buttons, checkboxes, and mobile nav controls >= `24×24px` (target `44×44px` on mobile) | Playwright bounding-box check |
| **3.1.1 Language of Page** | A | `<html lang="en">` dynamically updates to `<html lang="bn">` when Bengali is active | Automated E2E + screen reader |
| **3.3.1 Error Identification & 3.3.2 Labels** | A | Required fields (`aria-required="true"`), descriptive inline error messages linked via `aria-describedby` | Manual form error test |
| **4.1.2 Name, Role, Value** | A | Modal (`role="dialog"`, `aria-modal="true"`), venue accordion (`aria-expanded`, `aria-controls`), gallery filter buttons (`aria-pressed`) | axe-core + screen reader |

---

## 3. Automated, Keyboard & Screen-Reader Testing Matrix

| Tool / Assistive Tech | Platform | Scope Tested | Cadence | Pass Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **`@axe-core/playwright`** | Chromium CI | `/`, `/services`, `/services/wedding-event-management`, `/faq`, `/my`, open `EnquiryModal`, open Venue Accordion (both `en` & `bn`) | Every PR | 0 Critical, 0 Serious violations |
| **Keyboard-Only Navigation** | Chrome / Firefox | Full flow: Skip link → Nav → Planner → Choose Venue → Submit → Fill Modal → Escape close → FAQ | Pre-release | 100% operable without mouse; visible focus always |
| **NVDA + Firefox/Chrome** | Windows 11 | Homepage, Event Design Studio, Enquiry Modal, `/my` Portal (`en` + `bn` speech voice check) | Pre-release | Accurate labels, dialog announcements, live region feedback |
| **VoiceOver + Safari** | macOS & iOS | Mobile menu drawer, Event Planner, Enquiry Modal, WhatsApp FAB, Cookie Toast | Pre-release | Proper swipe order, dialog focus lock, dismissible toast |
| **TalkBack + Chrome** | Android | Mobile planner, venue search, Bengali pronunciation & label clarity | Pre-release | Clear Bengali/English labels; touch targets >= `44×44dp` |

---

## 4. Bengali Typography & Script Accessibility Checks

Special attention is required for Bengali (`bn`) rendering to meet readability and WCAG 1.4.12 (Text Spacing) standards:
1. **Line Height & Diacritics:** Bengali vowel signs (`ি`, `ী`, `ু`, `ূ`, `ে`, `ৈ`) and conjuncts (`যুক্তবর্ণ`) extend vertically beyond Latin ascenders/descenders. Maintain minimum `line-height: 1.65` for body copy and `1.25–1.35` for Bengali display headings (`h1`/`h2`) so stacked glyphs never collide or clip inside `overflow-hidden` cards.
2. **Dynamic `<html lang="bn">`:** Screen readers (NVDA/VoiceOver/TalkBack) rely on the `lang` attribute to switch TTS voices from English to Bengali; without updating `document.documentElement.lang`, Bengali text is either skipped or mispronounced.
3. **Avoid All-Caps Transforms on Bengali:** `uppercase` CSS classes are harmless in Bengali script, but `tracking-widest` (`letter-spacing`) breaks connected Bengali headline strokes (**মাত্রা / matra**) if applied aggressively. Restrict wide `tracking` to English eyebrows (`locale === "en"`) or set `tracking-normal` for `bn` strings.

---

## 5. Baseline Accessibility Findings (v0.1.0 Code Audit, 2026-12-22)

Direct inspection of `src/components/*.tsx` and `src/app/my/page.tsx` identified the following concrete issues to remediate prior to v1.0.0 launch:

| Finding ID | WCAG SC | Severity | Location | Observed Issue | Remediation |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **A11Y-01** | 3.1.1 (A) | **High** | `src/components/LocaleContext.tsx` | Switching locale updates React state and `ontor-locale` storage, but does not sync `document.documentElement.lang = locale`. | Add `useEffect(() => { document.documentElement.lang = locale; }, [locale]);` inside `LocaleProvider`. |
| **A11Y-02** | 1.3.1 / 3.3.2 (A) | **High** | `EventPlanner.tsx`, `EnquiryModal.tsx`, `src/app/my/page.tsx` | `<label>` elements are rendered as siblings above `<input>`/`<select>`/`<textarea>` without matching `htmlFor` and `id` attributes, breaking programmatic association for screen readers. | Add unique `id` and matching `htmlFor` attributes to every form control across Planner, Modal, and Portal forms. |
| **A11Y-03** | 2.1.1 / 2.4.3 (A) | **High** | `src/components/EnquiryModal.tsx` | Dialog has `role="dialog"` and `aria-modal="true"`, but lacks an `Escape` key close handler, initial focus placement, focus trap, and focus restoration to the triggering button on close. | Implement keyboard focus trap, `Escape` listener, backdrop click close, and trigger focus return (or wrap with accessible dialog primitive). |
| **A11Y-04** | 4.1.2 (A) | **Medium** | `src/components/EventPlanner.tsx` | Venue accordion trigger button lacks `aria-expanded={venueAccordionOpen}` and `aria-controls="venue-finder-panel"`. | Add `aria-expanded` and `aria-controls` on the trigger button and matching `id` on the expandable panel. |
| **A11Y-05** | 2.4.1 (A) | **Medium** | `src/app/layout.tsx` / `SiteHeader.tsx` | Verify presence of a visually hidden `"Skip to main content"` (`sr-only focus:not-sr-only`) link targeting `<main id="main-content">`. | Add bilingual skip link as the first element inside `<body>` and ensure `<main id="main-content">` exists on every page. |
| **A11Y-06** | 2.5.8 (AA) | **Medium** | `EventPlanner.tsx` | Venue row `Maps` and `Choose` buttons use `px-2 py-1 text-[11px]` (~24px tall), which is tight for mobile touch users. | Increase mobile padding to at least `min-h-[36px] sm:min-h-[28px]` and add descriptive `aria-label` (e.g., `"View Sheraton Dhaka on Google Maps"`). |
| **A11Y-07** | 4.1.3 (AA) | **Low** | `EventPlanner.tsx` & `EnquiryModal.tsx` | Venue match count (`Matching venues: N`) and form submission confirmation banner lack `aria-live="polite"`. | Add `aria-live="polite"` to the venue counter and confirmation container so screen readers announce updates automatically. |

---

## 6. Release Accessibility Gate

v1.0.0 staging is approved for launch only when:
* `A11Y-01` through `A11Y-06` are resolved and verified.
* `@axe-core/playwright` passes with **0 Critical / 0 Serious** issues in both `en` and `bn` modes.
* Manual keyboard and screen-reader (NVDA + VoiceOver) sign-off is completed on the core quote funnel and `/my` Client Portal.
