# Page-Wise Content Specification: Ontor Event Management

| Field | Value |
| :--- | :--- |
| **Document ID** | `OEM-DOC-35` |
| **Phase** | Phase 5: Content & Marketing |
| **Version** | `1.0.0` |
| **Status** | Approved for Implementation |
| **Owner** | Lead UX Writer & Content Strategist |
| **Last Updated** | 2026-12-22 |
| **Applies To** | All Public Pages (`/` , `/services`, 8 `/services/[slug]`, `/faq`), `/my` Client Portal, Legal Pages |

---

## 1. Global Chrome Copy (`SiteHeader`, `SiteFooter`, `FloatingUI`)

### 1.1 Navigation & Utility Copy

| Slot | English (`en`) | Bengali (`bn`) | Target / Action |
| :--- | :--- | :--- | :--- |
| Top Bar Left | Ontor Event Management Bangladesh | Ontor Event Management Bangladesh | Static brand identifier |
| My Events Link | My events | আমার ইভেন্ট | `/my` |
| Locale Toggle | বাংলা *(when EN active)* | English *(when BN active)* | Toggles `LocaleContext` |
| Nav Links | Home · Events · Design Your Event · Our Services · Gallery · FAQ · Contact | হোম · ইভেন্টসমূহ · ইভেন্ট ডিজাইন · সেবাসমূহ · গ্যালারি · প্রশ্নোত্তর · যোগাযোগ | Anchors & routes |
| Header Primary CTA | Start Planning | পরিকল্পনা শুরু করুন | Opens `EnquiryModal` |
| Sticky Left Tab | Plan your event | ইভেন্ট পরিকল্পনা | Opens `EnquiryModal` |
| Cookie Toast Body | We use local storage to remember your language preference. | আপনার ভাষা পছন্দ সংরক্ষণের জন্য লোকাল স্টোরেজ ব্যবহার করি। | Dismisses on choice |
| Cookie Toast CTAs | No, thanks / Allow | না, ধন্যবাদ / অনুমতি দিন | Sets `ontor-cookie-choice` |
| Footer Summary | Full-service event planning across Dhaka, Cox's Bazar, and the Sundarbans. Design your event online and receive a free, itemised BDT quotation. | ঢাকা, কক্সবাজার ও সুন্দরবনে পরিপূর্ণ ইভেন্ট ম্যানেজমেন্ট সেবা। অনলাইনে পরিকল্পনা করুন এবং বিনামূল্যে বিস্তারিত কোটেশন নিন। | Footer brand column |
| Office & Hours | Banani, Dhaka 1213, Bangladesh · Saturday–Thursday, 9:00 AM–6:00 PM (Friday closed) | বনানী, ঢাকা ১২১৩, বাংলাদেশ · শনিবার–বৃহস্পতিবার, সকাল ৯টা–সন্ধ্যা ৬টা (শুক্রবার বন্ধ) | Footer contact block |

---

## 2. Homepage (`/`) Content Blocks

| Section | Slot | English (`en`) | Bengali (`bn`) | CTA / Interaction |
| :--- | :--- | :--- | :--- | :--- |
| **Hero** | Eyebrow | Your occasion · Your vision · Our expertise | আপনার আয়োজন · আপনার স্বপ্ন · আমাদের দক্ষতা | None |
| **Hero** | `<h1>` | Your Event. We Do It Your Way. | আপনার আয়োজন। আমরা সাজাই আপনার মতো করে। | None |
| **Hero** | Subtitle | Design your perfect event online. Our Dhaka-based team reviews your plan and delivers an itemised BDT quotation with end-to-end execution. | অনলাইনে আপনার স্বপ্নের ইভেন্ট ডিজাইন করুন। আমাদের টিম আপনার পরিকল্পনা পর্যালোচনা করে বিস্তারিত বাজেটসহ সম্পূর্ণ আয়োজন সম্পন্ন করবে। | None |
| **Hero** | Primary / Secondary CTA | Start Designing Your Event / Explore Event Ideas | ইভেন্ট ডিজাইন শুরু করুন / ইভেন্ট আইডিয়া দেখুন | `#planner` / `#events` |
| **Hero Arch** | Tagline & Footprint | You Design. We Deliver. · Weddings · Corporate · Destination Events · Dhaka · Cox's Bazar · Sundarbans | আপনি সাজান। আমরা বাস্তবায়ন করি। · বিয়ে · কর্পোরেট · ডেস্টিনেশন ইভেন্ট · ঢাকা · কক্সবাজার · সুন্দরবন | Visual brand anchor |
| **Notice Strip** | Policy Copy | Venue preferences are not reservations; bookings require team review and an approved advance payment. | ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; টিম রিভিউ এবং অনুমোদিত অগ্রিম পেমেন্টের মাধ্যমে বুকিং নিশ্চিত হয়। | None |
| **`#events`** | Kicker & `<h2>` | Discover your occasion / Every Occasion. Beautifully Planned. | আপনার আয়োজন বেছে নিন / প্রতিটি উপলক্ষ, নিখুঁত পরিকল্পনায়। | 18 occasion cards (`Plan your event →` / `পরিকল্পনা করুন →`) |
| **How It Works** | Kicker & `<h2>` | How It Works / Four Simple Steps to Celebrate | কিভাবে কাজ করে / উদযাপনের চারটি সহজ ধাপ | 01 Design (`ডিজাইন`) → 02 Submit (`সাবমিট`) → 03 Confirm (`নিশ্চিত করুন`) → 04 Celebrate (`উদযাপন করুন`) |
| **`#planner`** | Kicker & `<h2>` | Event Design Studio / You Imagine It. We Bring It to Life. | ইভেন্ট ডিজাইন স্টুডিও / আপনি কল্পনা করুন। আমরা বাস্তবে রূপ দেব। | Form submit: `Send My Plan & Get a Free Quote` / `আমার পরিকল্পনা পাঠিয়ে ফ্রি কোটেশন নিন` |
| **`#why`** | Kicker & `<h2>` | Why Ontor Event Management / You Celebrate. We Handle the Details. | কেন আমাদের বেছে নেবেন / আপনি উদযাপন করুন। বাকি দায়িত্ব আমাদের। | Dual CTAs: `Plan My Event` (`#planner`) & `Get a Free Quote` (`EnquiryModal`); 8 gold-spine benefit cards |
| **`#services`** | Kicker & `<h2>` | Our Services / From the first idea to the final celebration | আমাদের সেবাসমূহ / প্রথম ভাবনা থেকে শেষ উদযাপন পর্যন্ত | 8 service cards (`See details →` / `বিস্তারিত দেখুন →`) |
| **`#gallery`** | Kicker & `<h2>` | Inspiration Gallery / Discover Ideas for Your Next Celebration | ইভেন্ট গ্যালারি / আপনার পরবর্তী আয়োজনের জন্য আইডিয়া খুঁজুন | 8 filter pills; caption: `Photos of our own events.` / `আমাদের নিজস্ব আয়োজনের ছবি।` |
| **`#contact`** | `<h2>` & Copy | Your Perfect Event Starts Here. Share your vision online and receive a free, transparent quotation tailored to your guest count and preferred venue. | আপনার স্বপ্নের ইভেন্ট শুরু হোক এখান থেকেই। আপনার পরিকল্পনা জানান এবং অতিথি সংখ্যা ও ভেন্যু অনুযায়ী বিনামূল্যে স্বচ্ছ কোটেশন পান। | `Get a Free Quote` (`#planner`) / `Send an Enquiry` (`EnquiryModal`) |

---

## 3. Services Hub (`/services`) & 8 Dedicated Service Detail Pages

### 3.1 Services Hub (`/services`)
* **Kicker:** `Our Services` / `আমাদের সেবাসমূহ`
* **`<h1>`:** `Full-Service Event Capabilities` / `আমাদের সম্পূর্ণ ইভেন্ট সেবাসমূহ`
* **Intro:** `Explore our eight core services, each backed by dedicated coordination, clear BDT quotations, and on-day supervision.` / `আমাদের ৮টি মূল সেবা সম্পর্কে জানুন, প্রতিটির সাথে রয়েছে দক্ষ সমন্বয় ও স্বচ্ছ বাজেট।`
* **Bottom Teal CTA Band:** `Need a custom combination?` (`কাস্টম প্যাকেজ প্রয়োজন?`) → `Combine decor, catering, AV, transport, and hotel stays in one itemised quotation.` → CTA: `Get a Free Quote`.

### 3.2 All 8 Service Detail Pages (`/services/[slug]`)

Every page shares the conversion skeleton: Back link (`← All Services`) → `<h1>` + Tagline → Primary Gold CTA `Get a Free Quote` (pre-fills service in `EnquiryModal`) + Secondary `WhatsApp` → Trust Line (`Banani, Dhaka · Free itemised BDT quotation · Dedicated coordinator`) → Description + 4 Deliverables (`What is included` / `এই সেবায় যা থাকছে`) → 3 Expandable FAQs → 3 Cross-Sell Cards (`More ways to celebrate` / `অন্যান্য সেবাসমূহ`).

| Slug | `<h1>` (`en` / `bn`) | Hero Tagline (`en`) | Key Deliverables Summary |
| :--- | :--- | :--- | :--- |
| `event-planning` | Event Planning & Coordination / ইভেন্ট পরিকল্পনা ও সমন্বয় | End-to-end planning and coordination from initial concept to guest farewell. | Concept board & BDT budget · Dhaka venue shortlisting & site visits · Vendor run-of-show · On-site floor manager |
| `wedding-event-management` | Wedding Event Management / বিবাহ ইভেন্ট ম্যানেজমেন্ট | Holud, Mehndi, Akd, Wedding Reception & Walima crafted with grace. | Multi-event stage sets · Entry gates & floral aisles · Traditional menu & live dessert counters · Family coordination & photo crew |
| `corporate-events` | Corporate Event Management / কর্পোরেট ইভেন্ট ম্যানেজমেন্ট | Sharp brand execution for AGMs, launches, award nights & dealer meets. | Branded backdrop, LED & sound · Registration & digital check-in · Executive catering & gala dinners · Corporate video highlight reels |
| `conferences-exhibitions` | Conferences, Seminars & Exhibitions / সম্মেলন, সেমিনার ও প্রদর্শনী | Structured booths, badge check-in, breakout rooms & AV engineering. | Custom & octanorm stalls (ICCB/BCFCC) · Badges & welcome kits · Multi-mic panels & live streaming · Sponsor & refreshment zones |
| `birthday-parties` | Birthday Party Planning / জন্মদিনের পার্টি প্ল্যানিং | Creative themes, balloon arches, custom cakes & joyful activities. | Theme backdrop & organic balloons · Custom cake & dessert tables · Kids games, magician or acoustic music · Family menu & photography |
| `event-decoration` | Event Decoration & Stage Design / ইভেন্ট ডেকোরেশন ও স্টেজ ডিজাইন | Floral architecture, Holud sets, fairy lights & custom stage previews. | Pre-build stage mockup · Fresh & silk florals · Fairy tunnels & chandeliers · Seating, runners & centerpieces |
| `catering` | Event Catering & Hospitality / ইভেন্ট ক্যাটারিং ও আপ্যায়ন | Authentic Bangladeshi feasts, live street-food stalls & corporate buffets. | Kacchi, polao, roast & rezala · Live fuchka, chotpoti, kebab & pitha · Uniformed waitstaff & chafing setup · Veg/diabetic/allergy accommodation |
| `destination-events` | Destination Events: Cox's Bazar & Sundarbans / ডেস্টিনেশন ইভেন্ট: কক্সবাজার ও সুন্দরবন | Beachfront celebrations and chartered Sundarbans ship retreats. | Cox's Bazar & Inani resort blocks · Chartered Sundarbans vessels · Flights, AC coaches & airport transfers · Beachfront sunset stage, BBQ & bonfire |

---

## 4. FAQ Page (`/faq`) Content Specification

* **`<h1>`:** `Frequently Asked Questions` / `সচরাচর জিজ্ঞাসিত প্রশ্ন`
* **Subtitle:** `Everything you need to know about quotations, venue preferences, and bookings.` / `কোটেশন, ভেন্যু পছন্দ ও বুকিং সংক্রান্ত প্রয়োজনীয় তথ্য।`
* **10 Canonical Expandable Q&As (expanding the 6 core items in `MAIN_FAQS` to full production coverage):**
  1. What types of events does Ontor Event Management handle? (`অন্তর ইভেন্ট ম্যানেজমেন্ট কোন ধরনের ইভেন্ট আয়োজন করে?`)
  2. Are quotations free and itemised in BDT? (`কোটেশন কি বিনামূল্যে এবং বিস্তারিত?`)
  3. What factors determine the event price? (`ইভেন্টের খরচ কোন কোন বিষয়ের উপর নির্ভর করে?`)
  4. Does picking a venue in the planner reserve it? (`প্ল্যানারে ভেন্যু নির্বাচন করলেই কি সেটি বুক হয়ে যায়?`)
  5. How far in advance should I submit my plan? (`কতদিন আগে পরিকল্পনা পাঠানো উচিত?`)
  6. Can I bring my own venue or caterer? (`আমি কি নিজস্ব ভেন্যু বা ক্যাটারার ব্যবহার করতে পারবো?`)
  7. Can you arrange guest transportation and hotel rooms? (`অতিথিদের পরিবহন ও হোটেলের ব্যবস্থা কি করা যায়?`)
  8. Do you take online payments right now, and how are offline advances secured? (`বর্তমানে কি অনলাইনে পেমেন্ট নেওয়া হয়?`)
  9. What is your cancellation, rescheduling, and refund policy (30-day rule)? (`বাতিল বা তারিখ পরিবর্তনের নীতিমালা কী?`)
  10. Which cities and destinations do you cover across Bangladesh? (`বাংলাদেশের কোন কোন এলাকায় আপনারা সেবা দেন?`)
* **Bottom Conversion Card (Deep Navy):** `Still have questions?` (`আরও কোনো প্রশ্ন আছে?`) → CTA: `Get a Free Quote` (`EnquiryModal`).

---

## 5. Client Portal (`/my`) Content Specification

| Screen / Element | English (`en`) | Bengali (`bn`) |
| :--- | :--- | :--- |
| Auth Title | My Events Portal | আমার ইভেন্ট পোর্টাল |
| Auth Subtitle | Ontor Event Management · Quotations, menus, RSVPs & vendor applications | অন্তর ইভেন্ট ম্যানেজমেন্ট · কোটেশন, মেনু, অতিথি তালিকা ও ভেন্ডর পোর্টাল |
| Auth Primary CTA | Sign in / Create an account | সাইন ইন করুন / নতুন অ্যাকাউন্ট |
| Empty Events State | No active events yet. Start designing your first occasion to receive a free itemised BDT quotation. | এখনো কোনো সক্রিয় ইভেন্ট নেই। বিনামূল্যে বিস্তারিত কোটেশন পেতে আপনার প্রথম ইভেন্ট ডিজাইন শুরু করুন। |
| Quote Approval Banner | Approving this quotation confirms scope and unlocks advance payment instructions. Venue dates lock only after advance verification. | এই কোটেশন অনুমোদন করলে অগ্রিম পেমেন্টের নির্দেশনা দেখা যাবে। অগ্রিম যাচাইয়ের পর ভেন্যু তারিখ নিশ্চিত হয়। |
| Guest RSVP Share Copy | Share this personalized link via WhatsApp so guests can confirm attendance and dietary notes in 10 seconds. | হোয়াটসঅ্যাপে এই লিংকটি শেয়ার করুন যাতে অতিথিরা সহজেই উপস্থিতি ও খাবারের পছন্দ জানাতে পারেন। |

---

## 6. Legal Pages Content Blueprints (`/privacy-policy`, `/terms`, `/cookie-policy`, `/booking-payment-policy`, `/cancellation-refund-policy`)

All 5 legal pages render inside a focused editorial container (`max-w-3xl bg-white rounded-2xl border border-card-border p-6 md:p-10`) on an Ivory canvas with `Last Updated` badge, bilingual toggle support, table of contents, and a Banani office contact block:

| Route | Mandatory Content Sections |
| :--- | :--- |
| `/privacy-policy` | Data collected (enquiry contact info, event plans, `/my` portal guest RSVP phone/WhatsApp/email/table data, vendor applications); purpose limitation; retention period; WhatsApp/Resend sub-processors; client deletion/access rights; Banani DPO contact (`contact@ontorevents.com`). |
| `/terms` | Scope of service; non-binding nature of online enquiries and venue selections; itemised BDT quotation validity windows; client responsibilities for third-party/BYO venues; intellectual property of stage mockups and event photography; governing law of Bangladesh (Dhaka jurisdiction). |
| `/cookie-policy` | Strictly necessary storage (`ontor-locale` localStorage/cookie, Auth.js session cookie); optional analytics cookies gated behind `ontor-cookie-choice="accepted"`; instructions to revoke consent via footer `Cookie Preferences`. |
| `/booking-payment-policy` | 4-step confirmation workflow; Phase-1 offline advance payment channels (official bank transfer / Banani office receipt; explicit note that no online card payments are charged until Phase-2 SSLCommerz/bKash/Nagad rollout); installment schedule (e.g., 40% advance, 40% T-14 days, 20% pre-event). |
| `/cancellation-refund-policy` | Clear tiered cancellation schedule (e.g., `>=30 days` prior: refundable minus non-refundable third-party venue/vendor deposits; `15–29 days`: 50% credit/partial refund; `<14 days`: non-refundable due to perishable floral/catering commitments); date rescheduling window; force majeure clause. |
