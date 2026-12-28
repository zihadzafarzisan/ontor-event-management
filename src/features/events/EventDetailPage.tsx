"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import {
  OCCASIONS,
  SERVICES,
  SITE_BRAND,
  UI_COPY,
  VENUES,
  type OccasionItem,
} from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import {
  getOccasionMeta,
  getRelatedProjectsForOccasion,
} from "./event-showcase-map";

interface EventDetailPageProps {
  occasion: OccasionItem;
}

export function EventDetailPage({ occasion }: EventDetailPageProps) {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const meta = getOccasionMeta(occasion);
  const relatedProjects = getRelatedProjectsForOccasion(occasion);
  const linkedService = occasion.serviceSlug
    ? SERVICES.find((s) => s.slug === occasion.serviceSlug)
    : undefined;

  const suggestedVenues = VENUES.filter((v) => {
    if (occasion.id === "destination") {
      return v.area === "Cox's Bazar" || v.area === "Sundarbans";
    }
    if (occasion.category === "corporate") {
      return (
        v.type.toLowerCase().includes("hotel") ||
        v.type.toLowerCase().includes("convention")
      );
    }
    return v.area !== "Sundarbans";
  }).slice(0, 4);

  const otherOccasions = OCCASIONS.filter((o) => o.id !== occasion.id).slice(
    0,
    3
  );

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Architectural Event Hero */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src={meta.image}
          alt={occasion.title[locale]}
          className="absolute inset-0 h-full w-full object-cover opacity-35 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/70 to-[#27221A]/45 pointer-events-none" />

        <div className="relative z-10 section-container max-w-5xl py-16 md:py-24 space-y-6">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 ontor-h6 text-[#D2942D] hover:text-[#FCF6EC] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEn ? "ALL 18 EVENTS" : "সকল ১৮টি ইভেন্ট"}
          </Link>

          <div className="space-y-3">
            <span className="inline-block border border-[#FCF6EC]/35 px-2.5 py-0.5 ontor-h6 text-[#FCF6EC]/85">
              {meta.categoryLabel[locale]}
            </span>
            <h1 className="ontor-h1 text-[#FCF6EC]">
              {occasion.title[locale]}
            </h1>
            <p className="ontor-p text-[#FCF6EC]/85 max-w-2xl">
              {occasion.hook[locale]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={`/planner?occasion=${occasion.id}`}
              className="ontor-circle-btn ontor-circle-btn--light"
            >
              <span className="ontor-circle-btn__box">
                {isEn ? "OPEN IN PLANNER" : "প্ল্যানারে সাজান"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() =>
                openEnquiry({
                  eventType: occasion.title.en,
                  occasionSlug: occasion.id,
                })
              }
              className="btn-outline-light py-3 px-5 cursor-pointer"
            >
              {UI_COPY.ctaGetFreeQuote[locale]}
            </button>

            <a
              href={SITE_BRAND.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-light py-3 px-4"
            >
              <MessageCircle className="h-4 w-4" />
              WHATSAPP
            </a>
          </div>
        </div>
      </section>

      <div className="section-container max-w-5xl py-16 space-y-16">
        {/* Specs & Deliverables Split */}
        <div className="grid lg:grid-cols-12 border border-[#27221A]/20 bg-[#F3EDE2]">
          <div className="lg:col-span-5 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-[#27221A]/20 space-y-6">
            <span className="ontor-eyebrow text-[#D2942D] block">
              {isEn ? "PLANNING SNAPSHOT" : "ইভেন্ট সারাংশ"}
            </span>

            <div className="space-y-4">
              <div className="border-t border-[#27221A]/15 pt-3">
                <p className="ontor-h6 text-[#27221A]/60 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#D2942D]" />
                  {isEn ? "TYPICAL SCALE" : "সাধারণ অতিথি সংখ্যা"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#27221A]">
                  {meta.typicalGuests[locale]}
                </p>
              </div>

              <div className="border-t border-[#27221A]/15 pt-3">
                <p className="ontor-h6 text-[#27221A]/60 flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-[#D2942D]" />
                  {isEn ? "RECOMMENDED NOTICE" : "প্রস্তুতির সময়"}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#27221A]">
                  {meta.leadTime[locale]}
                </p>
              </div>

              {linkedService && (
                <div className="border-t border-[#27221A]/15 pt-3">
                  <p className="ontor-h6 text-[#27221A]/60">
                    {isEn ? "DEDICATED SERVICE" : "সংশ্লিষ্ট সেবা"}
                  </p>
                  <Link
                    href={`/services/${linkedService.slug}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#27221A] underline hover:text-[#B37D23]"
                  >
                    {linkedService.shortTitle[locale]}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 p-6 md:p-8 bg-[#FCF6EC] space-y-5">
            <h2 className="ontor-h4 text-[#27221A]">
              {isEn ? "What we handle" : "আমরা যা সামলাই"}
            </h2>
            <ul className="grid gap-3.5 sm:grid-cols-2">
              {meta.highlights.map((item) => (
                <li
                  key={item.en}
                  className="flex items-start gap-2.5 text-sm text-[#27221A]/85 border-t border-[#27221A]/15 pt-3"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#D2942D] shrink-0 mt-0.5" />
                  <span>{item[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Suggested Venues */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="w-[180px] border-t border-[#27221A] pt-2">
                <span className="ontor-eyebrow text-[#27221A]">
                  {isEn ? "VENUE MATCHES" : "উপযুক্ত ভেন্যু"}
                </span>
              </div>
              <h2 className="ontor-h3 text-[#27221A]">
                {isEn ? "Suggested venues" : "প্রস্তাবিত ভেন্যু"}
              </h2>
            </div>

            <Link
              href={`/planner?occasion=${occasion.id}`}
              className="ontor-h6 text-[#27221A] underline hover:text-[#B37D23]"
            >
              {isEn ? "BROWSE ALL 48 VENUES ->" : "সব ৪৮টি ভেন্যু দেখুন ->"}
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 border-t border-l border-[#27221A]/20">
            {suggestedVenues.map((venue) => (
              <div
                key={venue.id}
                className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#27221A]">
                      {venue.name}
                    </h3>
                    {venue.isPartner && (
                      <span className="bg-[#D2942D]/20 px-2 py-0.5 ontor-h6 text-[#8C6115]">
                        {isEn ? "PARTNER" : "পার্টনার"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#27221A]/70 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#D2942D]" />
                    <span>
                      {venue.area} · {venue.type}
                    </span>
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-[#27221A]/10 pt-3 text-xs">
                  <span className="text-[#27221A]/75">
                    {isEn ? "Capacity" : "ধারণক্ষমতা"}: {venue.capacity}
                  </span>
                  <Link
                    href={`/planner?occasion=${occasion.id}&area=${encodeURIComponent(venue.area)}`}
                    className="ontor-h6 text-[#27221A] hover:text-[#B37D23]"
                  >
                    {isEn ? "PLAN HERE ->" : "প্ল্যান করুন ->"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Related Portfolio Projects */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="ontor-h3 text-[#27221A]">
              {isEn ? "Recent examples" : "সাম্প্রতিক উদাহরণ"}
            </h2>
            <Link
              href="/gallery"
              className="ontor-h6 text-[#27221A] underline hover:text-[#B37D23]"
            >
              {isEn ? "OPEN PROJECT GALLERY ->" : "প্রজেক্ট গ্যালারি দেখুন ->"}
            </Link>
          </div>

          <div className="grid sm:grid-cols-3 border-t border-l border-[#27221A]/20">
            {relatedProjects.map((project) => (
              <Link
                key={project.id}
                href="/gallery"
                className="group border-r border-b border-[#27221A]/20 bg-[#FCF6EC] hover:bg-[#F3EDE2] transition-colors flex flex-col"
              >
                <div className="h-44 w-full overflow-hidden bg-[#27221A]">
                  <img
                    src={project.image}
                    alt={project.alt[locale]}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="ontor-h6 text-[#D2942D]">
                    {project.location[locale]} · {project.guests[locale]}
                  </p>
                  <h3 className="text-sm font-bold text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                    {project.title[locale]}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Explore Other Event Types */}
        <div className="space-y-6">
          <h2 className="ontor-h3 text-[#27221A]">
            {isEn ? "Other events" : "অন্যান্য ইভেন্ট"}
          </h2>
          <div className="grid sm:grid-cols-3 border-t border-l border-[#27221A]/20">
            {otherOccasions.map((item) => (
              <Link
                key={item.id}
                href={`/events/${item.id}`}
                className="group border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-6 space-y-3 hover:bg-[#F3EDE2] transition-colors flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h3 className="ontor-h4 text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                    {item.title[locale]}
                  </h3>
                  <p className="ontor-p-sm text-[#27221A]/70">
                    {item.hook[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 ontor-h6 text-[#27221A] pt-3">
                  {isEn ? "VIEW EVENT" : "দেখুন"}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
