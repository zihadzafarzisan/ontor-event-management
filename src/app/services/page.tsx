"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export default function ServicesPage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  return (
    <div className="py-14 md:py-20 bg-ivory">
      <div className="section-container space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-teal">
            {UI_COPY.nav.services[locale]}
          </span>
          <h1 className="heading-lg font-bold text-navy">
            {locale === "en"
              ? "Full-Service Event Capabilities"
              : "আমাদের সম্পূর্ণ ইভেন্ট সেবাসমূহ"}
          </h1>
          <p className="text-sm md:text-base text-navy/75">
            {locale === "en"
              ? "Review our eight core services. Each includes a dedicated coordinator, an itemised BDT quotation, and on-day floor supervision."
              : "আমাদের ৮টি মূল সেবা সম্পর্কে জানুন। প্রতিটির সাথে রয়েছে দক্ষ সমন্বয় ও স্বচ্ছ বাজেট।"}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-card-border bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`h-32 bg-gradient-to-br ${service.gradient} p-5 flex items-end`}>
                <CheckCircle2 className="h-7 w-7 text-gold" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-navy group-hover:text-teal transition-colors">
                    {service.title[locale]}
                  </h2>
                  <p className="text-sm text-navy/75 leading-relaxed">
                    {service.tagline[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                  {locale === "en" ? "Explore service" : "বিস্তারিত দেখুন"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl bg-teal p-8 text-white text-center space-y-4">
          <h2 className="text-2xl font-bold">
            {locale === "en" ? "Need a custom combination?" : "কাস্টম প্যাকেজ প্রয়োজন?"}
          </h2>
          <p className="text-sm text-white/85 max-w-xl mx-auto">
            {locale === "en"
              ? "Combine decor, catering, AV, transport, and hotel stays in one itemised quotation."
              : "ডেকোরেশন, ক্যাটারিং, এভি, পরিবহন ও আবাসন, সব একসাথে একটি কোটেশনে নিন।"}
          </p>
          <button type="button" onClick={() => openEnquiry()} className="btn-gold text-sm px-6 py-3">
            {UI_COPY.ctaGetFreeQuote[locale]}
          </button>
        </div>
      </div>
    </div>
  );
}
