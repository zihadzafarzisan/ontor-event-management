"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarHeart, CheckCircle2, Sparkles } from "lucide-react";
import {
  BENEFITS,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  OCCASIONS,
  SERVICES,
  SITE_BRAND,
  STEPS,
  UI_COPY,
} from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import { EventPlanner } from "@/components/EventPlanner";

export function HomeClient() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [galleryFilter, setGalleryFilter] = useState("All");

  const visibleGallery =
    galleryFilter === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  return (
    <div>
      {/* 1. Hero Section */}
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

      {/* 2. Notice Strip */}
      <div className="bg-notice-bg text-notice-text border-b border-gold/30">
        <div className="section-container py-3 text-center text-xs sm:text-sm font-medium">
          {UI_COPY.noticeBanner[locale]}
        </div>
      </div>

      {/* 3. Occasion Categories Grid (18 cards, 5-col desktop) */}
      <section id="events" className="py-16 md:py-20 bg-ivory">
        <div className="section-container space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              {locale === "en" ? "Discover your occasion" : "আপনার আয়োজন বেছে নিন"}
            </span>
            <h2 className="heading-lg font-bold text-navy">
              {locale === "en"
                ? "Every Occasion. Beautifully Planned."
                : "প্রতিটি উপলক্ষ, নিখুঁত পরিকল্পনায়।"}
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

      {/* 4. How It Works Band */}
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

      {/* 5. Interactive Event Design Studio */}
      <EventPlanner />

      {/* 6. Why Choose Us (8 benefit cards with left gold border) */}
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

      {/* 7. Services Grid & Deep-Links */}
      <section id="services" className="py-16 md:py-20 bg-white border-y border-card-border">
        <div className="section-container space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              {locale === "en" ? "Our Services" : "আমাদের সেবাসমূহ"}
            </span>
            <h2 className="heading-lg font-bold text-navy">
              {locale === "en"
                ? "From the first idea to the final celebration"
                : "প্রথম ভাবনা থেকে শেষ উদযাপন পর্যন্ত"}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-card-border bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`h-28 bg-gradient-to-br ${service.gradient} p-4 flex items-end`}>
                  <CheckCircle2 className="h-6 w-6 text-gold" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-navy group-hover:text-teal transition-colors">
                      {service.shortTitle[locale]}
                    </h3>
                    <p className="text-xs text-navy/70">{service.hook[locale]}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
                    {locale === "en" ? "See details" : "বিস্তারিত দেখুন"}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Filterable Gallery */}
      <section id="gallery" className="py-16 md:py-20 bg-ivory">
        <div className="section-container space-y-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-teal">
                {locale === "en" ? "Inspiration Gallery" : "ইভেন্ট গ্যালারি"}
              </span>
              <h2 className="heading-lg font-bold text-navy">
                {locale === "en"
                  ? "Discover Ideas for Your Next Celebration"
                  : "আপনার পরবর্তী আয়োজনের জন্য আইডিয়া খুঁজুন"}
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
              ? "Placeholder concept tiles — replace with your own event photography in /public/images/."
              : "প্রিভিউ কনসেপ্ট টাইলস — পরবর্তীতে নিজস্ব ইভেন্ট ছবি যুক্ত করতে পারবেন।"}
          </p>
        </div>
      </section>

      {/* 9. Final CTA Band (Teal) */}
      <section id="contact" className="bg-teal text-white py-16">
        <div className="section-container text-center space-y-5">
          <h2 className="heading-lg font-bold text-white">
            {locale === "en"
              ? "Your Perfect Event Starts Here."
              : "আপনার স্বপ্নের ইভেন্ট শুরু হোক এখান থেকেই।"}
          </h2>
          <p className="max-w-xl mx-auto text-sm md:text-base text-white/85">
            {locale === "en"
              ? "Share your vision online and receive a free, transparent quotation tailored to your guest count and preferred venue."
              : "আপনার পরিকল্পনা জানান এবং অতিথি সংখ্যা ও ভেন্যু অনুযায়ী বিনামূল্যে স্বচ্ছ কোটেশন পান।"}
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
    </div>
  );
}
