"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "@/components/LocaleContext";

interface HowItWorksStep {
  number: string;
  align: "right" | "left";
  title: { en: string; bn: string };
  description: { en: string; bn: string };
}

const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: "01",
    align: "right",
    title: {
      en: "Design Your Brief",
      bn: "আপনার পরিকল্পনা সাজান",
    },
    description: {
      en: "Pick your occasion, guest count, preferred Dhaka or destination venue, and decor or catering notes online in minutes.",
      bn: "অনলাইনে ইভেন্টের ধরন, অতিথি সংখ্যা, ঢাকা বা ডেস্টিনেশন ভেন্যু এবং সাজসজ্জা ও মেনু পছন্দ জানান।",
    },
  },
  {
    number: "02",
    align: "left",
    title: {
      en: "Review Your Itemised BDT Quote",
      bn: "স্বচ্ছ BDT কোটেশন যাচাই করুন",
    },
    description: {
      en: "Our Banani planning desk checks venue dates and sends a clear, line-by-line BDT breakdown with zero hidden agency charges.",
      bn: "আমাদের বনানী টিম ভেন্যু ও তারিখ যাচাই করে কোনো গোপন চার্জ ছাড়াই বিস্তারিত BDT বাজেট পাঠায়।",
    },
  },
  {
    number: "03",
    align: "right",
    title: {
      en: "Confirm & Celebrate",
      bn: "নিশ্চিত করুন ও উদযাপন করুন",
    },
    description: {
      en: "Approve your quote and advance payment; our floor managers handle stage build, lighting, catering, and cues through teardown.",
      bn: "কোটেশন অনুমোদন ও অগ্রিম পেমেন্টের পর আমাদের টিম স্টেজ, আলোকসজ্জা, ক্যাটারিং ও পুরো আয়োজন পরিচালনা করে।",
    },
  },
];

export function HowItWorksBand() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgStageRef = useRef<HTMLImageElement>(null);
  const stepOneRef = useRef<HTMLDivElement>(null);
  const stepTwoRef = useRef<HTMLDivElement>(null);
  const stepThreeRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef(0);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!stageRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: "top top",
          end: "+=2100",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          onUpdate: (self) => {
            scrubRef.current = self.progress;
            const nextStep =
              self.progress < 0.34 ? 1 : self.progress < 0.68 ? 2 : 3;
            setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
          },
        },
      });

      // Subtle camera zoom and pan across the Dhaka stage installation
      if (imgStageRef.current) {
        tl.fromTo(
          imgStageRef.current,
          { scale: 1.0, xPercent: 0 },
          { scale: 1.12, xPercent: -2.5, ease: "none", duration: 1 },
          0
        );
      }

      // Step 01 glides smoothly up on right side (0.04 -> 0.36)
      if (stepOneRef.current) {
        tl.fromTo(
          stepOneRef.current,
          { yPercent: 170, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
          0.03
        ).to(
          stepOneRef.current,
          { yPercent: -160, opacity: 0, duration: 0.14, ease: "power2.in" },
          0.24
        );
      }

      // Step 02 glides smoothly up on left side (0.35 -> 0.68)
      if (stepTwoRef.current) {
        tl.fromTo(
          stepTwoRef.current,
          { yPercent: 170, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
          0.36
        ).to(
          stepTwoRef.current,
          { yPercent: -160, opacity: 0, duration: 0.14, ease: "power2.in" },
          0.57
        );
      }

      // Step 03 glides smoothly up on right side (0.67 -> 1.0)
      if (stepThreeRef.current) {
        tl.fromTo(
          stepThreeRef.current,
          { yPercent: 170, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.16, ease: "power2.out" },
          0.69
        ).to(
          stepThreeRef.current,
          { yPercent: -28, opacity: 1, duration: 0.14, ease: "none" },
          0.86
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, []);

  // 60fps golden spotlight and sparkle canvas driven by scroll progress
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

    let tick = 0;
    const render = () => {
      tick += 0.014;
      const p = scrubRef.current;
      ctx.clearRect(0, 0, width, height);

      // Sweeping golden stage spotlight shifting smoothly with scrub
      const glowX = width * (0.48 + Math.sin(p * Math.PI * 1.5) * 0.14);
      const glowY = height * (0.38 - p * 0.06);
      const rad = ctx.createRadialGradient(
        glowX,
        glowY,
        16,
        glowX,
        glowY,
        width * 0.44
      );
      rad.addColorStop(
        0,
        `rgba(252, 246, 236, ${0.14 + Math.sin(p * Math.PI) * 0.08})`
      );
      rad.addColorStop(0.5, `rgba(210, 148, 45, ${0.075 + p * 0.05})`);
      rad.addColorStop(1, "rgba(39, 34, 26, 0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

      // Golden stage sparkle motes reacting to scroll progress
      for (let i = 0; i < 20; i++) {
        const phase = (p * 2.2 + i / 20 + (prefersReducedMotion ? 0 : tick * 0.05)) % 1;
        const sx = width * (0.12 + ((i * 19) % 76) / 100 + Math.sin(i + tick) * 0.02);
        const sy = height * (0.85 - phase * 0.72);
        const radius = 2 + (i % 3) * 1.8;
        const alpha = Math.sin(phase * Math.PI) * 0.42;

        const sparkle = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, radius * 4);
        sparkle.addColorStop(0, `rgba(252, 246, 236, ${alpha})`);
        sparkle.addColorStop(0.45, `rgba(210, 148, 45, ${alpha * 0.75})`);
        sparkle.addColorStop(1, "rgba(210, 148, 45, 0)");
        ctx.fillStyle = sparkle;
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const stepRefs = [stepOneRef, stepTwoRef, stepThreeRef];

  return (
    <section id="how-it-works" className="relative bg-[#FCF6EC]">
      {/* Top Light Editorial Intro */}
      <div
        data-header="dark"
        className="px-6 pt-16 pb-12 bg-[#FCF6EC] text-[#27221A]"
      >
        <div className="w-[216px] border-t border-[#27221A] pt-2.5 mb-6">
          <span className="ontor-eyebrow text-[#27221A]">
            {isEn ? "HOW IT WORKS" : "কিভাবে কাজ করে"}
          </span>
        </div>
        <h2 className="ontor-h2 text-[#27221A] max-w-[700px]">
          {isEn
            ? "Three clear steps from idea to celebration"
            : "ভাবনা থেকে উদযাপন, তিনটি স্পষ্ট ধাপ"}
        </h2>
      </div>

      {/* Pinned Full-Viewport Scrubbed Stage */}
      <div
        ref={stageRef}
        data-header="light"
        className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC]"
      >
        <img
          ref={imgStageRef}
          src="/ontor-events/stage-lighting.jpg"
          alt={
            isEn
              ? "Architectural Bangladeshi wedding and event stage with warm amber spotlights"
              : "উষ্ণ আলো ও ফ্লোরাল ক্যানোপি দিয়ে সাজানো ঢাকার ইভেন্ট স্টেজ"
          }
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(39,34,26,0.48) 0%, rgba(39,34,26,0.34) 50%, rgba(39,34,26,0.62) 100%)",
          }}
        />

        {/* 60fps Golden Spotlight & Sparkle Scrub Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full pointer-events-none z-[2]"
          aria-hidden="true"
        />

        {/* 3 Alternating Floating Step Cards (Right, Left, Right) */}
        {HOW_IT_WORKS_STEPS.map((step, index) => {
          const positionClass =
            step.align === "right"
              ? "right-6 md:right-14 lg:right-[10%]"
              : "left-6 md:left-14 lg:left-[10%]";

          return (
            <div
              key={step.number}
              ref={stepRefs[index]}
              className={`absolute ${positionClass} top-1/2 -translate-y-1/2 z-10 w-[calc(100%-3rem)] max-w-[430px] flex items-start gap-4 bg-[#27221A]/45 backdrop-blur-md border border-[#FCF6EC]/22 p-5 md:p-6 opacity-0`}
            >
              <span className="ontor-h6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D2942D] text-[#FCF6EC] bg-[#27221A]/60">
                {step.number}
              </span>
              <div>
                <h3 className="ontor-h3 text-[#FCF6EC] mb-3">
                  {step.title[locale]}
                </h3>
                <p className="ontor-p-sm text-[#FCF6EC]/90 leading-[1.45]">
                  {step.description[locale]}
                </p>
              </div>
            </div>
          );
        })}

        {/* Bottom Sequence Progress Counter (01 / 03 -> 03 / 03) */}
        <div
          className="absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-4 text-[#FCF6EC]/85 ontor-h6"
          style={{ borderTop: "1px solid rgba(252, 246, 236, 0.22)" }}
        >
          <span>{isEn ? "PLANNING SEQUENCE" : "পরিকল্পনার ধাপ"}</span>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5">
              {[1, 2, 3].map((stepNum) => (
                <span
                  key={stepNum}
                  className={`inline-block h-[2px] w-7 transition-colors duration-300 ${
                    stepNum <= activeStep ? "bg-[#D2942D]" : "bg-[#FCF6EC]/25"
                  }`}
                />
              ))}
            </span>
            <span>{String(activeStep).padStart(2, "0")} / 03</span>
          </div>
        </div>
      </div>
    </section>
  );
}
