"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  LayoutGrid,
  List,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  ONTOR_EVENT_PHOTOS,
  SHOWCASE_CATEGORIES,
  SHOWCASE_PROJECTS,
  UI_COPY,
  type ShowcaseCategoryKey,
  type ShowcaseProject,
} from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import { ProjectCaseStudyModal } from "./ProjectCaseStudyModal";

export function GalleryShowcasePage() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const [activeCategory, setActiveCategory] =
    useState<ShowcaseCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "index">("grid");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );

  const spotlightProject = useMemo(
    () =>
      SHOWCASE_PROJECTS.find((p) => p.featured) ?? SHOWCASE_PROJECTS[0],
    []
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<ShowcaseCategoryKey, number> = {
      all: SHOWCASE_PROJECTS.length,
      weddings: 0,
      birthdays: 0,
      "house-parties": 0,
      corporate: 0,
      destinations: 0,
      catering: 0,
      "stage-av": 0,
    };
    for (const project of SHOWCASE_PROJECTS) {
      counts[project.category] += 1;
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHOWCASE_PROJECTS.filter((project) => {
      if (activeCategory !== "all" && project.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.code,
        project.title.en,
        project.title.bn,
        project.venue.en,
        project.venue.bn,
        project.location.en,
        project.location.bn,
        project.categoryLabel.en,
        project.categoryLabel.bn,
        project.summary.en,
        project.summary.bn,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategory, searchQuery]);

  const selectedIndex = useMemo(() => {
    if (!selectedProjectId) return -1;
    return filteredProjects.findIndex((p) => p.id === selectedProjectId);
  }, [filteredProjects, selectedProjectId]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    if (selectedIndex >= 0) return filteredProjects[selectedIndex];
    return SHOWCASE_PROJECTS.find((p) => p.id === selectedProjectId) ?? null;
  }, [filteredProjects, selectedIndex, selectedProjectId]);

  const activeModalList =
    selectedIndex >= 0 ? filteredProjects : SHOWCASE_PROJECTS;
  const activeModalIndex =
    selectedProject
      ? activeModalList.findIndex((p) => p.id === selectedProject.id)
      : 0;

  const handlePrevProject = () => {
    if (activeModalList.length <= 1) return;
    const prevIdx =
      activeModalIndex <= 0
        ? activeModalList.length - 1
        : activeModalIndex - 1;
    setSelectedProjectId(activeModalList[prevIdx].id);
  };

  const handleNextProject = () => {
    if (activeModalList.length <= 1) return;
    const nextIdx = (activeModalIndex + 1) % activeModalList.length;
    setSelectedProjectId(activeModalList[nextIdx].id);
  };

  const handlePlanSimilar = (project: ShowcaseProject) => {
    setSelectedProjectId(null);
    openEnquiry({
      eventType: project.eventTypeEn,
      message: `Inspired by project ${project.code}: ${project.title.en} (${project.venue.en}, ${project.location.en})`,
    });
  };

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      {/* Architectural Photographic Hero */}
      <section className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src={ONTOR_EVENT_PHOTOS.footerCelebration}
          alt={
            isEn
              ? "Candlelit banquet hall styled by Ontor Event Management"
              : "অন্তর ইভেন্ট ম্যানেজমেন্টের ক্যান্ডেললিট ব্যানকুয়েট আয়োজন"
          }
          className="absolute inset-0 h-full w-full object-cover opacity-30 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/75 to-[#27221A]/55 pointer-events-none" />

        <div className="relative z-10 section-container py-16 md:py-24 space-y-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
              <Sparkles className="h-3.5 w-3.5" />
              {isEn
                ? "PROJECT ARCHIVE · BANGLADESH"
                : "প্রজেক্ট আর্কাইভ · বাংলাদেশ"}
            </span>
            <h1 className="ontor-h1 text-[#FCF6EC]">
              {isEn ? "Project Gallery" : "প্রজেক্ট গ্যালারি"}
            </h1>
            <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
              {isEn
                ? "Real weddings, Holud courtyards, birthdays, rooftop house parties, corporate summits, and destination retreats delivered across Dhaka, Cox's Bazar, and the Sundarbans."
                : "ঢাকা, কক্সবাজার ও সুন্দরবনজুড়ে সম্পন্ন বিয়ে, গায়ে হলুদ, জন্মদিন, রুফটপ হাউস পার্টি, কর্পোরেট সামিট ও ডেস্টিনেশন প্রজেক্টের নির্বাচিত আর্কাইভ।"}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[#FCF6EC]/15 pt-6">
            <div className="grid grid-cols-3 gap-6 sm:gap-10">
              <div>
                <p className="ontor-h3 text-[#FCF6EC]">
                  {String(SHOWCASE_PROJECTS.length).padStart(2, "0")}
                </p>
                <p className="ontor-h6 text-[#FCF6EC]/60 mt-1">
                  {isEn ? "CASE STUDIES" : "কেস স্টাডি"}
                </p>
              </div>
              <div>
                <p className="ontor-h3 text-[#FCF6EC]">07</p>
                <p className="ontor-h6 text-[#FCF6EC]/60 mt-1">
                  {isEn ? "EVENT CATEGORIES" : "ক্যাটাগরি"}
                </p>
              </div>
              <div>
                <p className="ontor-h3 text-[#D2942D]">4.9 / 5</p>
                <p className="ontor-h6 text-[#FCF6EC]/60 mt-1">
                  {isEn ? "CLIENT RATING" : "গ্রাহক রেটিং"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openEnquiry()}
              className="ontor-circle-btn ontor-circle-btn--light"
            >
              <span className="ontor-circle-btn__box">
                {UI_COPY.ctaGetFreeQuote[locale]}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Flagship Spotlight Project */}
      <section className="border-b border-[#27221A]/15 bg-[#F3EDE2]">
        <div className="section-container py-14 md:py-16 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="w-[180px] border-t border-[#27221A] pt-2">
                <span className="ontor-eyebrow text-[#27221A]">
                  {isEn ? "FEATURED PRODUCTION" : "বিশেষ প্রজেক্ট"}
                </span>
              </div>
              <h2 className="ontor-h2 text-[#27221A]">
                {spotlightProject.title[locale]}
              </h2>
            </div>

            <span className="border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-1.5 ontor-h6 text-[#27221A]">
              {spotlightProject.code} · {spotlightProject.date[locale]}
            </span>
          </div>

          <div className="grid lg:grid-cols-12 border border-[#27221A]/20 bg-[#FCF6EC]">
            <button
              type="button"
              onClick={() => setSelectedProjectId(spotlightProject.id)}
              className="group lg:col-span-7 relative overflow-hidden bg-[#27221A] text-left cursor-pointer min-h-[320px] sm:min-h-[420px]"
            >
              <img
                src={spotlightProject.image}
                alt={spotlightProject.alt[locale]}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#27221A]/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[#FCF6EC]">
                <span className="bg-[#27221A]/85 px-2.5 py-1 ontor-h6">
                  {spotlightProject.venue[locale]}
                </span>
                <span className="bg-[#D2942D] text-[#27221A] px-2.5 py-1 ontor-h6">
                  {isEn ? "OPEN CASE STUDY" : "বিস্তারিত দেখুন"}
                </span>
              </div>
            </button>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[#27221A]/20">
              <div className="space-y-5">
                <p className="ontor-p-sm text-[#27221A]/85 leading-relaxed">
                  {spotlightProject.summary[locale]}
                </p>

                <div className="grid grid-cols-2 border-t border-l border-[#27221A]/15 bg-[#F3EDE2]">
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "LOCATION" : "অবস্থান"}
                    </span>
                    <p className="mt-1 text-xs font-semibold">
                      {spotlightProject.location[locale]}
                    </p>
                  </div>
                  <div className="border-r border-b border-[#27221A]/15 p-3">
                    <span className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "GUESTS" : "অতিথি"}
                    </span>
                    <p className="mt-1 text-xs font-semibold">
                      {spotlightProject.guests[locale]}
                    </p>
                  </div>
                  <div className="border-r border-b border-[#27221A]/15 p-3 col-span-2">
                    <span className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "DELIVERED BUDGET SCOPE" : "বাজেট পরিসর"}
                    </span>
                    <p className="mt-1 text-sm font-bold text-[#27221A]">
                      {spotlightProject.budgetRange[locale]}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2">
                  {spotlightProject.highlights.map((item) => (
                    <li
                      key={item.en}
                      className="flex items-start gap-2 text-xs text-[#27221A]/80"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#D2942D] shrink-0 mt-0.5" />
                      <span>{item[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(spotlightProject.id)}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark flex-1"
                >
                  <span>{isEn ? "INSPECT PROJECT" : "প্রজেক্ট দেখুন"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePlanSimilar(spotlightProject)}
                  className="ontor-rect-btn ontor-rect-btn--outline-dark px-4"
                >
                  <span>{isEn ? "PLAN SIMILAR" : "অনুরূপ প্ল্যান"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar + Project Archive */}
      <section className="section-container py-16 space-y-10">
        <div className="space-y-6 border-b border-[#27221A]/20 pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="w-[180px] border-t border-[#27221A] pt-2">
                <span className="ontor-eyebrow text-[#27221A]">
                  {isEn ? "BROWSE BY CATEGORY" : "ক্যাটাগরি অনুযায়ী দেখুন"}
                </span>
              </div>
              <h2 className="ontor-h2 text-[#27221A]">
                {isEn ? "Selected works" : "নির্বাচিত কাজ"}
              </h2>
            </div>

            {/* Search & View Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-none sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#27221A]/50" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? "Search venue, city, or event..."
                      : "ভেন্যু, শহর বা ইভেন্ট খুঁজুন..."
                  }
                  aria-label={isEn ? "Search projects" : "প্রজেক্ট খুঁজুন"}
                  className="w-full border border-[#27221A]/25 bg-[#FCF6EC] pl-9 pr-8 py-2 text-xs text-[#27221A] placeholder:text-[#27221A]/45 focus:border-[#27221A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={isEn ? "Clear search" : "মুছুন"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#27221A]/55 hover:text-[#27221A] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div
                className="inline-flex border border-[#27221A]/25"
                role="group"
                aria-label={isEn ? "Layout mode" : "লেআউট মোড"}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  className={`flex items-center gap-1.5 px-3 py-2 ontor-h6 cursor-pointer transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#27221A] text-[#FCF6EC]"
                      : "bg-transparent text-[#27221A] hover:bg-[#F3EDE2]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {isEn ? "GRID" : "গ্রিড"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("index")}
                  aria-pressed={viewMode === "index"}
                  className={`flex items-center gap-1.5 px-3 py-2 ontor-h6 border-l border-[#27221A]/25 cursor-pointer transition-colors ${
                    viewMode === "index"
                      ? "bg-[#27221A] text-[#FCF6EC]"
                      : "bg-transparent text-[#27221A] hover:bg-[#F3EDE2]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {isEn ? "INDEX" : "তালিকা"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {SHOWCASE_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 ontor-h6 transition-colors cursor-pointer ${
                    selected
                      ? "border-[#27221A] bg-[#27221A] text-[#FCF6EC]"
                      : "border-[#27221A]/25 bg-transparent text-[#27221A] hover:border-[#27221A] hover:bg-[#F3EDE2]"
                  }`}
                >
                  <span>{cat.label[locale]}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      selected ? "text-[#D2942D]" : "text-[#27221A]/50"
                    }`}
                  >
                    {String(categoryCounts[cat.key]).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-10 text-center space-y-4">
            <h3 className="ontor-h4 text-[#27221A]">
              {isEn ? "No matching projects" : "কোনো প্রজেক্ট পাওয়া যায়নি"}
            </h3>
            <p className="ontor-p-sm text-[#27221A]/75 max-w-md mx-auto">
              {isEn
                ? "Try clearing your search filter or browse all categories across Dhaka, Cox's Bazar, and the Sundarbans."
                : "ফিল্টার পরিবর্তন করে আবার দেখুন অথবা সকল ক্যাটাগরির প্রজেক্ট ব্রাউজ করুন।"}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
              }}
              className="ontor-rect-btn ontor-rect-btn--solid-dark mx-auto"
            >
              <span>{isEn ? "SHOW ALL PROJECTS" : "সব প্রজেক্ট দেখুন"}</span>
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* Editorial Photographic Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#27221A]/20">
            {filteredProjects.map((project, idx) => {
              const isHeroTile =
                activeCategory === "all" && !searchQuery.trim() && idx === 0;
              return (
                <article
                  key={project.id}
                  className={`group border-r border-b border-[#27221A]/20 bg-[#FCF6EC] hover:bg-[#F3EDE2] transition-colors flex flex-col justify-between ${
                    isHeroTile ? "md:col-span-2" : ""
                  }`}
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className={`relative block w-full overflow-hidden bg-[#27221A] cursor-pointer text-left ${
                        isHeroTile ? "h-72 sm:h-80" : "h-60 sm:h-64"
                      }`}
                    >
                      <img
                        src={project.image}
                        alt={project.alt[locale]}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#27221A]/80 via-[#27221A]/15 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="bg-[#27221A]/85 px-2 py-0.5 ontor-h6 text-[#FCF6EC]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="bg-[#FCF6EC]/90 px-2 py-0.5 ontor-h6 text-[#27221A]">
                          {project.categoryLabel[locale]}
                        </span>
                      </div>
                      <span className="absolute top-3 right-3 bg-[#27221A]/80 px-2 py-0.5 ontor-h6 text-[#D2942D]">
                        {project.date[locale]}
                      </span>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[#FCF6EC]">
                        <span className="ontor-h6 truncate">
                          {project.venue[locale]}
                        </span>
                        <span className="shrink-0 bg-[#27221A]/85 px-2 py-0.5 ontor-h6">
                          {project.guests[locale]}
                        </span>
                      </div>
                    </button>

                    <div className="p-6 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="ontor-h4 text-[#27221A] group-hover:text-[#B37D23] transition-colors">
                          <button
                            type="button"
                            onClick={() => setSelectedProjectId(project.id)}
                            className="text-left cursor-pointer"
                          >
                            {project.title[locale]}
                          </button>
                        </h3>
                        <span className="ontor-h6 text-[#27221A]/55 shrink-0 pt-1">
                          {project.code}
                        </span>
                      </div>

                      <p className="text-xs text-[#27221A]/65 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#D2942D] shrink-0" />
                        <span>{project.location[locale]}</span>
                        <span className="opacity-40">·</span>
                        <span className="font-semibold text-[#27221A]">
                          {project.budgetRange[locale]}
                        </span>
                      </p>

                      <p className="ontor-p-sm text-[#27221A]/75 leading-relaxed line-clamp-3">
                        {project.summary[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#27221A]/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="inline-flex items-center gap-1.5 ontor-h6 text-[#27221A] hover:text-[#B37D23] transition-colors cursor-pointer"
                    >
                      <span>{isEn ? "VIEW CASE STUDY" : "কেস স্টাডি"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlanSimilar(project)}
                      className="ontor-h6 border border-[#27221A]/25 px-2.5 py-1 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                    >
                      {isEn ? "PLAN SIMILAR" : "অনুরূপ প্ল্যান"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Compact Architectural Project Index */
          <div className="border-t border-[#27221A]/20">
            {filteredProjects.map((project, idx) => (
              <div
                key={project.id}
                className="grid grid-cols-1 md:grid-cols-[88px_1fr_auto] items-center gap-4 border-b border-[#27221A]/20 py-4 hover:bg-[#F3EDE2] px-3 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(project.id)}
                  className="h-16 w-24 md:w-[88px] overflow-hidden bg-[#27221A] cursor-pointer shrink-0"
                >
                  <img
                    src={project.image}
                    alt={project.alt[locale]}
                    className="h-full w-full object-cover"
                  />
                </button>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 ontor-h6">
                    <span className="text-[#D2942D]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="border border-[#27221A]/20 px-2 py-0.5 text-[#27221A]">
                      {project.categoryLabel[locale]}
                    </span>
                    <span className="text-[#27221A]/55">{project.code}</span>
                  </div>
                  <h3 className="ontor-h4 text-[#27221A]">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="text-left hover:text-[#B37D23] transition-colors cursor-pointer"
                    >
                      {project.title[locale]}
                    </button>
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#27221A]/70">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#D2942D]" />
                      {project.venue[locale]} ({project.location[locale]})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#D2942D]" />
                      {project.guests[locale]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#D2942D]" />
                      {project.date[locale]}
                    </span>
                    <span className="font-semibold text-[#27221A]">
                      {project.budgetRange[locale]}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className="ontor-rect-btn ontor-rect-btn--outline-dark px-3.5 py-2"
                  >
                    <span>{isEn ? "OPEN" : "দেখুন"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlanSimilar(project)}
                    className="ontor-rect-btn ontor-rect-btn--solid-dark px-3.5 py-2"
                  >
                    <span>{isEn ? "PLAN" : "প্ল্যান"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Closing Editorial CTA Band */}
        <div className="bg-[#27221A] text-[#FCF6EC] p-8 md:p-12 border border-[#27221A]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="ontor-eyebrow text-[#D2942D] block">
                {isEn ? "CUSTOM EVENT BRIEF" : "কাস্টম ইভেন্ট ব্রিফ"}
              </span>
              <h2 className="ontor-h2 text-[#FCF6EC]">
                {isEn ? "Start your brief" : "আপনার আয়োজন শুরু করুন"}
              </h2>
              <p className="ontor-p-sm text-[#FCF6EC]/75">
                {isEn
                  ? "Share your date, guest count, and preferred venue style. Our Banani coordinators send an itemised BDT quotation within 24 hours."
                  : "আপনার তারিখ, অতিথি সংখ্যা ও পছন্দের ভেন্যু জানান। আমাদের বনানী টিম ২৪ ঘণ্টার মধ্যে বিস্তারিত বিডিটি কোটেশন পাঠাবে।"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openEnquiry()}
                className="ontor-circle-btn ontor-circle-btn--light"
              >
                <span className="ontor-circle-btn__box">
                  {UI_COPY.ctaStartPlanning[locale]}
                </span>
                <span className="ontor-circle-btn__circle">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
              <Link
                href="/planner"
                className="btn-outline-light py-3 px-5"
              >
                {isEn ? "OPEN PLANNER" : "প্ল্যানার খুলুন"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Case Study Lightbox */}
      <ProjectCaseStudyModal
        project={selectedProject}
        locale={locale}
        projectIndex={Math.max(0, activeModalIndex)}
        totalProjects={activeModalList.length}
        onClose={() => setSelectedProjectId(null)}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
        onPlanSimilar={handlePlanSimilar}
      />
    </div>
  );
}
