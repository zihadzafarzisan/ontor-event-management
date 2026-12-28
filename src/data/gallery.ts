import type { GalleryItem } from "./types";

export interface GalleryPhotoItem extends GalleryItem {
  image: string;
  alt: {
    en: string;
    bn: string;
  };
}

export const ONTOR_EVENT_PHOTOS = {
  heroDhakaWedding: "/ontor-events/hero-dhaka-wedding.jpg",
  holudCelebration: "/ontor-events/holud-celebration.jpg",
  birthdayParty: "/ontor-events/birthday-party.jpg",
  houseParty: "/ontor-events/house-party.jpg",
  corporateSummit: "/ontor-events/corporate-summit.jpg",
  coxsBazarWedding: "/ontor-events/coxs-bazar-wedding.jpg",
  sundarbansRetreat: "/ontor-events/sundarbans-retreat.jpg",
  cateringFeast: "/ontor-events/catering-feast.jpg",
  stageLighting: "/ontor-events/stage-lighting.jpg",
  footerCelebration: "/ontor-events/footer-celebration.jpg",
} as const;

export const GALLERY_CATEGORIES = [
  "All",
  "Weddings",
  "Birthday Parties",
  "House Parties",
  "Corporate Events",
  "Destinations",
  "Catering",
];

export const GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: "g1",
    title: {
      en: "Royal Ivory Wedding Stage",
      bn: "রয়্যাল আইভরি বিয়ের স্টেজ",
    },
    category: "Weddings",
    subtitle: {
      en: "Banani · 700 guests",
      bn: "বনানী · ৭০০ অতিথি",
    },
    gradient: "from-[#27221A] via-[#513d24] to-[#D2942D]",
    image: ONTOR_EVENT_PHOTOS.heroDhakaWedding,
    alt: {
      en: "Dhaka wedding reception stage with marigold and cream rose floral arch, brass chandeliers, and candlelit tables",
      bn: "গাঁদা ও ক্রিম গোলাপের আর্চ, ব্রাস ঝাড়বাতি এবং ক্যান্ডেললিট টেবিলসহ ঢাকার বিয়ের রিসেপশন স্টেজ",
    },
  },
  {
    id: "g2",
    title: {
      en: "Marigold Holud Courtyard",
      bn: "গাঁদা ফুলের হলুদ মঞ্চ",
    },
    category: "Weddings",
    subtitle: {
      en: "Gulshan · 350 guests",
      bn: "গুলশান · ৩৫০ অতিথি",
    },
    gradient: "from-[#D2942D] via-[#7a4b16] to-[#27221A]",
    image: ONTOR_EVENT_PHOTOS.holudCelebration,
    alt: {
      en: "Bangladeshi Gaye Holud courtyard decorated with marigold garlands, brass trays, woven cane lanterns, and saffron textiles",
      bn: "গাঁদা ফুলের মালা, পিতলের ডালা ও বেতের লণ্ঠনে সাজানো গায়ে হলুদের উঠোন",
    },
  },
  {
    id: "g3",
    title: {
      en: "Candlelit Banani Birthday",
      bn: "ক্যান্ডেললিট বনানী জন্মদিন",
    },
    category: "Birthday Parties",
    subtitle: {
      en: "Banani · 90 guests",
      bn: "বনানী · ৯০ অতিথি",
    },
    gradient: "from-[#5c4223] via-[#27221A] to-[#D2942D]",
    image: ONTOR_EVENT_PHOTOS.birthdayParty,
    alt: {
      en: "Modern Dhaka birthday setup with cream and amber balloon-floral arch, candlelit cake table, and warm fairy lights",
      bn: "ক্রিম ও অ্যাম্বার বেলুন-ফ্লোরাল আর্চ ও ক্যান্ডেললিট কেক টেবিলসহ ঢাকার জন্মদিনের আয়োজন",
    },
  },
  {
    id: "g4",
    title: {
      en: "Twilight Rooftop House Party",
      bn: "রুফটপ হাউস পার্টি সন্ধ্যা",
    },
    category: "House Parties",
    subtitle: {
      en: "Dhanmondi · 75 guests",
      bn: "ধানমন্ডি · ৭৫ অতিথি",
    },
    gradient: "from-[#3a2d1e] via-[#27221A] to-[#b87b22]",
    image: ONTOR_EVENT_PHOTOS.houseParty,
    alt: {
      en: "Dhaka rooftop house party at dusk with warm string lights, linen lounge seating, and a wooden kebab grazing table",
      bn: "সন্ধ্যায় ওয়ার্ম লাইট, লিনেন লাউঞ্জ ও কাবাব টেবিলসহ ঢাকার রুফটপ হাউস পার্টি",
    },
  },
  {
    id: "g5",
    title: {
      en: "Annual Dhaka Corporate Summit",
      bn: "বার্ষিক ঢাকা কর্পোরেট সামিট",
    },
    category: "Corporate Events",
    subtitle: {
      en: "ICCB · 1,400 attendees",
      bn: "আইসিসিবি · ১,৪০০ অংশগ্রহণকারী",
    },
    gradient: "from-[#27221A] via-[#3c3428] to-[#9b6c22]",
    image: ONTOR_EVENT_PHOTOS.corporateSummit,
    alt: {
      en: "Dhaka ballroom corporate summit and awards gala with warm architectural uplighting, presentation stage, and linen banquet tables",
      bn: "ওয়ার্ম আপলাইটিং, প্রেজেন্টেশন স্টেজ ও লিনেন ব্যানকুয়েট টেবিলসহ ঢাকার কর্পোরেট সামিট",
    },
  },
  {
    id: "g6",
    title: {
      en: "Cox's Bazar Sunset Wedding",
      bn: "কক্সবাজার সূর্যাস্ত বিবাহ",
    },
    category: "Destinations",
    subtitle: {
      en: "Marine Drive · 240 guests",
      bn: "মেরিন ড্রাইভ · ২৪০ অতিথি",
    },
    gradient: "from-[#8c5a1d] via-[#4a3319] to-[#27221A]",
    image: ONTOR_EVENT_PHOTOS.coxsBazarWedding,
    alt: {
      en: "Cox's Bazar beachfront wedding pavilion with flowing cream linen canopy, floral pillars, and candle lanterns at sunset",
      bn: "সূর্যাস্তে কক্সবাজার সৈকতে ক্রিম লিনেন প্যাভিলিয়ন, ফুলের স্তম্ভ ও লণ্ঠনসহ বিয়ের আয়োজন",
    },
  },
  {
    id: "g7",
    title: {
      en: "Sundarbans Teak Vessel Retreat",
      bn: "সুন্দরবন ইকো-রিট্রিট ভ্রমণ",
    },
    category: "Destinations",
    subtitle: {
      en: "Sundarbans · 45 guests",
      bn: "সুন্দরবন · ৪৫ অতিথি",
    },
    gradient: "from-[#1e352a] via-[#27221A] to-[#8a6528]",
    image: ONTOR_EVENT_PHOTOS.sundarbansRetreat,
    alt: {
      en: "Private corporate and family retreat on a handcrafted teak river vessel in the Sundarbans with a lantern-lit dinner deck at twilight",
      bn: "সুন্দরবনে সেগুন কাঠের ভ্যাসেলে লণ্ঠন-আলোয় সাজানো প্রাইভেট ডিনার ডেক",
    },
  },
  {
    id: "g8",
    title: {
      en: "Royal Kacchi & Brass Feast",
      bn: "রয়্যাল কাচ্চি ও ব্রাস ভোজ",
    },
    category: "Catering",
    subtitle: {
      en: "Bashundhara · 600 guests",
      bn: "বসুন্ধরা · ৬০০ অতিথি",
    },
    gradient: "from-[#4a3519] via-[#27221A] to-[#c48727]",
    image: ONTOR_EVENT_PHOTOS.cateringFeast,
    alt: {
      en: "Bangladeshi wedding catering table with hammered brass vessels of Kacchi Biryani, roast, kebabs, saffron desserts, and borhani",
      bn: "পিতল ও তামার পাত্রে কাচ্চি বিরিয়ানি, রোস্ট, কাবাব, ডেজার্ট ও বোরহানির বিয়ের ভোজ",
    },
  },
];

export const GALLERY_IMAGES: Record<string, string> = Object.fromEntries(
  GALLERY_ITEMS.map((item) => [item.id, item.image])
);

export type ShowcaseCategoryKey =
  | "all"
  | "weddings"
  | "birthdays"
  | "house-parties"
  | "corporate"
  | "destinations"
  | "catering"
  | "stage-av";

export interface ShowcaseCategoryOption {
  key: ShowcaseCategoryKey;
  label: {
    en: string;
    bn: string;
  };
}

export interface ShowcaseProject {
  id: string;
  slug: string;
  code: string;
  category: Exclude<ShowcaseCategoryKey, "all">;
  categoryLabel: {
    en: string;
    bn: string;
  };
  title: {
    en: string;
    bn: string;
  };
  eventTypeEn: string;
  serviceSlug: string;
  venue: {
    en: string;
    bn: string;
  };
  location: {
    en: string;
    bn: string;
  };
  guests: {
    en: string;
    bn: string;
  };
  date: {
    en: string;
    bn: string;
  };
  budgetRange: {
    en: string;
    bn: string;
  };
  image: string;
  alt: {
    en: string;
    bn: string;
  };
  galleryImages: string[];
  summary: {
    en: string;
    bn: string;
  };
  highlights: Array<{
    en: string;
    bn: string;
  }>;
  clientQuote: {
    text: {
      en: string;
      bn: string;
    };
    author: {
      en: string;
      bn: string;
    };
  };
  featured?: boolean;
}

export const SHOWCASE_CATEGORIES: ShowcaseCategoryOption[] = [
  { key: "all", label: { en: "All Projects", bn: "সকল প্রজেক্ট" } },
  { key: "weddings", label: { en: "Weddings & Holud", bn: "বিয়ে ও হলুদ" } },
  { key: "birthdays", label: { en: "Birthdays", bn: "জন্মদিন" } },
  { key: "house-parties", label: { en: "House Parties", bn: "হাউস পার্টি" } },
  { key: "corporate", label: { en: "Corporate", bn: "কর্পোরেট" } },
  { key: "destinations", label: { en: "Destinations", bn: "ডেস্টিনেশন" } },
  { key: "catering", label: { en: "Catering", bn: "ক্যাটারিং" } },
  { key: "stage-av", label: { en: "Stage & AV", bn: "স্টেজ ও এভি" } },
];

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "proj-01",
    slug: "dhaka-grand-wedding-reception",
    code: "ONT-26-01",
    category: "weddings",
    categoryLabel: { en: "Weddings & Holud", bn: "বিয়ে ও হলুদ" },
    title: {
      en: "Banani Royal Reception",
      bn: "বনানী রয়্যাল রিসেপশন",
    },
    eventTypeEn: "Wedding Reception",
    serviceSlug: "wedding-event-management",
    venue: { en: "Sena Kunja Grand Hall", bn: "সেনাকুঞ্জ গ্র্যান্ড হল" },
    location: { en: "Banani, Dhaka", bn: "বনানী, ঢাকা" },
    guests: { en: "700 guests", bn: "৭০০ অতিথি" },
    date: { en: "Jan 2026", bn: "জানু ২০২৬" },
    budgetRange: { en: "BDT 18,50,000", bn: "১৮,৫০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.heroDhakaWedding,
    alt: {
      en: "Dhaka wedding reception stage with cream rose floral arch, brass chandeliers, and candlelit tables",
      bn: "ক্রিম গোলাপের আর্চ, ব্রাস ঝাড়বাতি ও ক্যান্ডেললিট টেবিলসহ ঢাকার বিয়ের রিসেপশন স্টেজ",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.heroDhakaWedding,
      ONTOR_EVENT_PHOTOS.cateringFeast,
      ONTOR_EVENT_PHOTOS.footerCelebration,
    ],
    summary: {
      en: "Full reception production with a 36-foot ivory floral stage, brass chandelier rigging, valet flow for 220 cars, and three timed dinner seatings.",
      bn: "৩৬ ফুট আইভরি ফ্লোরাল স্টেজ, ব্রাস ঝাড়বাতি লাইটিং, ২২০ গাড়ির ভ্যালেট পার্কিং এবং তিনটি শিফটে ডিনার ব্যবস্থাপনাসহ পূর্ণাঙ্গ রিসেপশন।",
    },
    highlights: [
      { en: "Fresh cream rose and marigold stage architecture", bn: "তাজা ক্রিম গোলাপ ও গাঁদা ফুলের স্টেজ ডিজাইন" },
      { en: "Dual-zone warm pin-spot and chandelier dimming", bn: "ডুয়াল-জোন পিন-স্পট ও ঝাড়বাতি লাইটিং" },
      { en: "Dedicated bride-groom hospitality & photo schedule", bn: "বর-কনে আতিথেয়তা ও সময়বদ্ধ ফটো সেশন সমন্বয়" },
      { en: "700-guest kacchi and live kebab banquet service", bn: "৭০০ অতিথির কাচ্চি ও লাইভ কাবাব ডিনার সার্ভিস" },
    ],
    clientQuote: {
      text: {
        en: "Every floral arch, chandelier cue, and dinner table ran right on schedule. Both families got to sit down and enjoy the evening.",
        bn: "স্টেজের প্রতিটি ফুল, লাইট ও ডিনার পরিবেশন ঠিক সময়মতো চলেছে। আমাদের দুই পরিবার নিশ্চিন্তে পুরো সন্ধ্যা উপভোগ করতে পেরেছে।",
      },
      author: { en: "Farzana & Rafiq Rahman", bn: "ফারজানা ও রফিক রহমান" },
    },
    featured: true,
  },
  {
    id: "proj-02",
    slug: "gulshan-marigold-gaye-holud",
    code: "ONT-25-12",
    category: "weddings",
    categoryLabel: { en: "Weddings & Holud", bn: "বিয়ে ও হলুদ" },
    title: {
      en: "Marigold Holud Courtyard",
      bn: "গাঁদা ফুলের গায়ে হলুদ",
    },
    eventTypeEn: "Gaye Holud & Mehendi",
    serviceSlug: "wedding-event-management",
    venue: { en: "Gulshan Lakefront Lawn", bn: "গুলশান লেকফ্রন্ট লন" },
    location: { en: "Gulshan, Dhaka", bn: "গুলশান, ঢাকা" },
    guests: { en: "350 guests", bn: "৩৫০ অতিথি" },
    date: { en: "Dec 2025", bn: "ডিসে ২০২৫" },
    budgetRange: { en: "BDT 7,40,000", bn: "৭,৪০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.holudCelebration,
    alt: {
      en: "Bangladeshi Gaye Holud courtyard decorated with marigold garlands, brass trays, and woven cane lanterns",
      bn: "গাঁদা ফুলের মালা, পিতলের ডালা ও বেতের লণ্ঠনে সাজানো গায়ে হলুদের উঠোন",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.holudCelebration,
      ONTOR_EVENT_PHOTOS.heroDhakaWedding,
      ONTOR_EVENT_PHOTOS.cateringFeast,
    ],
    summary: {
      en: "Open-air courtyard Holud built around hand-woven cane lanterns, fresh marigold canopies, brass dala display tables, and live dhol acoustics.",
      bn: "হাতে বোনা বেতের লণ্ঠন, তাজা গাঁদা ফুলের ছাউনি, পিতলের ডালা টেবিল এবং লাইভ ঢোল সাউন্ডে সাজানো উন্মুক্ত হলুদ অনুষ্ঠান।",
    },
    highlights: [
      { en: "Custom saffron linen and woven bamboo stage", bn: "কাস্টম স্যাফরন লিনেন ও বাঁশ-বেতের স্টেজ" },
      { en: "18 styled brass Holud trays and floral jewellery station", bn: "১৮টি সাজানো পিতলের ডালা ও ফ্লোরাল গয়না কর্নার" },
      { en: "Live fuchka, jhalmuri, and chotpoti street carts", bn: "লাইভ ফুচকা, ঝালমুড়ি ও চটপটি স্ট্রিট কাউন্টার" },
      { en: "Dance-floor audio rig with family choreography cues", bn: "পারিবারিক নাচের জন্য সাউন্ড সিস্টেম ও কিউ ম্যানেজমেন্ট" },
    ],
    clientQuote: {
      text: {
        en: "Ontor matched our mockup down to the fabric shade and cane lantern spacing while staying inside our BDT budget.",
        bn: "অন্তর আমাদের মকআপের রঙের সাথে হুবহু মিলিয়ে বাজেটের মধ্যেই পুরো হলুদ মঞ্চ সাজিয়েছে।",
      },
      author: { en: "Nusrat Jahan & Family", bn: "নুসরাত জাহান ও পরিবার" },
    },
  },
  {
    id: "proj-03",
    slug: "inani-sunset-beachfront-wedding",
    code: "ONT-26-02",
    category: "destinations",
    categoryLabel: { en: "Destinations", bn: "ডেস্টিনেশন" },
    title: {
      en: "Cox's Bazar Beach Wedding",
      bn: "কক্সবাজার বিচ ওয়েডিং",
    },
    eventTypeEn: "Cox's Bazar Destination Wedding",
    serviceSlug: "destination-events",
    venue: { en: "Inani Marine Drive Resort", bn: "ইনানী মেরিন ড্রাইভ রিসোর্ট" },
    location: { en: "Inani, Cox's Bazar", bn: "ইনানী, কক্সবাজার" },
    guests: { en: "260 guests", bn: "২৬০ অতিথি" },
    date: { en: "Feb 2026", bn: "ফেব্রু ২০২৬" },
    budgetRange: { en: "BDT 24,00,000", bn: "২৪,০০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.coxsBazarWedding,
    alt: {
      en: "Cox's Bazar beachfront wedding pavilion with flowing cream linen canopy, floral pillars, and candle lanterns at sunset",
      bn: "সূর্যাস্তে কক্সবাজার সৈকতে ক্রিম লিনেন প্যাভিলিয়ন, ফুলের স্তম্ভ ও লণ্ঠনসহ বিয়ের আয়োজন",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.coxsBazarWedding,
      ONTOR_EVENT_PHOTOS.footerCelebration,
      ONTOR_EVENT_PHOTOS.holudCelebration,
    ],
    summary: {
      en: "Two-day coastal destination wedding with Dhaka airport charter coaches, 110 hotel room allocations, and a wind-braced beachfront Nikkah pavilion.",
      bn: "ঢাকা থেকে অতিথি পরিবহন, ১১০টি রিসোর্ট রুম সমন্বয় এবং সমুদ্রের পাড়ে বাতাস-সহনশীল নিকাহ প্যাভিলিয়নসহ দুই দিনের ডেস্টিনেশন বিয়ে।",
    },
    highlights: [
      { en: "Wind-engineered linen pavilion anchored on Inani sand", bn: "ইনানী সৈকতে বাতাস-সহনশীল লিনেন প্যাভিলিয়ন" },
      { en: "Dhaka flight coordination & Cox's Bazar coach transfers", bn: "ফ্লাইট সমন্বয় ও কক্সবাজার এয়ারপোর্ট ট্রান্সফার" },
      { en: "110 resort rooms managed with bilingual welcome kits", bn: "১১০টি রুম ও বাংলা-ইংরেজি ওয়েলকাম কিট ব্যবস্থাপনা" },
      { en: "Sunset acoustic set followed by beachfront seafood BBQ", bn: "সূর্যাস্তের অ্যাকুস্টিক মিউজিক ও সি-ফুড বারবিকিউ ডিনার" },
    ],
    clientQuote: {
      text: {
        en: "From resort room blocks to the sunset linen pavilion on the sand, our guests still talk about that weekend.",
        bn: "রিসোর্ট রুম বুকিং থেকে সূর্যাস্তের লিনেন প্যাভিলিয়ন, অতিথিরা এখনো সেই সন্ধ্যার কথা মনে করে।",
      },
      author: { en: "Zayan & Maisha Karim", bn: "জায়ান ও মাইশা করিম" },
    },
  },
  {
    id: "proj-04",
    slug: "iccb-annual-corporate-summit",
    code: "ONT-26-03",
    category: "corporate",
    categoryLabel: { en: "Corporate", bn: "কর্পোরেট" },
    title: {
      en: "Dhaka Corporate Summit",
      bn: "ঢাকা কর্পোরেট সামিট",
    },
    eventTypeEn: "Corporate Summit & Awards",
    serviceSlug: "corporate-events",
    venue: { en: "ICCB Hall 4 (Noboratri)", bn: "আইসিসিবি হল ৪ (নবরাত্রি)" },
    location: { en: "Bashundhara, Dhaka", bn: "বসুন্ধরা, ঢাকা" },
    guests: { en: "1,200 attendees", bn: "১,২০০ অংশগ্রহণকারী" },
    date: { en: "Jan 2026", bn: "জানু ২০২৬" },
    budgetRange: { en: "BDT 21,00,000", bn: "২১,০০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.corporateSummit,
    alt: {
      en: "Dhaka ballroom corporate summit and awards gala with warm uplighting, presentation stage, and linen banquet tables",
      bn: "ওয়ার্ম আপলাইটিং, প্রেজেন্টেশন স্টেজ ও লিনেন ব্যানকুয়েট টেবিলসহ ঢাকার কর্পোরেট সামিট",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.corporateSummit,
      ONTOR_EVENT_PHOTOS.stageLighting,
      ONTOR_EVENT_PHOTOS.footerCelebration,
    ],
    summary: {
      en: "Full-day leadership summit and evening awards gala featuring QR badge registration for 1,200 delegates, dual P2.6 LED screens, and VAT-compliant BDT billing.",
      bn: "১,২০০ অতিথির কিউআর ব্যাজ রেজিস্ট্রেশন, ডুয়াল এলইডি স্ক্রিন এবং ভ্যাট-সম্মত বিডিটি বিলিংসহ দিনব্যাপী লিডারশিপ সামিট ও অ্যাওয়ার্ডস গালা।",
    },
    highlights: [
      { en: "6-lane QR registration desk checking in 1,200 guests in 35 min", bn: "৬ লেনের কিউআর ডেস্কে ৩৫ মিনিটে ১,২০০ অতিথির চেক-ইন" },
      { en: "40-foot curved LED wall with redundant live switchers", bn: "ব্যাকআপ সুইচারসহ ৪০ ফুট কার্ভড এলইডি ওয়াল" },
      { en: "3-course executive gala dinner and awards show-calling", bn: "৩-কোর্স গালা ডিনার ও অ্যাওয়ার্ডস শো-কলিং" },
      { en: "Itemised BDT quotation and Mushak-ready corporate invoicing", bn: "বিস্তারিত বিডিটি কোটেশন ও কর্পোরেট ইনভয়েসিং" },
    ],
    clientQuote: {
      text: {
        en: "Procurement received a clean itemised BDT quotation in 18 hours. Badge check-in and dual LED walls ran without one AV hiccup.",
        bn: "১৮ ঘণ্টায় বিস্তারিত বিডিটি কোটেশন পেয়েছি। চেক-ইন, এলইডি স্ক্রিন ও গালা ডিনারে কোনো ত্রুটি ছিল না।",
      },
      author: { en: "Sabrina Kabir · Operations Lead", bn: "সাবরিনা কবির · অপারেশনস লিড" },
    },
  },
  {
    id: "proj-05",
    slug: "banani-milestone-birthday",
    code: "ONT-26-04",
    category: "birthdays",
    categoryLabel: { en: "Birthdays", bn: "জন্মদিন" },
    title: {
      en: "Banani Milestone Birthday",
      bn: "বনানী মাইলস্টোন জন্মদিন",
    },
    eventTypeEn: "Birthday Party",
    serviceSlug: "birthday-parties",
    venue: { en: "Banani Club Banquet Lawn", bn: "বনানী ক্লাব ব্যানকুয়েট লন" },
    location: { en: "Banani, Dhaka", bn: "বনানী, ঢাকা" },
    guests: { en: "110 guests", bn: "১১০ অতিথি" },
    date: { en: "Feb 2026", bn: "ফেব্রু ২০২৬" },
    budgetRange: { en: "BDT 2,65,000", bn: "২,৬৫,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.birthdayParty,
    alt: {
      en: "Modern Dhaka birthday setup with cream and amber balloon-floral arch, candlelit cake table, and warm fairy lights",
      bn: "ক্রিম ও অ্যাম্বার বেলুন-ফ্লোরাল আর্চ ও ক্যান্ডেললিট কেক টেবিলসহ ঢাকার জন্মদিনের আয়োজন",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.birthdayParty,
      ONTOR_EVENT_PHOTOS.houseParty,
      ONTOR_EVENT_PHOTOS.footerCelebration,
    ],
    summary: {
      en: "Warm cream-and-amber birthday dinner with a sculptural balloon-floral arch, custom tiered cake display, kids craft zone, and candid photography.",
      bn: "ক্রিম ও অ্যাম্বার বেলুন-ফ্লোরাল আর্চ, কাস্টম কেক টেবিল, বাচ্চাদের ক্র্যাফট জোন ও ক্যান্ডিড ফটোগ্রাফিসহ পারিবারিক জন্মদিন।",
    },
    highlights: [
      { en: "4-hour turnkey hall transformation before guest arrival", bn: "অতিথি আসার আগে মাত্র ৪ ঘণ্টায় সম্পূর্ণ সাজসজ্জা" },
      { en: "Custom 3-tier cake stand with candlelit dessert bar", bn: "কাস্টম ৩-স্তরের কেক ও ক্যান্ডেললিট ডেজার্ট বার" },
      { en: "Supervised kids activity corner with face-painting", bn: "বাচ্চাদের জন্য তত্ত্বাবধায়কসহ ক্র্যাফট ও গেম কর্নার" },
      { en: "Warm acoustic playlist and instant polaroid guestbook", bn: "অ্যাকুস্টিক মিউজিক ও ইনস্ট্যান্ট পোলারয়েড গেস্টবুক" },
    ],
    clientQuote: {
      text: {
        en: "From the cream-and-amber arch to the kids corner and dessert table, the crew turned the hall into a warm family evening in four hours.",
        bn: "আর্চ থেকে বাচ্চাদের কর্নার ও ডেজার্ট টেবিল, মাত্র চার ঘণ্টায় পুরো হলটিকে সুন্দর পারিবারিক আসরে রূপান্তর করে দিয়েছে।",
      },
      author: { en: "Tanvir & Sadia Ahmed", bn: "তানভীর ও সাদিয়া আহমেদ" },
    },
  },
  {
    id: "proj-06",
    slug: "baridhara-rooftop-house-party",
    code: "ONT-25-11",
    category: "house-parties",
    categoryLabel: { en: "House Parties", bn: "হাউস পার্টি" },
    title: {
      en: "Baridhara Rooftop Party",
      bn: "বারিধারা রুফটপ পার্টি",
    },
    eventTypeEn: "House & Rooftop Party",
    serviceSlug: "event-planning",
    venue: { en: "Private Residence Terrace", bn: "প্রাইভেট রেসিডেন্স রুফটপ" },
    location: { en: "Baridhara, Dhaka", bn: "বারিধারা, ঢাকা" },
    guests: { en: "85 guests", bn: "৮৫ অতিথি" },
    date: { en: "Nov 2025", bn: "নভে ২০২৫" },
    budgetRange: { en: "BDT 1,95,000", bn: "১,৯৫,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.houseParty,
    alt: {
      en: "Dhaka rooftop house party at dusk with warm string lights, linen lounge seating, and a wooden kebab grazing table",
      bn: "সন্ধ্যায় ওয়ার্ম লাইট, লিনেন লাউঞ্জ ও কাবাব টেবিলসহ ঢাকার রুফটপ হাউস পার্টি",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.houseParty,
      ONTOR_EVENT_PHOTOS.birthdayParty,
      ONTOR_EVENT_PHOTOS.cateringFeast,
    ],
    summary: {
      en: "Private 7th-floor terrace hosting with overhead warm festoon lights, low linen lounge clusters, live charcoal kebab grill, and full post-party cleanup.",
      bn: "৭ম তলার ছাদে ফেস্টুন লাইট, লিনেন লাউঞ্জ সিটিং, লাইভ চারকোল কাবাব গ্রিল এবং অনুষ্ঠান শেষে সম্পূর্ণ ক্লিনআপসহ হাউস পার্টি।",
    },
    highlights: [
      { en: "Apartment-friendly load-in using protective lift padding", bn: "লিফট সুরক্ষা বজায় রেখে ঝামেলামুক্ত সেটআপ" },
      { en: "Warm overhead Edison string canopy and lantern clusters", bn: "এডিসন স্ট্রিং লাইট ক্যানোপি ও লণ্ঠন সাজসজ্জা" },
      { en: "Live seekh kebab, naan, and mocktail grazing bar", bn: "লাইভ শিক কাবাব, নান ও মকটেল গ্রেজিং বার" },
      { en: "Complete teardown and spotless floor handover by midnight", bn: "রাত ১২টার মধ্যে সম্পূর্ণ গোছগাছ ও পরিষ্কার হস্তান্তর" },
    ],
    clientQuote: {
      text: {
        en: "They brought linen seating, string lights, and live kebabs up to our 7th-floor rooftop and left it spotless by midnight.",
        bn: "৭ম তলার ছাদে লাউঞ্জ, লাইট ও লাইভ কাবাব বসিয়ে রাত ১২টার আগেই সবকিছু পরিষ্কারভাবে গুছিয়ে দিয়েছে।",
      },
      author: { en: "Mahir Chowdhury", bn: "মাহির চৌধুরী" },
    },
  },
  {
    id: "proj-07",
    slug: "sundarbans-private-vessel-retreat",
    code: "ONT-25-10",
    category: "destinations",
    categoryLabel: { en: "Destinations", bn: "ডেস্টিনেশন" },
    title: {
      en: "Sundarbans River Retreat",
      bn: "সুন্দরবন রিভার রিট্রিট",
    },
    eventTypeEn: "Sundarbans Group Retreat",
    serviceSlug: "destination-events",
    venue: { en: "Chartered Teak Cruise Vessel", bn: "প্রাইভেট সেগুন কাঠের ক্রুজ" },
    location: { en: "Khulna · Sundarbans", bn: "খুলনা · সুন্দরবন" },
    guests: { en: "65 guests", bn: "৬৫ অতিথি" },
    date: { en: "Dec 2025", bn: "ডিসে ২০২৫" },
    budgetRange: { en: "BDT 14,20,000", bn: "১৪,২০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.sundarbansRetreat,
    alt: {
      en: "Private corporate retreat on a handcrafted teak river vessel in the Sundarbans with a lantern-lit dinner deck at twilight",
      bn: "সুন্দরবনে সেগুন কাঠের ভ্যাসেলে লণ্ঠন-আলোয় সাজানো প্রাইভেট ডিনার ডেক",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.sundarbansRetreat,
      ONTOR_EVENT_PHOTOS.coxsBazarWedding,
      ONTOR_EVENT_PHOTOS.corporateSummit,
    ],
    summary: {
      en: "Three-day executive leadership retreat aboard a chartered river vessel with Forest Department permits, upper-deck lantern dinners, and onboard workshop AV.",
      bn: "বন বিভাগের অনুমতি, আপার-ডেক লণ্ঠন ডিনার এবং অনবোর্ড ওয়ার্কশপ এভিসহ প্রাইভেট ক্রুজ জাহাজে তিন দিনের লিডারশিপ রিট্রিট।",
    },
    highlights: [
      { en: "Forest Department permits, security escort & safety briefing", bn: "বন বিভাগের পারমিট, নিরাপত্তা এস্কর্ট ও সেফটি ব্রিফিং" },
      { en: "Lantern-lit upper-deck dining with fresh coastal seafood", bn: "লণ্ঠন-আলোকিত আপার ডেকে তাজা সামুদ্রিক খাবার" },
      { en: "Generator-backed cabin AV for strategy workshops", bn: "স্ট্র্যাটেজি ওয়ার্কশপের জন্য জেনারেটর-ব্যাকড এভি সিস্টেম" },
      { en: "Door-to-door Dhaka–Jashore flight and Khulna pier transfers", bn: "ঢাকা–যশোর ফ্লাইট ও খুলনা ঘাট ট্রান্সফার সমন্বয়" },
    ],
    clientQuote: {
      text: {
        en: "Warm lantern dinners, crisp workshop AV, and zero logistical friction from Khulna pier all the way back to Dhaka.",
        bn: "লণ্ঠন-আলোকিত ডিনার, ওয়ার্কশপ এভি ও খুলনা ঘাট থেকে ঢাকা ফেরা পর্যন্ত কোনো ঝামেলা ছিল না।",
      },
      author: { en: "Ashfaqul Islam · Managing Partner", bn: "আশফাকুল ইসলাম · ম্যানেজিং পার্টনার" },
    },
  },
  {
    id: "proj-08",
    slug: "bashundhara-royal-kacchi-walima",
    code: "ONT-26-05",
    category: "catering",
    categoryLabel: { en: "Catering", bn: "ক্যাটারিং" },
    title: {
      en: "Royal Kacchi Walima",
      bn: "রয়্যাল কাচ্চি ওয়ালিমা",
    },
    eventTypeEn: "Wedding Catering & Walima",
    serviceSlug: "catering",
    venue: { en: "Bashundhara Convention Wing", bn: "বসুন্ধরা কনভেনশন উইং" },
    location: { en: "Bashundhara, Dhaka", bn: "বসুন্ধরা, ঢাকা" },
    guests: { en: "600 guests", bn: "৬০০ অতিথি" },
    date: { en: "Mar 2026", bn: "মার্চ ২০২৬" },
    budgetRange: { en: "BDT 9,60,000", bn: "৯,৬০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.cateringFeast,
    alt: {
      en: "Bangladeshi wedding catering table with hammered brass vessels of Kacchi Biryani, roast, kebabs, and saffron desserts",
      bn: "পিতলের পাত্রে কাচ্চি বিরিয়ানি, রোস্ট, কাবাব ও ডেজার্টের বিয়ের ভোজ",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.cateringFeast,
      ONTOR_EVENT_PHOTOS.heroDhakaWedding,
      ONTOR_EVENT_PHOTOS.footerCelebration,
    ],
    summary: {
      en: "Traditional Old Dhaka style Walima banquet served in hammered brass handis with live borhani pouring, mutton kacchi, and 38 uniformed stewards.",
      bn: "পিতলের হাঁড়িতে পুরান ঢাকার ঐতিহ্যবাহী কাচ্চি, লাইভ বোরহানি ও ৩৮ জন ইউনিফর্মড স্টুয়ার্ডসহ ৬০০ অতিথির ওয়ালিমা ভোজ।",
    },
    highlights: [
      { en: "Live mutton kacchi handi opening across 3 timed batches", bn: "৩টি শিফটে গরম মাটন কাচ্চি হাঁড়ি ওপেনিং" },
      { en: "Hammered brass chafing vessels and copper water service", bn: "পিতলের সার্ভিং পাত্র ও কপার গ্লাস সার্ভিস" },
      { en: "Dedicated VIP family table with plated course timing", bn: "ভিআইপি পরিবারের জন্য বিশেষ প্লেটেড সার্ভিস" },
      { en: "Pre-event tasting session and strict food-safety hygiene", bn: "ইভেন্টের আগে ফুড টেস্টিং ও স্বাস্থ্যসম্মত পরিবেশন" },
    ],
    clientQuote: {
      text: {
        en: "Hot mutton kacchi, live borhani, and uniformed waitstaff kept every table served on time across all three dinner seatings.",
        bn: "গরম কাচ্চি, লাইভ বোরহানি ও দক্ষ টিমের কারণে তিনটি শিফটেই প্রতিটি টেবিলে খাবার সময়মতো পৌঁছেছে।",
      },
      author: { en: "Tariqul & Nabila Hasan", bn: "তারিকুল ও নাবিলা হাসান" },
    },
  },
  {
    id: "proj-09",
    slug: "dhaka-concert-stage-lighting",
    code: "ONT-26-06",
    category: "stage-av",
    categoryLabel: { en: "Stage & AV", bn: "স্টেজ ও এভি" },
    title: {
      en: "Gala Stage & Lighting",
      bn: "গালা স্টেজ ও লাইটিং",
    },
    eventTypeEn: "Conference & Exhibition",
    serviceSlug: "conferences-exhibitions",
    venue: { en: "Radisson Blu Grand Ballroom", bn: "র‍্যাডিসন ব্লু গ্র্যান্ড বলরুম" },
    location: { en: "Cantonment, Dhaka", bn: "ক্যান্টনমেন্ট, ঢাকা" },
    guests: { en: "550 guests", bn: "৫৫০ অতিথি" },
    date: { en: "Feb 2026", bn: "ফেব্রু ২০২৬" },
    budgetRange: { en: "BDT 8,90,000", bn: "৮,৯০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.stageLighting,
    alt: {
      en: "Architectural gala stage with warm amber beam lights, truss rigging, acoustic line-array audio, and wide backdrop",
      bn: "অ্যাম্বার বিম লাইট, ট্রাস রিগিং ও অ্যাকুস্টিক সাউন্ডসহ কর্পোরেট গালা স্টেজ",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.stageLighting,
      ONTOR_EVENT_PHOTOS.corporateSummit,
      ONTOR_EVENT_PHOTOS.footerCelebration,
    ],
    summary: {
      en: "High-precision stage truss, DMX warm amber lighting design, line-array concert sound, and live multi-camera IMAG projection for a brand launch.",
      bn: "ব্র্যান্ড লঞ্চের জন্য স্টেজ ট্রাস, ডিএমএক্স অ্যাম্বার লাইটিং, লাইন-অ্যারে সাউন্ড ও মাল্টি-ক্যামেরা লাইভ স্ক্রিন প্রজেকশন।",
    },
    highlights: [
      { en: "Pre-programmed DMX lighting cues synced to keynote deck", bn: "কিনোট প্রেজেন্টেশনের সাথে সিঙ্ক করা ডিএমএক্স লাইটিং" },
      { en: "Line-array audio tuned for zero ballroom echo", bn: "বলরুমের প্রতিধ্বনিমুক্ত লাইন-অ্যারে সাউন্ড টিউনিং" },
      { en: "3-camera live switching feed to side IMAG screens", bn: "৩-ক্যামেরা লাইভ সুইচিং ও সাইড স্ক্রিন প্রজেকশন" },
      { en: "Full technical rehearsal 12 hours before doors open", bn: "অনুষ্ঠানের ১২ ঘণ্টা আগে সম্পূর্ণ টেকনিক্যাল রিহার্সাল" },
    ],
    clientQuote: {
      text: {
        en: "Every lighting transition, mic cue, and walk-in track hit the exact second during our national product reveal.",
        bn: "আমাদের ন্যাশনাল প্রোডাক্ট লঞ্চে প্রতিটি লাইট, মাইক ও মিউজিক কিউ একদম সঠিক মুহূর্তে চলেছে।",
      },
      author: { en: "Imran Hossain · Brand Director", bn: "ইমরান হোসেন · ব্র্যান্ড ডিরেক্টর" },
    },
  },
  {
    id: "proj-10",
    slug: "uttara-candlelit-anniversary-gala",
    code: "ONT-26-07",
    category: "weddings",
    categoryLabel: { en: "Weddings & Holud", bn: "বিয়ে ও হলুদ" },
    title: {
      en: "Candlelit Banquet Gala",
      bn: "ক্যান্ডেললিট ব্যানকুয়েট গালা",
    },
    eventTypeEn: "Anniversary & Private Gala",
    serviceSlug: "event-decoration",
    venue: { en: "Uttara Club Heritage Hall", bn: "উত্তরা ক্লাব হেরিটেজ হল" },
    location: { en: "Uttara, Dhaka", bn: "উত্তরা, ঢাকা" },
    guests: { en: "280 guests", bn: "২৮০ অতিথি" },
    date: { en: "Mar 2026", bn: "মার্চ ২০২৬" },
    budgetRange: { en: "BDT 6,20,000", bn: "৬,২০,০০০ টাকা" },
    image: ONTOR_EVENT_PHOTOS.footerCelebration,
    alt: {
      en: "Warm candlelit anniversary banquet hall with long linen dining tables, amber floral runners, and suspended bulbs",
      bn: "লম্বা লিনেন টেবিল, ফ্লোরাল রানার ও ক্যান্ডেললিট লাইটিংসহ বার্ষিকী গালা ডিনার",
    },
    galleryImages: [
      ONTOR_EVENT_PHOTOS.footerCelebration,
      ONTOR_EVENT_PHOTOS.heroDhakaWedding,
      ONTOR_EVENT_PHOTOS.birthdayParty,
    ],
    summary: {
      en: "Intimate 25th anniversary banquet styled with long linen family tables, low seasonal floral runners, crystal taper candles, and live string trio.",
      bn: "লম্বা লিনেন টেবিল, তাজা ফুলের রানার, ক্রিস্টাল ক্যান্ডেল ও লাইভ ইন্সট্রুমেন্টাল মিউজিকে সাজানো ২৫তম বিবাহবার্ষিকী ডিনার।",
    },
    highlights: [
      { en: "Long communal linen tables with low-profile floral runners", bn: "লো-প্রোফাইল ফুলের রানারসহ লম্বা লিনেন ডাইনিং টেবিল" },
      { en: "300 glass-shielded taper candles and warm amber washes", bn: "৩০০টি গ্লাস-শিল্ডেড ক্যান্ডেল ও ওয়ার্ম অ্যাম্বার আলো" },
      { en: "Printed bilingual keepsake menus and place cards", bn: "প্রিন্টেড বাংলা-ইংরেজি মেনু ও সিট কার্ড" },
      { en: "Live classical violin-sitar fusion trio during dinner", bn: "ডিনার চলাকালীন লাইভ ভায়োলিন-সেতার ফিউশন" },
    ],
    clientQuote: {
      text: {
        en: "It felt like an editorial dinner straight out of a magazine, yet warm and comfortable for grandparents and kids alike.",
        bn: "পরিবেশটা ছিল ম্যাগাজিনের পাতার মতো অভিজাত, আবার বড়-ছোট সবার জন্যই অত্যন্ত আরামদায়ক।",
      },
      author: { en: "Dr. Kamal & Shireen Alam", bn: "ডা. কামাল ও শিরিন আলম" },
    },
  },
];
