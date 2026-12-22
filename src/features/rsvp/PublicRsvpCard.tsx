"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  HelpCircle,
  Loader2,
  MapPin,
  Sparkles,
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
    activeClass: string;
    iconClass: string;
  }> = [
    {
      value: "ATTENDING",
      titleEn: "Attending",
      titleBn: "উপস্থিত থাকব",
      descEn: "Count me in for the celebration",
      descBn: "আমি আনন্দের সাথে উপস্থিত থাকব",
      icon: CheckCircle2,
      activeClass: "border-teal bg-teal/10 ring-2 ring-teal/25",
      iconClass: "text-teal",
    },
    {
      value: "MAYBE",
      titleEn: "Maybe",
      titleBn: "সম্ভাব্য",
      descEn: "Still finalizing my schedule",
      descBn: "সময়সূচি চূড়ান্ত করে জানাব",
      icon: HelpCircle,
      activeClass: "border-gold-dark bg-notice-bg/70 ring-2 ring-gold/40",
      iconClass: "text-gold-dark",
    },
    {
      value: "DECLINED",
      titleEn: "Declined",
      titleBn: "অপারগ",
      descEn: "Regretfully unable to attend",
      descBn: "দুঃখিত, উপস্থিত থাকতে পারছি না",
      icon: XCircle,
      activeClass: "border-rose-400 bg-rose-50 ring-2 ring-rose-200",
      iconClass: "text-rose-600",
    },
  ];

  const getStatusLabel = (status: string) => {
    if (status === "ATTENDING") return isEn ? "Attending" : "উপস্থিত থাকবেন";
    if (status === "MAYBE") return isEn ? "Maybe" : "সম্ভাব্য";
    if (status === "DECLINED") return isEn ? "Declined" : "অপারগ";
    return isEn ? "Invited" : "আমন্ত্রিত";
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="overflow-hidden rounded-3xl border border-card-border bg-white shadow-xl">
        {/* Top Navy & Gold Banner */}
        <div className="relative bg-navy px-6 py-7 text-white sm:px-9 sm:py-8">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isEn ? "Personal Event RSVP" : "ব্যক্তিগত আমন্ত্রণপত্র"}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {rsvpData?.eventTitle ||
                  (isEn
                    ? "Ontor Event Invitation"
                    : "অন্তর ইভেন্ট আমন্ত্রণপত্র")}
              </h1>
              {rsvpData?.bookingCode && (
                <p className="text-xs font-medium text-gold/90">
                  {isEn ? "Event Ref:" : "ইভেন্ট রেফারেন্স:"}{" "}
                  <span className="font-mono">{rsvpData.bookingCode}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5 text-gold" />
              <span>{isEn ? "বাংলা" : "EN"}</span>
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-9">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-teal" />
              <p className="text-sm font-medium text-navy/75">
                {isEn
                  ? "Loading your personal invitation..."
                  : "আপনার আমন্ত্রণপত্র লোড হচ্ছে..."}
              </p>
            </div>
          ) : notFound ? (
            <div className="space-y-4 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-navy">
                {isEn
                  ? "Invitation Link Not Found"
                  : "আমন্ত্রণপত্রের লিংকটি পাওয়া যায়নি"}
              </h2>
              <p className="mx-auto max-w-md text-sm text-navy/70">
                {isEn
                  ? "This RSVP link appears to be invalid or expired. Please contact your event host or Ontor coordinator for an updated invitation link."
                  : "এই আরএসভিপি লিংকটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে। নতুন লিংকের জন্য অনুগ্রহ করে আয়োজক বা অন্তর সমন্বয়কারীর সাথে যোগাযোগ করুন।"}
              </p>
              <div className="pt-2">
                <Link href="/" className="btn-outline-navy text-xs">
                  {isEn ? "Visit Ontor Events" : "অন্তর ইভেন্টস হোমপেজ"}
                </Link>
              </div>
            </div>
          ) : loadError || !rsvpData ? (
            <div className="space-y-4 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-notice-bg text-notice-text">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-navy">
                {loadError ||
                  (isEn
                    ? "Could not load invitation."
                    : "আমন্ত্রণপত্র লোড করা যায়নি।")}
              </p>
              <button
                type="button"
                onClick={() => void loadInvitation()}
                className="btn-gold text-xs"
              >
                {isEn ? "Try Again" : "আবার চেষ্টা করুন"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Guest Greeting & Event Details */}
              <div className="rounded-2xl border border-card-border bg-ivory/75 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal">
                      {isEn ? "Warmly Invited" : "সাদর আমন্ত্রণ"}
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold text-navy">
                      {rsvpData.guest.fullName}
                    </h2>
                  </div>
                  {rsvpData.guest.tableNo && (
                    <span className="rounded-full border border-gold/60 bg-notice-bg px-3 py-1 text-xs font-semibold text-notice-text">
                      {isEn ? "Table" : "টেবিল"}: {rsvpData.guest.tableNo}
                    </span>
                  )}
                </div>

                <div className="grid gap-2.5 text-xs text-navy/80 sm:grid-cols-2">
                  {rsvpData.eventDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-teal" />
                      <span>
                        {formatEventDate(rsvpData.eventDate, locale)}
                      </span>
                    </div>
                  )}
                  {rsvpData.eventTimeSlot && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-teal" />
                      <span>{rsvpData.eventTimeSlot}</span>
                    </div>
                  )}
                  {rsvpData.venueName && (
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-4 w-4 shrink-0 text-teal" />
                      <span className="font-medium text-navy">
                        {rsvpData.venueName}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-teal" />
                    <span>
                      {isEn
                        ? `Expected Gathering: ${rsvpData.confirmedGuests} guests`
                        : `প্রত্যাশিত অতিথি: ${rsvpData.confirmedGuests} জন`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-dark" />
                    <span>
                      {isEn ? "Current Status:" : "বর্তমান অবস্থা:"}{" "}
                      <strong className="text-navy">
                        {getStatusLabel(rsvpData.guest.rsvpStatus)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-teal/30 bg-teal/5 p-6 text-center space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal text-white">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-navy">
                      {isEn
                        ? "Thank you! Your RSVP is recorded."
                        : "ধন্যবাদ! আপনার আরএসভিপি সংরক্ষিত হয়েছে।"}
                    </h3>
                    <p className="text-sm text-navy/75">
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

                  <div className="mx-auto max-w-sm rounded-xl border border-card-border bg-white p-3.5 text-left text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-navy/65">
                        {isEn ? "Response" : "আপনার উত্তর"}
                      </span>
                      <span className="font-bold text-teal">
                        {getStatusLabel(rsvpData.guest.rsvpStatus)}
                      </span>
                    </div>
                    {rsvpData.guest.dietaryNotes && (
                      <div className="flex items-start justify-between gap-3 border-t border-card-border pt-1.5">
                        <span className="text-navy/65">
                          {isEn ? "Dietary Note" : "খাবারের নোট"}
                        </span>
                        <span className="text-right font-medium text-navy">
                          {rsvpData.guest.dietaryNotes}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-outline-navy text-xs"
                  >
                    {isEn ? "Update My Response" : "উত্তর পরিবর্তন করুন"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2.5">
                    <label className="block text-sm font-bold text-navy">
                      {isEn
                        ? "Will you be joining us?"
                        : "আপনি কি অনুষ্ঠানে উপস্থিত থাকতে পারবেন?"}
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {statusChoices.map((choice) => {
                        const Icon = choice.icon;
                        const active = selectedStatus === choice.value;
                        return (
                          <button
                            key={choice.value}
                            type="button"
                            onClick={() => setSelectedStatus(choice.value)}
                            aria-pressed={active}
                            className={`flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                              active
                                ? choice.activeClass
                                : "border-card-border bg-white hover:border-navy/40"
                            }`}
                          >
                            <Icon className={`h-5 w-5 ${choice.iconClass}`} />
                            <span className="text-sm font-bold text-navy">
                              {isEn ? choice.titleEn : choice.titleBn}
                            </span>
                            <span className="text-[11px] leading-snug text-navy/65">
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
                      className="flex items-center gap-1.5 text-sm font-bold text-navy"
                    >
                      <Utensils className="h-4 w-4 text-teal" />
                      <span>
                        {isEn
                          ? "Dietary Preferences or Notes (Optional)"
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
                      className="w-full rounded-xl border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none"
                    />
                    <p className="text-right text-[11px] text-navy/50">
                      {dietaryNotes.length}/300
                    </p>
                  </div>

                  {submitError && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {isEn ? "Saving Response..." : "সংরক্ষণ করা হচ্ছে..."}
                        </span>
                      </>
                    ) : (
                      <span>
                        {isEn ? "Confirm RSVP" : "আরএসভিপি নিশ্চিত করুন"}
                      </span>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-navy/55">
        {isEn
          ? "Managed by Ontor Event Management, Dhaka"
          : "পরিচালনায়: অন্তর ইভেন্ট ম্যানেজমেন্ট, ঢাকা"}
      </p>
    </div>
  );
}
