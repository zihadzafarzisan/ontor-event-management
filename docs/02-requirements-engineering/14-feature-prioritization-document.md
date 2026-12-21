# Feature Prioritization Document (MoSCoW) — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-14` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Product Owner & Project Manager, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 2 — Requirements Engineering |

---

## 1. Prioritization Methodology

Features for the Ontor Event Management platform are prioritized using the **MoSCoW framework** combined with **Value vs. Effort scoring** across three release horizons:

* **Phase 1 — MVP Launch (Weeks 1–12):** Core bilingual lead-generation engine (`#planner`), curated venue directory, free itemised BDT quoting, offline advance payment verification, `/my` Client Portal, and `/admin` Operations Dashboard.
* **Phase 2 — Growth & Fintech Automation (Months 4–6):** Local online payment gateways (**SSLCommerz, bKash, Nagad**), WhatsApp Cloud API automated alerts, client testimonials/social proof widgets, and analytics funnel optimization.
* **Phase 3 — Scale & Ecosystem Intelligence (Months 7–12):** AI Event Budget Estimator, interactive 3D/AR Stage Previews, Vendor Application & Partner Marketplace, and installable Mobile PWA with QR check-in.

### MoSCoW Definitions
* **M (Must Have):** Non-negotiable for launch; platform cannot deliver core business value or meet compliance without it.
* **S (Should Have):** High-value capabilities included if schedule allows, or prioritized immediately in early post-launch updates.
* **C (Could Have):** Desirable enhancements that improve delight or conversion without blocking core operations.
* **W (Won't Have This Release):** Explicitly deferred to Phase 2 or Phase 3 to protect the 12-week MVP deadline.

---

## 2. Phase 1 — MVP Launch Prioritization (Weeks 1–12)

| Feature ID | Feature Name | MoSCoW | Business Value | Engineering Effort | Linked Req | Release Target |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **FEAT-01** | Bilingual Public Homepage (`en`/`bn`) with Hero, Notice Strip, 18 Occasions, 4 Steps & 8 Benefits | **M** | High | Medium | `FR-01`, `FR-02` | Phase 1 MVP |
| **FEAT-02** | Interactive Event Design Studio (`#planner`: 18 occasions, guests `1–100,000`, Transport/Accommodation) | **M** | Critical | Medium | `FR-03` | Phase 1 MVP |
| **FEAT-03** | Curated Venue Directory (25 areas, live search, 19→48+ venues, Google Maps links, BYO/Recommend fallbacks) | **M** | Critical | Medium | `FR-04`, `FR-05` | Phase 1 MVP |
| **FEAT-04** | Pre-Filled Event Enquiry Modal, Zod Validation, Spam Guard & PostgreSQL Persistence | **M** | Critical | Low | `FR-06` | Phase 1 MVP |
| **FEAT-05** | Automated Localized Transactional Emails (Client + Banani Ops via Resend) | **M** | High | Low | `FR-07` | Phase 1 MVP |
| **FEAT-06** | `/services` Hub & 8 Dedicated Conversion Service Detail Pages (`/services/[slug]`) | **M** | High | Medium | `FR-08` | Phase 1 MVP |
| **FEAT-07** | Filterable Portfolio Photo Gallery (`#gallery`, 8 categories) with Lightbox Preview | **M** | High | Low | `FR-09` | Phase 1 MVP |
| **FEAT-08** | `/faq`, `/privacy-policy`, `/terms`, Cookie Consent Banner & Floating WhatsApp / Sticky Plan Tab | **M** | High | Low | `FR-10`, `FR-11` | Phase 1 MVP |
| **FEAT-09** | Client Portal (`/my`) Auth.js Gate, Enquiry Tracking & Itemised BDT Quotation Approval + PDF | **M** | Critical | High | `FR-13`, `FR-14` | Phase 1 MVP |
| **FEAT-10** | Admin Dashboard (`/admin`) RBAC, Enquiry Pipeline, SLA Badges & Itemised BDT Quote Builder | **M** | Critical | High | `FR-17`, `FR-18` | Phase 1 MVP |
| **FEAT-11** | Admin Offline Advance Payment Ledger, Receipt Upload & Booking Confirmation Workflow | **M** | Critical | Medium | `FR-19` | Phase 1 MVP |
| **FEAT-12** | Admin Bilingual CMS for Curated Venues, Gallery Items, Services & FAQs | **M** | High | Medium | `FR-20` | Phase 1 MVP |
| **FEAT-13** | SEO Foundation (SSR/ISR, `hreflang`, OpenGraph, `sitemap.xml`, Schema.org JSON-LD) | **M** | High | Low | `NFR-08` | Phase 1 MVP |
| **FEAT-14** | Client Portal Guest List, Table Plan, RSVP Manager & UTF-8 CSV Export | **S** | High | Medium | `FR-15` | Phase 1 MVP (Sprint 5) |
| **FEAT-15** | Client Portal Coordinator Messaging Thread, Menu Notes & File Attachments | **S** | Medium | Medium | `FR-16` | Phase 1 MVP (Sprint 5) |
| **FEAT-16** | Footer Newsletter Double Opt-In Subscription & Unsubscribe Workflow | **S** | Medium | Low | `FR-12` | Phase 1 MVP (Sprint 4) |
| **FEAT-17** | Verified Client Testimonials & Completed Event Counter Band on Homepage | **C** | Medium | Low | `BR-06` | Phase 1 Stretch / v1.1 |
| **FEAT-18** | Indicative Starting-Price Ranges (e.g., *"Weddings from ৳ 3.5L"*) on Service Pages | **C** | Medium | Low | `BR-03` | Phase 1 Stretch / v1.1 |

---

## 3. Phase 2 — Growth & Local Payment Automation (Months 4–6)

| Feature ID | Feature Name | MoSCoW (Phase 1) | Priority (Phase 2) | Strategic Rationale |
| :---: | :--- | :---: | :---: | :--- |
| **FEAT-19** | **SSLCommerz Online Advance Payment Checkout** (Visa, Mastercard, Amex, NetBanking) | **W** | **M** (P2) | Eliminates bank-transfer drop-off for NRBs & corporate card buyers; auto-confirms bookings via verified IPN webhooks. |
| **FEAT-20** | **Direct bKash & Nagad MFS Advance Payment Integration** | **W** | **M** (P2) | Captures Bangladesh's dominant mobile wallet rails for fast birthday, social, and deposit payments. |
| **FEAT-21** | **WhatsApp Cloud API Automated Notifications** | **W** | **S** (P2) | Sends instant WhatsApp confirmations for new enquiries, published BDT quotes, and payment receipts where Bangladesh users respond fastest. |
| **FEAT-22** | **Interactive Quotation Comparison & Add-On Toggles in `/my`** | **W** | **S** (P2) | Lets clients toggle optional items (e.g., live fuchka counter, extra photographer) inside a quote and see live BDT recalculation. |
| **FEAT-23** | **Corporate VAT/Tax Invoice Generator & Multi-Installment Payment Schedules** | **W** | **S** (P2) | Automates 50% advance / 30% pre-event / 20% post-event payment milestones required by Dhaka corporates & NGOs. |
| **FEAT-24** | **Dedicated Blog & Event Planning Guides (Dhaka Wedding & Corporate SEO Hub)** | **W** | **C** (P2) | Drives organic search traffic for seasonal guides (e.g., *"Top 10 Wedding Venues in Gulshan & Banani"*). |

---

## 4. Phase 3 — Scale & Ecosystem Intelligence (Months 7–12)

| Feature ID | Feature Name | MoSCoW (Phase 1) | Priority (Phase 3) | Strategic Rationale |
| :---: | :--- | :---: | :---: | :--- |
| **FEAT-25** | **AI Event Budget Estimator (Instant Ballpark BDT Range in `#planner`)** | **W** | **M** (P3) | Gives visitors an instant non-binding BDT estimate based on occasion, guest count, and venue tier before submitting, boosting lead quality. |
| **FEAT-26** | **Vendor Application & Partner Portal (`/vendors`)** | **W** | **S** (P3) | Allows photographers, caterers, florists, and AV crews to apply, manage availability, and receive event call-sheets digitally. |
| **FEAT-27** | **Interactive 3D / Visual Stage Preview & Moodboard Builder** | **W** | **C** (P3) | Differentiates luxury wedding and corporate gala pitches with customizable stage lighting/floral palette previews. |
| **FEAT-28** | **Mobile PWA with On-Site QR Guest Check-In** | **W** | **S** (P3) | Empowers Ontor floor managers and corporate hosts to scan guest QR invitations at ICCB/hotel entry desks synced live to `/my` RSVP tables. |

---

## 5. Scope Protection Guardrails

1. **Must-Have Allocation Rule:** Phase 1 Must-Have (`M`) items consume ≤ 70% of available Sprint 1–5 engineering capacity, preserving a 30% buffer for Should-Have (`S`) items (`FEAT-14`, `FEAT-15`, `FEAT-16`) and unexpected technical/content friction.
2. **De-Scoping Order if Timeline Compresses:** If external dependencies slip (e.g., delayed photography or venue list), items defer in strict reverse order: `FEAT-18` → `FEAT-17` → `FEAT-16` → `FEAT-15` (messaging moved to v1.0.1 while keeping core `#planner`, quotes, `/my` approval, `/admin`, and offline payment confirmation 100% intact).
3. **Zero Phase 2 Leakage:** No SSLCommerz/bKash SDKs or Meta WhatsApp API webhooks may be added to Phase 1 PRs without a Sponsor-approved Change Request (`OEM-DOC-73`).
