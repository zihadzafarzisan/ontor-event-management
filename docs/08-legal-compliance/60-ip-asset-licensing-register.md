# Intellectual Property & Asset Licensing Register — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-LEG-060` |
| **Phase** | Phase 8 — Legal & Compliance |
| **Version** | 1.0.0 |
| **Status** | Active Governance Register |
| **Last Updated** | 2026-12-22 |
| **Owner** | Tech Lead, Creative Lead & Legal Advisor, Ontor Event Management Bangladesh |

---

## 1. Purpose

This register catalogs all proprietary brand assets, open-source software (OSS) dependencies, third-party fonts/icons, event photography releases, and external inspiration attribution rules for **Ontor Event Management** (`ontorevents.com`). It ensures clean intellectual property (IP) provenance, prevents copyright/trademark infringement, and satisfies corporate client and legal due diligence.

---

## 2. Proprietary Brand & Custom IP Ownership

All original assets created by or commissioned for **Ontor Event Management Bangladesh** are owned exclusively by Ontor Event Management Bangladesh (subject to signed Work-for-Hire / IP Assignment clauses with contractors):

| Asset Category | Specific Assets | Ownership | Protection / Action Item |
| :--- | :--- | :--- | :--- |
| **Brand Name & Wordmark** | `Ontor Event Management`, `Ontor Events`, `অন্তর ইভেন্ট ম্যানেজমেন্ট`, circular navy/gold emblem | Ontor Event Management Bangladesh | Recommended trademark filing with **DPDT** (Department of Patents, Designs and Trademarks, Bangladesh) under Class 41 (Event Management) & Class 43 (Catering/Hospitality) |
| **Domain Names** | `ontorevents.com` (and any defensive `.com.bd` / `.bd` registrations) | Ontor Event Management Bangladesh | Registered under company corporate account (never personal developer account) |
| **Original Platform Code** | Next.js 15 App Router codebase (`src/**`), Prisma schema, custom APIs, `en`/`bn` translation dictionaries | Ontor Event Management Bangladesh | Private Git repository; contributor IP assignment in employment/freelance contracts |
| **Custom Stage Mockups & Proposals** | 2D/3D stage blueprints, floor plans, itemised BDT quotation templates | Ontor Event Management Bangladesh | Watermarked with `"Confidential — Ontor Event Management"` prior to booking confirmation |
| **Original Event Photography & Video** | Portfolio shoots captured by Ontor in-house or contracted photographers | Ontor Event Management Bangladesh (with Client Release) | Tracked in Section 4 Photography Release Register |

---

## 3. Open-Source Software (OSS) License Register

All OSS dependencies in `package.json` and the planned production stack use permissive commercial-friendly licenses (**MIT**, **ISC**, **Apache-2.0**). Zero copyleft (`GPL`/`AGPL`) runtime libraries are permitted in the application bundle without explicit legal approval.

### 3.1 Verified Dependencies (`package.json` — v0.1.0)

| Package | Version Range | License | Scope | Obligations / Notes |
| :--- | :--- | :---: | :--- | :--- |
| `next` | `^15.2.4` | **MIT** | Runtime | Retain MIT copyright notice in distributions; commercial use permitted |
| `react` | `^19.0.0` | **MIT** | Runtime | Commercial use permitted |
| `react-dom` | `^19.0.0` | **MIT** | Runtime | Commercial use permitted |
| `lucide-react` | `^0.475.0` | **ISC** (Feather portions **MIT**) | Runtime | Permissive; icons rendered inline as SVG |
| `tailwindcss` | `^4.0.14` | **MIT** | Build/Dev | Generates utility CSS; no attribution required on public site |
| `@tailwindcss/postcss` | `^4.0.14` | **MIT** | Build/Dev | Build plugin |
| `typescript` | `^5.8.2` | **Apache-2.0** | Dev | Compiler only; not shipped at runtime |
| `@types/node`, `@types/react`, `@types/react-dom` | `^22.x` / `^19.x` | **MIT** | Dev | Type definitions only |

### 3.2 Planned Production & QA Stack Dependencies (v1.0.0)

| Package / Tool | License | Role | Compliance Status |
| :--- | :---: | :--- | :--- |
| `prisma` / `@prisma/client` | **Apache-2.0** | ORM & migrations for PostgreSQL | Approved (permissive) |
| `next-auth` (Auth.js v5) | **ISC** | Client Portal (`/my`) & Admin (`/admin`) authentication | Approved (permissive) |
| `zod` | **MIT** | Runtime input & API schema validation | Approved (permissive) |
| `resend` | **MIT** | Transactional email SDK | Approved (permissive) |
| `vitest` / `@testing-library/react` | **MIT** | Unit & component testing (Dev only) | Approved |
| `@playwright/test` / `@axe-core/playwright` | **Apache-2.0** / **MPL-2.0** | E2E & WCAG a11y testing (Dev/CI only — never bundled in production app) | Approved (dev-only tool) |
| `k6` (Grafana k6) | **AGPL-3.0** | Standalone CLI load testing tool (never linked into or shipped with Ontor code) | Approved (external QA binary only) |
| **Fonts (System Stack / Optional `Noto Sans Bengali`)** | System OS / **SIL OFL 1.1** | Typography for `en` & `bn` | OFL 1.1 permits commercial web embedding with zero royalty |

*Automated Governance:* Run `npx license-checker --production --failOn "GPL;AGPL;LGPL"` in CI prior to every major release to block accidental copyleft runtime imports.

---

## 4. Event Photography, Stock Media & Model Release Rules

Because wedding and family photos in Bangladesh involve strong cultural and personal privacy expectations, **no real client event photo may be published on `ontorevents.com` without verified clearance**:

1. **Client Media Release Clause:** Every confirmed event booking includes an **opt-in/opt-out Media Release Checkbox** specifying whether Ontor Event Management may showcase:
   * Empty venue/stage/floral/catering setup shots (no identifiable faces); and/or
   * Event atmosphere photos featuring hosts or guests.
2. **Immediate Takedown Guarantee:** If any client, family member, or wedding guest requests removal of an identifiable photo from `#gallery` or social media, Ontor Event Management will remove it within **48 hours** of receiving an email at `contact@ontorevents.com`.
3. **Photographer Copyright Assignment:** Freelance photographers hired by Ontor sign a contract assigning commercial portfolio display rights to Ontor Event Management.
4. **Stock / Placeholder Imagery (If Used Before Full Portfolio Shoot):** Only royalty-free, commercial-licensed sources (e.g., Unsplash License, Pexels, or paid Adobe Stock/Shutterstock with saved invoice) may be used, logged in the table below. **Never** copy photos from competitor websites, Pinterest, or Google Image Search.

### 4.1 Media Asset Tracking Log Template

| Asset ID | Route / Slot | Asset Type | Creator / Source | License / Release Ref | Identifiable Faces? | Approval Date |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `IMG-001` | Hero Banner | CSS Gradient (v0.1.0) → Original Stage Photo (v1.0.0) | Ontor Production Team | `REL-2027-001` (Required before swap) | No | Pending v1.0.0 |
| `IMG-002..009` | `#gallery` (`g1`–`g8`) | CSS Gradient (v0.1.0) → Original Event Portfolio (v1.0.0) | Ontor Contracted Shoots | Signed Client Media Releases | Verify No/Consented | Pending v1.0.0 |
| `IMG-010..027` | `#events` (18 occasion cards) | CSS Gradient (v0.1.0) → Curated/Original Photos | Ontor / Licensed Stock | Invoice / Release Archive | No | Pending v1.0.0 |

---

## 5. Clean-Room & External Inspiration Attribution Rules (Including CC BY-SA)

### 5.1 Competitive Research & Clean-Room Rule (`docs/reverse-engineering-myeventbd.md`)
* Market benchmarking documented in `docs/reverse-engineering-myeventbd.md` was conducted strictly as **functional UX/IA research** (studying standard industry patterns such as an interactive event planner, venue directory filter, bilingual UX, and service detail pages).
* **Strict Prohibition:** Zero source code, CSS stylesheets, HTML templates, images, logos, trademarked names, or verbatim marketing paragraphs from MyEventBD or any competitor may be copied into Ontor Event Management's codebase or public content.
* All code (`Next.js 15` / `Tailwind v4` / `TypeScript`), copy (`en` & `bn`), venue descriptions, and brand assets are authored cleanly from scratch for **Ontor Event Management**.
* **QA Verification:** `UAT-02` / `66-pre-launch-checklist.md` includes a grep verification confirming zero competitor brand names, addresses, or phone numbers appear anywhere inside `src/` or `public/`.

### 5.2 Creative Commons (`CC BY` / `CC BY-SA`) Attribution Rules
If Ontor Event Management ever incorporates any Creative Commons licensed media (e.g., a Wikimedia Commons photo of Cox's Bazar beach, Sundarbans mangrove rivers, or Dhaka landmarks) or CC-licensed documentation:
1. **Prefer `CC0` / Public Domain / Original Photography** to avoid share-alike viral obligations on derivative designs.
2. **If `CC BY 4.0` is used:** Display clear attribution (Title, Author, Source URL, License link, and whether modified) in the image caption or a dedicated `/credits` / Legal Attribution footer section.
3. **If `CC BY-SA 4.0` is used:** Only use unmodified or stand-alone assets (never mix `CC BY-SA` elements into proprietary brand logos or composite marketing artwork), provide full TASL attribution (**Title, Author, Source, License**), and release any derivative modifications of that specific asset under the identical `CC BY-SA 4.0` license.
4. **Never use `CC BY-NC` (Non-Commercial) or `CC BY-ND` (No-Derivatives)** assets anywhere on `ontorevents.com`, as Ontor Event Management is a commercial business.

---

## 6. Third-Party Venue Names & Maps Nominative Use

Curated venue names listed in `EventPlanner.tsx` (`VENUES`, e.g., InterContinental Dhaka, Sheraton Dhaka, ICCB, Sena Kunja, Sayeman Beach Resort) are used strictly for **factual nominative identification** so event hosts can indicate their preferred location. Ontor Event Management claims no ownership of third-party venue trademarks and explicitly disclaims official affiliation or guaranteed reservation status (see [56-terms-and-conditions.md](./56-terms-and-conditions.md)).

---

## 7. Annual IP Audit Cadence

* **Pre-Launch (v1.0.0):** Verify zero competitor text/media, complete OSS license scan, archive all photography releases for initial gallery uploads.
* **Semi-Annual:** Re-run `license-checker` on production dependencies, audit newly uploaded `/admin` gallery media for signed releases, and verify domain/trademark renewal dates.
