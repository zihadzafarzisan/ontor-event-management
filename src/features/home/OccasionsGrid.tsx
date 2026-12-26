"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OCCASIONS } from "@/data/occasions";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

interface ShowcaseOccasionCard {
  number: string;
  occasionId: string;
  image: string;
  region: { en: string; bn: string };
  title: { en: string; bn: string };
  description: { en: string; bn: string };
  preferredArea?: string;
}

const SHOWCASE_CARDS: ShowcaseOccasionCard[] = [
  {
    number: "01",
    occasionId: "weddings",
    image: "/ontor-events/hero-dhaka-wedding.jpg",
    region: { en: "DHAKA HALLS & GARDENS", bn: "ঢাকার হল ও গার্ডেন" },
    title: { en: "Grand Weddings & Nikkah", bn: "বিয়ে, আকদ ও ওয়ালিমা" },
    description: {
      en: "Floral mandaps, warm brass lighting, royal kacchi catering, and full family hospitality from Akd to Walima.",
      bn: "আকদ থেকে ওয়ালিমা পর্যন্ত ফ্লোরাল স্টেজ, উষ্ণ লাইটিং, ঐতিহ্যবাহী কাচ্চি ক্যাটারিং ও পারিবারিক আপ্যায়ন।",
    },
  },
  {
    number: "02",
    occasionId: "weddings",
    image: "/ontor-events/holud-celebration.jpg",
    region: { en: "COURTYARDS & ROOFTOPS", bn: "কোর্টইয়ার্ড ও রুফটপ" },
    title: { en: "Gaye Holud & Mehendi", bn: "গায়ে হলুদ ও মেহেদি" },
    description: {
      en: "Fresh marigold arches, cane lanterns, dhol and folk performances, and vibrant seating styled for both families.",
      bn: "গাঁদা ফুলের তোরণ, বেতের লণ্ঠন, ঢোল ও লোকগানের আয়োজন এবং দুই পরিবারের জন্য রঙিন বসার ব্যবস্থা।",
    },
  },
  {
    number: "03",
    occasionId: "birthdays",
    image: "/ontor-events/birthday-party.jpg",
    region: { en: "BANANI, GULSHAN & DHANMONDI", bn: "বনানী, গুলশান ও ধানমন্ডি" },
    title: { en: "Birthday Parties", bn: "জন্মদিনের পার্টি" },
    description: {
      en: "Custom themed backdrops, candlelit dessert tables, photo corners, and curated menus for kids and milestone nights.",
      bn: "থিমভিত্তিক ব্যাকড্রপ, ডেজার্ট টেবিল, ফটো কর্নার ও বাচ্চা বা বড়দের জন্মদিনের বিশেষ মেনু।",
    },
  },
  {
    number: "04",
    occasionId: "custom",
    image: "/ontor-events/house-party.jpg",
    region: { en: "PRIVATE HOMES & TERRACES", bn: "বাসা ও প্রাইভেট টেরেস" },
    title: { en: "House & Rooftop Parties", bn: "হাউস ও রুফটপ পার্টি" },
    description: {
      en: "Twilight string lights, lounge seating, live kebab and grazing stations, and clean morning-after teardown.",
      bn: "সন্ধ্যার স্ট্রিং লাইট, লাউঞ্জ সিটিং, লাইভ কাবাব ও স্ন্যাকস কাউন্টারসহ ঝামেলামুক্ত আয়োজন।",
    },
  },
  {
    number: "05",
    occasionId: "corporate",
    image: "/ontor-events/corporate-summit.jpg",
    region: { en: "DHAKA CONVENTION VENUES", bn: "ঢাকার কনভেনশন ভেন্যু" },
    title: { en: "Corporate Summits & Galas", bn: "কর্পোরেট সামিট ও গালা" },
    description: {
      en: "Conference LED walls, crisp stage audio, registration desks, and executive banquets run strictly to schedule.",
      bn: "এলইডি ওয়াল, প্রফেশনাল সাউন্ড, রেজিস্ট্রেশন ডেস্ক ও সময়নিষ্ঠ কর্পোরেট ডিনার ব্যবস্থাপনা।",
    },
  },
  {
    number: "06",
    occasionId: "destination",
    preferredArea: "Cox's Bazar",
    image: "/ontor-events/coxs-bazar-wedding.jpg",
    region: { en: "COX'S BAZAR SEAFRONT", bn: "কক্সবাজার সমুদ্রসৈকত" },
    title: { en: "Cox's Bazar Beach Weddings", bn: "কক্সবাজার বিচ ওয়েডিং" },
    description: {
      en: "Sunset linen pavilions on golden sand, hotel room blocks, airport transfers, and coastal backup plans.",
      bn: "সমুদ্রতীরে সূর্যাস্তের লিনেন মঞ্চ, হোটেল বুকিং, এয়ারপোর্ট ট্রান্সফার ও আবহাওয়ার ব্যাকআপ পরিকল্পনা।",
    },
  },
  {
    number: "07",
    occasionId: "destination",
    preferredArea: "Sundarbans",
    image: "/ontor-events/sundarbans-retreat.jpg",
    region: { en: "SUNDARBANS MANGROVES", bn: "সুন্দরবন নৌ-ভ্রমণ" },
    title: { en: "Sundarbans Group Retreats", bn: "সুন্দরবন গ্রুপ রিট্রিট" },
    description: {
      en: "Private teak river cruises for corporate offsites and family reunions with lantern-lit deck dining and guides.",
      bn: "কর্পোরেট অফসাইট ও পারিবারিক মিলনমেলার জন্য প্রাইভেট রিভার ক্রুজ, ডেক ডিনার ও গাইড সেবা।",
    },
  },
];

function ArrowRightSvg({ className = "h-3.5 w-3.5" }: { className?: string }) {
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

export function OccasionsGrid() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLElement[]>([]);
  const [showAllOccasions, setShowAllOccasions] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      cardsRef.current.filter(Boolean).forEach((card) => {
        const media = card.querySelector<HTMLElement>("[data-clip-media]");
        const img = card.querySelector<HTMLElement>("[data-clip-img]");

        if (media) {
          gsap.fromTo(
            media,
            { clipPath: "inset(0% 0% 24% 0%)", opacity: 0.72 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                end: "top 34%",
                scrub: 0.5,
              },
            }
          );
        }

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.14, yPercent: -5 },
            {
              scale: 1,
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const visibleOccasions = showAllOccasions ? OCCASIONS : OCCASIONS.slice(0, 6);

  return (
    <section
      id="events"
      ref={sectionRef}
      data-header="dark"
      className="relative bg-[#FCF6EC] text-[#27221A] pt-28 md:pt-36 pb-16 px-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-0 items-start">
        {/* Left Sticky Column */}
        <div className="lg:sticky lg:top-[124px] lg:pr-12">
          <div className="w-[228px] border-t border-[#27221A] pt-2.5 mb-7">
            <span className="ontor-eyebrow text-[#27221A]">
              {isEn ? "18 SIGNATURE OCCASIONS" : "১৮টি বিশেষ আয়োজন"}
            </span>
          </div>

          <h2 className="ontor-h2 text-[#27221A] max-w-[540px]">
            {isEn
              ? "From Gaye Holud to corporate summits, built around your crowd"
              : "গায়ে হলুদ থেকে কর্পোরেট সামিট, প্রতিটি আয়োজন আপনার মতো করে"}
          </h2>

          <div className="mt-9">
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="ontor-circle-btn ontor-circle-btn--dark"
            >
              <span className="ontor-circle-btn__box">
                {isEn ? "GET A FREE BDT QUOTE" : "বিনামূল্যে BDT কোটেশন নিন"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRightSvg className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          {/* Expandable Pill Index of All 18 Occasions */}
          <div className="mt-10 pt-5 border-t border-[#27221A]/20 max-w-[540px]">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <span className="ontor-h6 text-[#27221A]/75">
                {isEn
                  ? "QUICK PICK BY OCCASION (18)"
                  : "আয়োজন অনুযায়ী বাছাই করুন (১৮টি)"}
              </span>
              <button
                type="button"
                onClick={() => setShowAllOccasions((prev) => !prev)}
                className="ontor-h6 text-[#27221A] underline underline-offset-4 hover:text-[#D2942D] transition-colors cursor-pointer"
                aria-expanded={showAllOccasions}
              >
                {showAllOccasions
                  ? isEn
                    ? "SHOW FEWER (-)"
                    : "কম দেখুন (-)"
                  : isEn
                  ? "ALL 18 OCCASIONS (+)"
                  : "সব ১৮টি দেখুন (+)"}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {visibleOccasions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      occasionSlug: item.id,
                      eventType: item.title[locale],
                    })
                  }
                  className="border border-[#27221A]/25 bg-[#F3EDE2]/70 px-3 py-1.5 text-xs font-medium text-[#27221A] hover:border-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                >
                  {item.title[locale]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Scroll Stack of 7 Editorial Bangladeshi Event Showcase Cards */}
        <div className="lg:border-l lg:border-[#27221A]/15 lg:pl-6 flex flex-col gap-6">
          {SHOWCASE_CARDS.map((card, idx) => (
            <article
              key={card.number}
              ref={(el) => {
                if (el) cardsRef.current[idx] = el;
              }}
              className="bg-[#F3EDE2] overflow-hidden"
            >
              <div
                data-clip-media
                className="relative aspect-[1.65/1] w-full overflow-hidden bg-[#E5DDD0]"
              >
                <img
                  data-clip-img
                  src={card.image}
                  alt={card.title[locale]}
                  className="h-full w-full object-cover will-change-transform"
                />
              </div>

              <div className="p-5 md:p-6">
                <h3 className="ontor-h3 text-[#27221A] pb-4 border-b border-[#27221A]/20">
                  {card.title[locale]}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 pt-3.5 min-h-[80px] gap-3 sm:gap-0">
                  <div className="pr-4 flex flex-col justify-between gap-2">
                    <span className="ontor-h5 text-[#27221A]/85">
                      {card.number}
                    </span>
                    <span className="ontor-h6 text-[#27221A]/55">
                      {card.region[locale]}
                    </span>
                  </div>

                  <div className="sm:border-l sm:border-[#27221A]/20 sm:pl-4 flex flex-col justify-between gap-3">
                    <p className="ontor-p-sm text-[#27221A]/90">
                      {card.description[locale]}
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          openEnquiry({
                            occasionSlug: card.occasionId,
                            eventType: card.title[locale],
                            preferredArea: card.preferredArea,
                          })
                        }
                        className="group inline-flex items-center gap-2 ontor-h5 text-[#27221A] hover:text-[#D2942D] transition-colors cursor-pointer"
                      >
                        <span>
                          {isEn ? "PLAN THIS EVENT" : "এই ইভেন্ট পরিকল্পনা করুন"}
                        </span>
                        <ArrowRightSvg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
