"use client";

import React, { useEffect, useRef } from "react";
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

function OntorGeometricEmblem({ className = "h-[124px] w-[124px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      {/* Outer architectural ring */}
      <circle cx="80" cy="80" r="66" stroke="#27221A" strokeWidth="6" />
      {/* Inner rotated diamond pavilion frame */}
      <path
        d="M80 26L134 80L80 134L26 80L80 26Z"
        stroke="#27221A"
        strokeWidth="2.5"
      />
      {/* Central architectural arch + amber focal dot */}
      <path
        d="M56 102V76C56 62.745 66.745 52 80 52C93.255 52 104 62.745 104 76V102"
        stroke="#27221A"
        strokeWidth="3.5"
      />
      <line x1="48" y1="102" x2="112" y2="102" stroke="#27221A" strokeWidth="3" />
      <circle cx="80" cy="76" r="10" fill="#D2942D" />
    </svg>
  );
}

const GUARANTEE_POINTS = [
  {
    en: "NO HIDDEN FEES OR AGENCY MARKUP",
    bn: "কোনো গোপন চার্জ বা অতিরিক্ত মার্কআপ নেই",
  },
  {
    en: "FREE ITEMISED BDT BREAKDOWN",
    bn: "বিনামূল্যে বিস্তারিত BDT বাজেট তালিকা",
  },
  {
    en: "DHAKA, COX'S BAZAR & SUNDARBANS",
    bn: "ঢাকা, কক্সবাজার ও সুন্দরবন কভারেজ",
  },
];

export function FinalCtaBand() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const leftWordRef = useRef<HTMLSpanElement>(null);
  const rightWordRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=1800",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { yPercent: 14, scale: 1.08 },
          { yPercent: -10, scale: 1.0, ease: "none", duration: 1 },
          0
        );
      }

      if (leftWordRef.current) {
        tl.fromTo(
          leftWordRef.current,
          { x: 0, scale: 1 },
          { x: "-33vw", scale: 0.56, ease: "power2.inOut", duration: 0.72 },
          0.1
        );
      }

      if (rightWordRef.current) {
        tl.fromTo(
          rightWordRef.current,
          { x: 0, scale: 1 },
          { x: "33vw", scale: 0.56, ease: "power2.inOut", duration: 0.72 },
          0.1
        );
      }

      if (cardRef.current) {
        tl.fromTo(
          cardRef.current,
          { yPercent: 135, opacity: 0.2 },
          { yPercent: 0, opacity: 1, ease: "power3.out", duration: 0.74 },
          0.14
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[700px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex items-center justify-center"
    >
      {/* Parallax Cox's Bazar Sunset Wedding Backdrop */}
      <img
        ref={bgRef}
        src="/ontor-events/coxs-bazar-wedding.jpg"
        alt={
          locale === "en"
            ? "Sunset beachfront destination wedding pavilion in Cox's Bazar"
            : "কক্সবাজার সমুদ্রসৈকতে সূর্যাস্তের বিয়ের প্যাভিলিয়ন"
        }
        className="absolute -top-[18%] inset-x-0 h-[138%] w-full object-cover will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#27221A]/40" />

      {/* Symmetric Horizontal Split-Word Climax Layer */}
      <div className="pointer-events-none relative z-10 grid grid-cols-2 w-full max-w-[1180px] items-center px-6 select-none">
        <span
          ref={leftWordRef}
          className="ontor-h2 md:ontor-h1 text-[#FCF6EC] text-right pr-6 md:pr-14 whitespace-nowrap will-change-transform drop-shadow-sm"
        >
          {locale === "en" ? "Design your" : "সাজান আপনার"}
        </span>
        <span
          ref={rightWordRef}
          className="ontor-h2 md:ontor-h1 text-[#FCF6EC] text-left pl-6 md:pl-14 whitespace-nowrap will-change-transform drop-shadow-sm"
        >
          {locale === "en" ? "perfect event" : "স্বপ্নের ইভেন্ট"}
        </span>
      </div>

      {/* Rising Centered Free Quotation Guarantee Card */}
      <div
        ref={cardRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[calc(100%-2rem)] max-w-[420px] bg-[#FCF6EC] text-[#27221A] p-5 md:p-6 shadow-2xl border border-[#27221A]/15 will-change-transform"
      >
        <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6 mb-3">
          {locale === "en" ? "FREE BDT QUOTATION" : "ফ্রি BDT কোটেশন"}
        </span>

        <h3 className="ontor-h3 text-[#27221A] mb-5">
          {locale === "en"
            ? "Start planning risk-free today"
            : "ঝুঁকিমুক্ত পরিকল্পনা শুরু করুন"}
        </h3>

        <div className="flex items-center justify-center py-5">
          <OntorGeometricEmblem className="h-[124px] w-[124px]" />
        </div>

        <div className="mt-3 mb-5">
          {GUARANTEE_POINTS.map((point) => (
            <div
              key={point.en}
              className="py-2.5 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 ontor-h6 text-[#27221A]"
            >
              <CheckCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
              <span>{point[locale]}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openEnquiry()}
          className="ontor-rect-btn ontor-rect-btn--solid-dark w-full"
        >
          <span>
            {locale === "en" ? "GET YOUR FREE QUOTE" : "আপনার ফ্রি কোটেশন নিন"}
          </span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
