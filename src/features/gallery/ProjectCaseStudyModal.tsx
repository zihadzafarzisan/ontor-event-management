"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Users,
  X,
} from "lucide-react";
import type { Locale, ShowcaseProject } from "@/data/site";

interface ProjectCaseStudyModalProps {
  project: ShowcaseProject | null;
  locale: Locale;
  projectIndex: number;
  totalProjects: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPlanSimilar: (project: ShowcaseProject) => void;
}

export function ProjectCaseStudyModal({
  project,
  locale,
  projectIndex,
  totalProjects,
  onClose,
  onPrev,
  onNext,
  onPlanSimilar,
}: ProjectCaseStudyModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const isEn = locale === "en";

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && totalProjects > 1) onPrev();
      if (e.key === "ArrowRight" && totalProjects > 1) onNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, totalProjects, onClose, onPrev, onNext]);

  if (!project) return null;

  const photos =
    project.galleryImages.length > 0 ? project.galleryImages : [project.image];
  const currentPhoto = photos[activePhotoIndex] ?? project.image;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#27221A]/85 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#FCF6EC]/20 bg-[#FCF6EC] text-[#27221A] shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#27221A]/15 bg-[#27221A] px-5 py-3.5 text-[#FCF6EC]">
          <div className="flex flex-wrap items-center gap-3 ontor-h6">
            <span className="border border-[#D2942D]/50 px-2 py-0.5 text-[#D2942D]">
              {project.code}
            </span>
            <span>{project.categoryLabel[locale]}</span>
            <span className="opacity-35">·</span>
            <span className="opacity-70">
              {String(projectIndex + 1).padStart(2, "0")} /{" "}
              {String(totalProjects).padStart(2, "0")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {totalProjects > 1 && (
              <>
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label={isEn ? "Previous project" : "পূর্ববর্তী প্রজেক্ট"}
                  className="flex h-8 w-8 items-center justify-center border border-[#FCF6EC]/25 text-[#FCF6EC] hover:bg-[#FCF6EC] hover:text-[#27221A] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label={isEn ? "Next project" : "পরবর্তী প্রজেক্ট"}
                  className="flex h-8 w-8 items-center justify-center border border-[#FCF6EC]/25 text-[#FCF6EC] hover:bg-[#FCF6EC] hover:text-[#27221A] transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close project view" : "বন্ধ করুন"}
              className="flex h-8 w-8 items-center justify-center border border-[#FCF6EC]/25 text-[#FCF6EC] hover:bg-[#D2942D] hover:border-[#D2942D] hover:text-[#27221A] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto">
          <div className="grid lg:grid-cols-12">
            {/* Left Media Column */}
            <div className="lg:col-span-7 bg-[#27221A] flex flex-col">
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#1D1913]">
                <img
                  src={currentPhoto}
                  alt={project.alt[locale]}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute bottom-3 left-3 bg-[#27221A]/85 px-2.5 py-1 ontor-h6 text-[#FCF6EC]">
                  {project.venue[locale]}
                </div>
              </div>

              {photos.length > 1 && (
                <div className="grid grid-cols-3 border-t border-[#FCF6EC]/15 bg-[#1D1913]">
                  {photos.map((photoUrl, idx) => {
                    const active = idx === activePhotoIndex;
                    return (
                      <button
                        key={`${project.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        className={`relative h-20 sm:h-24 overflow-hidden border-r border-[#FCF6EC]/15 last:border-r-0 cursor-pointer transition-opacity ${
                          active
                            ? "opacity-100 ring-2 ring-inset ring-[#D2942D]"
                            : "opacity-55 hover:opacity-90"
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`${project.title[locale]} view ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-[#27221A]/80 px-1.5 py-0.5 text-[10px] font-mono text-[#FCF6EC]">
                          0{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Editorial Details Column */}
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 bg-[#FCF6EC]">
              <div className="space-y-5">
                <div className="space-y-2">
                  <h2
                    id="project-case-study-title"
                    className="ontor-h3 text-[#27221A]"
                  >
                    {project.title[locale]}
                  </h2>
                  <p className="ontor-p-sm text-[#27221A]/80 leading-relaxed">
                    {project.summary[locale]}
                  </p>
                </div>

                {/* Spec Grid */}
                <div className="grid grid-cols-2 border-t border-l border-[#27221A]/15 bg-[#F3EDE2]">
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-[#D2942D]" />
                      {isEn ? "LOCATION" : "অবস্থান"}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[#27221A]">
                      {project.location[locale]}
                    </p>
                  </div>
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55 flex items-center gap-1.5">
                      <Users className="h-3 w-3 text-[#D2942D]" />
                      {isEn ? "SCALE" : "অতিথি"}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[#27221A]">
                      {project.guests[locale]}
                    </p>
                  </div>
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55 flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 text-[#D2942D]" />
                      {isEn ? "DATE" : "সময়কাল"}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[#27221A]">
                      {project.date[locale]}
                    </p>
                  </div>
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "EST. SCOPE" : "আনুমানিক বাজেট"}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-[#27221A]">
                      {project.budgetRange[locale]}
                    </p>
                  </div>
                </div>

                {/* Deliverables */}
                <div className="space-y-2.5">
                  <span className="ontor-h6 text-[#D2942D] block">
                    {isEn ? "DELIVERED ON SITE" : "যা সম্পন্ন হয়েছে"}
                  </span>
                  <ul className="space-y-2">
                    {project.highlights.map((item) => (
                      <li
                        key={item.en}
                        className="flex items-start gap-2 text-xs text-[#27221A]/85 leading-relaxed"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#D2942D] shrink-0 mt-0.5" />
                        <span>{item[locale]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Client Quote */}
                <div className="border-l-2 border-[#D2942D] bg-[#F3EDE2] p-4 space-y-2">
                  <p className="text-xs text-[#27221A]/85 italic leading-relaxed">
                    &ldquo;{project.clientQuote.text[locale]}&rdquo;
                  </p>
                  <p className="ontor-h6 text-[#27221A]/65">
                    {project.clientQuote.author[locale]}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#27221A]/15">
                <button
                  type="button"
                  onClick={() => onPlanSimilar(project)}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark flex-1"
                >
                  <span>
                    {isEn ? "PLAN SIMILAR EVENT" : "অনুরূপ ইভেন্ট প্ল্যান করুন"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/services/${project.serviceSlug}`}
                  onClick={onClose}
                  className="ontor-rect-btn ontor-rect-btn--outline-dark px-4"
                >
                  <span>{isEn ? "SERVICE" : "সেবা"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
