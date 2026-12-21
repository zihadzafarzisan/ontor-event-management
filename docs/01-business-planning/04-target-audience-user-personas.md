# Target Audience & User Personas — Ontor Event Management

| Metadata | Value |
| --- | --- |
| **Document ID** | `OEM-DOC-04` |
| **Version** | `1.0.0` |
| **Status** | `Approved` |
| **Owner** | Product Owner & UX Lead, Ontor Event Management |
| **Last Updated** | `2026-12-22` |
| **Phase** | Phase 1 — Business Planning & Discovery |

---

## 1. Target Audience Segmentation

Ontor Event Management serves four primary external customer segments across Bangladesh (plus Non-Resident Bangladeshis planning events in Dhaka) and one core internal operational segment:

| Segment | Geography | Typical Guest Count | Typical Budget Range (BDT) | Primary Language Preference | Seasonality |
| --- | --- | --- | --- | --- | --- |
| **Urban Wedding Families & NRBs** | Dhaka (Gulshan, Banani, Dhanmondi, Uttara, Mirpur) + UK/US/EU diaspora | 250 – 1,500+ | ৳ 5,00,000 – ৳ 35,00,000+ | Bilingual (`en` & `bn`—elders often prefer `bn`) | Peak Nov–Mar; post-Eid spikes |
| **Corporate HR, Admin & Procurement** | Motijheel, Gulshan, Banani, Karwan Bazar, Bashundhara, Mohakhali | 50 – 5,000 | ৳ 2,50,000 – ৳ 50,00,000+ | English (`en`) primary | Year-round (Q4 AGM & Q1 dealer meets) |
| **Social & Milestone Hosts (Birthdays / Family)** | Dhaka residential neighborhoods | 40 – 300 | ৳ 45,000 – ৳ 4,00,000 | Bilingual (`en` & `bn`) | Year-round |
| **Destination & Retreat Organizers** | Dhaka-based companies, alumni batches, affluent families traveling to Cox's Bazar / Sundarbans | 40 – 600 | ৳ 6,00,000 – ৳ 40,00,000+ | English (`en`) / Bengali (`bn`) | Strictly peak Nov–Mar |
| **Internal Operations & Admin Staff** | Banani, Dhaka 1213 Office | N/A | Manages all pipelines | English (`en`) UI + Bengali (`bn`) content entry | Sat–Thu, 9:00 AM–6:00 PM BST |

---

## 2. Detailed User Personas

### Persona 1: The Multi-Generational Wedding Family Host ("Farhana & Uncle Kamal")

| Attribute | Profile Details |
| --- | --- |
| **Persona ID** | `PER-01` |
| **Archetype** | Wedding Family Decision-Maker (Bride's older sister + father funding the wedding) |
| **Demographics** | Farhana (31, Senior Banker, Dhanmondi) & Kamal (62, Retired Engineer, prefers `বাংলা` interface); family relatives flying in from London |
| **Devices & Channels** | iPhone / Android mobile during commute; laptop at night; heavy WhatsApp user |
| **Goals** | Coordinate cohesive *Gaye Holud*, *Akd*, and *Reception* for 700 guests; compare venues like Sena Kunja, RAOWA, or Radisson Blu; get one transparent BDT quote for decor, traditional kacchi catering, and out-of-town guest hotel blocks |
| **Pain Points** | Decorators quote vague lump sums and add surprise lighting/flower charges later; hard to explain plans to elders in English-only portals; juggling 5 separate vendors and Excel guest lists |
| **Platform Touchpoints** | Switches site between `en` and `bn`; filters Gallery (`Weddings`, `Stage Decoration`, `Catering`); uses `#planner` with `Accommodation` checked; approves itemised BDT quote and manages 700-guest RSVP/table assignments inside `/my` |
| **Key Success Trigger** | Receiving a clear, itemised BDT quote within 24 hours and showing her father the Bengali breakdown |

---

### Persona 2: Corporate HR / Admin & Procurement Manager ("Tanvir Ahmed")

| Attribute | Profile Details |
| --- | --- |
| **Persona ID** | `PER-02` |
| **Archetype** | Corporate Event Buyer (HR & Admin Lead at a Dhaka pharmaceutical/fintech company) |
| **Demographics** | 36 years old; works in Gulshan-2; reports to CFO & Procurement Committee |
| **Devices & Channels** | Windows desktop at office; corporate email; LinkedIn & Google Search |
| **Goals** | Organize a 1,200-attendee Annual Dealer Meet & Award Night at ICCB or Le Méridien Dhaka with LED walls, registration desks, branded backdrops, and executive buffet catering |
| **Pain Points** | Needs formal itemised quotations and VAT/procurement-compliant documentation to get internal CFO sign-off; unreliable AV vendors causing keynote delays; tight approval timelines |
| **Platform Touchpoints** | Lands via Google search on `/services/corporate-events` or `/services/conferences-exhibitions`; uses `#planner` to shortlist ICCB/hotel ballrooms; submits enquiry with corporate email and BDT budget; downloads itemised quote PDF from `/my` for procurement approval |
| **Key Success Trigger** | Brand-safe deliverables list, formal itemised BDT quotation with clear terms, and predictable run-of-show execution |

---

### Persona 3: The Milestone Birthday & Home Celebration Host ("Nusrat Jahan")

| Attribute | Profile Details |
| --- | --- |
| **Persona ID** | `PER-03` |
| **Archetype** | Busy Parent / Home & Rooftop Event Host |
| **Demographics** | 29 years old; Marketing Manager & mother of a 1-year-old; lives in Uttara / Bashundhara R/A |
| **Devices & Channels** | Smartphone (90% mobile usage); Instagram, Pinterest, Facebook, WhatsApp |
| **Goals** | Host a pastel-themed 1st Birthday for 90 guests on her apartment rooftop (own venue) with organic balloon arches, dessert table styling, kids' magician, live fuchka counter, and photography |
| **Pain Points** | High-end agencies ignore smaller budgets (< ৳ 1.5 Lakh) or require booking a banquet hall; worried whether own apartment rooftop is supported; short 2-week lead time |
| **Platform Touchpoints** | Visits `/services/birthday-parties` and `#gallery` (`Birthday Parties` filter); selects **"I have my own venue"** in `#planner`; sends quick enquiry or taps floating WhatsApp FAB; shares Pinterest reference photos via `/my` files/messages |
| **Key Success Trigger** | Explicit confirmation that BYO home/rooftop venues are welcomed and fast, friendly communication |

---

### Persona 4: The Destination Retreat & Alumni Organizer ("Mahmudul Hasan")

| Attribute | Profile Details |
| --- | --- |
| **Persona ID** | `PER-04` |
| **Archetype** | Corporate Offsite / University Batch Reunion Organizer |
| **Demographics** | 40 years old; Operations Director / BUET-DU Alumni Committee Coordinator |
| **Devices & Channels** | Laptop + WhatsApp committee group |
| **Goals** | Plan a 3-day winter (January) corporate retreat or batch reunion for 120 people in **Cox's Bazar** (Sayeman / Sea Pearl) or a 60-person **Sundarbans chartered river cruise** including AC coaches/flights, beachfront BBQ stage, and meals |
| **Pain Points** | Coordinating Dhaka-to-Cox's Bazar transport, resort room blocks, and beach sound permits separately is a logistical nightmare; unclear peak-season pricing |
| **Platform Touchpoints** | Explores `/services/destination-events`; picks `Destination Events` in `#planner`, filters area to `Cox's Bazar` or `Sundarbans, Khulna`, checks both `Transportation` and `Accommodation`; tracks group guest arrival status inside `/my` |
| **Key Success Trigger** | Bundled resort/vessel + transport + event production quote from one accountable Banani team |

---

### Persona 5: Ontor Operations Coordinator & Admin ("Rafiqul Islam")

| Attribute | Profile Details |
| --- | --- |
| **Persona ID** | `PER-05` |
| **Archetype** | Internal Event Coordinator / Operations Admin |
| **Demographics** | 33 years old; full-time staff at Ontor's Banani, Dhaka office (Sat–Thu, 9 AM–6 PM) |
| **Devices & Channels** | Office desktop monitor + mobile WhatsApp while doing venue site visits |
| **Goals** | Triage incoming web enquiries within 2 hours, verify venue availability, generate accurate itemised BDT quotes in under 15 minutes, track pending advance payments, and update curated venues/gallery photos without asking developers |
| **Pain Points** | Previously copied details manually from WhatsApp into Word/Excel, causing version mix-ups and forgotten follow-ups during the busy Nov–Mar wedding rush |
| **Platform Touchpoints** | Logs into `/admin` via Auth.js RBAC; works the enquiry Kanban/pipeline; builds versioned BDT quotations; uploads bank/office advance payment receipts to mark bookings `Confirmed`; publishes new gallery sets in `en` and `bn` |
| **Key Success Trigger** | Zero lost leads, instant PDF quote generation, and clear visibility into overdue follow-ups and confirmed event dates |

---

## 3. Persona-to-Feature Alignment Matrix

| Key Platform Feature | `PER-01` Wedding | `PER-02` Corporate | `PER-03` Birthday | `PER-04` Destination | `PER-05` Ops Admin |
| --- | :---: | :---: | :---: | :---: | :---: |
| Bilingual Toggle (`en` / `bn`) | Critical | Medium | High | Medium | High (CMS) |
| `#planner` + Curated Venue Search | Critical | Critical | Medium | Critical | N/A |
| "I have my own venue" Fallback | Medium | Low | Critical | Low | High |
| Transport & Accommodation Add-ons | High | Medium | Low | Critical | High |
| Free Itemised BDT Quotation + PDF | Critical | Critical | High | Critical | Critical |
| Client Portal `/my` (Quote Approval & RSVP) | Critical | High | Medium | High | High |
| Admin Dashboard `/admin` (Pipeline & Ledger) | N/A | N/A | N/A | N/A | Critical |
| WhatsApp Floating Action Button | High | Low | Critical | High | Medium |
