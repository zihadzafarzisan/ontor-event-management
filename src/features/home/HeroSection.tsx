"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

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

export function HeroSection() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineLinesRef = useRef<HTMLSpanElement[]>([]);
  const metaRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.fromTo(
          headlineLinesRef.current.filter(Boolean),
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: "power4.out",
            delay: 0.05,
          }
        );

        if (metaRef.current) {
          gsap.fromTo(
            metaRef.current.querySelectorAll("[data-hero-fade]"),
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: "power3.out",
              delay: 0.18,
            }
          );
        }

        if (sectionRef.current && bgRef.current) {
          gsap.to(bgRef.current, {
            scale: 1.16,
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
              onUpdate: (self) => {
                scrollProgressRef.current = self.progress;
              },
            },
          });
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // 60fps HTML5 canvas: warm golden candle & lantern bokeh drift
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const orbs = Array.from({ length: 30 }, (_, i) => ({
      x: ((i * 37) % 100) / 100,
      y: 0.12 + ((i * 23) % 82) / 100,
      r: 14 + (i % 5) * 16,
      speedY: 0.00016 + (i % 4) * 0.00009,
      drift: 0.00014 * (i % 2 === 0 ? 1 : -1),
      phase: i * 0.85,
      alpha: 0.05 + (i % 4) * 0.025,
      warmGold: i % 3 !== 0,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const draw = () => {
      t += 0.011;
      const scrub = scrollProgressRef.current;
      ctx.clearRect(0, 0, width, height);

      // Soft warm chandelier glow shifting subtly with time and scroll
      const beamX = width * (0.64 + Math.sin(t * 0.35) * 0.04 - scrub * 0.1);
      const beamGrad = ctx.createRadialGradient(
        beamX,
        height * 0.24,
        12,
        beamX,
        height * 0.44,
        width * 0.56
      );
      beamGrad.addColorStop(0, "rgba(252, 246, 236, 0.13)");
      beamGrad.addColorStop(0.45, "rgba(210, 148, 45, 0.075)");
      beamGrad.addColorStop(1, "rgba(39, 34, 26, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, width, height);

      // Floating candle and lantern bokeh particles
      for (const orb of orbs) {
        if (!prefersReducedMotion) {
          orb.y -= orb.speedY * (1 + scrub * 1.8);
          orb.x += Math.sin(t + orb.phase) * orb.drift;
          if (orb.y < -0.06) {
            orb.y = 1.04;
            orb.x = (orb.x + 0.19) % 1;
          }
        }

        const px = orb.x * width;
        const py = orb.y * height;
        const pulse = 0.72 + 0.28 * Math.sin(t * 1.4 + orb.phase);
        const radius = orb.r * (1 + scrub * 0.25);
        const grad = ctx.createRadialGradient(px, py, 1, px, py, radius);

        if (orb.warmGold) {
          grad.addColorStop(0, `rgba(210, 148, 45, ${orb.alpha * pulse})`);
          grad.addColorStop(0.55, `rgba(252, 246, 236, ${orb.alpha * 0.35 * pulse})`);
          grad.addColorStop(1, "rgba(210, 148, 45, 0)");
        } else {
          grad.addColorStop(0, `rgba(252, 246, 236, ${orb.alpha * pulse})`);
          grad.addColorStop(1, "rgba(252, 246, 236, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleScrollToSection = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[720px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex flex-col justify-between"
    >
      {/* Background Dhaka Wedding Architectural Layer */}
      <div
        ref={bgRef}
        className="absolute inset-0 scale-[1.06] will-change-transform pointer-events-none"
      >
        <img
          src="/ontor-events/hero-dhaka-wedding.jpg"
          alt={
            isEn
              ? "Grand Dhaka wedding reception stage with marigold florals and warm brass chandeliers"
              : "ঢাকার বিয়ের রিসেপশন স্টেজ, গাঁদা ফুলের সাজ ও উষ্ণ আলোকসজ্জা"
          }
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(39,34,26,0.62) 0%, rgba(39,34,26,0.28) 48%, rgba(39,34,26,0.38) 100%)",
          }}
        />
      </div>

      {/* Live 60fps Warm Candle & Lantern Bokeh Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full pointer-events-none z-[2]"
        aria-hidden="true"
      />

      {/* Main Hero Content Grid */}
      <div
        ref={metaRef}
        className="relative z-10 flex-1 flex flex-col justify-between px-6 pt-[124px] pb-6"
      >
        {/* Top-Left Masked Split-Line Headline + Circle-Arrow CTA */}
        <div className="max-w-[740px]">
          <h1 className="ontor-h1 text-[#FCF6EC]">
            <span className="ontor-split-line">
              <span
                ref={(el) => {
                  if (el) headlineLinesRef.current[0] = el;
                }}
              >
                {isEn ? "Your Event." : "আপনার ইভেন্ট,"}
              </span>
            </span>
            <span className="ontor-split-line">
              <span
                ref={(el) => {
                  if (el) headlineLinesRef.current[1] = el;
                }}
              >
                {isEn ? "We Do It Your Way." : "আপনার মনের মতো।"}
              </span>
            </span>
          </h1>

          <div
            className="mt-8 flex flex-wrap items-center gap-6"
            data-hero-fade
          >
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="ontor-circle-btn ontor-circle-btn--light"
            >
              <span className="ontor-circle-btn__box">
                {isEn ? "START PLANNING" : "পরিকল্পনা শুরু করুন"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRightSvg className="h-3.5 w-3.5" />
              </span>
            </button>

            <a
              href="#planner"
              onClick={(e) => {
                e.preventDefault();
                handleScrollToSection("#planner");
              }}
              className="ontor-h5 text-[#FCF6EC]/90 border-b border-[#FCF6EC]/45 pb-1 hover:text-[#D2942D] hover:border-[#D2942D] transition-colors"
            >
              {isEn ? "DESIGN ONLINE" : "অনলাইনে ডিজাইন করুন"}
            </a>
          </div>
        </div>

        {/* Bottom Statement (Left) + Showcase Preview Card (Right) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h4
            data-hero-fade
            className="ontor-h4 text-[#FCF6EC] max-w-[365px] font-medium"
          >
            {isEn
              ? "Event planning across Dhaka, Cox's Bazar, and the Sundarbans, backed by clear itemised BDT quotes."
              : "ঢাকা, কক্সবাজার ও সুন্দরবন জুড়ে সম্পূর্ণ ইভেন্ট পরিকল্পনা, স্বচ্ছ ও বিস্তারিত BDT কোটেশনসহ।"}
          </h4>

          {/* Fitosauna-style Showcase '26 Preview Card */}
          <button
            type="button"
            data-hero-fade
            onClick={() => handleScrollToSection("#gallery")}
            className="group relative flex items-stretch gap-3 p-2 pr-3 w-full max-w-[318px] text-left cursor-pointer bg-[#27221A]/42 backdrop-blur-md transition-colors hover:bg-[#27221A]/68"
            style={{ border: "1px solid rgba(252, 246, 236, 0.38)" }}
          >
            <div className="relative h-[86px] w-[104px] shrink-0 overflow-hidden bg-[#27221A]">
              <img
                src="/ontor-events/holud-celebration.jpg"
                alt={
                  isEn
                    ? "Bangladeshi Gaye Holud marigold celebration showcase"
                    : "বাংলাদেশি গায়ে হলুদ ও মেহেদি আয়োজনের ঝলক"
                }
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between py-1">
              <div>
                <span className="ontor-h6 text-[#D2942D] block mb-1">
                  {isEn ? "SHOWCASE '26" : "শোকেস '২৬"}
                </span>
                <span className="ontor-h5 text-[#FCF6EC] leading-tight block">
                  {isEn ? (
                    <>
                      DHAKA TO
                      <br />
                      COX&apos;S BAZAR
                    </>
                  ) : (
                    <>
                      ঢাকা থেকে
                      <br />
                      কক্সবাজার
                    </>
                  )}
                </span>
              </div>
              <div className="flex justify-end">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCF6EC] text-[#27221A] transition-transform duration-300 group-hover:scale-110">
                  <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5 ml-0.5">
                    <path d="M2.5 1.8L10 6L2.5 10.2V1.8Z" fill="currentColor" />
                  </svg>
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Hairline Footer Bar */}
      <div
        className="relative z-10 flex items-center justify-between px-6 py-3.5 text-[#FCF6EC]/90 ontor-h6"
        style={{ borderTop: "1px solid rgba(252, 246, 236, 0.22)" }}
      >
        <span>{isEn ? "SCROLL TO EXPLORE" : "নিচে স্ক্রল করুন"}</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D2942D]" />
          <span>
            {isEn ? "ONTOR EVENT MANAGEMENT" : "অন্তর ইভেন্ট ম্যানেজমেন্ট"}
          </span>
        </span>
      </div>
    </section>
  );
}
