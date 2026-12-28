"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SERVICES } from "@/data/services";
import { useLocale } from "@/components/LocaleContext";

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

const SERVICE_MEDIA_MAP: Record<string, { main: string; thumb: string }> = {
  "event-planning": {
    main: "/ontor-events/holud-celebration.jpg",
    thumb: "/ontor-events/house-party.jpg",
  },
  "wedding-event-management": {
    main: "/ontor-events/hero-dhaka-wedding.jpg",
    thumb: "/ontor-events/holud-celebration.jpg",
  },
  "corporate-events": {
    main: "/ontor-events/corporate-summit.jpg",
    thumb: "/ontor-events/stage-lighting.jpg",
  },
  "conferences-exhibitions": {
    main: "/ontor-events/sundarbans-retreat.jpg",
    thumb: "/ontor-events/corporate-summit.jpg",
  },
  "birthday-parties": {
    main: "/ontor-events/birthday-party.jpg",
    thumb: "/ontor-events/house-party.jpg",
  },
  "event-decoration": {
    main: "/ontor-events/stage-lighting.jpg",
    thumb: "/ontor-events/hero-dhaka-wedding.jpg",
  },
  catering: {
    main: "/ontor-events/catering-feast.jpg",
    thumb: "/ontor-events/footer-celebration.jpg",
  },
  "destination-events": {
    main: "/ontor-events/coxs-bazar-wedding.jpg",
    thumb: "/ontor-events/sundarbans-retreat.jpg",
  },
};

export function ServicesShowcase() {
  const { locale } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  const activeService = SERVICES[activeIndex] ?? SERVICES[0];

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
        setActiveIndex((prev) => (prev + 1) % SERVICES.length);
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
      id="services"
      data-header="dark"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative scroll-mt-0 bg-[#FCF6EC] text-[#27221A] min-h-screen border-t border-[#27221A]/20 grid grid-cols-1 lg:grid-cols-2"
    >
      {/* Left Full-Height Architectural Bangladeshi Event Photo Stack */}
      <div className="relative min-h-[440px] lg:min-h-screen overflow-hidden bg-[#E8E0D4]">
        {SERVICES.map((service, idx) => {
          const isCurrent = idx === activeIndex;
          const media = SERVICE_MEDIA_MAP[service.slug] ?? {
            main: "/ontor-events/stage-lighting.jpg",
            thumb: "/ontor-events/hero-dhaka-wedding.jpg",
          };
          return (
            <div
              key={service.slug}
              className="ontor-wipe-img absolute inset-0"
              style={{
                clipPath: isCurrent
                  ? "inset(0% 0% 0% 0%)"
                  : "inset(100% 0% 0% 0%)",
                zIndex: isCurrent ? 2 : 1,
                opacity: isCurrent ? 1 : 0.85,
              }}
            >
              <img
                src={media.main}
                alt={service.title[locale]}
                className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
                style={{
                  transform: isCurrent ? "scale(1)" : "scale(1.12)",
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#27221A]/55 to-transparent" />
            </div>
          );
        })}

        {/* Floating Corner Service Index Tag */}
        <div className="pointer-events-none absolute bottom-6 left-6 z-10 flex items-center gap-3 text-[#FCF6EC]">
          <span className="bg-[#27221A]/85 px-2.5 py-1 ontor-h6 text-[#FCF6EC]">
            {String(activeIndex + 1).padStart(2, "0")} / {String(SERVICES.length).padStart(2, "0")}
          </span>
          <span className="ontor-h6 text-[#FCF6EC]/90">
            {activeService.shortTitle[locale]}
          </span>
        </div>
      </div>

      {/* Right Interactive Service Accordion Panel */}
      <div className="relative flex flex-col justify-between px-6 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28 lg:px-12 lg:pb-10 lg:pt-28">
        {/* Top Row: Hairline Eyebrow + 101x120 Detail Preview Thumbnail */}
        <div className="flex items-start justify-between gap-4">
          <div className="w-[232px] border-t border-[#27221A] pt-2.5">
            <span className="ontor-eyebrow text-[#27221A]">
              {locale === "en"
                ? "END-TO-END EVENT PRODUCTION"
                : "শুরু থেকে শেষ ইভেন্ট প্রোডাকশন"}
            </span>
          </div>

          <div className="relative h-[120px] w-[101px] overflow-hidden bg-[#E5DDD0] shrink-0 border border-[#27221A]/15">
            {SERVICES.map((service, idx) => {
              const isCurrent = idx === activeIndex;
              const media = SERVICE_MEDIA_MAP[service.slug] ?? {
                main: "/ontor-events/stage-lighting.jpg",
                thumb: "/ontor-events/hero-dhaka-wedding.jpg",
              };
              return (
                <img
                  key={service.slug}
                  src={media.thumb}
                  alt={`${service.shortTitle[locale]} preview`}
                  className="ontor-wipe-img absolute inset-0 h-full w-full object-cover"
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

        {/* Center Active Service Story + Direct Route Link */}
        <div className="my-8 lg:my-6 space-y-5">
          <div
            key={`eyebrow-${activeIndex}`}
            className="ontor-eyebrow text-[#D2942D] ontor-dropdown-enter"
          >
            {String(activeIndex + 1).padStart(2, "0")} · {activeService.shortTitle[locale]}
          </div>

          <h2
            key={`title-${activeIndex}`}
            className="ontor-h3 text-[#27221A] max-w-[540px] ontor-dropdown-enter"
          >
            {activeService.shortTitle[locale]}
          </h2>

          <p
            key={`desc-${activeIndex}`}
            className="ontor-p-sm text-[#27221A]/75 max-w-[500px] leading-[1.5] ontor-dropdown-enter"
          >
            {activeService.description[locale]}
          </p>

          <div className="pt-1">
            <Link
              href={`/services/${activeService.slug}`}
              className="ontor-circle-btn ontor-circle-btn--dark"
            >
              <span className="ontor-circle-btn__box">
                {locale === "en" ? "EXPLORE SERVICE" : "সেবা বিস্তারিত দেখুন"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Bottom 8-Row Clickable Accordion with Animated Top Progress Bar */}
        <div className="border-t border-[#27221A]/20">
          {SERVICES.map((service, idx) => {
            const isActive = idx === activeIndex;
            const num = String(idx + 1).padStart(2, "0");
            return (
              <button
                key={service.slug}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setProgress(0);
                }}
                className="group relative w-full text-left py-3 border-b border-[#27221A]/20 flex items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-[-1px] h-[2px] bg-[#27221A] transition-[width] duration-75 ease-linear"
                    style={{ width: `${Math.max(10, progress)}%` }}
                  />
                )}

                <div className="flex items-center gap-5 min-w-0">
                  <span
                    className={`ontor-h5 shrink-0 transition-opacity duration-300 ${
                      isActive
                        ? "text-[#27221A] opacity-100"
                        : "text-[#27221A] opacity-30 group-hover:opacity-75"
                    }`}
                  >
                    {num}
                  </span>
                  <span
                    className={`ontor-h5 truncate transition-opacity duration-300 ${
                      isActive
                        ? "text-[#27221A] opacity-100"
                        : "text-[#27221A] opacity-35 group-hover:opacity-80"
                    }`}
                  >
                    {service.shortTitle[locale]}
                  </span>
                </div>

                <span
                  className={`h-2 w-1 shrink-0 transition-all duration-300 ${
                    isActive
                      ? "bg-[#D2942D] opacity-100 scale-y-125"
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
