"use client";

import React from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { MAIN_FAQS, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export default function FaqPage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Architectural Header */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src="/ontor-events/holud-celebration.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-22 pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#27221A]/75 pointer-events-none" />
        <div className="relative z-10 section-container max-w-4xl py-16 md:py-24 space-y-4">
          <div className="w-[180px] border-t border-[#FCF6EC]/45 pt-2.5">
            <span className="ontor-eyebrow text-[#D2942D]">
              {UI_COPY.nav.faq[locale]}
            </span>
          </div>
          <h1 className="ontor-h1 text-[#FCF6EC]">
            {isEn ? "Frequently Asked Questions" : "সচরাচর জিজ্ঞাসিত প্রশ্ন"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-xl">
            {isEn
              ? "Clear answers on itemised BDT quotations, venue preferences, booking confirmation, and on-day execution."
              : "কোটেশন, ভেন্যু পছন্দ ও বুকিং সংক্রান্ত প্রয়োজনীয় তথ্য।"}
          </p>
        </div>
      </section>

      <div className="section-container max-w-4xl py-16 space-y-14">
        <div className="border-t border-[#27221A]/20">
          {MAIN_FAQS.map((faq, idx) => (
            <details
              key={faq.q.en}
              className="group border-b border-[#27221A]/20 py-6"
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
                <div className="flex items-baseline gap-4">
                  <span className="ontor-h6 text-[#D2942D] shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-semibold text-base md:text-lg text-[#27221A]">
                    {faq.q[locale]}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 text-[#27221A]/55 transition-transform group-open:rotate-180 shrink-0" />
              </summary>
              <p className="mt-4 pl-8 ontor-p-sm text-[#27221A]/75 leading-relaxed">
                {faq.a[locale]}
              </p>
            </details>
          ))}
        </div>

        {/* Bottom Direct Enquiry Band */}
        <div className="bg-[#27221A] text-[#FCF6EC] p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="ontor-eyebrow text-[#D2942D] block">
              {isEn ? "BANANI PLANNING DESK" : "বনানী প্ল্যানিং ডেস্ক"}
            </span>
            <h2 className="ontor-h3 text-[#FCF6EC]">
              {isEn ? "Still have questions?" : "আরও কোনো প্রশ্ন আছে?"}
            </h2>
            <p className="ontor-p-sm text-[#FCF6EC]/75">
              {isEn
                ? "Send us an enquiry and our planning team will respond with clear BDT details."
                : "আমাদের সাথে যোগাযোগ করুন, আমাদের টিম বিস্তারিত জানিয়ে দেবে।"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openEnquiry()}
            className="ontor-circle-btn ontor-circle-btn--light shrink-0"
          >
            <span className="ontor-circle-btn__box">
              {UI_COPY.ctaGetFreeQuote[locale]}
            </span>
            <span className="ontor-circle-btn__circle">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
