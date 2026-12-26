# Design System & UI/UX Guide

> Compact reference aligned with `src/app/globals.css` and `docs/03-ui-ux-branding/`. For full specifications, see [15-brand-identity-guidelines.md](../03-ui-ux-branding/15-brand-identity-guidelines.md) and [21-design-system.md](../03-ui-ux-branding/21-design-system.md).

## 1. Color Palette (Tailwind CSS v4 Tokens)

Defined in `src/app/globals.css` inside `@theme inline`:

| Token | Hex | Tailwind Class | Usage |
| :--- | :--- | :--- | :--- |
| `--color-navy` | `#10243a` | `bg-navy`, `text-navy` | Primary brand dark, headings, top bar, footer, primary text |
| `--color-navy-light` | `#1a3552` | `bg-navy-light` | Subtle dark card backgrounds and gradients |
| `--color-gold` | `#d4b475` | `bg-gold`, `text-gold` | Primary CTA buttons (`.btn-gold`), hero eyebrows, benefit card left border |
| `--color-gold-dark` | `#b47c21` | `border-gold-dark` | Focus rings (`:focus-visible`), high-contrast gold accents |
| `--color-teal` | `#176b68` | `bg-teal`, `text-teal` | Secondary accent, section eyebrows, inline links, final CTA banner |
| `--color-teal-dark` | `#115350` | `hover:bg-teal-dark` | Teal hover states |
| `--color-ivory` | `#f7f5f0` | `bg-ivory` | Page canvas background, alternating with crisp `#ffffff` bands |
| `--color-notice-bg` | `#fff4d9` | `bg-notice-bg` | Non-reservation disclaimer strip and warning banners |
| `--color-notice-text` | `#563b0e` | `text-notice-text` | High-contrast text inside notice banners |
| `--color-card-border` | `#e0ded8` | `border-card-border` | Subtle 1px card, input, and section dividers |

## 2. Typography & Fluid Scale

- **Font Stack:** System UI (`system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`) for zero blocking web-font downloads and crisp Bengali script rendering on Windows, macOS, Android, and iOS.
- **Fluid Display Headings (`src/app/globals.css`):**
  - `.heading-xl`: `clamp(2.25rem, 5vw, 4.25rem)`, `letter-spacing: -0.04em`, `line-height: 1.06`
  - `.heading-lg`: `clamp(1.65rem, 3vw, 2.5rem)`, `letter-spacing: -0.025em`, `line-height: 1.15`
- **Body Copy:** `16px`, `line-height: 1.6`, color `#10243a`.

## 3. Layout & Spacing Conventions

- **Container:** `.section-container` (`max-width: 1320px`, horizontal padding `1.5rem` mobile / `1.75rem` tablet+).
- **Section Rhythm:** Alternate `bg-ivory` (`#f7f5f0`) and `bg-white` (`#ffffff`) with `py-16 md:py-20` vertical spacing; use `bg-navy` and `bg-teal` bands for structural contrast (How It Works, Final CTA, Footer).
- **Grid Patterns:**
  - Occasions Grid: `sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5` (18 cards).
  - Steps, Benefits, Services, Gallery: 4-column desktop grids (`lg:grid-cols-4`).
  - Planner Studio: 12-column split (`lg:col-span-5` intro + `lg:col-span-7` interactive card).

## 4. Reusable Component Primitives

| Primitive | CSS Class / Pattern | Specs |
| :--- | :--- | :--- |
| **Primary CTA Button** | `.btn-gold` | `#d4b475` fill, `#10243a` bold text, `6px` radius, `2px solid #b47c21` focus outline |
| **Secondary Dark Outline** | `.btn-outline-navy` | `1px solid #10243a`, fills navy on hover |
| **Secondary Light Outline** | `.btn-outline-light` | `rgba(255,255,255,0.45)` border for hero & teal bands |
| **Hero Arch Card** | `borderRadius: "140px 140px 14px 14px"` | Frosted glass (`bg-white/10 backdrop-blur-md border-gold/40`) |
| **Benefit Tile** | `border-l-4 border-l-gold bg-white rounded-xl` | Left gold accent bar with concise 2-line copy |
| **Accordion / FAQ** | Native `<details>` + `<summary>` | Accessible keyboard toggle with rotating `ChevronDown` |
| **Status Badges** | Pill badges (`rounded-full px-2.5 py-0.5 text-xs font-semibold`) | Distinct semantic tints for `NEW`, `QUOTED`, `PENDING_ADVANCE`, `CONFIRMED`, `ATTENDING`, `DECLINED` |

## 5. Bilingual (`en` / `bn`) & Accessibility Standards

- Every customer-facing label uses `{ en: "...", bn: "..." }` pairs via `useLocale()` (`src/components/LocaleContext.tsx`) and persists across reloads via `localStorage` and the `ontor_locale` cookie (`?lang=en|bn`).
- Meet **WCAG 2.2 AA** contrast ratios (`>= 4.5:1` for normal text, `>= 3:1` for large headings and UI controls).
- Modals (`EnquiryModal`) include `role="dialog"`, `aria-modal="true"`, labelled headings, and clear keyboard-accessible close actions.
- Avoid placeholder marketing fluff and decorative em dashes in UI copy.
