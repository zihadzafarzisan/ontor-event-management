"use client";

import React, { useEffect, useRef, useState } from "react";
import { FITOSAUNA_ACCORDION_ITEMS } from "./data";

export function AccordionSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  const activeItem = FITOSAUNA_ACCORDION_ITEMS[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const duration = 5600;
    const stepMs = 40;
    let elapsed = 0;

    setProgress(0);
    timerRef.current = window.setInterval(() => {
      elapsed += stepMs;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (elapsed >= duration) {
        elapsed = 0;
        setActiveIndex((prev) => (prev + 1) % FITOSAUNA_ACCORDION_ITEMS.length);
      }
    }, stepMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [activeIndex, isPaused]);

  return (
    <section
      id="features"
      data-header="dark"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-[#FCF6EC] text-[#27221A] min-h-screen pt-[88px] grid grid-cols-1 lg:grid-cols-2"
    >
      {/* Left Full-Height Architectural Photo Stack with Bottom-Up Clip Wipe */}
      <div className="relative min-h-[460px] lg:min-h-[calc(100vh-88px)] overflow-hidden bg-[#E8E0D4]">
        {FITOSAUNA_ACCORDION_ITEMS.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={item.number}
              className="fito-wipe-img absolute inset-0"
              style={{
                clipPath: isCurrent
                  ? "inset(0% 0% 0% 0%)"
                  : "inset(100% 0% 0% 0%)",
                zIndex: isCurrent ? 2 : 1,
                opacity: isCurrent ? 1 : 0.85,
              }}
            >
              <img
                src={item.image}
                alt={item.label}
                className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                style={{
                  transform: isCurrent ? "scale(1)" : "scale(1.12)",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Right Interactive Feature Control Panel */}
      <div className="relative flex flex-col justify-between p-6 md:p-10 lg:px-12 lg:py-8">
        {/* Top Row: Eyebrow + Floating 101x120 Detail Preview Thumbnail */}
        <div className="flex items-start justify-between gap-4">
          <div className="w-[216px] border-t border-[#27221A] pt-2.5">
            <span className="fito-eyebrow text-[#27221A]">
              DESIGNED FOR EUROPEAN HOMES
            </span>
          </div>

          <div className="relative h-[120px] w-[101px] overflow-hidden bg-[#E5DDD0] shrink-0">
            {FITOSAUNA_ACCORDION_ITEMS.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <img
                  key={item.number}
                  src={item.thumb}
                  alt={`${item.label} detail`}
                  className="fito-wipe-img absolute inset-0 h-full w-full object-cover"
                  style={{
                    clipPath: isCurrent
                      ? "inset(0% 0% 0% 0%)"
                      : "inset(100% 0% 0% 0%)",
                    transform: isCurrent ? "scale(1)" : "scale(1.14)",
                    zIndex: isCurrent ? 2 : 1,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Center Active Feature Title & Headline */}
        <div className="my-10 lg:my-0">
          <div
            key={`eyebrow-${activeIndex}`}
            className="fito-eyebrow text-[#27221A]/85 mb-5 fito-dropdown-enter"
          >
            {activeItem.label}
          </div>
          <h3
            key={`headline-${activeIndex}`}
            className="fito-h3 text-[#27221A] max-w-[500px] fito-dropdown-enter"
          >
            {activeItem.headline}
          </h3>
        </div>

        {/* Bottom 5-Row Clickable Feature Accordion with Animated Progress Bar */}
        <div className="border-t border-[#27221A]/20">
          {FITOSAUNA_ACCORDION_ITEMS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setProgress(0);
                }}
                className="group relative w-full text-left py-4 border-b border-[#27221A]/20 flex items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                {/* Top animated hairline progress bar for active row */}
                {isActive && (
                  <span
                    className="absolute left-0 top-[-1px] h-[2px] bg-[#27221A] transition-[width] duration-75 ease-linear"
                    style={{ width: `${Math.max(12, progress)}%` }}
                  />
                )}

                <div className="flex items-center gap-5">
                  <span
                    className={`fito-h5 transition-opacity duration-300 ${
                      isActive
                        ? "text-[#27221A] opacity-100"
                        : "text-[#27221A] opacity-30 group-hover:opacity-75"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`fito-h5 transition-opacity duration-300 ${
                      isActive
                        ? "text-[#27221A] opacity-100"
                        : "text-[#27221A] opacity-30 group-hover:opacity-75"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                <span
                  className={`h-2 w-1 transition-all duration-300 ${
                    isActive
                      ? "bg-[#27221A] opacity-100 scale-y-125"
                      : "bg-[#27221A] opacity-20 group-hover:opacity-50"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
