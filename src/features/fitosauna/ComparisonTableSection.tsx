"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FITOSAUNA_COMPARISON } from "./data";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CrossCircleIcon,
  GuaranteePebbleMark,
} from "./FitosaunaIcons";

interface ComparisonTableSectionProps {
  onLearnMore: () => void;
}

export function ComparisonTableSection({
  onLearnMore,
}: ComparisonTableSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;
      const cols = sectionRef.current.querySelectorAll("[data-compare-col]");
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
            trigger: sectionRef.current,
            start: "top 72%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="comparison"
      ref={sectionRef}
      data-header="dark"
      className="relative overflow-hidden bg-[#FCF6EC] text-[#27221A] py-24 md:py-32 px-6"
    >
      {/* Rotated Subtle Watermark Emblem in Background */}
      <div
        className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 rotate-[30deg] opacity-[0.045]"
        aria-hidden="true"
      >
        <GuaranteePebbleMark className="h-[520px] w-[520px]" />
      </div>

      {/* Section Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <h2 className="fito-h2 text-[#27221A] max-w-[600px]">
          Why Fitosauna products
          <br />
          stand out
        </h2>

        <button
          type="button"
          onClick={onLearnMore}
          className="fito-circle-btn fito-circle-btn--dark self-start md:self-auto"
        >
          <span className="fito-circle-btn__box">LEARN MORE ABOUT FITOSAUNA</span>
          <span className="fito-circle-btn__circle">
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      {/* 4-Column Comparison Grid */}
      <div className="relative z-10 overflow-x-auto pb-4">
        <div className="min-w-[860px] grid grid-cols-4 gap-6 items-stretch">
          {/* Column 1: Feature Labels */}
          <div data-compare-col className="flex flex-col justify-between py-6">
            <div>
              <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-1.5 py-0.5 fito-h6">
                FEATURES
              </span>
            </div>

            <div className="mt-24">
              {FITOSAUNA_COMPARISON.map((row) => (
                <div
                  key={row.feature}
                  className="py-3.5 border-t border-[#27221A]/20 last:border-b fito-h6 text-[#27221A]/45"
                >
                  {row.feature}
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Fitosauna Highlighted Stone Card */}
          <div
            data-compare-col
            className="flex flex-col justify-between bg-[#F3EDE2] p-6"
          >
            <div>
              <h3 className="fito-h3 text-[#27221A] mb-4">Fitosauna</h3>
              <p className="fito-p-sm text-[#27221A]/65 max-w-[260px]">
                Made from thermo-aspen wood, built to last
              </p>
            </div>

            <div className="mt-16">
              {FITOSAUNA_COMPARISON.map((row) => (
                <div
                  key={row.feature}
                  className="py-3.5 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 fito-h6 text-[#27221A]"
                >
                  <CheckCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                  <span>{row.fitosauna}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: Regular Sauna */}
          <div data-compare-col className="flex flex-col justify-between py-6">
            <div>
              <h3 className="fito-h3 text-[#27221A] mb-4">Regular sauna</h3>
              <p className="fito-p-sm text-[#27221A]/65 max-w-[260px]">
                Made from various materials, may require extra care
              </p>
            </div>

            <div className="mt-16">
              {FITOSAUNA_COMPARISON.map((row) => (
                <div
                  key={row.feature}
                  className="py-3.5 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 fito-h6 text-[#27221A]/85"
                >
                  <CrossCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                  <span>{row.regular}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Column 4: Infrared Sauna */}
          <div data-compare-col className="flex flex-col justify-between py-6">
            <div>
              <h3 className="fito-h3 text-[#27221A] mb-4">Infrared sauna</h3>
              <p className="fito-p-sm text-[#27221A]/65 max-w-[260px]">
                Made from various materials, usually imported from China
              </p>
            </div>

            <div className="mt-16">
              {FITOSAUNA_COMPARISON.map((row) => (
                <div
                  key={row.feature}
                  className="py-3.5 border-t border-[#27221A]/20 last:border-b flex items-center gap-2.5 fito-h6 text-[#27221A]/85"
                >
                  <CrossCircleIcon className="h-4 w-4 text-[#27221A] shrink-0" />
                  <span>{row.infrared}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
