"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Check, ChevronDown, ExternalLink, MapPin, Search, Sparkles, Users } from "lucide-react";
import { AREAS, OCCASIONS, VENUES } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function EventPlanner() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();

  const [eventType, setEventType] = useState<string>(OCCASIONS[0].title.en);
  const [guests, setGuests] = useState<number>(300);
  const [venueAccordionOpen, setVenueAccordionOpen] = useState<boolean>(false);
  const [selectedArea, setSelectedArea] = useState<string>("All areas");
  const [venueQuery, setVenueQuery] = useState<string>("");
  const [selectedVenue, setSelectedVenue] = useState<string>("Please recommend a venue");
  const [transport, setTransport] = useState<boolean>(false);
  const [accommodation, setAccommodation] = useState<boolean>(false);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState<boolean>(false);

  const filteredVenues = useMemo(() => {
    return VENUES.filter((v) => {
      const matchesArea =
        selectedArea === "All areas" ||
        selectedArea === "My area is not listed" ||
        v.area === selectedArea;
      const q = venueQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return matchesArea && matchesQuery;
    });
  }, [selectedArea, venueQuery]);

  const handlePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const extras: string[] = [];
    if (transport) extras.push("Transportation");
    if (accommodation) extras.push("Accommodation");

    const messageParts = [`Venue preference: ${selectedVenue}`];
    if (selectedArea !== "All areas") messageParts.push(`Preferred area: ${selectedArea}`);
    if (extras.length > 0) messageParts.push(`Add-ons: ${extras.join(", ")}`);

    setHasSubmittedOnce(true);
    openEnquiry({
      eventType,
      guests,
      message: messageParts.join(" | "),
    });
  };

  return (
    <section id="planner" className="bg-white py-16 md:py-20 border-y border-card-border">
      <div className="section-container grid gap-10 lg:grid-cols-12 items-start">
        {/* Left intro panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-teal">
              {locale === "en" ? "Event Design Studio" : "ইভেন্ট ডিজাইন স্টুডিও"}
            </span>
            <h2 className="heading-lg font-bold text-navy">
              {locale === "en"
                ? "You Imagine It. We Bring It to Life."
                : "আপনি কল্পনা করুন। আমরা বাস্তবে রূপ দেব।"}
            </h2>
            <p className="text-sm md:text-base text-navy/75 leading-relaxed">
              {locale === "en"
                ? "Choose your occasion, expected guest count, preferred neighborhood or venue, and optional travel add-ons. We will prepare a free, itemised BDT quotation tailored to your plan."
                : "আপনার ইভেন্ট, অতিথি সংখ্যা, পছন্দের এলাকা বা ভেন্যু এবং প্রয়োজনীয় অতিরিক্ত সেবা বেছে নিন। আমরা বিনামূল্যে বিস্তারিত বাজেট তৈরি করে দেব।"}
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy via-[#1a3552] to-teal p-6 text-white shadow-lg space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-gold">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold">
              {locale === "en"
                ? "Find the Perfect Setting for Your Occasion."
                : "আপনার আয়োজনের জন্য সেরা ভেন্যু খুঁজুন।"}
            </h3>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {locale === "en"
                ? "Explore curated 5-star hotels, convention halls, private clubs, Cox's Bazar beach resorts, and Sundarbans river vessels—or tell us if you already have your own space."
                : "৫-তারকা হোটেল, কনভেনশন হল, প্রাইভেট ক্লাব, কক্সবাজার রিসোর্ট বা সুন্দরবন ক্রুজ বেছে নিন—অথবা আপনার নিজস্ব ভেন্যুর কথা জানান।"}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-gold">
              <span className="rounded-full bg-white/10 px-3 py-1">Dhaka · 22+ Areas</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Cox&apos;s Bazar</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Sundarbans</span>
            </div>
          </div>
        </div>

        {/* Right planner card */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handlePlanSubmit}
            className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-card-border pb-4">
              <div>
                <h3 className="text-xl font-bold text-navy">
                  {locale === "en" ? "Design Your Event" : "আপনার ইভেন্ট সাজান"}
                </h3>
                <p className="text-xs text-navy/65">
                  {locale === "en"
                    ? "Step 1 of 2 · Share preferences to unlock your free quote"
                    : "ধাপ ১ / ২ · ফ্রি কোটেশনের জন্য পছন্দগুলো নির্বাচন করুন"}
                </p>
              </div>
              <Sparkles className="h-6 w-6 text-gold shrink-0" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  {locale === "en" ? "Event type" : "ইভেন্টের ধরন"}
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                >
                  {OCCASIONS.map((item) => (
                    <option key={item.id} value={item.title.en}>
                      {item.title[locale]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  {locale === "en" ? "Expected guests" : "আনুমানিক অতিথি"}
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/45" />
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-card-border bg-white pl-9 pr-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Expandable Venue Finder */}
            <div className="rounded-xl border border-card-border bg-ivory/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setVenueAccordionOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-ivory transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-teal">
                    {locale === "en" ? "Preferred venue" : "পছন্দের ভেন্যু"}
                  </div>
                  <div className="text-sm font-semibold text-navy">
                    {selectedVenue}
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-navy/60 transition-transform ${
                    venueAccordionOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {venueAccordionOpen && (
                <div className="border-t border-card-border bg-white p-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-navy/80 mb-1">
                        {locale === "en" ? "Preferred area" : "পছন্দের এলাকা"}
                      </label>
                      <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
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
                      <label className="block text-[11px] font-semibold text-navy/80 mb-1">
                        {locale === "en" ? "Search venues" : "ভেন্যু খুঁজুন"}
                      </label>
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-navy/45" />
                        <input
                          type="text"
                          value={venueQuery}
                          onChange={(e) => setVenueQuery(e.target.value)}
                          placeholder={locale === "en" ? "e.g. Sheraton, ICCB, Resort" : "যেমন: শেরাটন, আইসিসিবি"}
                          className="w-full rounded-lg border border-card-border pl-8 pr-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick fallback choices */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVenue("Please recommend a venue");
                        setVenueAccordionOpen(false);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                        selectedVenue === "Please recommend a venue"
                          ? "bg-navy text-white border-navy"
                          : "bg-ivory text-navy border-card-border hover:border-teal"
                      }`}
                    >
                      {locale === "en" ? "Please recommend a venue" : "ভেন্যু সুপারিশ করুন"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVenue("I have my own venue");
                        setVenueAccordionOpen(false);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${
                        selectedVenue === "I have my own venue"
                          ? "bg-navy text-white border-navy"
                          : "bg-ivory text-navy border-card-border hover:border-teal"
                      }`}
                    >
                      {locale === "en" ? "I have my own venue" : "আমার নিজস্ব ভেন্যু আছে"}
                    </button>
                  </div>

                  <div className="text-[11px] font-medium text-navy/60">
                    {locale === "en"
                      ? `Matching venues: ${filteredVenues.length}`
                      : `পাওয়া ভেন্যু: ${filteredVenues.length}`}
                  </div>

                  <div className="max-h-56 overflow-y-auto divide-y divide-card-border rounded-lg border border-card-border">
                    {filteredVenues.length === 0 ? (
                      <div className="p-4 text-xs text-navy/65 text-center">
                        {locale === "en"
                          ? "No venues match that filter. Select \"I have my own venue\" or describe it in the quote note."
                          : "এই ফিল্টারে কোনো ভেন্যু পাওয়া যায়নি।"}
                      </div>
                    ) : (
                      filteredVenues.map((venue) => {
                        const active = selectedVenue === venue.name;
                        return (
                          <div
                            key={venue.id}
                            className={`flex flex-wrap items-center justify-between gap-2 p-3 text-xs transition-colors ${
                              active ? "bg-teal/10" : "hover:bg-ivory/70"
                            }`}
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="font-semibold text-navy truncate">
                                {venue.name}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-navy/65">
                                <span className="inline-flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3 text-teal" />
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
                                className="inline-flex items-center gap-1 rounded border border-card-border px-2 py-1 text-[11px] text-navy hover:border-teal hover:text-teal"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Maps
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedVenue(venue.name);
                                  setVenueAccordionOpen(false);
                                }}
                                className="inline-flex items-center gap-1 rounded bg-navy px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal cursor-pointer"
                              >
                                {active && <Check className="h-3 w-3" />}
                                {active
                                  ? locale === "en"
                                    ? "Selected"
                                    : "নির্বাচিত"
                                  : locale === "en"
                                  ? "Choose"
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

            {/* Optional Add-ons */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2.5 rounded-xl border border-card-border bg-white p-3.5 text-sm font-medium text-navy cursor-pointer hover:border-teal transition-colors">
                <input
                  type="checkbox"
                  checked={transport}
                  onChange={(e) => setTransport(e.target.checked)}
                  className="h-4 w-4 rounded border-card-border text-teal focus:ring-teal"
                />
                <span>{locale === "en" ? "Transportation" : "পরিবহন ব্যবস্থা"}</span>
              </label>
              <label className="flex items-center gap-2.5 rounded-xl border border-card-border bg-white p-3.5 text-sm font-medium text-navy cursor-pointer hover:border-teal transition-colors">
                <input
                  type="checkbox"
                  checked={accommodation}
                  onChange={(e) => setAccommodation(e.target.checked)}
                  className="h-4 w-4 rounded border-card-border text-teal focus:ring-teal"
                />
                <span>{locale === "en" ? "Accommodation" : "আবাসন ব্যবস্থা"}</span>
              </label>
            </div>

            <button type="submit" className="btn-gold w-full py-3.5 text-sm md:text-base">
              {locale === "en"
                ? "Send My Plan & Get a Free Quote"
                : "আমার পরিকল্পনা পাঠিয়ে ফ্রি কোটেশন নিন"}
            </button>

            {hasSubmittedOnce && (
              <div className="text-center pt-1">
                <Link
                  href="/my"
                  className="text-xs font-semibold text-teal hover:underline"
                >
                  {locale === "en"
                    ? "Continue in my account →"
                    : "আমার অ্যাকাউন্টে এগিয়ে যান →"}
                </Link>
              </div>
            )}

            <p className="text-[11px] text-center text-navy/60">
              {locale === "en"
                ? "Venue preferences are not reservations; bookings require review and an approved advance payment."
                : "ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; রিভিউ ও অগ্রিম পেমেন্টের পর বুকিং নিশ্চিত হয়।"}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
