"use client";

import React from "react";
import { UI_COPY } from "@/data/brand";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function FinalCtaBand() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  return (
    <section id="contact" className="bg-teal text-white py-16">
      <div className="section-container text-center space-y-5">
        <h2 className="heading-lg font-bold text-white">
          {locale === "en"
            ? "Start Planning Your Event"
            : "আজই আপনার ইভেন্ট পরিকল্পনা শুরু করুন"}
        </h2>
        <p className="max-w-xl mx-auto text-sm md:text-base text-white/85">
          {locale === "en"
            ? "Share your event details online and receive a free itemised BDT quotation based on your guest count and preferred venue."
            : "আপনার পরিকল্পনা জানান এবং অতিথি সংখ্যা ও ভেন্যু অনুযায়ী বিনামূল্যে বিস্তারিত BDT কোটেশন পান।"}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <a href="#planner" className="btn-gold px-7 py-3.5 text-sm md:text-base">
            {UI_COPY.ctaGetFreeQuote[locale]}
          </a>
          <button
            type="button"
            onClick={() => openEnquiry()}
            className="btn-outline-light px-7 py-3.5 text-sm md:text-base"
          >
            {locale === "en" ? "Send an Enquiry" : "অনুসন্ধান পাঠান"}
          </button>
        </div>
      </div>
    </section>
  );
}
