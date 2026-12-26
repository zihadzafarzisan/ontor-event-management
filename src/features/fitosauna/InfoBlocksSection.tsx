"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FITOSAUNA_BENEFITS } from "./data";
import { ArrowRightIcon } from "./FitosaunaIcons";

interface InfoBlocksSectionProps {
  onConsult: () => void;
}

export function InfoBlocksSection({ onConsult }: InfoBlocksSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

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

  return (
    <section
      id="benefits"
      ref={sectionRef}
      data-header="dark"
      className="relative bg-[#FCF6EC] text-[#27221A] pt-28 md:pt-36 pb-16 px-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-0 items-start">
        {/* Left Pinned Sticky Column */}
        <div className="lg:sticky lg:top-[132px] lg:pr-12">
          <div className="w-[216px] border-t border-[#27221A] pt-2.5 mb-7">
            <span className="fito-eyebrow text-[#27221A]">
              IMPROVE HEALTH WHILE RELAXING
            </span>
          </div>

          <h2 className="fito-h2 text-[#27221A] max-w-[540px]">
            Our saunas use moist heat to &ldquo;reset&rdquo; body, mind, and
            muscle
          </h2>

          <div className="mt-9">
            <button
              type="button"
              onClick={onConsult}
              className="fito-circle-btn fito-circle-btn--dark"
            >
              <span className="fito-circle-btn__box">GET A CONSULTATION</span>
              <span className="fito-circle-btn__circle">
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Right Scroll Stack of 7 Editorial Benefit Cards */}
        <div className="lg:border-l lg:border-[#27221A]/15 lg:pl-6 flex flex-col gap-6">
          {FITOSAUNA_BENEFITS.map((item, idx) => (
            <article
              key={item.number}
              ref={(el) => {
                if (el) cardsRef.current[idx] = el as HTMLDivElement;
              }}
              className="bg-[#F3EDE2] overflow-hidden"
            >
              <div
                data-clip-media
                className="relative aspect-[1.65/1] w-full overflow-hidden bg-[#E5DDD0]"
              >
                <img
                  data-clip-img
                  src={item.image}
                  alt={item.title}
                  style={{ objectPosition: item.imagePosition || "center" }}
                  className="h-full w-full object-cover will-change-transform"
                />
              </div>

              <div className="p-5 md:p-6">
                <h3 className="fito-h3 text-[#27221A] pb-4 border-b border-[#27221A]/20">
                  {item.title}
                </h3>

                <div className="grid grid-cols-2 pt-3.5 min-h-[64px]">
                  <div className="fito-h5 text-[#27221A]/85 pr-4">
                    {item.number}
                  </div>
                  <div className="border-l border-[#27221A]/20 pl-4 fito-p-sm text-[#27221A]/90">
                    {item.description}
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
