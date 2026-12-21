# Market & Competitor Analysis — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-03` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Head of Marketing & Strategy, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Bangladesh Event Management Market Overview

Bangladesh's organized event management sector—heavily concentrated in **Dhaka** (Gulshan, Banani, Baridhara, Uttara, Dhanmondi, Bashundhara, Cantonment) alongside rising winter destination hubs in **Cox's Bazar** and the **Sundarbans**—has matured rapidly into a multi-thousand-crore BDT service economy. Key macro drivers include:

* **Multi-Day Wedding Culture:** Urban middle-to-affluent families routinely host 3 to 4 distinct functions (*Gaye Holud*, *Mehndi*, *Akd / Biye*, and *Walima*) averaging 300–1,200+ guests per event, creating high average order values (৳ 4,00,000 – ৳ 35,00,000+ per wedding).
* **Corporate & Institutional Growth:** Banks, telcos, FMCG conglomerates, NGOs, and tech companies in Dhaka host annual AGMs, dealer meets, product launches, award nights, and exhibitions at venues such as **ICCB (Bashundhara)**, **BCFCC (Purbachal)**, **InterContinental Dhaka**, **Pan Pacific Sonargaon**, and **Radisson Blu Water Garden**.
* **Winter Destination Boom (Nov–Mar):** Corporate offsites, university reunions, and boutique beach weddings increasingly target **Cox's Bazar / Inani** resorts (Sayeman, Sea Pearl) and chartered **Sundarbans** river cruises.
* **Digital Discovery Shift:** While 70%+ of initial awareness still originates on Facebook, Instagram, and Google Search, buyers increasingly expect transparent digital intake, mobile-friendly bilingual (`en`/`bn`) portals, and structured BDT quotations instead of opaque DM negotiations.

---

## 2. Primary Benchmark: `myeventbd.com` (EMS BD)

A comprehensive public-facing UX/architecture analysis of **MyEventBD** (`https://myeventbd.com/`, operated by Event Management Solutions Bangladesh in Banani, Dhaka) reveals the current digital benchmark in the local market:

### What MyEventBD Does Well
1. **Event Design Studio (`#planner`) → Pre-Filled Modal:** Low-friction lead capture requiring zero upfront login; captures occasion (18 types), guest count (`1–100,000`), area/venue preference across 48 curated venues, and Transport/Accommodation toggles.
2. **Full Bilingual Localization (`en` / `bn`):** Complete interface parity in English and Bengali, appealing to both corporate English-first buyers and family decision-makers.
3. **Clear Policy Disclaimers:** Prominent warm-amber notice strip clarifying that venue selection is not a reservation and requires review plus advance payment.
4. **Structured Service Conversion Pages:** 8 consistent `/services/...` pages with deliverables, 3 FAQs, and 3 cross-sell cards.
5. **Lightweight Performance:** Clean visual hierarchy using Navy (`#10243a`), Gold (`#d4b475`), Teal (`#176b68`), and Ivory (`#f7f5f0`) with system typography and structured JSON-LD SEO.

### Identified Gaps & Opportunities to Outperform MyEventBD
1. **Legacy WordPress / PHP Stack Constraints:** MyEventBD relies on WordPress + a custom plugin and separate PWA shell (`/my/`), creating architectural split between marketing pages and the client portal. Ontor's unified **Next.js 15 App Router + Prisma/PostgreSQL** stack enables seamless shared state, faster navigation, and modern edge caching.
2. **Absence of Social Proof & Stats:** MyEventBD omits client testimonials, verified event counts, and transparent starting-price guidance—leaving first-time visitors with less trust evidence before submitting contact info.
3. **No Online Payment Roadmap Exposed:** MyEventBD confirms offline-only payments with no integrated local checkout. Ontor launches with clean offline advance tracking in Phase 1 and pre-architected **SSLCommerz / bKash / Nagad** online advance checkout in Phase 2.
4. **Limited Interactive Quote Transparency:** Static PDF/offline follow-ups slow down approval cycles. Ontor's `/my` portal provides interactive itemised BDT quotation review, one-click digital approval, and integrated guest/RSVP management.

---

## 3. Competitive Landscape Matrix (Dhaka & Bangladesh)

| Competitor / Archetype | Market Positioning | Digital UX & Lead Capture | Bilingual (`en`/`bn`) | Venue Directory | Client Portal / RSVP | Online Payment | Primary Weakness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **MyEventBD (EMS BD)** | Full-service Dhaka & destination planner (Banani) | Strong (`#planner` + modal) | Yes (Full) | Yes (48 venues) | Yes (WP PWA `/my/`) | No (Offline only) | WordPress split architecture; no testimonials/social proof; offline-only payments |
| **Signature Wedding Agencies** (e.g., *Enchanted Events, Wedding Diary, Dream Weaver*) | Luxury wedding decor, photography & cinematography | Portfolio-heavy; Instagram/WhatsApp DM intake | Rarely (English-only) | No | No | No / Manual bank | Zero self-service quoting; heavy reliance on manual chat; weak corporate/expo breadth |
| **Corporate & Activation Agencies** (e.g., *Asiatic Events, Gray, Interspeed*) | Enterprise brand activations, expos, summits | Corporate brochure sites; RFP email only | English-only | No | No | Corporate invoice only | Inaccessible to SMEs, birthdays, and families; high retainers |
| **Venue Aggregators & Directories** (e.g., *Local Facebook groups, venue listing sites*) | Listing community centers & banquet halls | Search/listing only; outdated phone numbers | Mixed | Static listings | No | No | No end-to-end execution, catering, decor, or accountability |
| **Ontor Event Management (Target Platform)** | Full-service bilingual event partner (Social, Corporate, Cultural, Destination) | **Next.js 15 `#planner` → instant pre-filled quote modal** | **Yes (Native EN/BN)** | **Yes (25 areas, live search, Maps, BYO)** | **Yes (Unified `/my` quotes, RSVPs, files)** | **P1 Offline Ledger → P2 SSLCommerz/bKash/Nagad** | New brand domain requiring aggressive SEO & authentic portfolio proof |

---

## 4. SWOT Analysis — Ontor Event Management Platform

| Strengths (Internal) | Weaknesses (Internal) |
| --- | --- |
| • Modern unified full-stack architecture (Next.js 15, TypeScript, Tailwind v4, PostgreSQL/Prisma, Auth.js)<br>• Native bilingual (`en`/`bn`) UX covering 18 occasions & 8 services<br>• Conversion-engineered `#planner` with curated Dhaka/Cox's Bazar/Sundarbans venues + BYO fallback<br>• Integrated `/my` client portal + `/admin` operations workflow eliminates WhatsApp chaos | • Newer digital domain authority compared to 12-year incumbents like EMS BD<br>• Initial curated venue seed (19 venues) must be expanded to 48+ before launch<br>• Phase 1 still relies on manual coordinator review and offline advance payment verification |

| Opportunities (External) | Threats (External) |
| --- | --- |
| • Growing preference among NRB (Non-Resident Bangladeshi) families abroad to plan Dhaka weddings online<br>• High demand for transparent, procurement-ready BDT invoices from Dhaka corporates & NGOs<br>• Phase 2 **bKash / Nagad / SSLCommerz** advance checkout creates decisive differentiation<br>• Winter destination surges (Cox's Bazar & Sundarbans) with bundled transport & accommodation | • Aggressive Facebook/Instagram ad competition during Nov–Mar wedding season driving up CPC<br>• Price-undercutting by informal freelance decorators with low overhead<br>• Peak-season venue unavailability at ICCB, Sena Kunja, and 5-star hotels causing lead drop-off |

---

## 5. Strategic Differentiation Blueprint

To win market share in Dhaka and regional destination markets, Ontor Event Management will differentiate on **five pillars**:

1. **Speed-to-Quote Advantage:** Automated `#planner` data capture + `/admin` itemised BDT quotation templates target **≤ 24-hour** turnaround, outpacing traditional agencies that take 3–5 days.
2. **NRB & Corporate Readiness:** Formal itemised BDT quotes, clear cancellation policies, and a persistent `/my` Client Portal allow overseas family members and corporate procurement officers to collaborate asynchronously across time zones.
3. **End-to-End Accountability:** Combining decor, traditional/corporate catering, AV production, transport, and hotel blocks under one Banani coordinator eliminates multi-vendor friction.
4. **Mobile-First Dhaka Performance:** Serving SSR/ISR pages from Vercel's Singapore (`sin1`) edge ensures sub-2.5s loads on Grameenphone/Robi/Banglalink 4G connections.
5. **Local Fintech Roadmap:** Seamless transition from verified bank/office advance receipts (Phase 1) to instant **SSLCommerz, bKash, and Nagad** online advance confirmation (Phase 2).
