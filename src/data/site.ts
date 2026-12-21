import { CURATED_VENUES, type VenueRecord } from "@/data/venues-catalog";

export { CURATED_VENUES, type VenueRecord };

export type Locale = "en" | "bn";

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface OccasionItem {
  id: string;
  category: "social" | "corporate" | "cultural" | "special";
  title: LocalizedText;
  hook: LocalizedText;
  gradient: string;
  serviceSlug?: string;
}

export interface ServiceItem {
  slug: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  tagline: LocalizedText;
  hook: LocalizedText;
  description: LocalizedText;
  gradient: string;
  deliverables: LocalizedText[];
  faqs: { q: LocalizedText; a: LocalizedText }[];
}

export interface VenueItem {
  id: string;
  slug?: string;
  name: string;
  area: string;
  type: string;
  capacityMin?: number;
  capacityMax?: number;
  capacity: string;
  mapUrl: string;
  isPartner?: boolean;
  isActive?: boolean;
}

export interface GalleryItem {
  id: string;
  title: LocalizedText;
  category: string;
  subtitle: LocalizedText;
  gradient: string;
}

export const SITE_BRAND = {
  name: "Ontor Event Management",
  shortName: "Ontor Events",
  legalName: "Ontor Event Management Bangladesh",
  phone: "+880 1700-000000",
  phoneHref: "tel:+8801700000000",
  whatsappHref:
    "https://wa.me/8801700000000?text=Hello%20Ontor%20Event%20Management%2C%20I%20would%20like%20to%20plan%20an%20event.",
  email: "contact@ontorevents.com",
  address: {
    en: "Banani, Dhaka 1213, Bangladesh",
    bn: "বনানী, ঢাকা ১২১৩, বাংলাদেশ",
  },
  hours: {
    en: "Saturday–Thursday, 9:00 AM–6:00 PM (Friday closed)",
    bn: "শনিবার–বৃহস্পতিবার, সকাল ৯টা–সন্ধ্যা ৬টা (শুক্রবার বন্ধ)",
  },
};

export const UI_COPY = {
  noticeBanner: {
    en: "Venue preferences are not reservations; bookings require team review and an approved advance payment.",
    bn: "ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; টিম রিভিউ এবং অনুমোদিত অগ্রিম পেমেন্টের মাধ্যমে বুকিং নিশ্চিত হয়।",
  },
  heroEyebrow: {
    en: "Your occasion · Your vision · Our expertise",
    bn: "আপনার আয়োজন · আপনার স্বপ্ন · আমাদের দক্ষতা",
  },
  heroTitle: {
    en: "Your Event. We Do It Your Way.",
    bn: "আপনার আয়োজন। আমরা সাজাই আপনার মতো করে।",
  },
  heroSubtitle: {
    en: "Design your perfect event online. Our Dhaka-based team reviews your plan and delivers an itemised BDT quotation with end-to-end execution.",
    bn: "অনলাইনে আপনার স্বপ্নের ইভেন্ট ডিজাইন করুন। আমাদের টিম আপনার পরিকল্পনা পর্যালোচনা করে বিস্তারিত বাজেটসহ সম্পূর্ণ আয়োজন সম্পন্ন করবে।",
  },
  heroArchTagline: {
    en: "You Design. We Deliver.",
    bn: "আপনি সাজান। আমরা বাস্তবায়ন করি।",
  },
  ctaStartDesign: {
    en: "Start Designing Your Event",
    bn: "ইভেন্ট ডিজাইন শুরু করুন",
  },
  ctaExploreIdeas: {
    en: "Explore Event Ideas",
    bn: "ইভেন্ট আইডিয়া দেখুন",
  },
  ctaStartPlanning: {
    en: "Start Planning",
    bn: "পরিকল্পনা শুরু করুন",
  },
  ctaGetFreeQuote: {
    en: "Get a Free Quote",
    bn: "বিনামূল্যে কোটেশন নিন",
  },
  ctaSendPlan: {
    en: "Send My Plan & Get a Free Quote",
    bn: "আমার পরিকল্পনা পাঠিয়ে কোটেশন নিন",
  },
  nav: {
    home: { en: "Home", bn: "হোম" },
    events: { en: "Events", bn: "ইভেন্টসমূহ" },
    planner: { en: "Design Your Event", bn: "ইভেন্ট ডিজাইন" },
    services: { en: "Our Services", bn: "সেবাসমূহ" },
    gallery: { en: "Gallery", bn: "গ্যালারি" },
    about: { en: "About", bn: "আমাদের সম্পর্কে" },
    faq: { en: "FAQ", bn: "প্রশ্নোত্তর" },
    contact: { en: "Contact", bn: "যোগাযোগ" },
    myEvents: { en: "My events", bn: "আমার ইভেন্ট" },
  },
};

export const OCCASIONS: OccasionItem[] = [
  {
    id: "weddings",
    category: "social",
    title: { en: "Weddings & Receptions", bn: "বিয়ে ও রিসেপশন" },
    hook: { en: "Holud, Akd, wedding & walima seamlessly orchestrated.", bn: "হলুদ, আকদ, বিয়ে ও ওয়ালিমার পরিপূর্ণ আয়োজন।" },
    gradient: "from-[#1a3552] via-[#10243a] to-[#5e4722]",
    serviceSlug: "wedding-event-management",
  },
  {
    id: "engagements",
    category: "social",
    title: { en: "Engagement Ceremonies", bn: "বাগদান অনুষ্ঠান" },
    hook: { en: "Elegant ring exchanges with custom floral staging.", bn: "নান্দনিক ফ্লোরাল স্টেজসহ বাগদান আয়োজন।" },
    gradient: "from-[#2d4f4d] via-[#176b68] to-[#10243a]",
    serviceSlug: "wedding-event-management",
  },
  {
    id: "birthdays",
    category: "social",
    title: { en: "Birthday Parties", bn: "জন্মদিনের পার্টি" },
    hook: { en: "Themed home, rooftop, or hall celebrations.", bn: "থিমভিত্তিক বাসা, রুফটপ বা হল উদযাপন।" },
    gradient: "from-[#6b4f24] via-[#10243a] to-[#176b68]",
    serviceSlug: "birthday-parties",
  },
  {
    id: "anniversaries",
    category: "social",
    title: { en: "Anniversaries", bn: "বিবাহবার্ষিকী" },
    hook: { en: "Intimate dinners or milestone family soirées.", bn: "পরিবার ও প্রিয়জনদের নিয়ে স্মরণীয় সন্ধ্যা।" },
    gradient: "from-[#10243a] via-[#2c3e50] to-[#7a5d2e]",
  },
  {
    id: "reunions",
    category: "social",
    title: { en: "Reunions", bn: "পুনর্মিলনী" },
    hook: { en: "Batch, alumni, and family gatherings made effortless.", bn: "ব্যাচ, অ্যালামনাই ও পারিবারিক মিলনমেলা।" },
    gradient: "from-[#176b68] via-[#10243a] to-[#26415c]",
  },
  {
    id: "religious",
    category: "social",
    title: { en: "Religious & Family Gatherings", bn: "ধর্মীয় ও পারিবারিক অনুষ্ঠান" },
    hook: { en: "Milad, Akika, Iftar & respectful hospitality.", bn: "মিলাদ, আকিকা, ইফতার ও আন্তরিক আপ্যায়ন।" },
    gradient: "from-[#1b433e] via-[#10243a] to-[#4a3b20]",
  },
  {
    id: "corporate",
    category: "corporate",
    title: { en: "Corporate Events", bn: "কর্পোরেট ইভেন্ট" },
    hook: { en: "AGMs, dealer meets, annual dinners & offsites.", bn: "এজিএম, ডিলার মিট ও বার্ষিক ডিনার।" },
    gradient: "from-[#10243a] via-[#1c3a57] to-[#176b68]",
    serviceSlug: "corporate-events",
  },
  {
    id: "conferences",
    category: "corporate",
    title: { en: "Conferences & Seminars", bn: "সম্মেলন ও সেমিনার" },
    hook: { en: "AV, LED walls, registration & speaker logistics.", bn: "এভি, এলইডি ওয়াল ও রেজিস্ট্রেশন ব্যবস্থাপনা।" },
    gradient: "from-[#0f2b3d] via-[#10243a] to-[#34595e]",
    serviceSlug: "conferences-exhibitions",
  },
  {
    id: "exhibitions",
    category: "corporate",
    title: { en: "Exhibitions & Trade Fairs", bn: "প্রদর্শনী ও ট্রেড ফেয়ার" },
    hook: { en: "Custom stalls, branding & visitor flow.", bn: "কাস্টম স্টল, ব্র্যান্ডিং ও ভিজিটর ব্যবস্থাপনা।" },
    gradient: "from-[#1e3a4c] via-[#176b68] to-[#10243a]",
    serviceSlug: "conferences-exhibitions",
  },
  {
    id: "launches",
    category: "corporate",
    title: { en: "Product Launches", bn: "প্রোডাক্ট লঞ্চ" },
    hook: { en: "High-impact reveals, media desks & live production.", bn: "আকর্ষণীয় উন্মোচন ও মিডিয়া ব্যবস্থাপনা।" },
    gradient: "from-[#10243a] via-[#3a3020] to-[#176b68]",
    serviceSlug: "corporate-events",
  },
  {
    id: "awards",
    category: "corporate",
    title: { en: "Award Ceremonies", bn: "অ্যাওয়ার্ড অনুষ্ঠান" },
    hook: { en: "Gala lighting, stage cues & trophy hospitality.", bn: "গালা লাইটিং, স্টেজ ও অতিথি ব্যবস্থাপনা।" },
    gradient: "from-[#5c4722] via-[#10243a] to-[#1b3650]",
    serviceSlug: "corporate-events",
  },
  {
    id: "government",
    category: "corporate",
    title: { en: "Government & Institutional", bn: "সরকারি ও প্রাতিষ্ঠানিক" },
    hook: { en: "Protocol-ready venues, press & formal catering.", bn: "প্রোটোকলসম্মত ভেন্যু ও আনুষ্ঠানিক আপ্যায়ন।" },
    gradient: "from-[#142c44] via-[#176b68] to-[#0f2133]",
    serviceSlug: "conferences-exhibitions",
  },
  {
    id: "cultural",
    category: "cultural",
    title: { en: "Cultural Programmes", bn: "সাংস্কৃতিক অনুষ্ঠান" },
    hook: { en: "Concerts, stage plays & sound-engineered evenings.", bn: "কনসার্ট, নাটক ও পেশাদার সাউন্ড সিস্টেম।" },
    gradient: "from-[#176b68] via-[#1e3a4f] to-[#594420]",
  },
  {
    id: "campus",
    category: "cultural",
    title: { en: "School, College & University", bn: "স্কুল, কলেজ ও বিশ্ববিদ্যালয়" },
    hook: { en: "Convocations, rag days, fests & science fairs.", bn: "সমাবর্তন, র‍্যাগ ডে ও ক্যাম্পাস ফেস্ট।" },
    gradient: "from-[#1a3f54] via-[#10243a] to-[#176b68]",
  },
  {
    id: "sports",
    category: "cultural",
    title: { en: "Sports Events", bn: "ক্রীড়া প্রতিযোগিতা" },
    hook: { en: "Tournaments, branding gates & prize ceremonies.", bn: "টুর্নামেন্ট, ব্র্যান্ডিং ও পুরস্কার বিতরণী।" },
    gradient: "from-[#134e4a] via-[#10243a] to-[#2b4257]",
  },
  {
    id: "festivals",
    category: "cultural",
    title: { en: "Bangladeshi Festivals", bn: "বাংলাদেশি উৎসব" },
    hook: { en: "Pahela Baishakh, Falgun & seasonal melas.", bn: "পহেলা বৈশাখ, বসন্ত উৎসব ও মৌসুমি মেলা।" },
    gradient: "from-[#7a5420] via-[#176b68] to-[#10243a]",
  },
  {
    id: "destination",
    category: "special",
    title: { en: "Destination Events", bn: "ডেস্টিনেশন ইভেন্ট" },
    hook: { en: "Cox's Bazar beaches & Sundarbans river cruises.", bn: "কক্সবাজার সমুদ্রসৈকত ও সুন্দরবন ট্যুর।" },
    gradient: "from-[#176b68] via-[#0e4d5e] to-[#10243a]",
    serviceSlug: "destination-events",
  },
  {
    id: "custom",
    category: "special",
    title: { en: "Custom Events", bn: "কাস্টম ইভেন্ট" },
    hook: { en: "Tell us your vision and we tailor every detail.", bn: "আপনার ভাবনা জানান, আমরা সাজাব প্রতিটি ধাপ।" },
    gradient: "from-[#10243a] via-[#4a3b20] to-[#176b68]",
    serviceSlug: "event-planning",
  },
];

export const STEPS = [
  {
    number: "01",
    title: { en: "Design", bn: "ডিজাইন" },
    text: {
      en: "Explore event ideas, guest count, preferred venue, and add-ons online.",
      bn: "ইভেন্ট আইডিয়া, অতিথি সংখ্যা, ভেন্যু ও অতিরিক্ত সেবা নির্বাচন করুন।",
    },
  },
  {
    number: "02",
    title: { en: "Submit", bn: "সাবমিট" },
    text: {
      en: "Share your plan for team review and receive an itemised BDT quotation.",
      bn: "টিম রিভিউয়ের জন্য আপনার পরিকল্পনা পাঠান ও বিস্তারিত বাজেট পান।",
    },
  },
  {
    number: "03",
    title: { en: "Confirm", bn: "নিশ্চিত করুন" },
    text: {
      en: "Approve your quotation and complete the agreed advance payment.",
      bn: "কোটেশন অনুমোদন করে নির্ধারিত অগ্রিম পেমেন্ট সম্পন্ন করুন।",
    },
  },
  {
    number: "04",
    title: { en: "Celebrate", bn: "উদযাপন করুন" },
    text: {
      en: "Relax and enjoy your occasion while our crew manages every cue.",
      bn: "আমাদের টিম সব দায়িত্ব সামলাবে; আপনি নিশ্চিন্তে উদযাপন করুন।",
    },
  },
];

export const BENEFITS = [
  {
    title: { en: "Personalized for You", bn: "আপনার জন্য বিশেষভাবে সাজানো" },
    text: { en: "Every layout, stage, and menu adapts to your occasion and culture.", bn: "প্রতিটি স্টেজ, মেনু ও সাজসজ্জা আপনার পছন্দ অনুযায়ী।" },
  },
  {
    title: { en: "Transparent Pricing", bn: "স্বচ্ছ বাজেট" },
    text: { en: "Clear, itemised quotations in Bangladeshi Taka with no hidden fees.", bn: "কোনো গোপন চার্জ ছাড়াই বাংলাদেশি টাকায় বিস্তারিত কোটেশন।" },
  },
  {
    title: { en: "Stress-Free Planning", bn: "চিন্তামুক্ত পরিকল্পনা" },
    text: { en: "One dedicated coordinator manages timelines, vendors, and rehearsals.", bn: "একজন সমন্বয়কারী সব ভেন্ডর ও সময়সূচি পরিচালনা করেন।" },
  },
  {
    title: { en: "Exceptional Catering", bn: "অসাধারণ ক্যাটারিং" },
    text: { en: "Traditional kacchi, polao, live fuchka, corporate buffets & diet notes.", bn: "ঐতিহ্যবাহী কাচ্চি, পোলাও, লাইভ ফুচকা ও কর্পোরেট বুফে।" },
  },
  {
    title: { en: "Professional Coordination", bn: "পেশাদার সমন্বয়" },
    text: { en: "Experienced floor managers keep lighting, sound, and hospitality on time.", bn: "দক্ষ ফ্লোর ম্যানেজাররা সবকিছু সময়মতো সম্পন্ন করেন।" },
  },
  {
    title: { en: "Smart Event Management", bn: "স্মার্ট ইভেন্ট ম্যানেজমেন্ট" },
    text: { en: "Track enquiries, menus, guest RSVPs, and vendor notes from one place.", bn: "কোটেশন, মেনু ও অতিথি তালিকা এক জায়গা থেকেই পরিচালনা।" },
  },
  {
    title: { en: "Everything in One Place", bn: "সব সেবা এক ছাদের নিচে" },
    text: { en: "Decor, catering, photography, transport, and hotel stays bundled smoothly.", bn: "ডেকোরেশন, ক্যাটারিং, ফটোগ্রাফি, পরিবহন ও আবাসন।" },
  },
  {
    title: { en: "Dedicated Support", bn: "সার্বক্ষণিক সহায়তা" },
    text: { en: "Direct phone, WhatsApp, and office support in Banani, Dhaka.", bn: "ফোন, হোয়াটসঅ্যাপ ও ঢাকার বনানী অফিস থেকে সরাসরি সহায়তা।" },
  },
];

export const SERVICES: ServiceItem[] = [
  {
    slug: "event-planning",
    title: { en: "Event Planning & Coordination", bn: "ইভেন্ট পরিকল্পনা ও সমন্বয়" },
    shortTitle: { en: "Event Planning", bn: "ইভেন্ট পরিকল্পনা" },
    tagline: { en: "End-to-end orchestration from initial concept to final guest farewell.", bn: "শুরু থেকে শেষ পর্যন্ত পরিপূর্ণ ইভেন্ট সমন্বয়।" },
    hook: { en: "Timelines, budgeting, vendor liaison & on-day direction.", bn: "টাইমলাইন, বাজেটিং ও ভেন্ডর সমন্বয়।" },
    description: {
      en: "Our planners turn your vision into a structured run-of-show, managing venues, vendors, budgets, and day-of logistics so hosts stay present.",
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
    tagline: { en: "Holud, Mehndi, Akd, Wedding Reception & Walima crafted with grace.", bn: "হলুদ, মেহেদি, আকদ, রিসেপশন ও ওয়ালিমার নান্দনিক আয়োজন।" },
    hook: { en: "Complete wedding production tailored to your family traditions.", bn: "পারিবারিক ঐতিহ্য মেনে পরিপূর্ণ বিয়ের আয়োজন।" },
    description: {
      en: "From intimate Akd ceremonies to grand convention-hall receptions, we handle floral staging, bridal entry concepts, catering, photography, and guest hospitality.",
      bn: "ছোট আকদ থেকে শুরু করে গ্র্যান্ড রিসেপশন—স্টেজ, ফ্লোরাল, ক্যাটারিং ও ফটোগ্রাফির সব দায়িত্ব আমাদের।",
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
        a: { en: "Absolutely. We share mockups before production begins.", bn: "অবশ্যই, কাজ শুরুর আগে ডিজাইন প্রিভিউ শেয়ার করা হয়।" },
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
      en: "We help organizations deliver polished internal and external gatherings with reliable technical crews, crisp branding, and on-time stage direction.",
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
      en: "From academic summits to trade expos at ICCB or hotel ballrooms, we build exhibition stalls, manage attendee flow, and keep sessions running smoothly.",
      bn: "ট্রেড এক্সপো বা সেমিনারের স্টল নির্মাণ থেকে শুরু করে অডিয়েন্স ম্যানেজমেন্ট পর্যন্ত সব কিছু।" ,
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
    tagline: { en: "Creative themes, balloon arches, custom cakes & joyful activities.", bn: "আকর্ষণীয় থিম, ডেকোরেশন ও মজার আয়োজন।" },
    hook: { en: "Home, rooftop, or banquet setups tailored for all ages.", bn: "বাসা, রুফটপ বা হলে সব বয়সের জন্মদিন।" },
    description: {
      en: "Whether it is a child's first birthday or a milestone 50th celebration, we design playful or sophisticated setups with catering and entertainment.",
      bn: "প্রথম জন্মদিন হোক বা পরিবারের বিশেষ উদযাপন—থিম ডেকোরেশন ও ক্যাটারিংয়ে সবকিছু প্রাণবন্ত করি।",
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
        a: { en: "Of course—we will style the dessert table around it.", bn: "অবশ্যই, আমরা আপনার কেক অনুযায়ী টেবিল সাজিয়ে দেব।" },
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
    tagline: { en: "Floral architecture, Holud sets, fairy lights & bespoke stage previews.", bn: "ফ্লোরাল আর্ট, হলুদ সেট ও আধুনিক লাইটিং।" },
    hook: { en: "Hand-crafted stages, drapes, entrances & table centerpieces.", bn: "নিখুঁত স্টেজ, প্রবেশদ্বার ও টেবিল সাজসজ্জা।" },
    description: {
      en: "Our fabrication and floral team turns blank halls and open lawns into warm, photogenic environments matched to your palette and lighting plan.",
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
        a: { en: "Yes, we offer fresh flowers, premium silk florals, or hybrid options.", bn: "হ্যাঁ, তাজা ফুল ও প্রিমিয়াম আর্টিফিশিয়াল—উভয় অপশনই আছে।" },
      },
      {
        q: { en: "Can I share Pinterest or reference photos?", bn: "আমি কি রেফারেন্স ছবি দিতে পারি?" },
        a: { en: "Yes! Attach or describe your inspirations during consultation.", bn: "হ্যাঁ, আলোচনার সময় আপনার পছন্দের ডিজাইন শেয়ার করতে পারেন।" },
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
      en: "Memorable events center around food. We partner with trusted culinary teams for hygienic, generous spreads with uniformed waitstaff and live counters.",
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
        q: { en: "Can we select both buffet and plated service?", bn: "বুফে ও প্লেটেড—উভয় সার্ভিস কি সম্ভব?" },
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
    tagline: { en: "Beachfront celebrations and curated Sundarbans ship retreats.", bn: "সমুদ্রসৈকতে উদযাপন ও সুন্দরবন ক্রুজ ইভেন্ট।" },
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

export const AREAS = [
  "Banani",
  "Gulshan",
  "Baridhara",
  "Uttara",
  "Dhanmondi",
  "Mirpur",
  "Bashundhara R/A",
  "Purbachal",
  "Bailey Road",
  "Shahbagh",
  "Karwan Bazar",
  "Motijheel",
  "Niketon",
  "Mohakhali",
  "Agargaon",
  "Mohammadpur",
  "Wari",
  "Lalmatia",
  "Khilgaon",
  "Cantonment",
  "Keraniganj",
  "Narayanganj",
  "Cox's Bazar",
  "Sundarbans, Khulna",
  "My area is not listed",
];

export const VENUES: VenueItem[] = CURATED_VENUES;

export const GALLERY_CATEGORIES = [
  "All",
  "Weddings",
  "Birthday Parties",
  "Corporate Events",
  "Stage Decoration",
  "Catering",
  "Cultural Events",
  "Special Celebrations",
];

export const GALLERY_ITEMS: GalleryItem[] = [
  { id: "g1", title: { en: "Royal Ivory Wedding Stage", bn: "রয়্যাল আইভরি বিয়ের স্টেজ" }, category: "Weddings", subtitle: { en: "Banani · 700 guests", bn: "বনানী · ৭০০ অতিথি" }, gradient: "from-[#10243a] via-[#2c3f52] to-[#b47c21]" },
  { id: "g2", title: { en: "Marigold Holud Courtyard", bn: "গাঁদা ফুলের হলুদ মঞ্চ" }, category: "Weddings", subtitle: { en: "Gulshan · 350 guests", bn: "গুলশান · ৩৫০ অতিথি" }, gradient: "from-[#b47c21] via-[#7a5219] to-[#10243a]" },
  { id: "g3", title: { en: "Annual Tech Summit Keynote", bn: "বার্ষিক টেক সামিট" }, category: "Corporate Events", subtitle: { en: "ICCB · 1,400 attendees", bn: "আইসিসিবি · ১,৪০০ অংশগ্রহণকারী" }, gradient: "from-[#10243a] via-[#176b68] to-[#0c1d2e]" },
  { id: "g4", title: { en: "Pastel Rooftop 1st Birthday", bn: "রুফটপ প্রথম জন্মদিন" }, category: "Birthday Parties", subtitle: { en: "Dhanmondi · 90 guests", bn: "ধানমন্ডি · ৯০ অতিথি" }, gradient: "from-[#2d6a67] via-[#10243a] to-[#8a6f3a]" },
  { id: "g5", title: { en: "Floral Mirror Reception Aisle", bn: "ফ্লোরাল রিসেপশন আইল" }, category: "Stage Decoration", subtitle: { en: "Cantonment · 900 guests", bn: "ক্যান্টনমেন্ট · ৯০০ অতিথি" }, gradient: "from-[#1f3b57] via-[#10243a] to-[#d4b475]" },
  { id: "g6", title: { en: "Live Kacchi & Dessert Lounge", bn: "লাইভ কাচ্চি ও ডেজার্ট লাউঞ্জ" }, category: "Catering", subtitle: { en: "Bashundhara · 600 guests", bn: "বসুন্ধরা · ৬০০ অতিথি" }, gradient: "from-[#4a3519] via-[#10243a] to-[#176b68]" },
  { id: "g7", title: { en: "Baishakh Cultural Evening", bn: "বৈশাখী সাংস্কৃতিক সন্ধ্যা" }, category: "Cultural Events", subtitle: { en: "Shahbagh · 500 guests", bn: "শাহবাগ · ৫০০ অতিথি" }, gradient: "from-[#176b68] via-[#4a381d] to-[#10243a]" },
  { id: "g8", title: { en: "25th Silver Anniversary Gala", bn: "২৫তম বিবাহবার্ষিকী গালা" }, category: "Special Celebrations", subtitle: { en: "Baridhara · 220 guests", bn: "বারিধারা · ২২০ অতিথি" }, gradient: "from-[#10243a] via-[#34495e] to-[#d4b475]" },
];

export const MAIN_FAQS = [
  {
    q: {
      en: "What types of events does Ontor Event Management handle?",
      bn: "অন্তর ইভেন্ট ম্যানেজমেন্ট কোন ধরনের ইভেন্ট আয়োজন করে?",
    },
    a: {
      en: "We organize 18+ occasion categories including weddings, Holud/Mehndi/Akd & Walima ceremonies, engagements, birthday parties, anniversaries, corporate AGMs, product launches, conferences & exhibitions, campus convocations, cultural festivals, and destination retreats.",
      bn: "আমরা বিয়ে, হলুদ/আকদ ও ওয়ালিমা, বাগদান, জন্মদিন, বিবাহবার্ষিকী, কর্পোরেট এজিএম, প্রোডাক্ট লঞ্চ, সম্মেলন ও প্রদর্শনী, ক্যাম্পাস ফেস্ট এবং ডেস্টিনেশন রিট্রিটসহ ১৮+ ধরনের ইভেন্ট আয়োজন করি।",
    },
  },
  {
    q: {
      en: "Are quotations free and itemised in Bangladeshi Taka (BDT)?",
      bn: "কোটেশন কি বিনামূল্যে এবং বাংলাদেশি টাকায় (BDT) বিস্তারিত দেওয়া হয়?",
    },
    a: {
      en: "Yes. Every enquiry submitted through our Event Design Studio receives a free, non-binding, itemised quotation in Bangladeshi Taka (BDT) breaking down stage/decor, catering, AV, coordination, transport, accommodation, and applicable taxes with zero hidden fees.",
      bn: "হ্যাঁ, প্রতিটি পরিকল্পনার জন্য বাংলাদেশি টাকায় (BDT) বিনামূল্যে বিস্তারিত কোটেশন দেওয়া হয়—যেখানে স্টেজ, ক্যাটারিং, এভি, সমন্বয় ও প্রযোজ্য চার্জ আলাদাভাবে উল্লেখ থাকে।",
    },
  },
  {
    q: {
      en: "What factors determine the total cost of an event?",
      bn: "একটি ইভেন্টের মোট খরচ কোন কোন বিষয়ের ওপর নির্ভর করে?",
    },
    a: {
      en: "Event budgets depend mainly on expected guest count, venue tier (5-star hotel, convention hall, club, or home/rooftop), floral & custom stage fabrication scope, catering menu selection, AV/LED production needs, and seasonal demand (November–March peak season).",
      bn: "ইভেন্টের খরচ মূলত অতিথি সংখ্যা, ভেন্যুর ধরন (৫-তারকা হোটেল, কনভেনশন হল বা বাসা/রুফটপ), ফ্লোরাল ও স্টেজ ডিজাইন, ক্যাটারিং মেনু, এভি/লাইটিং এবং মৌসুমি চাহিদার (নভেম্বর–মার্চ) ওপর নির্ভর করে।",
    },
  },
  {
    q: {
      en: "How does your 4-step booking process work, and does choosing a venue reserve it?",
      bn: "আপনাদের ৪-ধাপের বুকিং প্রক্রিয়া কীভাবে কাজ করে এবং ভেন্যু নির্বাচন করলেই কি বুক হয়ে যায়?",
    },
    a: {
      en: "Our 4 steps are Design → Submit → Confirm → Celebrate. Selecting a venue in the planner indicates preference only and is not a reservation; bookings become confirmed only after our Banani team verifies availability, you approve your itemised BDT quotation in /my, and your advance payment is verified.",
      bn: "আমাদের ৪টি ধাপ হলো ডিজাইন → সাবমিট → নিশ্চিত করুন → উদযাপন। প্ল্যানারে ভেন্যু নির্বাচন কেবল পছন্দ প্রকাশ করে, কোনো চূড়ান্ত বুকিং নয়; টিমের যাচাইকরণ, কোটেশন অনুমোদন এবং অগ্রিম পেমেন্ট নিশ্চিত হওয়ার পরই বুকিং চূড়ান্ত হয়।",
    },
  },
  {
    q: {
      en: "How far in advance should we book our event?",
      bn: "ইভেন্টের কতদিন আগে বুকিং দেওয়া উচিত?",
    },
    a: {
      en: "For weddings, destination events, and peak-season dates (November–March), we recommend contacting us 2 to 6 months ahead. Corporate conferences typically need 3–6 weeks, while home or rooftop birthday celebrations can often be planned in 1–2 weeks.",
      bn: "বিয়ে, ডেস্টিনেশন ইভেন্ট এবং শীতকালীন পিক সিজনের (নভেম্বর–মার্চ) জন্য ২ থেকে ৬ মাস আগে যোগাযোগ করা উত্তম। কর্পোরেট সেমিনারের জন্য ৩–৬ সপ্তাহ এবং ঘরোয়া জন্মদিনের জন্য ১–২ সপ্তাহ আগে জানালে ভালো হয়।",
    },
  },
  {
    q: {
      en: "Can I bring my own venue or external caterer?",
      bn: "আমি কি নিজস্ব ভেন্যু বা বাইরের ক্যাটারার ব্যবহার করতে পারবো?",
    },
    a: {
      en: "Absolutely. Select \"I have my own venue\" in the Event Design Studio if you are hosting at a residence, rooftop, private club, or corporate premises—we tailor stage design, lighting, catering, and full floor coordination around your space.",
      bn: "অবশ্যই। বাসা, রুফটপ, ক্লাব বা অফিস প্রাঙ্গণে আয়োজন করতে চাইলে প্ল্যানারে 'আমার নিজস্ব ভেন্যু আছে' নির্বাচন করুন; আমরা আপনার স্থান অনুযায়ী সম্পূর্ণ সাজসজ্জা ও সমন্বয় করে দেব।",
    },
  },
  {
    q: {
      en: "Can you arrange guest transportation and hotel accommodations?",
      bn: "অতিথিদের পরিবহন ও হোটেল আবাসনের ব্যবস্থা কি আপনারা করেন?",
    },
    a: {
      en: "Yes. Check Transportation and/or Accommodation inside the Event Design Studio so we can include AC coaches, microbuses, bridal cars, airport transfers, and hotel room blocks across Dhaka or Cox's Bazar in your itemised BDT quotation.",
      bn: "হ্যাঁ, ইভেন্ট ডিজাইন স্টুডিওতে পরিবহন ও আবাসন অপশন নির্বাচন করুন; আমরা এসি বাস, মাইক্রোবাস, এয়ারপোর্ট ট্রান্সফার ও হোটেল রুম ব্লক আপনার কোটেশনে যুক্ত করে দেব।",
    },
  },
  {
    q: {
      en: "How do offline advance payments work, and are my payments safe?",
      bn: "অফলাইন অগ্রিম পেমেন্ট কীভাবে কাজ করে এবং পেমেন্ট কি নিরাপদ?",
    },
    a: {
      en: "We never collect card numbers or mobile-wallet PINs on unverified forms. Once you approve your written quotation in /my, you pay the agreed advance via direct bank transfer or at our Banani, Dhaka office and upload your receipt reference in /my for staff verification and an official BDT receipt.",
      bn: "আমরা অনিরাপদ ফর্মে কোনো কার্ড বা পিন সংগ্রহ করি না। /my পোর্টালে কোটেশন অনুমোদনের পর ব্যাংক ট্রান্সফার বা আমাদের বনানী অফিসে অগ্রিম পরিশোধ করে রসিদ রেফারেন্স আপলোড করলে আমাদের টিম যাচাই করে আনুষ্ঠানিক রসিদ প্রদান করে।",
    },
  },
  {
    q: {
      en: "What is your 30-day cancellation, rescheduling, and refund policy?",
      bn: "আপনাদের ৩০ দিনের বাতিলকরণ, তারিখ পরিবর্তন ও রিফান্ড নীতি কী?",
    },
    a: {
      en: "Written cancellations 30+ days before the event qualify for a 75% refund of paid Ontor service fees (or 100% credit toward one complimentary date change within 6 months), less non-recoverable third-party venue deposits. Tiered refunds apply for 15–29 days (50%) and 7–14 days (20%), with Force Majeure postponement protection—see our Cancellation Policy page for full terms.",
      bn: "ইভেন্টের ৩০+ দিন আগে লিখিতভাবে বাতিল করলে অন্তর সার্ভিস ফির ৭৫% রিফান্ড অথবা ৬ মাসের মধ্যে বিনামূল্যে ১ বার তারিখ পরিবর্তনের ১০০% ক্রেডিট পাওয়া যায় (তৃতীয় পক্ষের অফেরতযোগ্য ডিপোজিট বাদে)। ১৫–২৯ দিনে ৫০% এবং ৭–১৪ দিনে ২০% রিফান্ড প্রযোজ্য; বিস্তারিত আমাদের বাতিল ও রিফান্ড নীতি পাতায় দেখুন।",
    },
  },
  {
    q: {
      en: "Which areas do you cover across Dhaka, Cox's Bazar, and the Sundarbans?",
      bn: "ঢাকা, কক্সবাজার ও সুন্দরবনের কোন কোন এলাকায় আপনারা সেবা দেন?",
    },
    a: {
      en: "We serve 22+ neighborhoods across Dhaka (including Banani, Gulshan, Baridhara, Uttara, Dhanmondi, Mirpur, Bashundhara R/A, Purbachal, Shahbagh, Cantonment, and Narayanganj) with 48 curated venues, plus full destination production in Cox's Bazar beach resorts and chartered Sundarbans river cruise vessels.",
      bn: "আমরা ঢাকার ২২+ এলাকায় (বনানী, গুলশান, বারিধারা, উত্তরা, ধানমন্ডি, মিরপুর, বসুন্ধরা, পূর্বাচল, শাহবাগ, ক্যান্টনমেন্ট ও নারায়ণগঞ্জ) ৪৮টি কিউরেটেড ভেন্যুসহ কক্সবাজারের বিচ রিসোর্ট এবং সুন্দরবনের চার্টার্ড ক্রুজ জাহাজে সম্পূর্ণ ইভেন্ট পরিচালনা করি।",
    },
  },
];
