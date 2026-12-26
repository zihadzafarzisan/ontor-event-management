"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  HelpCircle,
  Loader2,
  MapPin,
  Users,
  Utensils,
  XCircle,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";

type PublicRsvpChoice = "ATTENDING" | "MAYBE" | "DECLINED";

interface PublicRsvpData {
  guest: {
    id: string;
    fullName: string;
    tableNo: string | null;
    dietaryNotes: string | null;
    rsvpStatus: "INVITED" | "ATTENDING" | "DECLINED" | "MAYBE";
    checkedIn: boolean;
    rsvpToken: string;
  };
  bookingCode: string;
  eventTitle: string | null;
  venueName: string | null;
  eventDate: string | null;
  eventTimeSlot: string | null;
  confirmedGuests: number;
}

interface PublicRsvpCardProps {
  token: string;
}

function formatEventDate(
  dateStr: string | null,
  locale: "en" | "bn"
): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(locale === "en" ? "en-GB" : "bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function PublicRsvpCard({ token }: PublicRsvpCardProps) {
  const { locale, toggleLocale } = useLocale();
  const isEn = locale === "en";

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rsvpData, setRsvpData] = useState<PublicRsvpData | null>(null);

  const [selectedStatus, setSelectedStatus] =
    useState<PublicRsvpChoice>("ATTENDING");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const loadInvitation = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setLoadError(null);

    try {
      const res = await fetch(`/api/v1/rsvp/${encodeURIComponent(token)}`, {
        cache: "no-store",
      });

      if (res.status === 404) {
        setNotFound(true);
        return;
      }

      const payload = (await res.json()) as {
        data?: PublicRsvpData;
        error?: { message?: string };
      };

      if (!res.ok || !payload.data) {
        setLoadError(
          payload.error?.message ||
            (isEn
              ? "Unable to load this invitation right now."
              : "এই আমন্ত্রণপত্রটি এখন লোড করা যাচ্ছে না।")
        );
        return;
      }

      setRsvpData(payload.data);
      const currentStatus = payload.data.guest.rsvpStatus;
      if (
        currentStatus === "ATTENDING" ||
        currentStatus === "MAYBE" ||
        currentStatus === "DECLINED"
      ) {
        setSelectedStatus(currentStatus);
      } else {
        setSelectedStatus("ATTENDING");
      }
      setDietaryNotes(payload.data.guest.dietaryNotes ?? "");
    } catch {
      setLoadError(
        isEn
          ? "Network error while loading your invitation. Please refresh and try again."
          : "আমন্ত্রণপত্র লোড করার সময় নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setLoading(false);
    }
  }, [token, isEn]);

  useEffect(() => {
    void loadInvitation();
  }, [loadInvitation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpData) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`/api/v1/rsvp/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rsvpStatus: selectedStatus,
          dietaryNotes: dietaryNotes.trim(),
        }),
      });

      const payload = (await res.json()) as {
        data?: {
          rsvpStatus: PublicRsvpChoice;
          dietaryNotes?: string | null;
        };
        error?: { message?: string };
      };

      if (!res.ok || !payload.data) {
        setSubmitError(
          payload.error?.message ||
            (isEn
              ? "Could not save your RSVP. Please try again."
              : "আপনার উত্তর সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
        );
        return;
      }

      setRsvpData((prev) =>
        prev
          ? {
              ...prev,
              guest: {
                ...prev.guest,
                rsvpStatus: payload.data!.rsvpStatus,
                dietaryNotes: payload.data!.dietaryNotes ?? null,
              },
            }
          : prev
      );
      setSubmitted(true);
    } catch {
      setSubmitError(
        isEn
          ? "Network error while submitting your RSVP."
          : "উত্তর পাঠানোর সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusChoices: Array<{
    value: PublicRsvpChoice;
    titleEn: string;
    titleBn: string;
    descEn: string;
    descBn: string;
    icon: typeof CheckCircle2;
  }> = [
    {
      value: "ATTENDING",
      titleEn: "Attending",
      titleBn: "উপস্থিত থাকব",
      descEn: "Count me in for the celebration",
      descBn: "আমি আনন্দের সাথে উপস্থিত থাকব",
      icon: CheckCircle2,
    },
    {
      value: "MAYBE",
      titleEn: "Maybe",
      titleBn: "সম্ভাব্য",
      descEn: "Still finalizing my schedule",
      descBn: "সময়সূচি চূড়ান্ত করে জানাব",
      icon: HelpCircle,
    },
    {
      value: "DECLINED",
      titleEn: "Declined",
      titleBn: "অপারগ",
      descEn: "Regretfully unable to attend",
      descBn: "দুঃখিত, উপস্থিত থাকতে পারছি না",
      icon: XCircle,
    },
  ];

  const getStatusLabel = (status: string) => {
    if (status === "ATTENDING") return isEn ? "Attending" : "উপস্থিত থাকবেন";
    if (status === "MAYBE") return isEn ? "Maybe" : "সম্ভাব্য";
    if (status === "DECLINED") return isEn ? "Declined" : "অপারগ";
    return isEn ? "Invited" : "আমন্ত্রিত";
  };

  return (
    <div className="mx-auto w-full max-w-2xl text-[#27221A]">
      <div className="overflow-hidden border border-[#27221A]/25 bg-[#FCF6EC]">
        {/* Top Photographic Architectural Invitation Banner */}
        <div className="relative overflow-hidden bg-[#27221A] px-6 py-8 text-[#FCF6EC] sm:px-9 sm:py-10">
          <img
            src="/ontor-events/hero-dhaka-wedding.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-28 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/65 to-[#27221A]/50 pointer-events-none" />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="space-y-3">
              <span className="inline-block bg-[#D2942D] px-2.5 py-1 ontor-h6 text-[#27221A]">
                {isEn ? "PERSONAL EVENT RSVP" : "ব্যক্তিগত আমন্ত্রণপত্র"}
              </span>
              <h1 className="ontor-h2 text-[#FCF6EC]">
                {rsvpData?.eventTitle ||
                  (isEn
                    ? "Ontor Event Invitation"
                    : "অন্তর ইভেন্ট আমন্ত্রণপত্র")}
              </h1>
              {rsvpData?.bookingCode && (
                <p className="ontor-h6 text-[#FCF6EC]/75">
                  {isEn ? "EVENT REF:" : "ইভেন্ট রেফারেন্স:"}{" "}
                  <span className="font-mono text-[#D2942D]">
                    {rsvpData.bookingCode}
                  </span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#FCF6EC]/35 px-3 py-1.5 ontor-h6 text-[#FCF6EC] hover:bg-[#FCF6EC] hover:text-[#27221A] transition-colors cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{isEn ? "বাংলা" : "EN"}</span>
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-9">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#D2942D]" />
              <p className="ontor-h6 text-[#27221A]/70">
                {isEn
                  ? "LOADING YOUR PERSONAL INVITATION..."
                  : "আপনার আমন্ত্রণপত্র লোড হচ্ছে..."}
              </p>
            </div>
          ) : notFound ? (
            <div className="space-y-4 py-10 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-rose-700" />
              <h2 className="ontor-h4 text-[#27221A]">
                {isEn
                  ? "Invitation Link Not Found"
                  : "আমন্ত্রণপত্রের লিংকটি পাওয়া যায়নি"}
              </h2>
              <p className="mx-auto max-w-md ontor-p-sm text-[#27221A]/70">
                {isEn
                  ? "This RSVP link appears to be invalid or expired. Please contact your event host or Ontor coordinator for an updated invitation link."
                  : "এই আরএসভিপি লিংকটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে। নতুন লিংকের জন্য অনুগ্রহ করে আয়োজক বা অন্তর সমন্বয়কারীর সাথে যোগাযোগ করুন।"}
              </p>
              <div className="pt-2">
                <Link href="/" className="btn-outline-navy">
                  {isEn ? "VISIT ONTOR EVENTS" : "অন্তর ইভেন্টস হোমপেজ"}
                </Link>
              </div>
            </div>
          ) : loadError || !rsvpData ? (
            <div className="space-y-4 py-10 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-[#D2942D]" />
              <p className="ontor-p-sm text-[#27221A]">
                {loadError ||
                  (isEn
                    ? "Could not load invitation."
                    : "আমন্ত্রণপত্র লোড করা যায়নি।")}
              </p>
              <button
                type="button"
                onClick={() => void loadInvitation()}
                className="btn-gold"
              >
                {isEn ? "TRY AGAIN" : "আবার চেষ্টা করুন"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Guest Greeting & Event Details */}
              <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="ontor-h6 text-[#D2942D]">
                      {isEn ? "WARMLY INVITED" : "সাদর আমন্ত্রণ"}
                    </p>
                    <h2 className="mt-1 ontor-h3 text-[#27221A]">
                      {rsvpData.guest.fullName}
                    </h2>
                  </div>
                  {rsvpData.guest.tableNo && (
                    <span className="bg-[#27221A] text-[#FCF6EC] px-3 py-1 ontor-h6">
                      {isEn ? "TABLE" : "টেবিল"}: {rsvpData.guest.tableNo}
                    </span>
                  )}
                </div>

                <div className="grid gap-2.5 text-xs text-[#27221A]/85 sm:grid-cols-2 border-t border-[#27221A]/15 pt-4">
                  {rsvpData.eventDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-[#D2942D]" />
                      <span>{formatEventDate(rsvpData.eventDate, locale)}</span>
                    </div>
                  )}
                  {rsvpData.eventTimeSlot && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-[#D2942D]" />
                      <span>{rsvpData.eventTimeSlot}</span>
                    </div>
                  )}
                  {rsvpData.venueName && (
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#D2942D]" />
                      <span className="font-semibold text-[#27221A]">
                        {rsvpData.venueName}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-[#D2942D]" />
                    <span>
                      {isEn
                        ? `Expected Gathering: ${rsvpData.confirmedGuests} guests`
                        : `প্রত্যাশিত অতিথি: ${rsvpData.confirmedGuests} জন`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D2942D]" />
                    <span>
                      {isEn ? "Current Status:" : "বর্তমান অবস্থা:"}{" "}
                      <strong className="text-[#27221A]">
                        {getStatusLabel(rsvpData.guest.rsvpStatus)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {submitted ? (
                <div className="border border-[#27221A] bg-[#F3EDE2] p-6 text-center space-y-5">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#27221A] text-[#D2942D]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="ontor-h4 text-[#27221A]">
                      {isEn
                        ? "Thank you! Your RSVP is recorded."
                        : "ধন্যবাদ! আপনার আরএসভিপি সংরক্ষিত হয়েছে।"}
                    </h3>
                    <p className="ontor-p-sm text-[#27221A]/75">
                      {selectedStatus === "ATTENDING"
                        ? isEn
                          ? "We look forward to welcoming you."
                          : "অনুষ্ঠানে আপনাকে স্বাগত জানানোর অপেক্ষায় রইলাম।"
                        : selectedStatus === "MAYBE"
                          ? isEn
                            ? "We have noted your tentative response. You can update it anytime using this link."
                            : "আপনার সম্ভাব্য উপস্থিতি নোট করা হয়েছে। যেকোনো সময় এই লিংক থেকে উত্তর পরিবর্তন করতে পারবেন।"
                          : isEn
                            ? "We will miss having you with us. Thank you for letting the hosts know."
                            : "আপনাকে মিস করব। আয়োজকদের জানানোর জন্য আন্তরিক ধন্যবাদ।"}
                    </p>
                  </div>

                  <div className="mx-auto max-w-sm border border-[#27221A]/20 bg-[#FCF6EC] p-4 text-left text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="ontor-h6 text-[#27221A]/60">
                        {isEn ? "RESPONSE" : "আপনার উত্তর"}
                      </span>
                      <span className="font-bold text-[#27221A]">
                        {getStatusLabel(rsvpData.guest.rsvpStatus)}
                      </span>
                    </div>
                    {rsvpData.guest.dietaryNotes && (
                      <div className="flex items-start justify-between gap-3 border-t border-[#27221A]/15 pt-2">
                        <span className="ontor-h6 text-[#27221A]/60">
                          {isEn ? "DIETARY NOTE" : "খাবারের নোট"}
                        </span>
                        <span className="text-right font-medium text-[#27221A]">
                          {rsvpData.guest.dietaryNotes}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-outline-navy"
                  >
                    {isEn ? "UPDATE MY RESPONSE" : "উত্তর পরিবর্তন করুন"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2.5">
                    <label className="block ontor-h5 text-[#27221A]">
                      {isEn
                        ? "WILL YOU BE JOINING US?"
                        : "আপনি কি অনুষ্ঠানে উপস্থিত থাকতে পারবেন?"}
                    </label>
                    <div className="grid sm:grid-cols-3 border-t border-l border-[#27221A]/20">
                      {statusChoices.map((choice) => {
                        const Icon = choice.icon;
                        const active = selectedStatus === choice.value;
                        return (
                          <button
                            key={choice.value}
                            type="button"
                            onClick={() => setSelectedStatus(choice.value)}
                            aria-pressed={active}
                            className={`flex flex-col items-start gap-2 border-r border-b border-[#27221A]/20 p-4 text-left transition-colors cursor-pointer ${
                              active
                                ? "bg-[#27221A] text-[#FCF6EC]"
                                : "bg-[#FCF6EC] text-[#27221A] hover:bg-[#F3EDE2]"
                            }`}
                          >
                            <Icon
                              className={`h-5 w-5 ${
                                active ? "text-[#D2942D]" : "text-[#27221A]/65"
                              }`}
                            />
                            <span className="text-sm font-bold">
                              {isEn ? choice.titleEn : choice.titleBn}
                            </span>
                            <span
                              className={`text-[11px] leading-snug ${
                                active ? "text-[#FCF6EC]/75" : "text-[#27221A]/65"
                              }`}
                            >
                              {isEn ? choice.descEn : choice.descBn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="rsvp-dietary-notes"
                      className="flex items-center gap-1.5 ontor-h6 text-[#27221A]/75"
                    >
                      <Utensils className="h-3.5 w-3.5 text-[#D2942D]" />
                      <span>
                        {isEn
                          ? "DIETARY PREFERENCES OR NOTES (OPTIONAL)"
                          : "খাবারের বিশেষ পছন্দ বা নোট (ঐচ্ছিক)"}
                      </span>
                    </label>
                    <textarea
                      id="rsvp-dietary-notes"
                      rows={3}
                      maxLength={300}
                      value={dietaryNotes}
                      onChange={(e) => setDietaryNotes(e.target.value)}
                      placeholder={
                        isEn
                          ? "e.g. Vegetarian, No Beef, Diabetic-friendly dessert, Allergy notes"
                          : "যেমন: নিরামিষ, চিনিমুক্ত মিষ্টান্ন, খাবারে অ্যালার্জি ইত্যাদি"
                      }
                      className="w-full border border-[#27221A]/25 bg-transparent px-3.5 py-2.5 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none"
                    />
                    <p className="text-right ontor-h6 text-[#27221A]/50">
                      {dietaryNotes.length}/300
                    </p>
                  </div>

                  {submitError && (
                    <div className="flex items-center gap-2 border border-rose-700/40 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-950">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2">
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {submitting
                        ? isEn
                          ? "SAVING RESPONSE..."
                          : "সংরক্ষণ করা হচ্ছে..."
                        : isEn
                          ? "CONFIRM RSVP"
                          : "আরএসভিপি নিশ্চিত করুন"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-5 text-center ontor-h6 text-[#27221A]/55">
        {isEn
          ? "MANAGED BY ONTOR EVENT MANAGEMENT, DHAKA"
          : "পরিচালনায়: অন্তর ইভেন্ট ম্যানেজমেন্ট, ঢাকা"}
      </p>
    </div>
  );
}
