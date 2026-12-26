"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FITOSAUNA_GUARANTEE_POINTS } from "./data";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  GuaranteePebbleMark,
} from "./FitosaunaIcons";

interface SplitWordCtaSectionProps {
  onExploreSaunas: () => void;
}

export function SplitWordCtaSection({
  onExploreSaunas,
}: SplitWordCtaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const leftWordRef = useRef<HTMLSpanElement>(null);
  const rightWordRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=2000",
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

      // Split words part horizontally toward viewport edges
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

      // Guarantee card rises cleanly from bottom into center
      if (cardRef.current) {
        tl.fromTo(
          cardRef.current,
          { yPercent: 135, opacity: 0.25 },
          { yPercent: 0, opacity: 1, ease: "power3.out", duration: 0.74 },
          0.14
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="guarantee"
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[720px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex items-center justify-center"
    >
      {/* Parallax Spa Background */}
      <img
        ref={bgRef}
        src="/fitosauna/cta-spa.jpg"
        alt="Minimalist wooden spa sanctuary with Fitosauna barrel"
        className="absolute -top-[18%] inset-x-0 h-[138%] w-full object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-[#27221A]/24 pointer-events-none" />

      {/* Horizontal Split-Word Climax Layer */}
      <div className="pointer-events-none relative z-10 grid grid-cols-2 w-full max-w-[1120px] items-center px-6 select-none">
        <span
          ref={leftWordRef}
          className="fito-h2 md:fito-h1 text-[#FCF6EC] text-right pr-6 md:pr-14 whitespace-nowrap will-change-transform"
        >
          Choose your
        </span>
        <span
          ref={rightWordRef}
          className="fito-h2 md:fito-h1 text-[#FCF6EC] text-left pl-6 md:pl-14 whitespace-nowrap will-change-transform"
        >
          perfect sauna
        </span>
      </div>

      {/* Rising Floating Guarantee Card (.cta-info) */}
      <div
        ref={cardRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[calc(100%-2rem)] max-w-[416px] bg-[#FCF6EC] text-[#27221A] p-5 md:p-6 shadow-2xl will-change-transform"
      >
        <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 fito-h6 mb-3">
          SEE HOW IT WORKS
        </span>

        <h3 className="fito-h3 text-[#27221A] mb-6">
          Try it risk-free for 30 days
        </h3>

        <div className="flex items-center justify-center py-7">
          <GuaranteePebbleMark className="h-[136px] w-[136px]" />
        </div>

        <div className="mt-4 mb-5">
          {FITOSAUNA_GUARANTEE_POINTS.map((point) => (
            <div
              key={point}
              className="py-2.5 border-t border-[#27221A]/18 last:border-b flex items-center gap-2.5 fito-h6 text-[#27221A]"
            >
              <CheckCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
              <span>{point}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onExploreSaunas}
          className="fito-rect-btn fito-rect-btn--solid-dark w-full"
        >
          <span>EXPLORE ALL SAUNAS</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
