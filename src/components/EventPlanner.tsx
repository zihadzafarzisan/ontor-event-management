"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  ChevronDown,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { AREAS, OCCASIONS, VENUES, type VenueItem } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry, type VenueMode } from "@/components/EnquiryContext";

function ArrowRightIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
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

const VENUE_MODE_TABS: {
  mode: VenueMode;
  label: { en: string; bn: string };
}[] = [
  { mode: "RECOMMEND", label: { en: "Recommend", bn: "সুপারিশ করুন" } },
  { mode: "CURATED", label: { en: "Listed Venues", bn: "তালিকাভুক্ত ভেন্যু" } },
  { mode: "OWN_VENUE", label: { en: "Own Venue", bn: "নিজস্ব ভেন্যু" } },
  { mode: "UNLISTED", label: { en: "Other Area", bn: "অন্য এলাকা" } },
];

interface EventPlannerProps {
  initialOccasionId?: string;
  initialArea?: string;
}

export function EventPlanner({
  initialOccasionId,
  initialArea,
}: EventPlannerProps = {}) {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  const resolvedInitialOccasion =
    initialOccasionId && OCCASIONS.some((o) => o.id === initialOccasionId)
      ? initialOccasionId
      : OCCASIONS[0].id;

  const resolvedInitialArea =
    initialArea && AREAS.includes(initialArea) ? initialArea : "All areas";

  const [occasionSlug, setOccasionSlug] = useState<string>(resolvedInitialOccasion);
  const [guests, setGuests] = useState<number>(300);
  const [eventDate, setEventDate] = useState<string>("");
  const [venueAccordionOpen, setVenueAccordionOpen] = useState<boolean>(false);
  const [selectedArea, setSelectedArea] = useState<string>(resolvedInitialArea);
  const [venueQuery, setVenueQuery] = useState<string>("");

  const [venueMode, setVenueMode] = useState<VenueMode>("RECOMMEND");
  const [selectedVenueId, setSelectedVenueId] = useState<string | undefined>(undefined);
  const [selectedVenueLabel, setSelectedVenueLabel] = useState<string>(
    "Please recommend a venue"
  );

  const [liveVenues, setLiveVenues] = useState<VenueItem[]>(VENUES);
  const [loadingVenues, setLoadingVenues] = useState<boolean>(false);

  const [transport, setTransport] = useState<boolean>(false);
  const [accommodation, setAccommodation] = useState<boolean>(false);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState<boolean>(false);

  useEffect(() => {
    if (initialOccasionId && OCCASIONS.some((o) => o.id === initialOccasionId)) {
      setOccasionSlug(initialOccasionId);
    }
  }, [initialOccasionId]);

  useEffect(() => {
    if (initialArea && AREAS.includes(initialArea)) {
      setSelectedArea(initialArea);
    }
  }, [initialArea]);

  const selectedOccasion = useMemo(
    () => OCCASIONS.find((o) => o.id === occasionSlug) ?? OCCASIONS[0],
    [occasionSlug]
  );

  const localFallbackVenues = useMemo(() => {
    if (selectedArea === "My area is not listed") return [];
    const q = venueQuery.trim().toLowerCase();
    return VENUES.filter((v) => {
      const matchesArea = selectedArea === "All areas" || v.area === selectedArea;
      const matchesQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return matchesArea && matchesQuery;
    });
  }, [selectedArea, venueQuery]);

  useEffect(() => {
    if (selectedArea === "My area is not listed") {
      setLiveVenues([]);
      setLoadingVenues(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingVenues(true);
      try {
        const params = new URLSearchParams();
        if (selectedArea !== "All areas") params.set("area", selectedArea);
        if (venueQuery.trim()) params.set("q", venueQuery.trim());

        const qs = params.toString();
        const res = await fetch(`/api/v1/venues${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch venues");
        const payload = await res.json();
        if (Array.isArray(payload?.data)) {
          setLiveVenues(payload.data);
        } else {
          setLiveVenues(localFallbackVenues);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setLiveVenues(localFallbackVenues);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingVenues(false);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedArea, venueQuery, localFallbackVenues]);

  const handleAreaChange = (area: string) => {
    setSelectedArea(area);
    if (area === "My area is not listed") {
      setVenueMode("UNLISTED");
      setSelectedVenueId(undefined);
      setSelectedVenueLabel("My area is not listed");
    } else if (venueMode === "UNLISTED") {
      setVenueMode("RECOMMEND");
      setSelectedVenueLabel("Please recommend a venue");
    }
  };

  const handleVenueModeSelect = (mode: VenueMode) => {
    setVenueMode(mode);
    if (mode === "RECOMMEND") {
      setSelectedVenueId(undefined);
      setSelectedVenueLabel("Please recommend a venue");
      if (selectedArea === "My area is not listed") setSelectedArea("All areas");
      setVenueAccordionOpen(false);
    } else if (mode === "OWN_VENUE") {
      setSelectedVenueId(undefined);
      setSelectedVenueLabel("I have my own venue");
      if (selectedArea === "My area is not listed") setSelectedArea("All areas");
      setVenueAccordionOpen(false);
    } else if (mode === "UNLISTED") {
      setSelectedVenueId(undefined);
      setSelectedVenueLabel("My area is not listed");
      setSelectedArea("My area is not listed");
      setVenueAccordionOpen(false);
    } else if (mode === "CURATED") {
      if (selectedArea === "My area is not listed") setSelectedArea("All areas");
      setVenueAccordionOpen(true);
    }
  };

  const displayVenueSummary = () => {
    if (venueMode === "RECOMMEND") {
      return locale === "en" ? "Please recommend a venue" : "ভেন্যু সুপারিশ করুন";
    }
    if (venueMode === "OWN_VENUE") {
      return locale === "en" ? "I have my own venue" : "আমার নিজস্ব ভেন্যু আছে";
    }
    if (venueMode === "UNLISTED") {
      return locale === "en" ? "My area is not listed" : "আমার এলাকা তালিকায় নেই";
    }
    if (selectedVenueId) {
      return selectedVenueLabel;
    }
    return locale === "en"
      ? "Browse listed venues below"
      : "নিচ থেকে তালিকাভুক্ত ভেন্যু বেছে নিন";
  };

  const handlePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const extras: string[] = [];
    if (transport) extras.push("Transportation");
    if (accommodation) extras.push("Accommodation");

    const messageParts = [`Venue preference: ${selectedVenueLabel}`];
    if (eventDate) messageParts.push(`Preferred date: ${eventDate}`);
    if (selectedArea !== "All areas") messageParts.push(`Preferred area: ${selectedArea}`);
    if (extras.length > 0) messageParts.push(`Add-ons: ${extras.join(", ")}`);

    setHasSubmittedOnce(true);
    openEnquiry({
      eventType: selectedOccasion.title.en,
      occasionSlug: selectedOccasion.id,
      guests,
      venueMode,
      preferredArea:
        selectedArea !== "All areas" && selectedArea !== "My area is not listed"
          ? selectedArea
          : undefined,
      preferredVenueId: venueMode === "CURATED" ? selectedVenueId : undefined,
      preferredVenueName:
        venueMode === "CURATED" && selectedVenueId ? selectedVenueLabel : undefined,
      needsTransport: transport,
      needsAccommodation: accommodation,
      message: messageParts.join(" | "),
    });
  };

  return (
    <section
      id="planner"
      data-header="dark"
      className="relative bg-[#FCF6EC] text-[#27221A] py-20 md:py-28 px-6 border-t border-[#27221A]/20"
    >
      <div className="mx-auto max-w-[1380px] grid gap-12 lg:grid-cols-12 items-start">
        {/* Left Editorial Brief & Venue Ledger */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-10">
          <div className="space-y-5">
            <div className="w-[220px] border-t border-[#27221A] pt-2.5">
              <span className="ontor-eyebrow text-[#27221A]">
                {locale === "en" ? "EVENT DESIGN STUDIO" : "ইভেন্ট ডিজাইন স্টুডিও"}
              </span>
            </div>

            <h2 className="ontor-h2 text-[#27221A]">
              {locale === "en" ? "Plan your event" : "ইভেন্ট পরিকল্পনা"}
            </h2>

            <p className="ontor-p-sm text-[#27221A]/75 max-w-[440px] leading-[1.5]">
              {locale === "en"
                ? "Choose your occasion, expected guest count, preferred date, neighborhood or listed venue, and travel add-ons. Our Dhaka team replies with a free itemised BDT quotation."
                : "আপনার ইভেন্ট, অতিথি সংখ্যা, সম্ভাব্য তারিখ, পছন্দের এলাকা বা ভেন্যু এবং প্রয়োজনীয় অতিরিক্ত সেবা বেছে নিন। আমাদের ঢাকা টিম বিনামূল্যে বিস্তারিত BDT কোটেশন পাঠাবে।"}
            </p>
          </div>

          {/* Stone Venue Coverage Card */}
          <div className="bg-[#F3EDE2] border border-[#27221A]/20 p-6 md:p-7 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                {locale === "en"
                  ? `${VENUES.length} LISTED VENUES`
                  : `${VENUES.length}টি তালিকাভুক্ত ভেন্যু`}
              </span>
              <span className="ontor-h6 text-[#27221A]/55">
                {locale === "en" ? "BDT · NO HIDDEN FEES" : "BDT · স্বচ্ছ বাজেট"}
              </span>
            </div>

            <h3 className="ontor-h4 text-[#27221A]">
              {locale === "en" ? "Choose your venue" : "ভেন্যু বেছে নিন"}
            </h3>

            <p className="ontor-p-sm text-[#27221A]/70 leading-[1.45]">
              {locale === "en"
                ? `Filter ${VENUES.length} vetted 5-star hotels, convention halls, private clubs, Cox's Bazar beach resorts, and Sundarbans river vessels, or host at your own home or rooftop.`
                : `৫-তারকা হোটেল, কনভেনশন হল, প্রাইভেট ক্লাব, কক্সবাজার বিচ রিসোর্ট ও সুন্দরবন রিভার ক্রুজসহ ${VENUES.length}টি ভেন্যু খুঁজুন, অথবা নিজস্ব বাসা বা রুফটপে আয়োজন করুন।`}
            </p>

            <div className="border-t border-[#27221A]/20">
              <div className="py-3 border-b border-[#27221A]/20 flex items-center justify-between gap-4">
                <span className="ontor-h6 text-[#27221A]/55">
                  {locale === "en" ? "DHAKA NETWORK" : "ঢাকা নেটওয়ার্ক"}
                </span>
                <span className="ontor-h6 text-[#27221A]">
                  {locale === "en" ? "22+ NEIGHBORHOODS" : "২২+ এলাকা"}
                </span>
              </div>
              <div className="py-3 border-b border-[#27221A]/20 flex items-center justify-between gap-4">
                <span className="ontor-h6 text-[#27221A]/55">
                  {locale === "en" ? "DESTINATIONS" : "ডেস্টিনেশন"}
                </span>
                <span className="ontor-h6 text-[#27221A]">
                  {locale === "en"
                    ? "COX'S BAZAR & SUNDARBANS"
                    : "কক্সবাজার ও সুন্দরবন"}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="ontor-h6 text-[#27221A]/55">
                  {locale === "en" ? "QUOTE TURNAROUND" : "কোটেশন সময়"}
                </span>
                <span className="ontor-h6 text-[#27221A]">
                  {locale === "en" ? "UNDER 24 HOURS" : "২৪ ঘণ্টার মধ্যে"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openEnquiry()}
              className="ontor-circle-btn ontor-circle-btn--dark"
            >
              <span className="ontor-circle-btn__box">
                {locale === "en" ? "TALK TO A PLANNER" : "প্ল্যানারের সাথে কথা বলুন"}
              </span>
              <span className="ontor-circle-btn__circle">
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>

        {/* Right Interactive Architectural Configurator */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handlePlanSubmit}
            className="border border-[#27221A]/20 bg-[#FCF6EC] p-6 md:p-8 space-y-6"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27221A]/20 pb-5">
              <div className="space-y-1.5">
                <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6">
                  {locale === "en" ? "STEP 01 / 02" : "ধাপ ০১ / ০২"}
                </span>
                <h3 className="ontor-h3 text-[#27221A]">
                  {locale === "en" ? "Event brief" : "ইভেন্ট বিবরণ"}
                </h3>
              </div>
              <span className="ontor-h6 text-[#27221A]/55 pt-1">
                {locale === "en"
                  ? "FREE ITEMISED BDT QUOTE"
                  : "ফ্রি বিস্তারিত BDT কোটেশন"}
              </span>
            </div>

            {/* Occasion + Guests + Date */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-3 md:col-span-1">
                <label
                  htmlFor="planner-occasion"
                  className="block ontor-h6 text-[#27221A]/75 mb-2"
                >
                  {locale === "en" ? "EVENT TYPE" : "ইভেন্টের ধরন"}
                </label>
                <select
                  id="planner-occasion"
                  value={occasionSlug}
                  onChange={(e) => setOccasionSlug(e.target.value)}
                  className="w-full rounded-none border border-[#27221A]/25 bg-[#FCF6EC] px-3.5 py-3 text-sm font-medium text-[#27221A] focus:border-[#27221A] focus:outline-none transition-colors"
                >
                  {OCCASIONS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title[locale]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="planner-guests"
                  className="block ontor-h6 text-[#27221A]/75 mb-2"
                >
                  {locale === "en" ? "EXPECTED GUESTS" : "আনুমানিক অতিথি"}
                </label>
                <div className="relative">
                  <Users className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#27221A]/45" />
                  <input
                    id="planner-guests"
                    type="number"
                    min={1}
                    max={100000}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-none border border-[#27221A]/25 bg-[#FCF6EC] pl-9 pr-3.5 py-3 text-sm font-medium text-[#27221A] focus:border-[#27221A] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="planner-date"
                  className="block ontor-h6 text-[#27221A]/75 mb-2"
                >
                  {locale === "en" ? "PREFERRED DATE (OPTIONAL)" : "সম্ভাব্য তারিখ (ঐচ্ছিক)"}
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#27221A]/45" />
                  <input
                    id="planner-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-none border border-[#27221A]/25 bg-[#FCF6EC] pl-9 pr-3 py-3 text-sm font-medium text-[#27221A] focus:border-[#27221A] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Venue Mode Tabs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="ontor-h6 text-[#27221A]/75">
                  {locale === "en" ? "VENUE PREFERENCE MODE" : "ভেন্যু নির্বাচনের ধরন"}
                </span>
                <span className="ontor-h6 text-[#D2942D]">{venueMode}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#27221A]/25 divide-x divide-y sm:divide-y-0 divide-[#27221A]/20">
                {VENUE_MODE_TABS.map((tab) => {
                  const isActive = venueMode === tab.mode;
                  return (
                    <button
                      key={tab.mode}
                      type="button"
                      onClick={() => handleVenueModeSelect(tab.mode)}
                      className={`px-3 py-2.5 ontor-h6 text-center transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#27221A] text-[#FCF6EC]"
                          : "bg-[#F3EDE2]/60 text-[#27221A] hover:bg-[#F3EDE2]"
                      }`}
                    >
                      {tab.label[locale]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Expandable Live Venue Finder */}
            <div className="border border-[#27221A]/20 bg-[#F3EDE2]/55">
              <button
                type="button"
                onClick={() => setVenueAccordionOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 px-4 py-4 text-left hover:bg-[#F3EDE2] transition-colors cursor-pointer"
                aria-expanded={venueAccordionOpen}
              >
                <div className="space-y-1 min-w-0">
                  <div className="ontor-h6 text-[#27221A]/60">
                    {locale === "en"
                      ? `LIVE VENUE DIRECTORY (${VENUES.length} LISTED)`
                      : `লাইভ ভেন্যু ডিরেক্টরি (${VENUES.length}টি তালিকাভুক্ত)`}
                  </div>
                  <div className="text-sm font-semibold text-[#27221A] truncate">
                    {displayVenueSummary()}
                  </div>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#27221A]/25 text-[#27221A]">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${
                      venueAccordionOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {venueAccordionOpen && (
                <div className="border-t border-[#27221A]/20 bg-[#FCF6EC] p-4 md:p-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="planner-area"
                        className="block ontor-h6 text-[#27221A]/70 mb-1.5"
                      >
                        {locale === "en" ? "PREFERRED AREA" : "পছন্দের এলাকা"}
                      </label>
                      <select
                        id="planner-area"
                        value={selectedArea}
                        onChange={(e) => handleAreaChange(e.target.value)}
                        className="w-full rounded-none border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-2.5 text-xs font-medium text-[#27221A] focus:border-[#27221A] focus:outline-none"
                      >
                        <option value="All areas">
                          {locale === "en" ? "All areas" : "সকল এলাকা"}
                        </option>
                        {AREAS.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="planner-search"
                        className="block ontor-h6 text-[#27221A]/70 mb-1.5"
                      >
                        {locale === "en" ? "SEARCH VENUES" : "ভেন্যু খুঁজুন"}
                      </label>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#27221A]/45" />
                        <input
                          id="planner-search"
                          type="text"
                          value={venueQuery}
                          onChange={(e) => setVenueQuery(e.target.value)}
                          placeholder={
                            locale === "en"
                              ? "e.g. Sheraton, ICCB, Resort"
                              : "যেমন: শেরাটন, আইসিসিবি"
                          }
                          className="w-full rounded-none border border-[#27221A]/25 bg-[#FCF6EC] pl-8 pr-3 py-2.5 text-xs font-medium text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between ontor-h6 text-[#27221A]/65">
                    <span>
                      {locale === "en"
                        ? `MATCHING VENUES: ${liveVenues.length} OF ${VENUES.length}`
                        : `পাওয়া ভেন্যু: ${liveVenues.length}টি (মোট ${VENUES.length}টি)`}
                    </span>
                    {loadingVenues && (
                      <span className="inline-flex items-center gap-1.5 text-[#D2942D]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        {locale === "en" ? "UPDATING" : "হালনাগাদ হচ্ছে"}
                      </span>
                    )}
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-[#27221A]/15 border border-[#27221A]/20 bg-[#FCF6EC]">
                    {liveVenues.length === 0 ? (
                      <div className="p-5 text-xs text-[#27221A]/70 text-center">
                        {selectedArea === "My area is not listed"
                          ? locale === "en"
                            ? "No problem. Describe your neighborhood or venue in the next step and our Dhaka team will scout options for you."
                            : "কোনো সমস্যা নেই। পরবর্তী ধাপে আপনার এলাকার নাম লিখুন, আমাদের ঢাকা টিম ভেন্যু খুঁজে দেবে।"
                          : locale === "en"
                          ? 'No venues match that filter. Select "Own Venue" or "Recommend" above.'
                          : "এই ফিল্টারে কোনো ভেন্যু পাওয়া যায়নি। উপরে নিজস্ব ভেন্যু বা সুপারিশ নির্বাচন করুন।"}
                      </div>
                    ) : (
                      liveVenues.map((venue) => {
                        const active =
                          venueMode === "CURATED" &&
                          (selectedVenueId === venue.id || selectedVenueLabel === venue.name);
                        return (
                          <div
                            key={venue.id}
                            className={`flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs transition-colors ${
                              active ? "bg-[#F3EDE2]" : "hover:bg-[#F3EDE2]/50"
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="font-semibold text-[#27221A] truncate">
                                {venue.name}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#27221A]/65">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-[#D2942D]" />
                                  {venue.area}
                                </span>
                                <span>· {venue.type}</span>
                                <span>· {venue.capacity} guests</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <a
                                href={venue.mapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 border border-[#27221A]/25 px-2.5 py-1.5 ontor-h6 text-[#27221A] hover:border-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Maps
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setVenueMode("CURATED");
                                  setSelectedVenueId(venue.id);
                                  setSelectedVenueLabel(venue.name);
                                  if (selectedArea === "All areas") {
                                    setSelectedArea(venue.area);
                                  }
                                  setVenueAccordionOpen(false);
                                }}
                                className={`inline-flex items-center gap-1 border px-3 py-1.5 ontor-h6 cursor-pointer transition-colors ${
                                  active
                                    ? "bg-[#D2942D] border-[#D2942D] text-[#27221A]"
                                    : "bg-[#27221A] border-[#27221A] text-[#FCF6EC] hover:bg-[#D2942D] hover:border-[#D2942D] hover:text-[#27221A]"
                                }`}
                              >
                                {active && <Check className="h-3 w-3" />}
                                {active
                                  ? locale === "en"
                                    ? "SELECTED"
                                    : "নির্বাচিত"
                                  : locale === "en"
                                  ? "CHOOSE"
                                  : "বেছে নিন"}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Optional Travel Add-ons */}
            <div className="space-y-2.5">
              <span className="block ontor-h6 text-[#27221A]/75">
                {locale === "en" ? "OPTIONAL TRAVEL ADD-ONS" : "ঐচ্ছিক ভ্রমণ ও আবাসন"}
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex items-center justify-between gap-3 border p-4 cursor-pointer transition-colors ${
                    transport
                      ? "border-[#27221A] bg-[#F3EDE2]"
                      : "border-[#27221A]/20 bg-[#FCF6EC] hover:border-[#27221A]/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={transport}
                      onChange={(e) => setTransport(e.target.checked)}
                      className="h-4 w-4 accent-[#27221A]"
                    />
                    <span className="text-sm font-medium text-[#27221A]">
                      {locale === "en" ? "Transportation" : "পরিবহন ব্যবস্থা"}
                    </span>
                  </div>
                  <span className="ontor-h6 text-[#27221A]/50">
                    {locale === "en" ? "CARS / COACH" : "গাড়ি / বাস"}
                  </span>
                </label>

                <label
                  className={`flex items-center justify-between gap-3 border p-4 cursor-pointer transition-colors ${
                    accommodation
                      ? "border-[#27221A] bg-[#F3EDE2]"
                      : "border-[#27221A]/20 bg-[#FCF6EC] hover:border-[#27221A]/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={accommodation}
                      onChange={(e) => setAccommodation(e.target.checked)}
                      className="h-4 w-4 accent-[#27221A]"
                    />
                    <span className="text-sm font-medium text-[#27221A]">
                      {locale === "en" ? "Accommodation" : "আবাসন ব্যবস্থা"}
                    </span>
                  </div>
                  <span className="ontor-h6 text-[#27221A]/50">
                    {locale === "en" ? "HOTEL BLOCKS" : "হোটেল রুম"}
                  </span>
                </label>
              </div>
            </div>

            {/* Primary Architectural Submit CTA */}
            <button
              type="submit"
              className="ontor-rect-btn ontor-rect-btn--solid-dark w-full"
            >
              <span>
                {locale === "en"
                  ? "SEND MY PLAN & GET A FREE QUOTE"
                  : "আমার পরিকল্পনা পাঠিয়ে ফ্রি কোটেশন নিন"}
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>

            {hasSubmittedOnce && (
              <div className="text-center pt-1">
                <Link
                  href="/my"
                  className="ontor-h6 text-[#27221A] underline underline-offset-4 hover:text-[#D2942D] transition-colors"
                >
                  {locale === "en"
                    ? "CONTINUE IN MY ACCOUNT →"
                    : "আমার অ্যাকাউন্টে এগিয়ে যান →"}
                </Link>
              </div>
            )}

            <p className="text-[11px] text-center text-[#27221A]/60 leading-relaxed">
              {locale === "en"
                ? "Venue preferences are not reservations; bookings require team review and an approved advance payment."
                : "ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; রিভিউ ও অগ্রিম পেমেন্টের পর বুকিং নিশ্চিত হয়।"}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
