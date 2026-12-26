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
