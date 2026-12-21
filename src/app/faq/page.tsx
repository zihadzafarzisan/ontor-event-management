"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { MAIN_FAQS, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export default function FaqPage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  return (
    <div className="py-14 md:py-20 bg-ivory">
      <div className="section-container max-w-3xl space-y-10">
        <div className="space-y-2 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-teal">
            {UI_COPY.nav.faq[locale]}
          </span>
          <h1 className="heading-lg font-bold text-navy">
            {locale === "en" ? "Frequently Asked Questions" : "সচরাচর জিজ্ঞাসিত প্রশ্ন"}
          </h1>
          <p className="text-sm text-navy/75">
            {locale === "en"
              ? "Everything you need to know about quotations, venue preferences, and bookings."
              : "কোটেশন, ভেন্যু পছন্দ ও বুকিং সংক্রান্ত প্রয়োজনীয় তথ্য।"}
          </p>
        </div>

        <div className="space-y-3">
          {MAIN_FAQS.map((faq) => (
            <details
              key={faq.q.en}
              className="group rounded-xl border border-card-border bg-white p-5 open:shadow-xs"
            >
              <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-semibold text-sm md:text-base text-navy">
                <span>{faq.q[locale]}</span>
                <ChevronDown className="h-4 w-4 text-navy/50 transition-transform group-open:rotate-180 shrink-0" />
              </summary>
              <p className="mt-3 text-sm text-navy/75 leading-relaxed border-t border-card-border pt-3">
                {faq.a[locale]}
              </p>
            </details>
          ))}
        </div>

        <div className="rounded-2xl bg-navy text-white p-8 text-center space-y-4">
          <h2 className="text-xl font-bold">
            {locale === "en" ? "Still have questions?" : "আরও কোনো প্রশ্ন আছে?"}
          </h2>
          <p className="text-sm text-white/75">
            {locale === "en"
              ? "Send us an enquiry and our planning team will respond with clear details."
              : "আমাদের সাথে যোগাযোগ করুন, আমাদের টিম বিস্তারিত জানিয়ে দেবে।"}
          </p>
          <button type="button" onClick={() => openEnquiry()} className="btn-gold text-sm px-6 py-3">
            {UI_COPY.ctaGetFreeQuote[locale]}
          </button>
        </div>
      </div>
    </div>
  );
}
