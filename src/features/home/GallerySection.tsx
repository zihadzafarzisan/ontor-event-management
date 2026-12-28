"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/LocaleContext";
import { SHOWCASE_PROJECTS, type ShowcaseProject } from "@/data/site";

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

function mapProjectToFilter(
  category: ShowcaseProject["category"]
): Exclude<FilterKey, "all"> {
  switch (category) {
    case "weddings":
    case "catering":
      return "weddings";
    case "birthdays":
    case "house-parties":
      return "parties";
    case "corporate":
    case "stage-av":
      return "corporate";
    case "destinations":
      return "destinations";
  }
}

export function GallerySection() {
  const { locale } = useLocale();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const visibleStories = useMemo(() => {
    if (activeFilter === "all") return SHOWCASE_PROJECTS;
    return SHOWCASE_PROJECTS.filter(
      (item) => mapProjectToFilter(item.category) === activeFilter
    );
  }, [activeFilter]);

  const safeIndex = activeIndex < visibleStories.length ? activeIndex : 0;
  const current = visibleStories[safeIndex] ?? SHOWCASE_PROJECTS[0];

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
                    aria-label={`${item.title[locale]} (${itemNum})`}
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
                        alt={item.alt[locale]}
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
                <span className="text-[#D2942D]">4.9 / 5</span>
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
                      {current.title[locale]}
                    </span>
                    <span className="ontor-h6 text-[#27221A]/65">
                      {current.location[locale]} · {current.guests[locale]}
                    </span>
                  </div>

                  <blockquote className="ontor-h3 text-[#27221A] leading-[1.14] max-w-[700px]">
                    &ldquo;{current.clientQuote.text[locale]}&rdquo;
                  </blockquote>
                </div>

                {/* Verified Client Bar */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-b border-[#27221A]/15 py-4 ontor-h6 text-[#27221A]">
                  <span>{current.clientQuote.author[locale]}</span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircleIcon className="h-3.5 w-3.5 text-[#D2942D]" />
                    <span>
                      {locale === "en" ? "VERIFIED CLIENT" : "যাচাইকৃত গ্রাহক"}
                    </span>
                  </span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="text-[#D2942D]">5.0 / 5</span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="text-[#27221A]/65">{current.date[locale]}</span>
                </div>

                {/* Action Row: Full Gallery Link + Prev / Next Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href="/gallery"
                    className="ontor-rect-btn ontor-rect-btn--outline-dark px-4 py-2.5"
                  >
                    <span>
                      {locale === "en" ? "FULL GALLERY" : "সম্পূর্ণ গ্যালারি"}
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>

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
                      alt={item.alt[locale]}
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
