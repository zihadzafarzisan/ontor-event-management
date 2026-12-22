"use client";

import React, { useState } from "react";
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from "@/data/gallery";
import { useLocale } from "@/components/LocaleContext";

export function GallerySection() {
  const { locale } = useLocale();
  const [galleryFilter, setGalleryFilter] = useState("All");

  const visibleGallery =
    galleryFilter === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  return (
    <section id="gallery" className="py-16 md:py-20 bg-ivory">
      <div className="section-container space-y-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              {locale === "en" ? "Inspiration Gallery" : "ইভেন্ট গ্যালারি"}
            </span>
            <h2 className="heading-lg font-bold text-navy">
              {locale === "en"
                ? "Event Setups & Stage Concepts"
                : "ইভেন্ট সেটআপ ও স্টেজ কনসেপ্ট"}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {GALLERY_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setGalleryFilter(category)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  galleryFilter === category
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-navy border-card-border hover:border-teal hover:text-teal"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleGallery.map((item) => (
            <div
              key={item.id}
              className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${item.gradient} aspect-[4/3] p-5 flex flex-col justify-end text-white shadow-sm`}
            >
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold">
                  {item.category}
                </span>
                <h3 className="text-base font-bold leading-snug">{item.title[locale]}</h3>
                <p className="text-xs text-white/80">{item.subtitle[locale]}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-navy/60">
          {locale === "en"
            ? "Sample concept tiles. Replace with your own event photography in /public/images/."
            : "প্রিভিউ কনসেপ্ট টাইলস। পরবর্তীতে নিজস্ব ইভেন্ট ছবি যুক্ত করতে পারবেন।"}
        </p>
      </div>
    </section>
  );
}
