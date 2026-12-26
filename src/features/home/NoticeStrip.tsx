"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "@/components/LocaleContext";
import { UI_COPY } from "@/data/brand";

function MarigoldPetalIcon({
  variant = "two",
  className = "inline-block h-[0.72em] w-[0.72em] align-middle shrink-0",
}: {
  variant?: "two" | "four";
  className?: string;
}) {
  if (variant === "two") {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <path d="M18 18C18 10 24 4 31 5C32 12 26 18 18 18Z" fill="#D2942D" />
        <path d="M18 18C18 26 12 32 5 31C4 24 10 18 18 18Z" fill="#D2942D" />
        <circle cx="18" cy="18" r="2.2" fill="#FCF6EC" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M18 17C14 11 10 6 5 6C5 11 10 15 17 18Z" fill="#D2942D" />
      <path d="M18 17C22 11 26 6 31 6C31 11 26 15 19 18Z" fill="#D2942D" />
      <path d="M18 19C14 25 10 30 5 30C5 25 10 21 17 18Z" fill="#D2942D" />
      <path d="M18 19C22 25 26 30 31 30C31 25 26 21 19 18Z" fill="#D2942D" />
      <circle cx="18" cy="18" r="2.4" fill="#FCF6EC" />
    </svg>
  );
}

export function NoticeStrip() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const phraseOneRef = useRef<HTMLDivElement>(null);
  const phraseTwoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=900",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { yPercent: -10, scale: 1.06 },
          { yPercent: 10, scale: 1.0, ease: "none", duration: 1 },
          0
        );
      }

      if (phraseOneRef.current && phraseTwoRef.current) {
        const linesOne = phraseOneRef.current.querySelectorAll(".ontor-xfade-line");
        const linesTwo = phraseTwoRef.current.querySelectorAll(".ontor-xfade-line");

        gsap.set(linesTwo, { yPercent: 110, opacity: 0 });

        tl.to(
          linesOne,
          {
            yPercent: -110,
            opacity: 0,
            stagger: 0.06,
            duration: 0.34,
            ease: "power2.inOut",
          },
          0.3
        );

        tl.to(
          linesTwo,
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.06,
            duration: 0.38,
            ease: "power2.out",
          },
          0.5
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex items-center justify-center"
    >
      {/* Full-bleed Parallax Bangladeshi Gaye Holud Celebration Image */}
      <img
        ref={bgRef}
        src="/ontor-events/holud-celebration.jpg"
        alt={
          isEn
            ? "Bangladeshi Gaye Holud celebration courtyard draped in marigold garlands and warm lanterns"
            : "গাঁদা ফুলের মালা ও উষ্ণ আলোয় সাজানো গায়ে হলুদ প্রাঙ্গণ"
        }
        className="absolute inset-0 h-[130%] w-full -top-[15%] object-cover will-change-transform"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(39,34,26,0.56) 0%, rgba(39,34,26,0.44) 60%, rgba(39,34,26,0.62) 100%)",
        }}
      />

      {/* Centered Stacked Bilingual Statements Crossfaded on Scroll */}
      <div className="relative z-10 w-full max-w-[1020px] px-6 text-center">
        <div className="relative min-h-[210px] flex items-center justify-center">
          {/* Statement 1 */}
          <div ref={phraseOneRef} className="w-full">
            <h2 className="ontor-h2 text-[#FCF6EC]">
              <span className="ontor-split-line">
                <span className="ontor-xfade-line inline-block">
                  {isEn
                    ? "Planning a grand event in Dhaka"
                    : "ঢাকায় বড় কোনো আয়োজনের পরিকল্পনা"}
                </span>
              </span>
              <span className="ontor-split-line">
                <span className="ontor-xfade-line inline-flex flex-wrap items-center justify-center gap-3">
                  <span>{isEn ? "shouldn't feel" : "কখনোই যেন"}</span>
                  <MarigoldPetalIcon variant="two" />
                  <span>{isEn ? "overwhelming" : "দুশ্চিন্তার না হয়"}</span>
                </span>
              </span>
            </h2>
          </div>

          {/* Statement 2 */}
          <div
            ref={phraseTwoRef}
            className="absolute inset-0 flex flex-col items-center justify-center w-full pointer-events-none"
          >
            <h2 className="ontor-h2 text-[#FCF6EC]">
              <span className="ontor-split-line">
                <span className="ontor-xfade-line inline-block opacity-0">
                  {isEn
                    ? "Ontor brings every detail together"
                    : "অন্তর প্রতিটি আয়োজন একসাথে গুছিয়ে দেয়"}
                </span>
              </span>
              <span className="ontor-split-line">
                <span className="ontor-xfade-line inline-flex flex-wrap items-center justify-center gap-3 opacity-0">
                  <span>{isEn ? "with clear" : "স্বচ্ছ ও নির্দিষ্ট"}</span>
                  <MarigoldPetalIcon variant="four" />
                  <span>{isEn ? "BDT pricing" : "BDT বাজেটে"}</span>
                </span>
              </span>
            </h2>

            <div className="mt-6 max-w-[600px] overflow-hidden">
              <p className="ontor-xfade-line ontor-p-sm text-[#FCF6EC]/85 opacity-0">
                {UI_COPY.noticeBanner[locale]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
