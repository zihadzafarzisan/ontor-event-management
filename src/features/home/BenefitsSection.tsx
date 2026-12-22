"use client";

import React from "react";
import { UI_COPY } from "@/data/brand";
import { BENEFITS } from "@/data/steps-benefits";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function BenefitsSection() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  return (
    <section id="why" className="py-16 md:py-20 bg-ivory">
      <div className="section-container space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              {locale === "en" ? "Why Ontor Event Management" : "কেন আমাদের বেছে নেবেন"}
            </span>
            <h2 className="heading-lg font-bold text-navy">
              {locale === "en"
                ? "You Celebrate. We Handle the Details."
                : "আপনি উদযাপন করুন। বাকি দায়িত্ব আমাদের।"}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#planner" className="btn-gold text-sm">
              {locale === "en" ? "Plan My Event" : "ইভেন্ট পরিকল্পনা"}
            </a>
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="btn-outline-navy text-sm"
            >
              {UI_COPY.ctaGetFreeQuote[locale]}
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title.en}
              className="rounded-xl border border-card-border border-l-4 border-l-gold bg-white p-5 space-y-1.5 shadow-xs"
            >
              <h3 className="text-sm font-bold text-navy">{benefit.title[locale]}</h3>
              <p className="text-xs text-navy/70 leading-relaxed">{benefit.text[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
