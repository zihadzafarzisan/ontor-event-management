"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

function ArrowRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

function CheckCircleIcon({ className = "h-3.5 w-3.5 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M5.75 9.25L7.9 11.4L12.5 6.8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

type FilterKey = "all" | "weddings" | "parties" | "corporate" | "destinations";

interface ShowcaseStory {
  id: string;
  filter: Exclude<FilterKey, "all">;
  image: string;
  eventTitle: { en: string; bn: string };
  eventTypeEn: string;
  location: { en: string; bn: string };
  guests: { en: string; bn: string };
  quote: { en: string; bn: string };
  client: { en: string; bn: string };
  date: { en: string; bn: string };
}

const FILTER_TABS: { key: FilterKey; label: { en: string; bn: string } }[] = [
  { key: "all", label: { en: "All Events", bn: "সকল আয়োজন" } },
  { key: "weddings", label: { en: "Weddings & Holud", bn: "বিয়ে ও হলুদ" } },
  {
    key: "parties",
    label: { en: "Birthdays & House Parties", bn: "জন্মদিন ও হাউস পার্টি" },
  },
  { key: "corporate", label: { en: "Corporate", bn: "কর্পোরেট" } },
  { key: "destinations", label: { en: "Destinations", bn: "ডেস্টিনেশন" } },
];

const SHOWCASE_STORIES: ShowcaseStory[] = [
  {
    id: "story-1",
    filter: "weddings",
    image: "/ontor-events/hero-dhaka-wedding.jpg",
    eventTitle: {
      en: "Grand Dhaka Wedding Reception",
      bn: "ঢাকা গ্র্যান্ড বিয়ের রিসেপশন",
    },
    eventTypeEn: "Wedding Reception",
    location: { en: "Banani, Dhaka", bn: "বনানী, ঢাকা" },
    guests: { en: "700 guests", bn: "৭০০ অতিথি" },
    quote: {
      en: "Every marigold arch, chandelier cue, and dinner table ran right on schedule. Our families actually got to sit down and enjoy the reception instead of chasing vendors.",
      bn: "স্টেজের প্রতিটি ফুল, ঝাড়বাতি ও ডিনার পরিবেশন ঠিক সময়মতো চলেছে। ভেন্ডরদের পেছনে না দৌড়ে আমাদের দুই পরিবার নিশ্চিন্তে পুরো অনুষ্ঠান উপভোগ করতে পেরেছে।",
    },
    client: { en: "FARZANA & RAFIQ RAHMAN", bn: "ফারজানা ও রফিক রহমান" },
    date: { en: "JAN 2026", bn: "জানু ২০২৬" },
  },
  {
    id: "story-2",
    filter: "weddings",
    image: "/ontor-events/holud-celebration.jpg",
    eventTitle: {
      en: "Marigold Courtyard Gaye Holud",
      bn: "গাঁদা ফুলের গায়ে হলুদ ও মেহেদি",
    },
    eventTypeEn: "Gaye Holud & Mehendi",
    location: { en: "Gulshan, Dhaka", bn: "গুলশান, ঢাকা" },
    guests: { en: "350 guests", bn: "৩৫০ অতিথি" },
    quote: {
      en: "We wanted warm cane lanterns, fresh marigold garlands, and traditional brass trays without clutter. Ontor matched our mockup down to the fabric shade and stayed inside our BDT budget.",
      bn: "আমরা চেয়েছিলাম বেতের লণ্ঠন, তাজা গাঁদা ফুল ও পিতলের ডালায় ছিমছাম হলুদ। অন্তর আমাদের মকআপের রঙের সাথে হুবহু মিলিয়ে বাজেটের মধ্যেই সব সাজিয়েছে।",
    },
    client: { en: "NUSRAT JAHAN & FAMILY", bn: "নুসরাত জাহান ও পরিবার" },
    date: { en: "DEC 2025", bn: "ডিসে ২০২৫" },
  },
  {
    id: "story-3",
    filter: "parties",
    image: "/ontor-events/birthday-party.jpg",
    eventTitle: {
      en: "Banani Milestone Birthday Dinner",
      bn: "বনানী মাইলস্টোন জন্মদিনের আয়োজন",
    },
    eventTypeEn: "Birthday Party",
    location: { en: "Banani, Dhaka", bn: "বনানী, ঢাকা" },
    guests: { en: "110 guests", bn: "১১০ অতিথি" },
    quote: {
      en: "From the cream-and-amber balloon arch to the kids activity corner and candlelit dessert table, the team turned our hall into a warm family evening in four hours.",
      bn: "বেলুন-ফ্লোরাল আর্চ থেকে শুরু করে বাচ্চাদের খেলার কর্নার ও কেক টেবিল, মাত্র চার ঘণ্টায় পুরো হলটিকে সুন্দর পারিবারিক আসরে রূপান্তর করে দিয়েছে।",
    },
    client: { en: "TANVIR & SADIA AHMED", bn: "তানভীর ও সাদিয়া আহমেদ" },
    date: { en: "FEB 2026", bn: "ফেব্রু ২০২৬" },
  },
  {
    id: "story-4",
    filter: "parties",
    image: "/ontor-events/house-party.jpg",
    eventTitle: {
      en: "Twilight Rooftop House Party",
      bn: "গোধূলি রুফটপ হাউস পার্টি",
    },
    eventTypeEn: "House & Rooftop Party",
    location: { en: "Baridhara, Dhaka", bn: "বারিধারা, ঢাকা" },
    guests: { en: "85 guests", bn: "৮৫ অতিথি" },
    quote: {
      en: "They brought linen lounge seating, warm string lights, live kebab stations, and acoustic sound straight up to our 7th-floor rooftop and cleared everything spotless by midnight.",
      bn: "আমাদের ৭ম তলার ছাদে লিনেন লাউঞ্জ, স্ট্রিং লাইট, লাইভ কাবাব স্টেশন ও সাউন্ড বসিয়ে রাত ১২টার আগেই সবকিছু পরিষ্কারভাবে গুছিয়ে দিয়েছে।",
    },
    client: { en: "MAHIR CHOWDHURY", bn: "মাহির চৌধুরী" },
    date: { en: "NOV 2025", bn: "নভে ২০২৫" },
  },
  {
    id: "story-5",
    filter: "corporate",
    image: "/ontor-events/corporate-summit.jpg",
    eventTitle: {
      en: "Executive Annual Summit & Gala",
      bn: "বার্ষিক কর্পোরেট সামিট ও গালা",
    },
    eventTypeEn: "Corporate Summit & Awards",
    location: { en: "ICCB, Dhaka", bn: "আইসিসিবি, ঢাকা" },
    guests: { en: "1,200 attendees", bn: "১,২০০ অংশগ্রহণকারী" },
    quote: {
      en: "Procurement received a clean itemised BDT quotation in 18 hours. Badge check-in, dual LED walls, and executive dining ran without a single AV hiccup.",
      bn: "১৮ ঘণ্টার মধ্যেই আমাদের প্রকিউরমেন্ট টিম বিস্তারিত BDT কোটেশন পেয়েছে। ব্যাজ চেক-ইন, এলইডি স্ক্রিন ও গালা ডিনারে কোনো ত্রুটি ছিল না।",
    },
    client: { en: "SABRINA KABIR · OPERATIONS LEAD", bn: "সাবরিনা কবির · অপারেশনস লিড" },
    date: { en: "JAN 2026", bn: "জানু ২০২৬" },
  },
  {
    id: "story-6",
    filter: "destinations",
    image: "/ontor-events/coxs-bazar-wedding.jpg",
    eventTitle: {
      en: "Inani Sunset Beachfront Wedding",
      bn: "ইনানী সমুদ্রসৈকতে বিয়ের আয়োজন",
    },
    eventTypeEn: "Cox's Bazar Destination Wedding",
    location: { en: "Inani, Cox's Bazar", bn: "ইনানী, কক্সবাজার" },
    guests: { en: "260 guests", bn: "২৬০ অতিথি" },
    quote: {
      en: "Ontor handled resort room blocks, airport coaches from Dhaka, and a wind-braced linen pavilion right on the sand at sunset. Guests still talk about that evening.",
      bn: "রিসোর্ট রুম বুকিং, এয়ারপোর্ট ট্রান্সফার এবং সমুদ্রের পাড়ে সূর্যাস্তের সময় লিনেন প্যাভিলিয়ন, সবকিছুই অন্তর দারুণভাবে সামলেছে।",
    },
    client: { en: "ZAYAN & MAISHA KARIM", bn: "জায়ান ও মাইশা করিম" },
    date: { en: "FEB 2026", bn: "ফেব্রু ২০২৬" },
  },
  {
    id: "story-7",
    filter: "destinations",
    image: "/ontor-events/sundarbans-retreat.jpg",
    eventTitle: {
      en: "Chartered Sundarbans River Retreat",
      bn: "সুন্দরবন প্রাইভেট রিভার রিট্রিট",
    },
    eventTypeEn: "Sundarbans Group Retreat",
    location: { en: "Khulna · Sundarbans", bn: "খুলনা · সুন্দরবন" },
    guests: { en: "65 guests", bn: "৬৫ অতিথি" },
    quote: {
      en: "Our 3-day leadership offsite aboard a private teak river vessel had warm lantern dinners, crisp workshop AV, and zero logistical friction from Khulna pier back to Dhaka.",
      bn: "প্রাইভেট ক্রুজ জাহাজে আমাদের তিন দিনের কর্পোরেট রিট্রিটে লণ্ঠন-আলোকিত ডিনার ও ওয়ার্কশপ আয়োজন ছিল অনবদ্য।",
    },
    client: { en: "ASHFAQUL ISLAM · MANAGING PARTNER", bn: "আশফাকুল ইসলাম · ম্যানেজিং পার্টনার" },
    date: { en: "DEC 2025", bn: "ডিসে ২০২৫" },
  },
  {
    id: "story-8",
    filter: "weddings",
    image: "/ontor-events/catering-feast.jpg",
    eventTitle: {
      en: "Royal Kacchi & Live Counters Walima",
      bn: "ঐতিহ্যবাহী কাচ্চি ও লাইভ কাউন্টার ওয়ালিমা",
    },
    eventTypeEn: "Wedding Catering & Walima",
    location: { en: "Bashundhara, Dhaka", bn: "বসুন্ধরা, ঢাকা" },
    guests: { en: "600 guests", bn: "৬০০ অতিথি" },
    quote: {
      en: "The brass chafing display, fresh mutton kacchi, live borhani, and uniformed waitstaff kept every table served hot across three dinner seatings.",
      bn: "পিতলের পাত্রে গরম কাচ্চি বিরিয়ানি, লাইভ বোরহানি ও দক্ষ পরিবেশন টিমের কারণে তিনটি শিফটেই প্রতিটি টেবিলে খাবার সময়মতো পৌঁছেছে।",
    },
    client: { en: "TARIQUL & NABILA HASAN", bn: "তারিকুল ও নাবিলা হাসান" },
    date: { en: "MAR 2026", bn: "মার্চ ২০২৬" },
  },
];

export function GallerySection() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const visibleStories = useMemo(() => {
    if (activeFilter === "all") return SHOWCASE_STORIES;
    return SHOWCASE_STORIES.filter((item) => item.filter === activeFilter);
  }, [activeFilter]);

  const safeIndex = activeIndex < visibleStories.length ? activeIndex : 0;
  const current = visibleStories[safeIndex] ?? SHOWCASE_STORIES[0];

  const handleFilterChange = (nextFilter: FilterKey) => {
    setActiveFilter(nextFilter);
    setActiveIndex(0);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % visibleStories.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? visibleStories.length - 1 : prev - 1
    );
  };

  const currentNumber = String(safeIndex + 1).padStart(2, "0");
  const totalNumber = String(visibleStories.length).padStart(2, "0");

  return (
    <section
      id="gallery"
      data-header="dark"
      className="bg-[#FCF6EC] text-[#27221A] py-20 md:py-28 px-6 border-t border-[#27221A]/20"
    >
      <div className="mx-auto max-w-[1380px] space-y-10">
        {/* Category Filter Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#27221A]/20 pb-6">
          <div className="space-y-3">
            <div className="w-[216px] border-t border-[#27221A] pt-2.5">
              <span className="ontor-eyebrow text-[#27221A]">
                {locale === "en" ? "PORTFOLIO & CLIENT STORIES" : "গ্যালারি ও গ্রাহক মতামত"}
              </span>
            </div>
            <h2 className="ontor-h2 text-[#27221A]">
              {locale === "en" ? "Recent events" : "সাম্প্রতিক আয়োজন"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleFilterChange(tab.key)}
                  className={`px-3.5 py-2 ontor-h6 border transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#27221A] text-[#FCF6EC] border-[#27221A]"
                      : "bg-transparent text-[#27221A] border-[#27221A]/25 hover:border-[#27221A] hover:bg-[#F3EDE2]"
                  }`}
                >
                  {tab.label[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Vertical Rail + Editorial Story Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-[118px_1fr] gap-8 lg:gap-0 min-h-[600px]">
          {/* Left Vertical Thumbnail Rail (48x59 thumbs + 01 / 08 counter, no desktop scrollbar) */}
          <div className="flex lg:flex-col justify-between lg:border-r lg:border-[#27221A]/15 lg:pr-6">
            <div className="flex lg:flex-col gap-3.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              {visibleStories.map((item, idx) => {
                const isActive = idx === safeIndex;
                const itemNum = String(idx + 1).padStart(2, "0");
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`${item.eventTitle[locale]} (${itemNum})`}
                    className="group flex flex-col items-start gap-1.5 shrink-0 cursor-pointer"
                  >
                    <div
                      className={`h-[59px] w-[48px] overflow-hidden bg-[#E5DDD0] transition-all duration-300 ${
                        isActive
                          ? "opacity-100 ring-1 ring-[#27221A] ring-offset-2 ring-offset-[#FCF6EC]"
                          : "opacity-45 hover:opacity-85"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.eventTitle[locale]}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span
                      className={`ontor-h6 transition-opacity ${
                        isActive ? "opacity-100 text-[#27221A]" : "opacity-40"
                      }`}
                    >
                      ({itemNum})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-1.5 pt-6 ontor-h5 text-[#27221A]">
              <span>{currentNumber}</span>
              <span className="opacity-35">/</span>
              <span className="opacity-45">{totalNumber}</span>
            </div>
          </div>

          {/* Right Main Stage */}
          <div className="lg:pl-10 flex flex-col gap-10">
            {/* Top Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27221A]/15 pb-4">
              <div className="inline-flex items-center gap-2 ontor-h6 text-[#27221A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D2942D]" />
                <span>
                  {locale === "en"
                    ? "EVENTS CRAFTED ACROSS BANGLADESH"
                    : "বাংলাদেশজুড়ে সফল ইভেন্টসমূহ"}
                </span>
              </div>

              <div className="inline-flex flex-wrap items-center gap-2.5 ontor-h6 text-[#27221A]">
                <span>4.9</span>
                <span
                  aria-label="4.9 out of 5 stars"
                  className="tracking-widest text-[11px] text-[#D2942D]"
                >
                  ★★★★★
                </span>
                <span className="opacity-30">·</span>
                <span>
                  {locale === "en"
                    ? "DHAKA, COX'S BAZAR & SUNDARBANS"
                    : "ঢাকা, কক্সবাজার ও সুন্দরবন"}
                </span>
              </div>
            </div>

            {/* Quote + Large Wipe-Transition Event Photo */}
            <div className="flex-1 my-auto grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-10 items-center">
              <div className="flex flex-col justify-between gap-8">
                <div
                  key={`meta-${current.id}`}
                  className="space-y-3 ontor-dropdown-enter"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                      {current.eventTitle[locale]}
                    </span>
                    <span className="ontor-h6 text-[#27221A]/65">
                      {current.location[locale]} · {current.guests[locale]}
                    </span>
                  </div>

                  <blockquote className="ontor-h3 text-[#27221A] leading-[1.14] max-w-[700px]">
                    &ldquo;{current.quote[locale]}&rdquo;
                  </blockquote>
                </div>

                {/* Verified Client Bar */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-b border-[#27221A]/15 py-4 ontor-h6 text-[#27221A]">
                  <span>{current.client[locale]}</span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircleIcon className="h-3.5 w-3.5 text-[#D2942D]" />
                    <span>
                      {locale === "en" ? "VERIFIED CLIENT" : "যাচাইকৃত গ্রাহক"}
                    </span>
                  </span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="tracking-widest text-[11px] text-[#D2942D]">
                    ★★★★★
                  </span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="text-[#27221A]/65">{current.date[locale]}</span>
                </div>

                {/* Action Row: CTA + Full Gallery Link + Prev / Next Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openEnquiry({
                          eventType: current.eventTypeEn,
                          message: `Inspired by showcase: ${current.eventTitle.en} (${current.location.en})`,
                        })
                      }
                      className="ontor-circle-btn ontor-circle-btn--dark"
                    >
                      <span className="ontor-circle-btn__box">
                        {locale === "en"
                          ? "PLAN A SIMILAR EVENT"
                          : "অনুরূপ ইভেন্ট পরিকল্পনা করুন"}
                      </span>
                      <span className="ontor-circle-btn__circle">
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <Link
                      href="/gallery"
                      className="ontor-rect-btn ontor-rect-btn--outline-dark px-4 py-2.5"
                    >
                      <span>
                        {locale === "en" ? "FULL GALLERY" : "সম্পূর্ণ গ্যালারি"}
                      </span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label={locale === "en" ? "Previous event" : "পূর্ববর্তী ইভেন্ট"}
                      className="h-10 w-10 border border-[#27221A]/30 flex items-center justify-center text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label={locale === "en" ? "Next event" : "পরবর্তী ইভেন্ট"}
                      className="h-10 w-10 border border-[#27221A]/30 flex items-center justify-center text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Large Architectural Event Photo with Curtain Wipe */}
              <div className="relative h-[360px] sm:h-[440px] w-full overflow-hidden bg-[#E5DDD0] border border-[#27221A]/15">
                {visibleStories.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <img
                      key={item.id}
                      src={item.image}
                      alt={item.eventTitle[locale]}
                      style={{
                        clipPath: isActive
                          ? "inset(0% 0% 0% 0%)"
                          : "inset(100% 0% 0% 0%)",
                        transform: isActive ? "scale(1)" : "scale(1.1)",
                        zIndex: isActive ? 2 : 1,
                      }}
                      className="ontor-wipe-img absolute inset-0 h-full w-full object-cover"
                    />
                  );
                })}
                <div className="pointer-events-none absolute bottom-3 right-3 z-10 bg-[#27221A]/80 px-2.5 py-1 ontor-h6 text-[#FCF6EC]">
                  {current.location[locale]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
