"use client";

import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { FEATURES } from "@/features/feature-flags";
import { HeroSection } from "@/features/home/HeroSection";
import { NoticeStrip } from "@/features/home/NoticeStrip";
import { OccasionsGrid } from "@/features/home/OccasionsGrid";
import { HowItWorksBand } from "@/features/home/HowItWorksBand";
import { EventPlanner } from "@/components/EventPlanner";
import { BenefitsSection } from "@/features/home/BenefitsSection";
import { ServicesShowcase } from "@/features/home/ServicesShowcase";
import { GallerySection } from "@/features/home/GallerySection";
import { FinalCtaBand } from "@/features/home/FinalCtaBand";

export function HomeClient() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let isDispatchingScroll = false;

    const emitScrollProbe = () => {
      if (isDispatchingScroll) return;
      isDispatchingScroll = true;
      window.dispatchEvent(new Event("scroll"));
      isDispatchingScroll = false;
    };

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", () => {
        ScrollTrigger.update();
        emitScrollProbe();
      });

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const handleRefresh = () => {
      ScrollTrigger.refresh();
      emitScrollProbe();
    };

    const refreshTimer = window.setTimeout(handleRefresh, 320);
    window.addEventListener("load", handleRefresh);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", handleRefresh);
      if (tick) {
        gsap.ticker.remove(tick);
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };
  }, []);

  return (
    <div className="bg-[#FCF6EC] text-[#27221A] overflow-x-clip">
      {FEATURES.heroSection && <HeroSection />}
      {FEATURES.noticeStrip && <NoticeStrip />}
      {FEATURES.occasionsGrid && <OccasionsGrid />}
      {FEATURES.howItWorksBand && <HowItWorksBand />}
      {FEATURES.eventPlanner && <EventPlanner />}
      {FEATURES.benefitsSection && <BenefitsSection />}
      {FEATURES.servicesShowcase && <ServicesShowcase />}
      {FEATURES.gallerySection && <GallerySection />}
      {FEATURES.finalCtaBand && <FinalCtaBand />}
    </div>
  );
}
