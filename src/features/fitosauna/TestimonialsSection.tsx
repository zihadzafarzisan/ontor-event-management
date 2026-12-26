"use client";

import React, { useState } from "react";
import { FITOSAUNA_TESTIMONIALS } from "./data";
import { ArrowUpRightIcon, CheckCircleIcon, GoogleBadgeIcon } from "./FitosaunaIcons";

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = FITOSAUNA_TESTIMONIALS[activeIndex];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % FITOSAUNA_TESTIMONIALS.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? FITOSAUNA_TESTIMONIALS.length - 1 : prev - 1
    );
  };

  return (
    <section
      id="reviews"
      data-header="dark"
      className="bg-[#FCF6EC] text-[#27221A] py-20 md:py-28 px-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[118px_1fr] gap-8 lg:gap-0 min-h-[620px]">
        {/* Left Vertical Thumbnail Rail (Exact 48x59 thumbs + 01 / 06 counter) */}
        <div className="flex lg:flex-col justify-between lg:border-r lg:border-[#27221A]/15 lg:pr-6">
          <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {FITOSAUNA_TESTIMONIALS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View review ${item.number} by ${item.author}`}
                  className="group flex flex-col items-start gap-1.5 shrink-0 cursor-pointer"
                >
                  <div
                    className={`h-[59px] w-[48px] overflow-hidden transition-all duration-300 ${
                      isActive
                        ? "opacity-100 ring-1 ring-[#27221A] ring-offset-2 ring-offset-[#FCF6EC]"
                        : "opacity-45 hover:opacity-85"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.author}
                      style={{ objectPosition: item.imagePosition || "center" }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span
                    className={`fito-h6 transition-opacity ${
                      isActive ? "opacity-100" : "opacity-40"
                    }`}
                  >
                    ({item.number})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-1.5 pt-6 fito-h5 text-[#27221A]">
            <span>{current.number}</span>
            <span className="opacity-35">/</span>
            <span className="opacity-45">
              {String(FITOSAUNA_TESTIMONIALS.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Right Main Review Stage */}
        <div className="lg:pl-10 flex flex-col justify-between gap-12">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 fito-h6 text-[#27221A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#27221A]" />
              <span>PEOPLE WHO CHOSE THE FITOSAUNA</span>
            </div>

            <a
              href="https://search.google.com/local/reviews?placeid=ChIJSZ5yNuXP7kYRLc9Bm0-JQXA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 fito-h6 text-[#27221A] hover:opacity-70 transition-opacity"
            >
              <GoogleBadgeIcon className="h-3.5 w-3.5" />
              <span>5.0</span>
              <span aria-label="5 out of 5 stars" className="tracking-widest text-[11px]">
                ★★★★★
              </span>
              <span className="opacity-25">|</span>
              <span>READ REVIEWS ON GOOGLE</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </a>
          </div>

          {/* Quote + Portrait Split */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_332px] gap-10 items-end">
            <div className="flex flex-col justify-between gap-12">
              <blockquote
                key={`quote-${activeIndex}`}
                className="fito-h3 text-[#27221A] leading-[1.12] max-w-[760px] fito-dropdown-enter"
              >
                &ldquo;{current.quote}&rdquo;
              </blockquote>

              {/* Metadata Bar + Prev/Next Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 fito-h6 text-[#27221A]">
                  <span>{current.author}</span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    <span>VERIFIED CUSTOMER</span>
                  </span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span className="tracking-widest text-[11px]">★★★★★</span>
                  <span className="h-4 w-[1px] bg-[#27221A]/20 hidden sm:inline-block" />
                  <span>{current.date}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous review"
                    className="h-9 w-9 border border-[#27221A]/30 flex items-center justify-center hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next review"
                    className="h-9 w-9 border border-[#27221A]/30 flex items-center justify-center hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>

            {/* Right Portrait Photo (332x403px) with Wipe Transition */}
            <div className="relative h-[403px] w-full max-w-[332px] overflow-hidden bg-[#E5DDD0] justify-self-start xl:justify-self-end">
              {FITOSAUNA_TESTIMONIALS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <img
                    key={item.number}
                    src={item.image}
                    alt={`${item.author} with Fitosauna`}
                    style={{
                      objectPosition: item.imagePosition || "center",
                      clipPath: isActive
                        ? "inset(0% 0% 0% 0%)"
                        : "inset(100% 0% 0% 0%)",
                      transform: isActive ? "scale(1)" : "scale(1.1)",
                      zIndex: isActive ? 2 : 1,
                    }}
                    className="fito-wipe-img absolute inset-0 h-full w-full object-cover"
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
