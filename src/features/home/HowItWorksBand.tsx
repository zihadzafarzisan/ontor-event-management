"use client";

import React from "react";
import { STEPS } from "@/data/steps-benefits";
import { useLocale } from "@/components/LocaleContext";

export function HowItWorksBand() {
  const { locale } = useLocale();

  return (
    <section className="py-12 md:py-16 bg-navy text-white">
      <div className="section-container space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-gold">
            {locale === "en" ? "How It Works" : "কিভাবে কাজ করে"}
          </span>
          <h2 className="heading-lg font-bold text-white">
            {locale === "en" ? "Four Simple Steps to Celebrate" : "উদযাপনের চারটি সহজ ধাপ"}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-white/15 bg-white/5 p-6 space-y-2"
            >
              <span className="text-2xl font-bold text-gold">{step.number}</span>
              <h3 className="text-lg font-bold text-white">{step.title[locale]}</h3>
              <p className="text-sm text-white/75 leading-relaxed">{step.text[locale]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
