# Browser & Device Compatibility Report — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-QA-049` |
| **Phase** | Phase 7 — Quality Assurance & Testing |
| **Version** | 1.0.0 |
| **Status** | Baseline Completed (v0.1.0 Scaffold); Staging Matrix Ready |
| **Last Updated** | 2026-12-22 |
| **Owner** | QA Lead & Frontend Lead, Ontor Event Management Bangladesh |
| **Audience Profile** | Bangladesh & Dhaka event hosts (75%+ mobile traffic on Android Chrome + Dhaka corporate desktop users) |

---

## 1. Purpose & Bangladesh Market Context

Web traffic in Dhaka and Bangladesh is heavily mobile-first, dominated by mid-range Android devices running **Chrome Mobile** over 4G cellular connections, alongside iOS Safari users in affluent segments (Banani, Gulshan, Baridhara, Dhanmondi) and corporate procurement teams using **Windows Chrome / Edge**.

This report defines:
1. The official **Supported Browser & Device Tier Matrix** for Ontor Event Management.
2. Specific layout, input, Tailwind CSS v4, and Bengali typography compatibility risks.
3. Baseline test results from the current v0.1.0 Next.js 15 scaffold and the sign-off template for v1.0.0 staging runs.

---

## 2. Supported Browser & Device Matrix

### 2.1 Desktop Browsers (Tier 1 & Tier 2)

| Tier | Browser | Minimum Version | OS Coverage | Viewports Tested | Priority |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | Google Chrome | Latest 2 major releases | Windows 10/11, macOS | `1440×900`, `1366×768`, `1920×1080` | Mandatory Gate |
| **Tier 1** | Microsoft Edge (Chromium) | Latest 2 major releases | Windows 10/11 | `1366×768`, `1440×900` | Mandatory Gate |
| **Tier 1** | Apple Safari | Safari 17+ / 18+ | macOS Sonoma / Sequoia | `1440×900`, `1280×800` | Mandatory Gate |
| **Tier 2** | Mozilla Firefox | Latest 2 major releases + ESR | Windows 11, Ubuntu | `1440×900`, `1366×768` | Pre-release Pass |

### 2.2 Mobile & Tablet Devices (Bangladesh Usage Weighted)

| Tier | Device Class / Reference Model | OS & Browser | Viewport (CSS px) | Pixel Ratio | Rationale |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **Tier 1** | Android Mid-Range (Samsung Galaxy A-series / Xiaomi Redmi Note) | Android 12–14, Chrome Mobile | `360×800` / `393×873` | 2x–3x | Largest share of Bangladesh mobile users |
| **Tier 1** | Compact Android Budget Device | Android 11–13, Chrome Mobile | `360×640` | 2x | Tests tight vertical space for sticky FAB + cookie toast + modal |
| **Tier 1** | Apple iPhone (13 / 14 / 15 / 16) | iOS 17–18, Safari (WebKit) | `390×844` / `393×852` | 3x | High-value Banani/Gulshan wedding & corporate segment |
| **Tier 2** | In-App WebViews (Facebook & WhatsApp link opener) | Android WebView / iOS SFSafariViewController | `390×844` | 3x | Primary acquisition channel from Facebook ads & WhatsApp shares |
| **Tier 2** | Tablet (iPad / Samsung Galaxy Tab) | iPadOS Safari / Android Chrome | `768×1024`, `1024×768` | 2x | Breakpoint check (`md` / `lg` nav collapse at `1023px`) |

---

## 3. Compatibility Verification Checklist

| Area | What Is Verified Across Every Matrix Target |
| :--- | :--- |
| **Responsive Grid & Breakpoints** | 5-col occasion cards, 4-col steps/benefits, 2-col `#planner` split, header collapse to mobile menu drawer, zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`). |
| **Tailwind CSS v4 Compatibility** | `@tailwindcss/postcss` cascade layers (`@layer`), `backdrop-blur-xs`, `oklch` / hex custom properties, CSS `clamp()` display headings render cleanly in Safari 17+ and Chrome 111+. |
| **Form Controls & Virtual Keyboards** | `<input type="date">`, `<input type="tel">`, `<input type="number">`, and `<select>` inside `EnquiryModal` remain visible above iOS/Android soft keyboards; `font-size >= 16px` on mobile inputs to prevent iOS Safari auto-zoom. |
| **Floating UI Non-Collision** | Bottom-right WhatsApp FAB (`h-13 w-13`), left-edge vertical tab (`hidden md:flex`), and bottom-center Cookie Consent Toast never overlap modal submit buttons or trap scroll on `360×640` screens. |
| **Bengali Typography (`bn`)** | System Bengali fonts (Nirmala UI on Windows, Bangla Sangam MN on iOS/macOS, Noto Sans Bengali on Android) render conjuncts (`যুক্তবর্ণ`) cleanly without clipping top vowel signs (`কার`/`ফলা`) in tight line-heights. |
| **WebView Deep-Links** | `tel:+880...`, `mailto:contact@ontorevents.com`, `https://wa.me/...`, and Google Maps links open native apps gracefully from Facebook/WhatsApp in-app browsers. |
| **LocalStorage & Private Mode** | `ontor-locale` and `ontor-cookie-choice` access handles restricted storage safely without crashing client hydration. |

---

## 4. Baseline Compatibility Audit Results (v0.1.0 Scaffold — 2026-12-22)

| Target Environment | Home & Planner | Venue Filter | Enquiry Modal | EN/BN Toggle | Services & FAQ | `/my` Portal | Status | Notes / Findings |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Chrome Desktop (Win11, `1440×900`)** | Pass | Pass | Pass | Pass | Pass | Pass | **Pass** | Clean layout, zero console errors. |
| **Edge Desktop (Win11, `1366×768`)** | Pass | Pass | Pass | Pass | Pass | Pass | **Pass** | Header fits without wrapping in both `en` and `bn`. |
| **Firefox Desktop (`1440×900`)** | Pass | Pass | Pass | Pass | Pass | Pass | **Pass** | `<select>` and `writingMode: vertical-rl` sticky tab render properly. |
| **Safari macOS (`1440×900`)** | Pass | Pass | Pass | Pass | Pass | Pass | **Pass** | Backdrop blur and gradients verified. |
| **Android Chrome (`360×800`)** | Pass | Pass | Minor | Pass | Pass | Pass | **Minor** | `COMPAT-01`: Cookie toast partially sits near bottom-right WhatsApp FAB when first visiting `360px` width. |
| **iOS Safari (`390×844`)** | Pass | Pass | Minor | Pass | Pass | Pass | **Minor** | `COMPAT-02`: `text-sm` (`14px`) inputs in `EnquiryModal` and `EventPlanner` trigger slight iOS viewport zoom on focus; recommend `text-base sm:text-sm`. |
| **Tablet (`768×1024`)** | Pass | Pass | Pass | Pass | Pass | Pass | **Pass** | 2-col grids align; left-edge sticky tab (`md:flex`) does not cover card text. |
| **Facebook / WhatsApp Android WebView** | Pending | Pending | Pending | Pending | Pending | Pending | **Scheduled** | Scheduled for Staging v1.0.0 device lab pass on physical Android & iOS handsets. |

---

## 5. Known Compatibility Findings & Remediation Plan

| Finding ID | Severity | Affected Targets | Description | Recommended Fix | Target Milestone |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **COMPAT-01** | Sev-3 (Medium) | Mobile `360px`–`414px` | When the Cookie Consent Toast is visible on first load, its right edge can visually crowd the fixed bottom-right WhatsApp FAB (`bottom-5 right-5`). | Offset WhatsApp FAB upward when cookie toast is open, or dock cookie toast flush at bottom with `z-40` above FAB (`z-30`) and add bottom padding. | Sprint 1 (Pre-Launch) |
| **COMPAT-02** | Sev-3 (Medium) | iOS Safari (iPhone) | Inputs styled with `text-sm` (`14px`) or `text-xs` (`12px`) trigger automatic page zoom on focus in iOS Safari, requiring manual pinch-out after closing `EnquiryModal`. | Use `text-base sm:text-sm` (`16px` on mobile, `14px` on desktop) on all `<input>`, `<select>`, and `<textarea>` elements. | Sprint 1 (Pre-Launch) |
| **COMPAT-03** | Sev-4 (Low) | Safari Private / Strict WebViews | Direct `window.localStorage.getItem/setItem` in `LocaleContext.tsx` and `FloatingUI.tsx` can throw `SecurityError` in rare embedded WebViews with storage disabled. | Wrap `localStorage` calls in a `try/catch` helper with graceful in-memory fallback. | Sprint 1 (Pre-Launch) |
| **COMPAT-04** | Sev-4 (Low) | Older Android (`< Chrome 111`) | Tailwind CSS v4 uses modern CSS `@layer` and `color-mix()`/`oklch` utilities. Users on very old Android System WebViews may experience degraded opacity tokens. | Document minimum browser support (Chrome 111+, Safari 16.4+, Firefox 128+) and verify fallback hex colors (`#10243a`, `#d4b475`, `#176b68`, `#f7f5f0`). | Pre-Launch |

---

## 6. Release Compatibility Sign-Off Template (v1.0.0 Staging)

| Sign-Off Item | Executed By | Date | Result | Evidence Link |
| :--- | :--- | :--- | :---: | :--- |
| Playwright Chromium + WebKit Desktop E2E Suite | CI / QA Lead | Pre-Release | Pending Staging | GitHub Actions artifact |
| Playwright Mobile Chrome (`390×844`) + iPhone Safari (`390×844`) | CI / QA Lead | Pre-Release | Pending Staging | Playwright HTML report |
| Physical Android (Dhaka 4G) + iPhone WebView Manual Pass | QA Lead | Pre-Release | Pending Staging | Device lab checklist |
| Bengali Typography Visual Spot-Check (Win + Android + iOS) | Operations Lead | Pre-Release | Pending Staging | Screenshot archive |
