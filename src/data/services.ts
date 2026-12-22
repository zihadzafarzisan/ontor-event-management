import type { ServiceItem } from "./types";

export const SERVICES: ServiceItem[] = [
  {
    slug: "event-planning",
    title: { en: "Event Planning & Coordination", bn: "ইভেন্ট পরিকল্পনা ও সমন্বয়" },
    shortTitle: { en: "Event Planning", bn: "ইভেন্ট পরিকল্পনা" },
    tagline: { en: "Full coordination from initial budget and venue checks to event-day teardown.", bn: "শুরু থেকে শেষ পর্যন্ত পরিপূর্ণ ইভেন্ট সমন্বয়।" },
    hook: { en: "Timelines, budgeting, vendor liaison & on-day direction.", bn: "টাইমলাইন, বাজেটিং ও ভেন্ডর সমন্বয়।" },
    description: {
      en: "Our planners turn your brief into a run-of-show, handling venue checks, vendor schedules, budgets, and on-site logistics.",
      bn: "আমাদের পরিকল্পনাকারীরা ভেন্যু, ভেন্ডর, বাজেট ও ইভেন্টের দিনের সব ব্যবস্থাপনা পরিচালনা করেন।",
    },
    gradient: "from-[#10243a] to-[#176b68]",
    deliverables: [
      { en: "Custom concept board & BDT budget breakdown", bn: "কাস্টম কনসেপ্ট ও বিস্তারিত বাজেট" },
      { en: "Venue shortlisting & site visits across Dhaka", bn: "ঢাকার ভেতরে ভেন্যু বাছাই ও পরিদর্শন" },
      { en: "Full vendor scheduling & run-of-show management", bn: "ভেন্ডর শিডিউল ও রান-অব-শো পরিচালনা" },
      { en: "On-site floor manager & hospitality desk", bn: "অন-সাইট ফ্লোর ম্যানেজার ও সহায়তা ডেস্ক" },
    ],
    faqs: [
      {
        q: { en: "How far in advance should we book?", bn: "কতদিন আগে বুকিং দেওয়া উচিত?" },
        a: { en: "For weddings and peak-season events (Nov–Mar), 2–6 months is recommended.", bn: "বিয়ে ও শীতকালীন মৌসুমের জন্য ২–৬ মাস আগে যোগাযোগ করা ভালো।" },
      },
      {
        q: { en: "Can we use our own venue?", bn: "আমরা কি নিজস্ব ভেন্যু ব্যবহার করতে পারবো?" },
        a: { en: "Yes. We routinely plan and decorate at client-provided homes, rooftops, and clubs.", bn: "হ্যাঁ, আপনার পছন্দের বাসা, রুফটপ বা ক্লাবে আমরা আয়োজন করে থাকি।" },
      },
      {
        q: { en: "Is the initial quotation free?", bn: "প্রাথমিক কোটেশন কি বিনামূল্যে?" },
        a: { en: "Yes, every enquiry receives a free, non-binding itemised BDT quotation.", bn: "হ্যাঁ, প্রতিটি অনুসন্ধানে বিনামূল্যে বিস্তারিত কোটেশন দেওয়া হয়।" },
      },
    ],
  },
  {
    slug: "wedding-event-management",
    title: { en: "Wedding Event Management", bn: "বিবাহ ইভেন্ট ম্যানেজমেন্ট" },
    shortTitle: { en: "Weddings", bn: "বিবাহ আয়োজন" },
    tagline: { en: "Holud, Mehndi, Akd, wedding reception, and Walima production.", bn: "হলুদ, মেহেদি, আকদ, রিসেপশন ও ওয়ালিমার নান্দনিক আয়োজন।" },
    hook: { en: "Full wedding planning, decor, and catering for your family traditions.", bn: "পারিবারিক ঐতিহ্য মেনে পরিপূর্ণ বিয়ের আয়োজন।" },
    description: {
      en: "From intimate Akd ceremonies to grand convention-hall receptions, we handle floral staging, bridal entry concepts, catering, photography, and guest hospitality.",
      bn: "ছোট আকদ থেকে বড় রিসেপশন, স্টেজ, ফ্লোরাল, ক্যাটারিং ও ফটোগ্রাফির সব দায়িত্ব আমাদের।",
    },
    gradient: "from-[#5c4722] to-[#10243a]",
    deliverables: [
      { en: "Custom Holud, Akd, Reception & Walima stage sets", bn: "হলুদ, আকদ ও রিসেপশনের কাস্টম স্টেজ" },
      { en: "Entry gates, fairy-light tunnels & floral aisles", bn: "এন্ট্রি গেট, লাইটিং ও ফ্লোরাল সাজ" },
      { en: "Traditional wedding menu & live dessert counters", bn: "বিয়ের ঐতিহ্যবাহী মেনু ও লাইভ কাউন্টার" },
      { en: "Bridal/family coordination & photography crew", bn: "পরিবার সমন্বয় ও ফটোগ্রাফি টিম" },
    ],
    faqs: [
      {
        q: { en: "Do you handle multi-day wedding packages?", bn: "আপনারা কি একাধিক দিনের বিয়ের আয়োজন করেন?" },
        a: { en: "Yes, we design cohesive themes spanning Holud, Akd, Reception, and Walima.", bn: "হ্যাঁ, হলুদ থেকে ওয়ালিমা পর্যন্ত সব অনুষ্ঠানের সমন্বিত আয়োজন করি।" },
      },
      {
        q: { en: "Can we customize the stage colors and flowers?", bn: "স্টেজের রঙ ও ফুল কি পছন্দমতো বদলানো যাবে?" },
        a: { en: "Yes. We share stage and floral mockups before production begins.", bn: "অবশ্যই, কাজ শুরুর আগে ডিজাইন প্রিভিউ শেয়ার করা হয়।" },
      },
      {
        q: { en: "Do you coordinate out-of-town guest stays?", bn: "বাইরের অতিথিদের আবাসন ব্যবস্থা কি করেন?" },
        a: { en: "Yes, add Accommodation and Transportation in the planner for hotel & transport quotes.", bn: "হ্যাঁ, প্ল্যানারে আবাসন ও পরিবহন নির্বাচন করলে আমরা ব্যবস্থা করি।" },
      },
    ],
  },
  {
    slug: "corporate-events",
    title: { en: "Corporate Event Management", bn: "কর্পোরেট ইভেন্ট ম্যানেজমেন্ট" },
    shortTitle: { en: "Corporate Events", bn: "কর্পোরেট ইভেন্ট" },
    tagline: { en: "Sharp brand execution for AGMs, launches, award nights & dealer meets.", bn: "এজিএম, প্রোডাক্ট লঞ্চ, অ্যাওয়ার্ড নাইট ও ডিলার মিট।" },
    hook: { en: "Brand-safe stage design, AV production & executive hospitality.", bn: "ব্র্যান্ডসম্মত স্টেজ, এভি ও আতিথেয়তা।" },
    description: {
      en: "We run internal and public corporate events with dedicated AV crews, branded staging, and on-schedule show calling.",
      bn: "নির্ভরযোগ্য টেকনিক্যাল টিম ও সময়ানুবর্তিতার মাধ্যমে কর্পোরেট অনুষ্ঠান সফল করে তুলি।",
    },
    gradient: "from-[#10243a] to-[#1e3f5a]",
    deliverables: [
      { en: "Branded backdrop, podium, LED screens & sound", bn: "ব্র্যান্ডেড ব্যাকড্রপ, এলইডি স্ক্রিন ও সাউন্ড" },
      { en: "Registration desks, lanyards & digital check-in", bn: "রেজিস্ট্রেশন ডেস্ক ও ডিজিটাল চেক-ইন" },
      { en: "Executive catering, tea breaks & gala dinners", bn: "এক্সিকিউটিভ ক্যাটারিং ও গালা ডিনার" },
      { en: "Corporate videography & highlight reels", bn: "কর্পোরেট ভিডিওগ্রাফি ও হাইলাইট রিল" },
    ],
    faqs: [
      {
        q: { en: "Can you issue formal corporate invoices?", bn: "আনুষ্ঠানিক কর্পোরেট ইনভয়েস কি পাওয়া যায়?" },
        a: { en: "Yes, formal itemised quotations and invoices are provided for procurement review.", bn: "হ্যাঁ, প্রকিউরমেন্টের জন্য আনুষ্ঠানিক ইনভয়েস ও কোটেশন দেওয়া হয়।" },
      },
      {
        q: { en: "Do you supply LED walls and microphones?", bn: "এলইডি ওয়াল ও সাউন্ড সিস্টেম কি আপনারা দেন?" },
        a: { en: "Yes, full AV, lighting trusses, and sound engineering are available.", bn: "হ্যাঁ, সম্পূর্ণ এভি, লাইটিং ও সাউন্ড সিস্টেম সরবরাহ করা হয়।" },
      },
      {
        q: { en: "Can you manage nationwide dealer meets?", bn: "সারা দেশের ডিলার মিট কি আয়োজন করা সম্ভব?" },
        a: { en: "Yes, we operate in Dhaka and major regional hubs including Cox's Bazar and Khulna.", bn: "হ্যাঁ, ঢাকা ছাড়াও কক্সবাজার ও খুলনাসহ অন্যান্য শহরে আয়োজন করি।" },
      },
    ],
  },
  {
    slug: "conferences-exhibitions",
    title: { en: "Conferences, Seminars & Exhibitions", bn: "সম্মেলন, সেমিনার ও প্রদর্শনী" },
    shortTitle: { en: "Conferences & Expos", bn: "সম্মেলন ও এক্সপো" },
    tagline: { en: "Structured booths, badge check-in, breakout rooms & AV engineering.", bn: "স্টল, ব্যাজ চেক-ইন ও পেশাদার এভি ব্যবস্থাপনা।" },
    hook: { en: "Stall fabrication, registration & multi-track scheduling.", bn: "স্টল নির্মাণ ও রেজিস্ট্রেশন পরিচালনা।" },
    description: {
      en: "For academic summits and trade expos at ICCB or hotel ballrooms, we build exhibition stalls, run badge check-in, and keep sessions on schedule.",
      bn: "ট্রেড এক্সপো বা সেমিনারের স্টল নির্মাণ থেকে শুরু করে অডিয়েন্স ম্যানেজমেন্ট পর্যন্ত সব কিছু।",
    },
    gradient: "from-[#176b68] to-[#10243a]",
    deliverables: [
      { en: "Custom & octanorm exhibition stall fabrication", bn: "কাস্টম ও অক্টানর্ম স্টল নির্মাণ" },
      { en: "Attendee registration, badges & welcome kits", bn: "রেজিস্ট্রেশন, ব্যাজ ও ওয়েলকাম কিট" },
      { en: "Multi-mic panels, recording & live streaming", bn: "প্যানেল মাইক, রেকর্ডিং ও লাইভ স্ট্রিমিং" },
      { en: "Refreshment lounges & sponsor branding zones", bn: "রিফ্রেশমেন্ট জোন ও স্পনসর ব্র্যান্ডিং" },
    ],
    faqs: [
      {
        q: { en: "Do you handle ICCB and BCFCC booth logistics?", bn: "আইসিসিবি বা বিসিএফসিসি-তে স্টল ব্যবস্থাপনা করেন?" },
        a: { en: "Yes, our team coordinates venue permits, power drops, and overnight setup.", bn: "হ্যাঁ, পারমিট ও সেটআপের পুরো কাজ আমাদের টিম করে।" },
      },
      {
        q: { en: "Can we include live streaming?", bn: "লাইভ স্ট্রিমিং কি যুক্ত করা যাবে?" },
        a: { en: "Yes, multi-camera streaming setup can be included in your quotation.", bn: "হ্যাঁ, মাল্টি-ক্যামেরা লাইভ স্ট্রিমিং সুবিধা যুক্ত করা যায়।" },
      },
      {
        q: { en: "What is the minimum attendee size?", bn: "সর্বনিম্ন কতজনের সেমিনার আয়োজন করেন?" },
        a: { en: "We support intimate 30-person roundtables up to 5,000+ attendee expos.", bn: "৩০ জনের রাউন্ডটেবিল থেকে ৫,০০০+ অংশগ্রহণকারীর এক্সপো পর্যন্ত।" },
      },
    ],
  },
  {
    slug: "birthday-parties",
    title: { en: "Birthday Party Planning", bn: "জন্মদিনের পার্টি প্ল্যানিং" },
    shortTitle: { en: "Birthday Parties", bn: "জন্মদিন" },
    tagline: { en: "Custom themes, balloon arches, cakes, and activities for all ages.", bn: "আকর্ষণীয় থিম, ডেকোরেশন ও মজার আয়োজন।" },
    hook: { en: "Home, rooftop, and banquet hall setups for kids and adults.", bn: "বাসা, রুফটপ বা হলে সব বয়সের জন্মদিন।" },
    description: {
      en: "For a child's first birthday or a 50th milestone dinner, we handle themed decor, catering, photography, and entertainment.",
      bn: "প্রথম জন্মদিন হোক বা পরিবারের বিশেষ উদযাপন, থিম ডেকোরেশন ও ক্যাটারিংয়ে পুরো আয়োজন আমরা সাজিয়ে দিই।",
    },
    gradient: "from-[#6e5225] to-[#176b68]",
    deliverables: [
      { en: "Custom theme backdrop & organic balloon garlands", bn: "থিম ব্যাকড্রপ ও বেলুন গার্ল্যান্ড" },
      { en: "Custom cake coordination & dessert tables", bn: "কাস্টম কেক ও ডেজার্ট টেবিল" },
      { en: "Kids games, magician, mascot or acoustic music", bn: "গেমস, ম্যাজিশিয়ান ও লাইভ মিউজিক" },
      { en: "Family-friendly menu & photography coverage", bn: "সুস্বাদু মেনু ও ফটোগ্রাফি কভারেজ" },
    ],
    faqs: [
      {
        q: { en: "Do you decorate apartment rooftops or living rooms?", bn: "বাসার ড্রইংরুম বা রুফটপে কি ডেকোরেশন করেন?" },
        a: { en: "Yes, we offer compact home-friendly packages as well as full hall setups.", bn: "হ্যাঁ, বাসা ও রুফটপের জন্য ছোট এবং বড় উভয় সেটআপই আছে।" },
      },
      {
        q: { en: "Can we bring our own cake?", bn: "আমরা কি নিজেদের কেক আনতে পারবো?" },
        a: { en: "Yes. We will style the dessert table around your cake.", bn: "অবশ্যই, আমরা আপনার কেক অনুযায়ী টেবিল সাজিয়ে দেব।" },
      },
      {
        q: { en: "How much notice do you need for a birthday?", bn: "জন্মদিনের জন্য কতদিন আগে জানাতে হবে?" },
        a: { en: "1–2 weeks is usually ideal for custom backdrops.", bn: "কাস্টম থিমের জন্য ১–২ সপ্তাহ আগে জানানো ভালো।" },
      },
    ],
  },
  {
    slug: "event-decoration",
    title: { en: "Event Decoration & Stage Design", bn: "ইভেন্ট ডেকোরেশন ও স্টেজ ডিজাইন" },
    shortTitle: { en: "Stage & Decor", bn: "স্টেজ ও ডেকোর" },
    tagline: { en: "Floral staging, Holud sets, ambient lighting, and pre-build stage mockups.", bn: "ফ্লোরাল আর্ট, হলুদ সেট ও আধুনিক লাইটিং।" },
    hook: { en: "Custom stages, drapes, entry gates, and table centerpieces.", bn: "নিখুঁত স্টেজ, প্রবেশদ্বার ও টেবিল সাজসজ্জা।" },
    description: {
      en: "Our fabrication and floral crew dresses convention halls, rooftops, and lawns to match your color palette and lighting plan.",
      bn: "আমাদের ডিজাইন ও ফ্লোরাল টিম যেকোনো ভেন্যুকে নান্দনিক ও ফটোজেনিক রূপ দেয়।",
    },
    gradient: "from-[#1a3552] to-[#7a5c2c]",
    deliverables: [
      { en: "Stage design mockup prior to build", bn: "কাজের আগে স্টেজ ডিজাইন মকআপ" },
      { en: "Fresh & premium artificial floral arrangements", bn: "তাজা ও প্রিমিয়াম ফুলের সাজ" },
      { en: "Warm ambient lighting, fairy tunnels & chandeliers", bn: "লাইটিং, ফেয়ারি টানেল ও ঝাড়বাতি" },
      { en: "Guest seating, table runners & centerpiece styling", bn: "সিটিং ও টেবিল সেন্টারপিস সাজসজ্জা" },
    ],
    faqs: [
      {
        q: { en: "Do you work with fresh flowers?", bn: "আপনারা কি তাজা ফুল দিয়ে সাজান?" },
        a: { en: "Yes, we offer fresh flowers, premium silk florals, or hybrid options.", bn: "হ্যাঁ, তাজা ফুল ও প্রিমিয়াম আর্টিফিশিয়াল, উভয় অপশনই আছে।" },
      },
      {
        q: { en: "Can I share Pinterest or reference photos?", bn: "আমি কি রেফারেন্স ছবি দিতে পারি?" },
        a: { en: "Yes. Share your reference photos or links during consultation.", bn: "হ্যাঁ, আলোচনার সময় আপনার পছন্দের ডিজাইন শেয়ার করতে পারেন।" },
      },
      {
        q: { en: "Do you also handle venue teardown?", bn: "ইভেন্ট শেষে খোলা ও পরিষ্কার করার দায়িত্ব কার?" },
        a: { en: "Yes, setup and teardown are included in our scope.", bn: "সেটআপ ও টিয়ারডাউন দুটোই আমাদের কাজের অংশ।" },
      },
    ],
  },
  {
    slug: "catering",
    title: { en: "Event Catering & Hospitality", bn: "ইভেন্ট ক্যাটারিং ও আপ্যায়ন" },
    shortTitle: { en: "Catering", bn: "ক্যাটারিং" },
    tagline: { en: "Authentic Bangladeshi feasts, live street-food stalls & corporate buffets.", bn: "ঐতিহ্যবাহী কাচ্চি, লাইভ ফুচকা ও কর্পোরেট বুফে।" },
    hook: { en: "Kacchi, polao, roast, firni, pitha & allergy-aware menus.", bn: "কাচ্চি, পোলাও, ফিরনি, পিঠা ও বিশেষ মেনু।" },
    description: {
      en: "We work with vetted culinary teams to serve hygienic spreads with uniformed waitstaff and live counters.",
      bn: "স্বাস্থ্যসম্মত ও সুস্বাদু খাবার এবং দক্ষ পরিবেশন টিমের মাধ্যমে অতিথিদের মন জয় করুন।",
    },
    gradient: "from-[#4e3d21] to-[#10243a]",
    deliverables: [
      { en: "Traditional kacchi, polao, roast & rezala menus", bn: "কাচ্চি, পোলাও, রোস্ট ও রেজালা মেনু" },
      { en: "Live fuchka, chotpoti, kebab & pitha stations", bn: "লাইভ ফুচকা, চটপটি, কাবাব ও পিঠা কাউন্টার" },
      { en: "Uniformed service staff & buffet chafing setups", bn: "ইউনিফর্মড সার্ভিস স্টাফ ও বুফে সেটআপ" },
      { en: "Vegetarian, diabetic & allergy notes accommodated", bn: "নিরামিষ ও অ্যালার্জি-সচেতন মেনু ব্যবস্থা" },
    ],
    faqs: [
      {
        q: { en: "Is menu tasting available?", bn: "মেনু টেস্টিংয়ের সুবিধা আছে কি?" },
        a: { en: "Yes, tasting sessions can be arranged for large bookings upon approval.", bn: "বড় আয়োজনের ক্ষেত্রে পূর্বানুমোদনের ভিত্তিতে টেস্টিংয়ের ব্যবস্থা করা হয়।" },
      },
      {
        q: { en: "Can we select both buffet and plated service?", bn: "বুফে ও প্লেটেড, উভয় সার্ভিস কি সম্ভব?" },
        a: { en: "Yes, we support table-served traditional meals and buffet formats.", bn: "হ্যাঁ, টেবিল সার্ভিস ও বুফে দুটোই আয়োজন করা যায়।" },
      },
      {
        q: { en: "Do you handle corporate lunch boxes?", bn: "কর্পোরেট লাঞ্চ বক্স কি সরবরাহ করেন?" },
        a: { en: "Yes, for seminars, workshops, and training sessions.", bn: "হ্যাঁ, সেমিনার ও ওয়ার্কশপের জন্য লাঞ্চ বক্স দেওয়া হয়।" },
      },
    ],
  },
  {
    slug: "destination-events",
    title: { en: "Destination Events: Cox's Bazar & Sundarbans", bn: "ডেস্টিনেশন ইভেন্ট: কক্সবাজার ও সুন্দরবন" },
    shortTitle: { en: "Destination Events", bn: "ডেস্টিনেশন ইভেন্ট" },
    tagline: { en: "Beachfront events in Cox's Bazar and chartered Sundarbans ship retreats.", bn: "সমুদ্রসৈকতে উদযাপন ও সুন্দরবন ক্রুজ ইভেন্ট।" },
    hook: { en: "Nov–Mar peak season planning with travel & hotel blocks.", bn: "নভেম্বর–মার্চ মৌসুমে হোটেল ও পরিবহনসহ আয়োজন।" },
    description: {
      en: "Take your wedding, reunion, or corporate offsite beyond Dhaka. We arrange beach resort blocks, river vessels, logistics, and full on-location production.",
      bn: "ঢাকার বাইরে কক্সবাজার বা সুন্দরবনে বিয়ে, পুনর্মিলনী বা কর্পোরেট রিট্রিটের পরিপূর্ণ আয়োজন।",
    },
    gradient: "from-[#176b68] via-[#134c5e] to-[#10243a]",
    deliverables: [
      { en: "Resort block bookings in Cox's Bazar & Inani", bn: "কক্সবাজার ও ইনানীতে রিসোর্ট বুকিং" },
      { en: "Private vessel coordination for Sundarbans retreats", bn: "সুন্দরবন ট্যুরের জন্য জাহাজ সমন্বয়" },
      { en: "Group flight, coach & airport transfer logistics", bn: "ফ্লাইট, বাস ও এয়ারপোর্ট ট্রান্সফার" },
      { en: "Beachfront sunset stage, BBQ nights & bonfire", bn: "বিচ স্টেজ, বারবিকিউ নাইট ও ক্যাম্পফায়ার" },
    ],
    faqs: [
      {
        q: { en: "When is the best season for destination events?", bn: "ডেস্টিনেশন ইভেন্টের সেরা সময় কখন?" },
        a: { en: "November through March offers the best coastal weather in Bangladesh.", bn: "নভেম্বর থেকে মার্চ পর্যন্ত আবহাওয়া সবচেয়ে উপযোগী।" },
      },
      {
        q: { en: "Do you handle guest transportation from Dhaka?", bn: "ঢাকা থেকে অতিথিদের যাতায়াত ব্যবস্থা কি করেন?" },
        a: { en: "Yes, AC coaches, microbuses, and flight coordination can be added.", bn: "হ্যাঁ, এসি বাস, মাইক্রোবাস ও ফ্লাইট সমন্বয় করা হয়।" },
      },
      {
        q: { en: "Can companies run offsites in the Sundarbans?", bn: "সুন্দরবনে কর্পোরেট রিট্রিট করা সম্ভব?" },
        a: { en: "Yes, we arrange chartered tourist ships with full catering and AV.", bn: "হ্যাঁ, সম্পূর্ণ ক্যাটারিংসহ ট্যুরিস্ট শিপের ব্যবস্থা করা হয়।" },
      },
    ],
  },
];
