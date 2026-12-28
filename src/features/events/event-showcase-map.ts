import {
  ONTOR_EVENT_PHOTOS,
  SHOWCASE_PROJECTS,
  type LocalizedText,
  type OccasionItem,
  type ShowcaseProject,
} from "@/data/site";

export interface OccasionMeta {
  image: string;
  categoryLabel: LocalizedText;
  typicalGuests: LocalizedText;
  leadTime: LocalizedText;
  highlights: LocalizedText[];
  relatedProjectIds: string[];
}

const CATEGORY_LABELS: Record<OccasionItem["category"], LocalizedText> = {
  social: { en: "Social & Family", bn: "পারিবারিক ও সামাজিক" },
  corporate: { en: "Corporate & Formal", bn: "কর্পোরেট ও প্রাতিষ্ঠানিক" },
  cultural: { en: "Cultural & Campus", bn: "সাংস্কৃতিক ও ক্যাম্পাস" },
  special: { en: "Destination & Custom", bn: "ডেস্টিনেশন ও কাস্টম" },
};

const CATEGORY_HIGHLIGHTS: Record<OccasionItem["category"], LocalizedText[]> = {
  social: [
    {
      en: "Stage design, fresh floral arches, and warm ambient lighting",
      bn: "স্টেজ ডিজাইন, তাজা ফুলের সাজ ও উষ্ণ অ্যাম্বিয়েন্ট লাইটিং",
    },
    {
      en: "Traditional kacchi, live kebab counters, and dessert tables",
      bn: "ঐতিহ্যবাহী কাচ্চি, লাইভ কাবাব কাউন্টার ও ডেজার্ট টেবিল",
    },
    {
      en: "Guest welcome desk, seating plan, and valet coordination",
      bn: "অতিথি অভ্যর্থনা ডেস্ক, সিটিং প্ল্যান ও ভ্যালেট সমন্বয়",
    },
    {
      en: "Photography, cinematography, and timed ceremony cues",
      bn: "ফটোগ্রাফি, সিনেমাটোগ্রাফি ও সময়নিষ্ঠ অনুষ্ঠান পরিচালনা",
    },
  ],
  corporate: [
    {
      en: "LED walls, stage truss, and echo-tuned line-array sound",
      bn: "এলইডি ওয়াল, স্টেজ ট্রাস ও প্রফেশনাল লাইন-অ্যারে সাউন্ড",
    },
    {
      en: "QR badge registration desks and VIP protocol hosting",
      bn: "কিউআর ব্যাজ রেজিস্ট্রেশন ডেস্ক ও ভিআইপি প্রোটোকল",
    },
    {
      en: "Brand backdrops, directional signage, and press corners",
      bn: "ব্র্যান্ড ব্যাকড্রপ, সাইনেজ ও মিডিয়া কর্নার",
    },
    {
      en: "Itemised BDT quotations and corporate Mushak billing",
      bn: "বিস্তারিত বিডিটি কোটেশন ও কর্পোরেট ইনভয়েসিং",
    },
  ],
  cultural: [
    {
      en: "Concert-grade stage rigging, DMX lighting, and monitor mixes",
      bn: "কনসার্ট-মানের স্টেজ, ডিএমএক্স লাইটিং ও সাউন্ড মনিটরিং",
    },
    {
      en: "Backstage green rooms, artist cues, and crowd flow barriers",
      bn: "ব্যাকস্টেজ গ্রিন রুম, আর্টিস্ট কিউ ও দর্শক ব্যবস্থাপনা",
    },
    {
      en: "Entrance gates, sponsor booths, and campus or ground branding",
      bn: "প্রবেশ তোরণ, স্পনসর বুথ ও ভেন্যু ব্র্যান্ডিং",
    },
    {
      en: "Backup generators, security stewards, and clean teardown",
      bn: "ব্যাকআপ জেনারেটর, নিরাপত্তা টিম ও পরিচ্ছন্ন ক্লিনআপ",
    },
  ],
  special: [
    {
      en: "End-to-end travel logistics from Dhaka to Cox's Bazar or Khulna",
      bn: "ঢাকা থেকে কক্সবাজার বা খুলনা পর্যন্ত সম্পূর্ণ ভ্রমণ সমন্বয়",
    },
    {
      en: "Resort room blocks, chartered coaches, or private cruise vessels",
      bn: "রিসোর্ট রুম বুকিং, চার্টার্ড কোচ বা প্রাইভেট ক্রুজ জাহাজ",
    },
    {
      en: "Weather-ready outdoor pavilions and coastal backup halls",
      bn: "আবহাওয়া-উপযোগী আউটডোর প্যাভিলিয়ন ও ব্যাকআপ হল",
    },
    {
      en: "On-site production crew managing setup through checkout",
      bn: "সেটআপ থেকে চেকআউট পর্যন্ত অন-সাইট প্রোডাকশন টিম",
    },
  ],
};

const OCCASION_IMAGE_MAP: Record<string, string> = {
  weddings: ONTOR_EVENT_PHOTOS.heroDhakaWedding,
  engagements: ONTOR_EVENT_PHOTOS.holudCelebration,
  birthdays: ONTOR_EVENT_PHOTOS.birthdayParty,
  anniversaries: ONTOR_EVENT_PHOTOS.footerCelebration,
  reunions: ONTOR_EVENT_PHOTOS.houseParty,
  religious: ONTOR_EVENT_PHOTOS.cateringFeast,
  corporate: ONTOR_EVENT_PHOTOS.corporateSummit,
  conferences: ONTOR_EVENT_PHOTOS.stageLighting,
  exhibitions: ONTOR_EVENT_PHOTOS.corporateSummit,
  launches: ONTOR_EVENT_PHOTOS.stageLighting,
  awards: ONTOR_EVENT_PHOTOS.footerCelebration,
  government: ONTOR_EVENT_PHOTOS.corporateSummit,
  cultural: ONTOR_EVENT_PHOTOS.stageLighting,
  campus: ONTOR_EVENT_PHOTOS.stageLighting,
  sports: ONTOR_EVENT_PHOTOS.corporateSummit,
  festivals: ONTOR_EVENT_PHOTOS.holudCelebration,
  destination: ONTOR_EVENT_PHOTOS.coxsBazarWedding,
  custom: ONTOR_EVENT_PHOTOS.houseParty,
};

const OCCASION_PROJECTS_MAP: Record<string, string[]> = {
  weddings: ["proj-01", "proj-02", "proj-08"],
  engagements: ["proj-02", "proj-01", "proj-10"],
  birthdays: ["proj-05", "proj-06", "proj-10"],
  anniversaries: ["proj-10", "proj-06", "proj-01"],
  reunions: ["proj-06", "proj-07", "proj-08"],
  religious: ["proj-08", "proj-01", "proj-10"],
  corporate: ["proj-04", "proj-09", "proj-07"],
  conferences: ["proj-04", "proj-09"],
  exhibitions: ["proj-04", "proj-09"],
  launches: ["proj-09", "proj-04"],
  awards: ["proj-04", "proj-09", "proj-10"],
  government: ["proj-04", "proj-09"],
  cultural: ["proj-09", "proj-02"],
  campus: ["proj-09", "proj-04"],
  sports: ["proj-04", "proj-09"],
  festivals: ["proj-02", "proj-08"],
  destination: ["proj-03", "proj-07"],
  custom: ["proj-06", "proj-05", "proj-10"],
};

export function getOccasionMeta(occasion: OccasionItem): OccasionMeta {
  const image =
    OCCASION_IMAGE_MAP[occasion.id] ?? ONTOR_EVENT_PHOTOS.heroDhakaWedding;
  const categoryLabel = CATEGORY_LABELS[occasion.category];

  const typicalGuests: LocalizedText =
    occasion.category === "corporate"
      ? { en: "150–2,000+ delegates", bn: "১৫০–২,০০০+ অংশগ্রহণকারী" }
      : occasion.category === "special"
        ? { en: "40–400 guests", bn: "৪০–৪০০ অতিথি" }
        : occasion.id === "birthdays" || occasion.id === "anniversaries"
          ? { en: "50–250 guests", bn: "৫০–২৫০ অতিথি" }
          : { en: "100–1,200 guests", bn: "১০০–১,২০০ অতিথি" };

  const leadTime: LocalizedText =
    occasion.category === "special"
      ? { en: "3–8 weeks notice", bn: "৩–৮ সপ্তাহ আগে বুকিং" }
      : { en: "1–6 weeks notice", bn: "১–৬ সপ্তাহ আগে বুকিং" };

  return {
    image,
    categoryLabel,
    typicalGuests,
    leadTime,
    highlights: CATEGORY_HIGHLIGHTS[occasion.category],
    relatedProjectIds: OCCASION_PROJECTS_MAP[occasion.id] ?? ["proj-01", "proj-04"],
  };
}

export function getRelatedProjectsForOccasion(
  occasion: OccasionItem
): ShowcaseProject[] {
  const meta = getOccasionMeta(occasion);
  const matched = meta.relatedProjectIds
    .map((id) => SHOWCASE_PROJECTS.find((p) => p.id === id))
    .filter((p): p is ShowcaseProject => Boolean(p));
  return matched.length > 0 ? matched : SHOWCASE_PROJECTS.slice(0, 3);
}
