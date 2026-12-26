"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRightIcon } from "./FitosaunaIcons";

interface HeroSectionProps {
  onExplore: () => void;
  onOpenShowreel: () => void;
}

export function HeroSection({ onExplore, onOpenShowreel }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineLinesRef = useRef<HTMLSpanElement[]>([]);
  const metaRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Initial entrance choreography: Split-line masked reveal + staggered chrome
      gsap.fromTo(
        headlineLinesRef.current.filter(Boolean),
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power4.out",
          delay: 0.04,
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

      // Scroll-linked barrel scale/parallax & canvas steam scrub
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Ambient 60fps Canvas: volumetric herbal steam wisps + dappled sunlit shadow drift
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: 0.38 + (i % 7) * 0.042 + Math.sin(i * 1.7) * 0.03,
      y: 0.18 + Math.random() * 0.35,
      r: 36 + (i % 5) * 22,
      speedY: 0.00025 + (i % 4) * 0.00014,
      drift: 0.00018 * (i % 2 === 0 ? 1 : -1),
      phase: i * 0.9,
      alpha: 0.035 + (i % 3) * 0.02,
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
      t += 0.012;
      const scrub = scrollProgressRef.current;
      ctx.clearRect(0, 0, width, height);

      // Soft warm diagonal sunbeam shift tied to time + scroll
      const beamX = width * (0.56 + Math.sin(t * 0.35) * 0.04 - scrub * 0.12);
      const beamGrad = ctx.createRadialGradient(
        beamX,
        height * 0.28,
        10,
        beamX,
        height * 0.45,
        width * 0.55
      );
      beamGrad.addColorStop(0, "rgba(252, 246, 236, 0.13)");
      beamGrad.addColorStop(0.5, "rgba(210, 148, 45, 0.045)");
      beamGrad.addColorStop(1, "rgba(39, 34, 26, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle rising herbal steam plumes above the thermo-aspen barrel lid
      for (const p of particles) {
        p.y -= p.speedY * (1 + scrub * 2.2);
        p.x += Math.sin(t + p.phase) * p.drift;
        if (p.y < 0.02) {
          p.y = 0.42 + Math.random() * 0.12;
          p.x = 0.42 + (Math.random() - 0.5) * 0.22;
        }
        const px = p.x * width;
        const py = p.y * height;
        const fade = Math.sin(Math.max(0, Math.min(1, (0.48 - p.y) / 0.46)) * Math.PI);
        const grad = ctx.createRadialGradient(px, py, 2, px, py, p.r * (1 + scrub * 0.5));
        grad.addColorStop(0, `rgba(252, 246, 236, ${p.alpha * fade})`);
        grad.addColorStop(1, "rgba(252, 246, 236, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, p.r * (1 + scrub * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[720px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex flex-col justify-between"
    >
      {/* Background Studio Barrel Layer */}
      <div
        ref={bgRef}
        className="absolute inset-0 scale-[1.06] will-change-transform pointer-events-none"
      >
        <img
          src="/fitosauna/hero-barrel.jpg"
          alt="Handcrafted thermo-aspen Fitosauna barrel steam sauna"
          className="h-full w-full object-cover object-center"
        />
        {/* Subtle left editorial gradient for crisp white typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(39,34,26,0.44) 0%, rgba(39,34,26,0.16) 44%, rgba(39,34,26,0.22) 100%)",
          }}
        />
      </div>

      {/* Live 60fps Atmospheric Steam & Sunbeam Canvas Layer */}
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
        {/* Top-Left Headline + Signature Circle-Arrow CTA */}
        <div className="max-w-[660px]">
          <h1 className="fito-h1 text-[#FCF6EC]">
            <span className="fito-split-line">
              <span
                ref={(el) => {
                  if (el) headlineLinesRef.current[0] = el;
                }}
              >
                Relieve stress
              </span>
            </span>
            <span className="fito-split-line">
              <span
                ref={(el) => {
                  if (el) headlineLinesRef.current[1] = el;
                }}
              >
                at home
              </span>
            </span>
          </h1>

          <div className="mt-8" data-hero-fade>
            <button
              type="button"
              onClick={onExplore}
              className="fito-circle-btn fito-circle-btn--light"
            >
              <span className="fito-circle-btn__box">CHOOSE RELAXATION</span>
              <span className="fito-circle-btn__circle">
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Editorial Statement (left) + Showreel Card (right) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h4
            data-hero-fade
            className="fito-h4 text-[#FCF6EC] max-w-[335px] font-medium"
          >
            Fitosauna® steam sauna is designed for people who want to support
            their health during quiet moments of rest.
          </h4>

          {/* Showreel'26 Interactive Thumbnail Card */}
          <button
            type="button"
            data-hero-fade
            onClick={onOpenShowreel}
            className="group relative flex items-stretch gap-3 p-2 pr-3 w-full max-w-[308px] text-left cursor-pointer bg-[#27221A]/35 backdrop-blur-md transition-colors hover:bg-[#27221A]/60"
            style={{ border: "1px solid rgba(252, 246, 236, 0.38)" }}
          >
            <div className="relative h-[86px] w-[104px] shrink-0 overflow-hidden bg-[#27221A]">
              <img
                src="/fitosauna/accordion-living.jpg"
                alt="Fitosauna Showreel 2026 preview"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between py-1">
              <span className="fito-h5 text-[#FCF6EC] leading-tight">
                DISCOVER OUR
                <br />
                SHOWREEL&apos;26
              </span>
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

      {/* Bottom Hairline Bar (.hero-footer) */}
      <div
        className="relative z-10 flex items-center justify-between px-6 py-3.5 text-[#FCF6EC]/90 fito-h6"
        style={{ borderTop: "1px solid rgba(252, 246, 236, 0.22)" }}
      >
        <span>SCROLL TO EXPLORE</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FCF6EC]" />
          <span>FITOSAUNA</span>
        </span>
      </div>
    </section>
  );
}
