"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

function ArrowRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

function CheckCircleIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.15" />
      <path
        d="M5.75 9.25L7.9 11.4L12.5 6.8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

function CrossCircleIcon({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r="7.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.45"
      />
      <path
        d="M6.4 6.4L11.6 11.6M11.6 6.4L6.4 11.6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.55"
        strokeLinecap="square"
      />
    </svg>
  );
}

function OntorEmblemWatermark({ className = "h-[500px] w-[500px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="64" stroke="#27221A" strokeWidth="8" />
      <rect x="46" y="46" width="68" height="68" stroke="#27221A" strokeWidth="3.5" />
      <circle cx="80" cy="80" r="14" fill="#27221A" />
    </svg>
  );
}

function StandardMark({ id }: { id: "bdt" | "crew" | "backup" }) {
  if (id === "bdt") {
    return (
      <div className="flex flex-col items-center gap-2 text-[#27221A]">
        <svg viewBox="0 0 120 76" fill="none" className="h-16 w-auto" aria-hidden="true">
          <rect x="4" y="4" width="112" height="68" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M22 25H98M22 39H76M22 53H62"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="square"
          />
          <circle cx="90" cy="49" r="10" stroke="#D2942D" strokeWidth="2.5" />
          <path
            d="M86 49L89 52L95 46"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
          />
        </svg>
        <span className="ontor-h5 text-[#27221A]">100% ITEMISED BDT</span>
      </div>
    );
  }

  if (id === "crew") {
    return (
      <div className="text-center font-medium tracking-[-0.03em] text-[#27221A] leading-[0.98] text-[2rem] md:text-[2.25rem]">
        <div>Verified</div>
        <div>Dhaka Crew</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-[#27221A]">
      <svg viewBox="0 0 120 120" fill="none" className="h-24 w-24" aria-hidden="true">
        <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="3" />
        <path
          d="M32 62C36 44 48 34 60 34C72 34 84 44 88 62H32Z"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M60 34V24M60 62V86C60 91 56 94 52 94"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="square"
        />
        <circle cx="60" cy="24" r="3" fill="#D2942D" />
      </svg>
      <span className="ontor-h5 text-[#27221A]">RAIN & BACKUP PLAN</span>
    </div>
  );
}

const COMPARISON_ROWS = [
  {
    feature: { en: "ITEMISED BDT QUOTE", bn: "বিস্তারিত BDT কোটেশন" },
    ontor: { en: "Under 24 hours", bn: "২৪ ঘণ্টার মধ্যে" },
    diy: { en: "Weeks of manual calls", bn: "সপ্তাহজুড়ে আলাদা যোগাযোগ" },
    single: { en: "Separate hidden markups", bn: "আলাদা গোপন চার্জ" },
  },
  {
    feature: { en: "VENUES", bn: "ভেন্যু নেটওয়ার্ক" },
    ontor: {
      en: "48+ curated across Bangladesh",
      bn: "বাংলাদেশজুড়ে ৪৮+ তালিকাভুক্ত ভেন্যু",
    },
    diy: { en: "Cold outreach & site chases", bn: "নিজে ঘুরে ভেন্যু খোঁজা" },
    single: { en: "Limited to 1-2 partner halls", bn: "১-২টি হলে সীমাবদ্ধ" },
  },
  {
    feature: { en: "ON-SITE COORDINATION", bn: "অন-সাইট সমন্বয়" },
    ontor: {
      en: "Dedicated lead & backup crew",
      bn: "ডেডিকেটেড লিড ও ব্যাকআপ টিম",
    },
    diy: { en: "Family members run the floor", bn: "পরিবারের ওপর পুরো চাপ" },
    single: { en: "No unified run-of-show", bn: "সমন্বিত টাইমলাইন নেই" },
  },
  {
    feature: { en: "BILINGUAL SUPPORT", bn: "দ্বিভাষিক সহায়তা" },
    ontor: { en: "Full English & Bangla", bn: "সম্পূর্ণ ইংরেজি ও বাংলা" },
    diy: { en: "Fragmented vendor notes", bn: "অসংগঠিত নোট ও যোগাযোগ" },
    single: { en: "Inconsistent follow-up", bn: "ধারাবাহিক সহায়তা নেই" },
  },
];

const STANDARDS: {
  id: "bdt" | "crew" | "backup";
  number: string;
  label: { en: string; bn: string };
  hoverCopy: { en: string; bn: string };
}[] = [
  {
    id: "bdt",
    number: "01",
    label: { en: "100% Itemised BDT", bn: "১০০% বিস্তারিত BDT" },
    hoverCopy: {
      en: "Every stage build, floral stem, catering plate, and sound rig is quoted line by line in Bangladeshi Taka. You review and approve every line before paying an advance.",
      bn: "প্রতিটি স্টেজ, ফুল, ক্যাটারিং প্লেট এবং সাউন্ড সেটআপ বাংলাদেশি টাকায় আলাদাভাবে লেখা থাকে। অগ্রিম পেমেন্টের আগে আপনি প্রতিটি অংশ যাচাই করতে পারবেন।",
    },
  },
  {
    id: "crew",
    number: "02",
    label: { en: "Verified Dhaka Crew", bn: "যাচাইকৃত ঢাকা টিম" },
    hoverCopy: {
      en: "Our Banani production leads work directly with vetted stage fabricators, lighting engineers, caterers, and uniformed floor hosts so timing stays crisp from gate opening to teardown.",
      bn: "আমাদের বনানী প্রোডাকশন লিডরা যাচাইকৃত স্টেজ কারিগর, লাইটিং ইঞ্জিনিয়ার, ক্যাটারার ও ইউনিফর্মড স্টাফ নিয়ে শুরু থেকে শেষ পর্যন্ত সময়নিষ্ঠভাবে কাজ করেন।",
    },
  },
  {
    id: "backup",
    number: "03",
    label: { en: "Rain & Backup Plan", bn: "বৃষ্টি ও ব্যাকআপ প্ল্যান" },
    hoverCopy: {
      en: "Outdoor rooftops, Dhaka gardens, and Cox's Bazar beach setups include weather canopies, standby generators, and duplicate audio rigs so your celebration never stalls.",
      bn: "রুফটপ, বাগান বা কক্সবাজার বিচ আয়োজনে বৃষ্টি প্রতিরোধী ক্যানোপি, ব্যাকআপ জেনারেটর এবং অতিরিক্ত সাউন্ড সিস্টেম প্রস্তুত রাখা হয়।",
    },
  },
];

export function BenefitsSection() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const compareRef = useRef<HTMLDivElement>(null);
  const [openStandardIndex, setOpenStandardIndex] = useState<number | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!compareRef.current) return;
      const cols = compareRef.current.querySelectorAll("[data-compare-col]");
      gsap.fromTo(
        cols,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: compareRef.current,
            start: "top 74%",
            once: true,
          },
        }
      );
    }, compareRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="why"
      data-header="dark"
      className="relative overflow-hidden bg-[#FCF6EC] text-[#27221A] border-t border-[#27221A]/20"
    >
      {/* Part A: 4-Column Architectural Comparison Matrix */}
      <div
        ref={compareRef}
        className="relative mx-auto max-w-[1380px] py-20 md:py-28 px-6"
      >
        {/* Subtle Rotated Background Watermark */}
        <div
          className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 rotate-[24deg] opacity-[0.04]"
          aria-hidden="true"
        >
          <OntorEmblemWatermark className="h-[520px] w-[520px]" />
        </div>

        {/* Header Row */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div className="space-y-4">
            <div className="w-[216px] border-t border-[#27221A] pt-2.5">
              <span className="ontor-eyebrow text-[#27221A]">
                {locale === "en" ? "SIDE-BY-SIDE COMPARISON" : "তুলনামূলক চিত্র"}
              </span>
            </div>
            <h2 className="ontor-h2 text-[#27221A] max-w-[640px]">
              {locale === "en"
                ? "Why families & teams choose Ontor"
                : "পরিবার ও প্রতিষ্ঠান কেন অন্তর বেছে নেয়"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openEnquiry()}
            className="ontor-circle-btn ontor-circle-btn--dark self-start md:self-auto"
          >
            <span className="ontor-circle-btn__box">
              {locale === "en" ? "GET A FREE BDT QUOTE" : "ফ্রি BDT কোটেশন নিন"}
            </span>
            <span className="ontor-circle-btn__circle">
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        {/* 4-Column Grid */}
        <div className="relative z-10 overflow-x-auto pb-4">
          <div className="min-w-[860px] grid grid-cols-4 gap-6 items-stretch">
            {/* Column 1: Feature Labels */}
            <div data-compare-col className="flex flex-col justify-between py-6">
              <div>
                <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                  {locale === "en" ? "FEATURES" : "বৈশিষ্ট্যসমূহ"}
                </span>
              </div>

              <div className="mt-24">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.feature.en}
                    className="py-4 border-t border-[#27221A]/20 last:border-b ontor-h6 text-[#27221A]/50"
                  >
                    {row.feature[locale]}
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Highlighted Stone Card - Ontor Event Management */}
            <div
              data-compare-col
              className="flex flex-col justify-between bg-[#F3EDE2] border border-[#27221A]/15 p-6"
            >
              <div>
                <h3 className="ontor-h3 text-[#27221A] mb-3">
                  {locale === "en"
                    ? "Ontor Event Management"
                    : "অন্তর ইভেন্ট ম্যানেজমেন্ট"}
                </h3>
                <p className="ontor-p-sm text-[#27221A]/65 max-w-[260px]">
                  {locale === "en"
                    ? "One dedicated Dhaka team from design brief to final teardown"
                    : "ডিজাইন থেকে শেষ পর্যন্ত একটি দায়িত্বশীল ঢাকা টিম"}
                </p>
              </div>

              <div className="mt-14">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.feature.en}
                    className="py-4 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 ontor-h6 text-[#27221A]"
                  >
                    <CheckCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                    <span>{row.ontor[locale]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: DIY Planning */}
            <div data-compare-col className="flex flex-col justify-between py-6">
              <div>
                <h3 className="ontor-h3 text-[#27221A] mb-3">
                  {locale === "en" ? "DIY Planning" : "নিজস্ব পরিকল্পনা"}
                </h3>
                <p className="ontor-p-sm text-[#27221A]/65 max-w-[260px]">
                  {locale === "en"
                    ? "Chasing venues, caterers, and decorators yourself"
                    : "ভেন্যু, ক্যাটারিং ও ডেকোরেটর নিজে আলাদা সামলানো"}
                </p>
              </div>

              <div className="mt-14">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.feature.en}
                    className="py-4 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 ontor-h6 text-[#27221A]/80"
                  >
                    <CrossCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                    <span>{row.diy[locale]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 4: Single-Vendor Booking */}
            <div data-compare-col className="flex flex-col justify-between py-6">
              <div>
                <h3 className="ontor-h3 text-[#27221A] mb-3">
                  {locale === "en" ? "Single-Vendor Booking" : "একক ভেন্ডর বুকিং"}
                </h3>
                <p className="ontor-p-sm text-[#27221A]/65 max-w-[260px]">
                  {locale === "en"
                    ? "Separate stage, lighting, and food contractors without one lead"
                    : "স্টেজ, লাইটিং ও খাবারের আলাদা ঠিকাদার, কোনো মূল সমন্বয়কারী নেই"}
                </p>
              </div>

              <div className="mt-14">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.feature.en}
                    className="py-4 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 ontor-h6 text-[#27221A]/80"
                  >
                    <CrossCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                    <span>{row.single[locale]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: 3-Column Hairline-Bordered Guarantee & Standards Track */}
      <div className="mx-auto max-w-[1380px] pt-8 pb-20 md:pb-28 px-6">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="ontor-h2 text-[#27221A] mb-4">
              {locale === "en"
                ? "Built for dependable delivery"
                : "নির্ভরযোগ্য আয়োজনের মানদণ্ড"}
            </h2>
            <p className="ontor-p-sm text-[#27221A]/80 max-w-[380px] leading-[1.45]">
              {locale === "en"
                ? "Clear BDT accounting, vetted Dhaka production teams, and contingency plans built into every event schedule."
                : "স্বচ্ছ BDT হিসাব, যাচাইকৃত ঢাকা প্রোডাকশন টিম এবং যেকোনো পরিস্থিতির জন্য প্রস্তুত ব্যাকআপ পরিকল্পনা।"}
            </p>
          </div>
          <span className="ontor-h6 text-[#27221A]/50">
            {locale === "en"
              ? "HOVER OR TAP EACH STANDARD TO INSPECT"
              : "বিস্তারিত দেখতে প্রতিটি কার্ডে হোভার বা ট্যাপ করুন"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#27221A]/20">
          {STANDARDS.map((item, idx) => {
            const isOpen = openStandardIndex === idx;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setOpenStandardIndex(isOpen ? null : idx)}
                className={`ontor-cert-card group relative text-left flex flex-col justify-between p-6 cursor-pointer border-b md:border-b-0 border-[#27221A]/20 last:border-b-0 ${
                  idx > 0 ? "md:border-l md:border-[#27221A]/20" : ""
                } ${isOpen ? "is-open" : ""}`}
              >
                <div className="flex items-center justify-between gap-3 relative z-10">
                  <span className="ontor-h6 text-[#27221A]/80">{item.number}</span>
                  <span className="ontor-h6 text-[#27221A]/60">{item.label[locale]}</span>
                </div>

                <div className="ontor-cert-card__logo flex-1 flex items-center justify-center py-8">
                  <StandardMark id={item.id} />
                </div>

                <span className="ontor-h6 text-[#27221A]/40 relative z-10 text-right">
                  {locale === "en" ? "HOVER OR TAP" : "হোভার বা ট্যাপ করুন"}
                </span>

                {/* Center-Out #F3EDE2 Radial Scale Reveal Veil */}
                <div className="ontor-cert-card__veil">
                  <div className="space-y-2.5 max-w-[320px]">
                    <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                      {item.number} · {item.label[locale]}
                    </span>
                    <p className="ontor-p-sm text-[#27221A] leading-[1.5]">
                      {item.hoverCopy[locale]}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
