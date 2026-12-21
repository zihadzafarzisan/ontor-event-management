# Content Strategy Document — Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-34` |
| **Phase** | Phase 5 — Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Approved for Production |
| **Owner** | Head of Content & Growth Marketing |
| **Last Updated** | 2026-12-22 |
| **Applies To** | Web Copy (`en` & `bn`), Seasonal Campaigns, Email Newsletters, WhatsApp Broadcasts, Portfolio Case Studies |

---

## 1. Strategic Content Mission

Event planning in Bangladesh is a high-emotion, high-spend decision frequently plagued by opaque pricing, fragmented vendors, and last-minute stress. Ontor Event Management's content strategy converts anxiety into confidence by positioning the brand as **Dhaka's transparent, design-first event partner**:

> **Core Editorial Thesis:** *"Show real Bangladeshi events, explain every step honestly (including how BDT quotes and venue reservations actually work), and invite visitors to configure their vision online in 60 seconds."*

---

## 2. Audience Content Pillars & Bilingual Messaging Matrix

| Pillar | Primary Audience | Core Proof Points | Preferred Format | EN / BN Split |
| :--- | :--- | :--- | :--- | :--- |
| **1. Wedding Craft & Traditions** | Dhaka families & NRB (Non-Resident Bangladeshi) couples | Multi-day continuity (Holud, Mehndi, Akd, Reception, Walima), stage previews before build, traditional kacchi & live fuchka/pitha hospitality | Service page, gallery sets, Reels/Shorts, downloadable checklist | `50% EN / 50% BN` (BN resonates strongly with elders; EN with NRB couples) |
| **2. Corporate Reliability & Protocol** | HR heads, brand managers, procurement leads, NGO/govt ops | Formal itemised BDT quotations & corporate invoices, ICCB/BCFCC booth logistics, LED walls, sound engineering, on-time run-of-show | Corporate & Expo service pages, LinkedIn case studies, PDF capability deck | `85% EN / 15% BN` |
| **3. Radical Pricing & Booking Honesty** | First-time event hosts comparing agencies | Free non-binding itemised BDT quotes, clear non-reservation disclaimer, transparent 30-day cancellation & offline advance verification | Notice strip, FAQ accordions, `/booking-payment-policy`, planner microcopy | `50% EN / 50% BN` |
| **4. Venue & Destination Expertise** | Hosts unsure where to host 80 to 5,000 guests | 22+ Dhaka neighborhoods (Banani, Gulshan, Uttara, Dhanmondi, Bashundhara, Purbachal, Cantonment) + Nov–Mar Cox's Bazar & Sundarbans retreats | Interactive `#planner` venue finder, neighborhood venue guides, map links | `60% EN / 40% BN` |
| **5. Intimate & Cultural Celebrations** | Parents, alumni batches, campus clubs | Home/rooftop birthdays, Milad/Akika/Iftar gatherings, convocations, Pahela Baishakh & Falgun festivals | Occasion tiles, Birthday/Catering service pages, Facebook carousels | `40% EN / 60% BN` |

---

## 3. Bilingual Editorial Voice & Localization Governance

1. **Parallel Authoring, Not Afterthought Translation:** Every core page, occasion hook, service deliverable, and FAQ is authored in paired `LocalizedText` objects (`{ en, bn }`) inside `src/data/site.ts` and the database CMS. No public route may ship with English fallback strings inside Bengali mode.
2. **Respectful Bengali Register (`আপনি`):** Always address hosts using polite **চলিত বাংলা** (`আপনার আয়োজন`, `বিনামূল্যে কোটেশন নিন`). Never mix formal *সাধু ভাষা* with casual slang.
3. **Cultural Precision Over Generic Clichés:**
   * Mention authentic culinary anchors (*kacchi, polao, roast, rezala, firni, live fuchka, chotpoti, winter pitha*).
   * Reference real Dhaka venues (*InterContinental Dhaka, Pan Pacific Sonargaon, Sheraton Dhaka, Radisson Blu, ICCB, BCFCC, Sena Kunja, RAOWA Club*) and seasonal logistics (*Nov–Mar coastal window, rooftop rain contingency, monsoon indoor backups*).
4. **Trust-First Microcopy Standard:**
   * Pair every booking prompt with clarity: *"Free, non-binding enquiry · Itemised BDT quotation"*.
   * Explicitly clarify venue rules: *"Venue preferences are not reservations; bookings require team review and an approved advance payment."*
   * Explicitly clarify offline advance payments in Phase 1 so users never hesitate over unfamiliar online card gateways.

---

## 4. Bangladesh Annual Event & Seasonal Editorial Calendar

Event demand in Dhaka and across Bangladesh follows strong climatic, fiscal, and religious rhythms. Content publishing, gallery hero swaps, and email/WhatsApp campaigns align to this 12-month calendar:

| Season / Months | Peak Demand Drivers | Homepage & Campaign Spotlight | Target Lead Window |
| :--- | :--- | :--- | :--- |
| **Peak Winter Wedding & Destination Season** (`Nov – Feb`) | 60%+ of annual Dhaka weddings (Holud/Walima), Cox's Bazar beach weddings, Sundarbans corporate ships, alumni reunions, winter pitha fests, ICCB trade expos | Hero spotlight on Royal Ivory Wedding Stage & Destination Events; *"Book Nov–Mar Winter Dates"* newsletter; Sundarbans & Cox's Bazar resort guides | Start campaigns in **August–September** (2–4 months lead time) |
| **Spring & Bengali New Year** (`Mar – Apr`) | Pohela Falgun, Pahela Baishakh cultural melas, university convocations, Q1 corporate dealer meets, Pre-Ramadan weddings | Cultural Programmes & Bangladeshi Festivals gallery filter; Campus & Convocation spotlight | Launch in **January–February** |
| **Ramadan & Eid Season** (`Lunar — shifts ~11 days/yr`) | Corporate & family Iftar mahfils, Eid reunions, Post-Eid wedding surge (Shawwal bookings) | Religious & Family Gatherings + Catering spotlight (*Hygienic Corporate Iftar Buffets*); *"Post-Eid Wedding Slots Open"* planner push | Launch **3 weeks pre-Ramadan**; pivot to Post-Eid weddings in final week of Ramadan |
| **Monsoon & Corporate Fiscal Close** (`May – Jul`) | Bangladesh FY close (June 30) AGMs, town halls, product launches, indoor 5-star hotel conferences, monsoon-proof indoor birthdays | Corporate Events & Conferences/Exhibitions spotlight; *"Indoor 5-Star & Convention Hall Venues in Dhaka"* guide | Launch in **April–May** |
| **Autumn & Early-Bird Winter Planning** (`Aug – Oct`) | Durga Puja cultural events, corporate award nights, early-bird wedding venue lock-ins for Nov–Feb | *"Lock Your Winter 2026/27 Venue Early"* planner campaign; Stage Design mockup showcase; Venue Finder directory push | Launch **mid-August** |

---

## 5. Trust-Building Content Architecture

Because Ontor initially operates with **no fake inflated stat counters** and **no unverified stock testimonials**, credibility is earned through verifiable operational signals:

1. **Real Event Photography Proof:** Gallery tiles carry authentic Dhaka neighborhood + guest count subtitles (`Banani · 700 guests`, `ICCB · 1,400 attendees`) and the transparent caption *"Photos of our own events"*.
2. **Pre-Build Mockup Transparency:** Explicitly highlight in Service Detail deliverables (*"Stage design mockup prior to build"*) and `/my` Portal (`Menus & Decor` approval tab).
3. **Physical Dhaka Office Presence:** Consistent display of Banani, Dhaka 1213 address, Saturday–Thursday office hours (9:00 AM–6:00 PM, Friday closed), clickable phone, and WhatsApp in header, modal, and footer.
4. **Structured 4-Step Clarity:** Repeating `01 Design → 02 Submit → 03 Confirm → 04 Celebrate` removes mystery around what happens after clicking submit.
5. **Phase-2 Verified Case Studies & Client Reviews:** Once post-event surveys run through `/my`, publish verified client reviews linked to specific event types and neighborhoods (with client consent).

---

## 6. Newsletter & Lifecycle Email Content Plan

| Email / Trigger | Audience | Frequency / Timing | Core Content & Primary CTA |
| :--- | :--- | :--- | :--- |
| **Double Opt-In Confirmation** | Footer & Modal newsletter subscribers | Immediate | Confirm email subscription (EN/BN matched to signup locale) + Link to `#planner` |
| **Enquiry Receipt & Next Steps** | Planner / Modal submitters | Immediate (`<30s`) | Enquiry Ref ID, captured brief summary, coordinator SLA (within 4 business hours), WhatsApp quick-reply link |
| **Quotation Issued** | Quoted leads | On Admin `Issue Quotation` | Itemised BDT summary, validity expiry date, `Review & Approve in /my Portal` CTA |
| **Quote Expiry Reminder** | Unapproved quotes (`48h` before expiry) | Automated (`T-48h`) | Friendly check-in, option to request line-item edits or extend validity |
| **Seasonal Inspiration Digest** | Opted-in newsletter list | Monthly (1st Saturday, 10 AM BST) | 1 Dhaka/Destination venue highlight, 1 decor/menu trend, seasonal booking tip, CTA to `#planner` |

---

## 7. Content Governance & Review Workflow

* **Single Source of Truth:** Static marketing copy lives in `src/data/site.ts` (Phase 1) and migrates to PostgreSQL CMS tables (`Venue`, `GalleryItem`, `ServiceContent`, `FaqItem`) manageable by `CONTENT_EDITOR` in `/admin` (Phase 2).
* **Quarterly Content Audit:** Every 90 days, the Content Lead audits: (1) venue capacities and Google Maps links, (2) seasonal hero/gallery freshness, (3) FAQ accuracy against current cancellation and payment policies, and (4) Bengali spelling/punctuation parity.
