"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FITOSAUNA_VIDEO_CARDS } from "./data";

export function VideoScrubSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardOneRef = useRef<HTMLDivElement>(null);
  const cardTwoRef = useRef<HTMLDivElement>(null);
  const imgStageRef = useRef<HTMLImageElement>(null);
  const scrubRef = useRef(0);
  const [frameLabel, setFrameLabel] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!stageRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: "top top",
          end: "+=2300",
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          onUpdate: (self) => {
            scrubRef.current = self.progress;
            setFrameLabel(Math.round(self.progress * 97));
          },
        },
      });

      // Subtle cinematic camera pan/zoom simulating multi-frame scrub
      if (imgStageRef.current) {
        tl.fromTo(
          imgStageRef.current,
          { scale: 1.0, xPercent: 0 },
          { scale: 1.12, xPercent: -2.5, ease: "none", duration: 1 },
          0
        );
      }

      // Card 01 rises smoothly on right side (0.05 -> 0.55)
      if (cardOneRef.current) {
        tl.fromTo(
          cardOneRef.current,
          { yPercent: 180, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.24, ease: "power2.out" },
          0.08
        ).to(
          cardOneRef.current,
          { yPercent: -170, opacity: 0, duration: 0.22, ease: "power2.in" },
          0.4
        );
      }

      // Card 02 rises smoothly on left side (0.50 -> 0.96)
      if (cardTwoRef.current) {
        tl.fromTo(
          cardTwoRef.current,
          { yPercent: 180, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.24, ease: "power2.out" },
          0.54
        ).to(
          cardTwoRef.current,
          { yPercent: -140, opacity: 0, duration: 0.2, ease: "power2.in" },
          0.84
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, []);

  // Scroll-linked 60fps steam & lighting scrub overlay canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

      // Dynamic warmth glow around the barrel shifting with scroll scrub
      const glowX = width * (0.48 + (p - 0.5) * 0.08);
      const glowY = height * (0.42 - p * 0.06);
      const rad = ctx.createRadialGradient(glowX, glowY, 15, glowX, glowY, width * 0.42);
      rad.addColorStop(0, `rgba(252, 246, 236, ${0.14 + Math.sin(p * Math.PI) * 0.1})`);
      rad.addColorStop(0.55, `rgba(210, 148, 45, ${0.05 + p * 0.05})`);
      rad.addColorStop(1, "rgba(39, 34, 26, 0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

      // Rising volumetric steam rings driven by scroll progress
      for (let i = 0; i < 14; i++) {
        const phase = (p * 2.4 + i / 14 + tick * 0.08) % 1;
        const sx = width * (0.47 + Math.sin(i * 1.9 + tick) * 0.065);
        const sy = height * (0.34 - phase * 0.28);
        const radius = 26 + phase * 68;
        const alpha = Math.sin(phase * Math.PI) * 0.095;
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, radius);
        g.addColorStop(0, `rgba(252, 246, 236, ${alpha})`);
        g.addColorStop(1, "rgba(252, 246, 236, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const [cardOne, cardTwo] = FITOSAUNA_VIDEO_CARDS;

  return (
    <section id="therapy" className="relative bg-[#FCF6EC]">
      {/* Top Light Editorial Header */}
      <div
        data-header="dark"
        className="px-6 pt-16 pb-12 bg-[#FCF6EC] text-[#27221A]"
      >
        <div className="w-[216px] border-t border-[#27221A] pt-2.5 mb-6">
          <span className="fito-eyebrow">IMPROVE HEALTH WHILE RELAXING</span>
        </div>
        <h2 className="fito-h2 text-[#27221A] max-w-[680px]">
          Safe therapy
          <br />
          with immediate action
        </h2>
      </div>

      {/* Pinned Full-Viewport Scrubbed Studio Stage */}
      <div
        ref={stageRef}
        data-header="light"
        className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC]"
      >
        <img
          ref={imgStageRef}
          src="/fitosauna/studio-scrub.jpg"
          alt="Fitosauna thermo-aspen barrel and steam generator in calm interior"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />
        <div className="absolute inset-0 bg-[#27221A]/32 pointer-events-none" />

        {/* 60fps Volumetric Steam Scrub Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full pointer-events-none z-[2]"
          aria-hidden="true"
        />

        {/* Floating Card 01 (Right) */}
        <div
          ref={cardOneRef}
          className="absolute right-6 md:right-14 lg:right-[10%] top-1/2 -translate-y-1/2 z-10 max-w-[390px] flex items-start gap-4"
        >
          <span className="fito-h6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FCF6EC]/65 text-[#FCF6EC] bg-[#27221A]/25 backdrop-blur-sm">
            {cardOne.number}
          </span>
          <div>
            <h3 className="fito-h3 text-[#FCF6EC] mb-3">{cardOne.title}</h3>
            <p className="fito-p-sm text-[#FCF6EC]/90 leading-[1.45]">
              {cardOne.description}
            </p>
          </div>
        </div>

        {/* Floating Card 02 (Left) */}
        <div
          ref={cardTwoRef}
          className="absolute left-6 md:left-14 lg:left-[10%] top-1/2 -translate-y-1/2 z-10 max-w-[390px] flex items-start gap-4"
        >
          <span className="fito-h6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FCF6EC]/65 text-[#FCF6EC] bg-[#27221A]/25 backdrop-blur-sm">
            {cardTwo.number}
          </span>
          <div>
            <h3 className="fito-h3 text-[#FCF6EC] mb-3">{cardTwo.title}</h3>
            <p className="fito-p-sm text-[#FCF6EC]/90 leading-[1.45]">
              {cardTwo.description}
            </p>
          </div>
        </div>

        {/* Subtle Sequence Progress Indicator */}
        <div className="absolute bottom-5 left-6 right-6 z-10 flex items-center justify-between text-[#FCF6EC]/65 fito-h6">
          <span>STEAM SEQUENCE</span>
          <span>{String(frameLabel).padStart(2, "0")} / 97</span>
        </div>
      </div>
    </section>
  );
}
