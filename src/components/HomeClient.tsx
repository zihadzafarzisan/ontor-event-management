"use client";

import React from "react";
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
  return (
    <div>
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
