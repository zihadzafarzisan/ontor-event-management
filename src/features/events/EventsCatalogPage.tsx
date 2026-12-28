"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { OCCASIONS, ONTOR_EVENT_PHOTOS, UI_COPY, type OccasionItem } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import { getOccasionMeta } from "./event-showcase-map";

type CategoryFilter = "all" | OccasionItem["category"];

const CATEGORY_TABS: Array<{
  key: CategoryFilter;
  label: { en: string; bn: string };
}> = [
  { key: "all", label: { en: "All Events", bn: "সকল ইভেন্ট" } },
  { key: "social", label: { en: "Social & Family", bn: "পারিবারিক" } },
  { key: "corporate", label: { en: "Corporate", bn: "কর্পোরেট" } },
  { key: "cultural", label: { en: "Cultural & Campus", bn: "সাংস্কৃতিক" } },
  { key: "special", label: { en: "Destinations & Custom", bn: "ডেস্টিনেশন" } },
];

export function EventsCatalogPage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

  const filteredOccasions = useMemo(() => {
    if (activeCategory === "all") return OCCASIONS;
    return OCCASIONS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Architectural Photographic Hero */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src={ONTOR_EVENT_PHOTOS.heroDhakaWedding}
          alt={
            isEn
              ? "Events produced by Ontor Event Management across Bangladesh"
              : "বাংলাদেশজুড়ে অন্তর ইভেন্ট ম্যানেজমেন্টের আয়োজন"
          }
          className="absolute inset-0 h-full w-full object-cover opacity-30 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/75 to-[#27221A]/55 pointer-events-none" />

        <div className="relative z-10 section-container py-16 md:py-24 space-y-6">
          <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
            <Sparkles className="h-3.5 w-3.5" />
            {isEn ? "18 EVENT TYPES · BANGLADESH" : "১৮টি ইভেন্ট ধরন · বাংলাদেশ"}
          </span>
          <h1 className="ontor-h1 text-[#FCF6EC] max-w-3xl">
            {isEn ? "Events We Plan" : "সকল ইভেন্ট"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
            {isEn
              ? "Pick any event type below to view its setup scope, sample projects, recommended venues, and direct BDT planning options."
              : "যেকোনো ইভেন্ট বেছে নিয়ে তার প্রস্তুতি, নমুনা প্রজেক্ট, উপযুক্ত ভেন্যু এবং বিডিটি পরিকল্পনা দেখুন।"}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/planner"
              className="ontor-circle-btn ontor-circle-btn--light"
            >
              <span className="ontor-circle-btn__box">
                {isEn ? "OPEN EVENT PLANNER" : "ইভেন্ট প্ল্যানার খুলুন"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="btn-outline-light py-3 px-5 cursor-pointer"
            >
              {UI_COPY.ctaGetFreeQuote[locale]}
            </button>
          </div>
        </div>
      </section>

      {/* Category Filter + 18 Events Architectural Grid */}
      <section className="section-container py-16 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27221A]/20 pb-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => {
              const selected = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`border px-3.5 py-2 ontor-h6 transition-colors cursor-pointer ${
                    selected
                      ? "border-[#27221A] bg-[#27221A] text-[#FCF6EC]"
                      : "border-[#27221A]/25 bg-transparent text-[#27221A] hover:border-[#27221A] hover:bg-[#F3EDE2]"
                  }`}
                >
                  {tab.label[locale]}
                </button>
              );
            })}
          </div>

          <span className="ontor-h6 text-[#27221A]/60">
            {String(filteredOccasions.length).padStart(2, "0")}{" "}
            {isEn ? "EVENT TYPES" : "ধরনের ইভেন্ট"}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#27221A]/20">
          {filteredOccasions.map((occasion, idx) => {
            const meta = getOccasionMeta(occasion);
            return (
              <Link
                key={occasion.id}
                href={`/events/${occasion.id}`}
                className="group border-r border-b border-[#27221A]/20 bg-[#FCF6EC] hover:bg-[#F3EDE2] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 w-full overflow-hidden bg-[#27221A]">
                    <img
                      src={meta.image}
                      alt={occasion.title[locale]}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#27221A]/80 via-[#27221A]/15 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="bg-[#27221A]/85 px-2 py-0.5 ontor-h6 text-[#FCF6EC]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="bg-[#FCF6EC]/90 px-2 py-0.5 ontor-h6 text-[#27221A]">
                        {meta.categoryLabel[locale]}
                      </span>
                    </div>
                    <span className="absolute bottom-3 left-3 ontor-h6 text-[#FCF6EC]/85">
                      {meta.typicalGuests[locale]}
                    </span>
                  </div>

                  <div className="p-6 space-y-2.5">
                    <h2 className="ontor-h4 text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                      {occasion.title[locale]}
                    </h2>
                    <p className="ontor-p-sm text-[#27221A]/75 leading-relaxed">
                      {occasion.hook[locale]}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[#27221A]/10 flex items-center justify-between ontor-h6 text-[#27221A]">
                  <span>{isEn ? "VIEW EVENT DETAILS" : "বিস্তারিত দেখুন"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
