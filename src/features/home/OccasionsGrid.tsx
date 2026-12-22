"use client";

import React from "react";
import { ArrowRight, CalendarHeart } from "lucide-react";
import { OCCASIONS } from "@/data/occasions";
import { useLocale } from "@/components/LocaleContext";

export function OccasionsGrid() {
  const { locale } = useLocale();

  return (
    <section id="events" className="py-16 md:py-20 bg-ivory">
      <div className="section-container space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-teal">
            {locale === "en" ? "Choose your occasion" : "আপনার আয়োজন বেছে নিন"}
          </span>
          <h2 className="heading-lg font-bold text-navy">
            {locale === "en"
              ? "18 Occasion Categories, One Planning Team"
              : "১৮ ধরনের আয়োজন, একটি পরিকল্পনা টিম"}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {OCCASIONS.map((item) => (
            <a
              key={item.id}
              href="#planner"
              className="group flex flex-col overflow-hidden rounded-xl border border-card-border bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className={`h-24 bg-gradient-to-br ${item.gradient} p-3 flex items-end justify-between`}
              >
                <CalendarHeart className="h-6 w-6 text-gold/90" />
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                  {item.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-navy group-hover:text-teal transition-colors">
                    {item.title[locale]}
                  </h3>
                  <p className="text-xs text-navy/70 leading-snug">
                    {item.hook[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
                  {locale === "en" ? "Plan your event" : "পরিকল্পনা করুন"}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
