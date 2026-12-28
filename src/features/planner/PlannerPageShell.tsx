"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { ONTOR_EVENT_PHOTOS } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { EventPlanner } from "@/components/EventPlanner";

interface PlannerPageShellProps {
  initialOccasionId?: string;
  initialArea?: string;
}

export function PlannerPageShell({
  initialOccasionId,
  initialArea,
}: PlannerPageShellProps) {
  const { locale } = useLocale();
  const isEn = locale === "en";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src={ONTOR_EVENT_PHOTOS.coxsBazarWedding}
          alt={
            isEn
              ? "Interactive event planner and venue finder for Bangladesh"
              : "বাংলাদেশের ইভেন্ট প্ল্যানার ও ভেন্যু ফাইন্ডার"
          }
          className="absolute inset-0 h-full w-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/80 to-[#27221A]/60 pointer-events-none" />

        <div className="relative z-10 section-container py-14 md:py-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
              <Compass className="h-3.5 w-3.5" />
              {isEn ? "INTERACTIVE VENUE & BRIEF BUILDER" : "ইন্টারেক্টিভ ভেন্যু ও প্ল্যানার"}
            </span>
            <h1 className="ontor-h1 text-[#FCF6EC]">
              {isEn ? "Event Planner" : "ইভেন্ট প্ল্যানার"}
            </h1>
            <p className="ontor-p text-[#FCF6EC]/80">
              {isEn
                ? "Configure your occasion, guest count, preferred area, and venue choice to request a free itemised BDT quotation."
                : "ইভেন্টের ধরন, অতিথি সংখ্যা, এলাকা এবং ভেন্যু বাছাই করে বিনামূল্যে বিস্তারিত বিডিটি কোটেশন নিন।"}
            </p>
          </div>

          <Link
            href="/events"
            className="btn-outline-light py-3 px-5 shrink-0 self-start md:self-auto"
          >
            <span>{isEn ? "BROWSE EVENTS" : "ইভেন্ট দেখুন"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <EventPlanner
        initialOccasionId={initialOccasionId}
        initialArea={initialArea}
      />
    </div>
  );
}
