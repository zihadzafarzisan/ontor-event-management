"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { SITE_BRAND, UI_COPY } from "@/data/brand";
import { useLocale } from "@/components/LocaleContext";

export function HeroSection() {
  const { locale } = useLocale();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1929] via-navy to-[#174645] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,#d4b475,transparent_50%)]" />
      <div className="section-container relative py-16 md:py-24 grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-gold">
            {UI_COPY.heroEyebrow[locale]}
          </span>
          <h1 className="heading-xl font-bold text-white">
            {UI_COPY.heroTitle[locale]}
          </h1>
          <p className="max-w-xl text-base md:text-lg text-white/80 leading-relaxed">
            {UI_COPY.heroSubtitle[locale]}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a href="#planner" className="btn-gold text-sm md:text-base px-6 py-3.5">
              {UI_COPY.ctaStartDesign[locale]}
            </a>
            <a href="#events" className="btn-outline-light text-sm md:text-base px-6 py-3.5">
              {UI_COPY.ctaExploreIdeas[locale]}
            </a>
          </div>
        </div>

        {/* Arched Glassmorphic Brand Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div
            className="w-full max-w-xs border border-gold/40 bg-white/10 backdrop-blur-md p-8 text-center shadow-2xl space-y-5"
            style={{ borderRadius: "140px 140px 14px 14px" }}
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy border-2 border-gold text-gold shadow-lg">
              <Sparkles className="h-9 w-9" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                {SITE_BRAND.shortName}
              </p>
              <p className="text-2xl font-bold tracking-tight text-white">
                {UI_COPY.heroArchTagline[locale]}
              </p>
              <p className="text-xs text-white/75">
                {locale === "en"
                  ? "Weddings · Corporate · Destination Events"
                  : "বিয়ে · কর্পোরেট · ডেস্টিনেশন ইভেন্ট"}
              </p>
            </div>
            <div className="border-t border-white/15 pt-4 text-xs text-white/80">
              {locale === "en"
                ? "Dhaka · Cox's Bazar · Sundarbans"
                : "ঢাকা · কক্সবাজার · সুন্দরবন"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
