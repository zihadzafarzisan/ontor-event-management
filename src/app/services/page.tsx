"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICES, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

const SERVICE_IMAGES: Record<string, string> = {
  "event-planning": "/ontor-events/house-party.jpg",
  "wedding-event-management": "/ontor-events/hero-dhaka-wedding.jpg",
  "corporate-events": "/ontor-events/corporate-summit.jpg",
  "conferences-exhibitions": "/ontor-events/stage-lighting.jpg",
  "birthday-parties": "/ontor-events/birthday-party.jpg",
  "event-decoration": "/ontor-events/holud-celebration.jpg",
  catering: "/ontor-events/catering-feast.jpg",
  "destination-events": "/ontor-events/coxs-bazar-wedding.jpg",
};

const FALLBACK_PHOTOS = [
  "/ontor-events/hero-dhaka-wedding.jpg",
  "/ontor-events/corporate-summit.jpg",
  "/ontor-events/stage-lighting.jpg",
  "/ontor-events/birthday-party.jpg",
  "/ontor-events/holud-celebration.jpg",
  "/ontor-events/catering-feast.jpg",
  "/ontor-events/house-party.jpg",
  "/ontor-events/coxs-bazar-wedding.jpg",
];

export default function ServicesPage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Editorial Top Header */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src="/ontor-events/stage-lighting.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/65 to-[#27221A]/50 pointer-events-none" />
        <div className="relative z-10 section-container py-16 md:py-24 space-y-5">
          <div className="w-[180px] border-t border-[#FCF6EC]/45 pt-2.5">
            <span className="ontor-eyebrow text-[#D2942D]">
              {UI_COPY.nav.services[locale]}
            </span>
          </div>
          <h1 className="ontor-h1 text-[#FCF6EC] max-w-3xl">
            {isEn ? "Our Services" : "আমাদের সেবা"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
            {isEn
              ? "Review our eight core production services across Dhaka, Cox's Bazar, and the Sundarbans. Each includes a dedicated coordinator, an itemised BDT quotation, and on-day floor supervision."
              : "ঢাকা, কক্সবাজার ও সুন্দরবনে আমাদের ৮টি মূল সেবা সম্পর্কে জানুন। প্রতিটির সাথে রয়েছে দক্ষ সমন্বয় ও স্বচ্ছ বিডিটি বাজেট।"}
          </p>
        </div>
      </section>

      {/* Architectural 8-Service Grid */}
      <div className="section-container py-16 md:py-24 space-y-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => {
            const photo =
              SERVICE_IMAGES[service.slug] ??
              FALLBACK_PHOTOS[index % FALLBACK_PHOTOS.length];
            const num = String(index + 1).padStart(2, "0");

            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="group flex flex-col border border-[#27221A]/20 bg-[#F3EDE2] overflow-hidden hover:border-[#27221A] transition-colors"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#27221A]">
                  <img
                    src={photo}
                    alt={service.title[locale]}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                    {num}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-2.5">
                    <h2 className="ontor-h4 text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                      {service.shortTitle[locale]}
                    </h2>
                    <p className="ontor-p-sm text-[#27221A]/75">
                      {service.tagline[locale]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#27221A]/15 pt-4 ontor-h6 text-[#27221A]">
                    <span>{isEn ? "EXPLORE SERVICE" : "বিস্তারিত দেখুন"}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Custom Combination CTA Band */}
        <div className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] p-8 md:p-14 border border-[#27221A]">
          <img
            src="/ontor-events/footer-celebration.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-25 pointer-events-none"
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <span className="ontor-eyebrow text-[#D2942D] block">
                {isEn ? "CUSTOM PRODUCTION" : "কাস্টম প্যাকেজ"}
              </span>
              <h2 className="ontor-h2 text-[#FCF6EC]">
                {isEn ? "Custom packages" : "কাস্টম প্যাকেজ"}
              </h2>
              <p className="ontor-p-sm text-[#FCF6EC]/80">
                {isEn
                  ? "Combine decor, Kacchi catering, AV, transport, and hotel stays in one itemised BDT quotation."
                  : "ডেকোরেশন, ক্যাটারিং, এভি, পরিবহন ও আবাসন, সব একসাথে একটি বিডিটি কোটেশনে নিন।"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openEnquiry()}
                className="ontor-circle-btn ontor-circle-btn--light"
              >
                <span className="ontor-circle-btn__box">
                  {UI_COPY.ctaGetFreeQuote[locale]}
                </span>
                <span className="ontor-circle-btn__circle">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
              <Link href="/vendors/apply" className="btn-outline-light py-3 px-5">
                {isEn ? "BECOME A VENDOR" : "ভেন্ডর হন"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
