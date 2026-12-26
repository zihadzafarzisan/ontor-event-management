"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { OCCASIONS, SITE_BRAND } from "@/data/site";
import { useEnquiry, type VenueMode } from "@/components/EnquiryContext";
import { useLocale } from "@/components/LocaleContext";

interface SubmittedEnquiryResult {
  id: string;
  referenceCode: string;
  contactName: string;
  occasionLabel: string;
  expectedGuests: number;
  venueSummary: string;
}

export function EnquiryModal() {
  const { isOpen, prefill, closeEnquiry } = useEnquiry();
  const { locale } = useLocale();
  const isEn = locale === "en";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [occasionSlug, setOccasionSlug] = useState(OCCASIONS[0].id);
  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState<string>("300");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [newsletter, setNewsletter] = useState(false);

  const [venueMode, setVenueMode] = useState<VenueMode>("RECOMMEND");
  const [preferredArea, setPreferredArea] = useState<string | undefined>(undefined);
  const [preferredVenueId, setPreferredVenueId] = useState<string | undefined>(undefined);
  const [preferredVenueName, setPreferredVenueName] = useState<string | undefined>(undefined);
  const [needsTransport, setNeedsTransport] = useState<boolean>(false);
  const [needsAccommodation, setNeedsAccommodation] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] = useState<SubmittedEnquiryResult | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmittedResult(null);
      setErrorBanner(null);
      setFieldErrors({});
      setCopiedRef(false);

      if (prefill.occasionSlug) {
        setOccasionSlug(prefill.occasionSlug);
      } else if (prefill.eventType) {
        const matched = OCCASIONS.find(
          (o) =>
            o.id === prefill.eventType ||
            o.title.en.toLowerCase() === prefill.eventType?.toLowerCase() ||
            o.title.bn === prefill.eventType
        );
        setOccasionSlug(matched ? matched.id : OCCASIONS[0].id);
      }

      if (prefill.guests) setGuests(String(prefill.guests));
      if (prefill.message !== undefined) setMessage(prefill.message);

      setVenueMode(prefill.venueMode ?? "RECOMMEND");
      setPreferredArea(prefill.preferredArea);
      setPreferredVenueId(prefill.preferredVenueId);
      setPreferredVenueName(prefill.preferredVenueName);
      setNeedsTransport(Boolean(prefill.needsTransport));
      setNeedsAccommodation(Boolean(prefill.needsAccommodation));
    }
  }, [isOpen, prefill]);

  const selectedOccasion = useMemo(
    () => OCCASIONS.find((o) => o.id === occasionSlug) ?? OCCASIONS[0],
    [occasionSlug]
  );

  if (!isOpen) return null;

  const venueSummaryText = () => {
    if (venueMode === "CURATED" && preferredVenueName) return preferredVenueName;
    if (venueMode === "OWN_VENUE") {
      return isEn ? "Own venue" : "নিজস্ব ভেন্যু";
    }
    if (venueMode === "UNLISTED") {
      return isEn ? "Custom area" : "অন্যান্য এলাকা";
    }
    return isEn ? "Team venue recommendation" : "টিমের ভেন্যু সুপারিশ";
  };

  const handleCopyRef = async (refCode: string) => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const parsedGuests = Math.max(1, Number(guests) || 1);
      const parsedBudget = budget.trim() ? Number(budget) : null;

      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: name.trim(),
          contactPhone: phone.trim(),
          contactEmail: email.trim() || undefined,
          occasionSlug: selectedOccasion.id,
          eventDate: eventDate || null,
          expectedGuests: parsedGuests,
          budgetBdt:
            parsedBudget !== null && Number.isFinite(parsedBudget)
              ? Math.round(parsedBudget)
              : null,
          venueMode,
          preferredArea: preferredArea || null,
          preferredVenueId: preferredVenueId || null,
          preferredVenueName: preferredVenueName || null,
          needsTransport,
          needsAccommodation,
          message: message.trim() || null,
          newsletterOptIn: newsletter,
          locale,
        }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        const details: Array<{ field?: string; message: string }> =
          payload?.error?.details ?? [];
        const mapped: Record<string, string> = {};
        for (const item of details) {
          if (item.field) mapped[item.field] = item.message;
        }
        setFieldErrors(mapped);
        setErrorBanner(
          payload?.error?.message ||
            (isEn
              ? "Please check the form fields below and try again."
              : "অনুগ্রহ করে নিচের তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।")
        );
        return;
      }

      const data = payload?.data;
      setSubmittedResult({
        id: data?.id || "",
        referenceCode: data?.referenceCode || "OEM-PENDING",
        contactName: data?.contactName || name.trim(),
        occasionLabel: selectedOccasion.title[locale],
        expectedGuests: data?.expectedGuests || parsedGuests,
        venueSummary: venueSummaryText(),
      });
    } catch {
      setErrorBanner(
        isEn
          ? "Network error while sending your enquiry. Please try again."
          : "নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801700000000"
  ).replace(/[^\d]/g, "");

  const whatsappConfirmHref = submittedResult
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello Ontor Event Management, I just submitted an enquiry (Ref: ${submittedResult.referenceCode}) for ${submittedResult.occasionLabel} (${submittedResult.expectedGuests} guests).`
      )}`
    : SITE_BRAND.whatsappHref;

  const hasPlannerContext =
    venueMode !== "RECOMMEND" ||
    Boolean(preferredArea) ||
    needsTransport ||
    needsAccommodation;

  const inputBase =
    "w-full border border-[#27221A]/25 bg-transparent px-3.5 py-2.5 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none transition-colors";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#27221A]/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={closeEnquiry}
    >
      <div
        className="ontor-dropdown-enter relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[#FCF6EC] text-[#27221A] border border-[#27221A]/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural Header Bar */}
        <div className="sticky top-0 flex items-center justify-between border-b border-[#27221A]/20 bg-[#FCF6EC] px-6 py-5 z-10">
          <div>
            <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 ontor-h6 mb-2">
              {isEn ? "FREE BDT QUOTATION" : "বিনামূল্যে বিডিটি কোটেশন"}
            </span>
            <h2 id="enquiry-modal-title" className="ontor-h4 text-[#27221A]">
              {isEn ? "Plan your event with us" : "আমাদের সাথে ইভেন্ট পরিকল্পনা করুন"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeEnquiry}
            className="flex h-10 w-10 items-center justify-center border border-[#27221A]/25 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {submittedResult ? (
            <div className="py-3 space-y-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#27221A] bg-[#F3EDE2] text-[#27221A]">
                <CheckCircle2 className="h-7 w-7 text-[#D2942D]" />
              </div>

              <div className="space-y-2">
                <span className="ontor-eyebrow text-[#D2942D]">
                  {isEn ? "REQUEST CONFIRMED" : "অনুসন্ধান নিশ্চিত"}
                </span>
                <h3 className="ontor-h3 text-[#27221A]">
                  {isEn ? "Enquiry Submitted" : "আপনার অনুসন্ধান গৃহীত হয়েছে"}
                </h3>
                <p className="ontor-p-sm text-[#27221A]/75 max-w-md mx-auto">
                  {isEn
                    ? `Thank you, ${submittedResult.contactName}. Our Banani planning desk has received your brief and will prepare your itemised BDT quotation.`
                    : `ধন্যবাদ, ${submittedResult.contactName}। আমাদের বনানী টিম আপনার পরিকল্পনা পেয়েছে এবং শীঘ্রই বিস্তারিত BDT কোটেশন পাঠাবে।`}
                </p>
              </div>

              {/* Reference Code Card */}
              <div className="mx-auto max-w-sm border border-[#27221A]/25 bg-[#F3EDE2] p-5 space-y-2.5">
                <div className="ontor-h6 text-[#27221A]/60">
                  {isEn ? "YOUR ENQUIRY REFERENCE CODE" : "আপনার অনুসন্ধান রেফারেন্স কোড"}
                </div>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-mono text-xl font-bold tracking-wide text-[#27221A]">
                    {submittedResult.referenceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyRef(submittedResult.referenceCode)}
                    className="ontor-h6 inline-flex items-center gap-1 border border-[#27221A]/30 bg-[#FCF6EC] px-2.5 py-1.5 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                    aria-label="Copy reference code"
                  >
                    {copiedRef ? (
                      <>
                        <Check className="h-3 w-3 text-[#D2942D]" />
                        {isEn ? "COPIED" : "কপি হয়েছে"}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        {isEn ? "COPY" : "কপি"}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Concise Summary */}
              <div className="border-t border-b border-[#27221A]/20 divide-y divide-[#27221A]/15 text-left text-xs sm:text-sm">
                <div className="flex justify-between gap-2 py-2.5">
                  <span className="ontor-h6 text-[#27221A]/60">{isEn ? "OCCASION" : "ইভেন্ট"}</span>
                  <span className="font-semibold text-[#27221A]">{submittedResult.occasionLabel}</span>
                </div>
                <div className="flex justify-between gap-2 py-2.5">
                  <span className="ontor-h6 text-[#27221A]/60">{isEn ? "EXPECTED GUESTS" : "অতিথি সংখ্যা"}</span>
                  <span className="font-semibold text-[#27221A]">
                    {submittedResult.expectedGuests.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-2.5">
                  <span className="ontor-h6 text-[#27221A]/60">{isEn ? "VENUE PREFERENCE" : "ভেন্যু পছন্দ"}</span>
                  <span className="font-semibold text-[#27221A] text-right">
                    {submittedResult.venueSummary}
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <a
                  href={whatsappConfirmHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ontor-rect-btn ontor-rect-btn--solid-dark w-full"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    {isEn ? "WHATSAPP WITH REF" : "রেফারেন্সসহ হোয়াটসঅ্যাপ"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/my"
                  onClick={closeEnquiry}
                  className="ontor-rect-btn ontor-rect-btn--outline-dark w-full"
                >
                  <span>{isEn ? "TRACK IN MY EVENTS" : "আমার ইভেন্টে দেখুন"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {hasPlannerContext && (
                <div className="border border-[#27221A]/20 bg-[#F3EDE2] px-4 py-3 space-y-2">
                  <div className="ontor-h6 text-[#D2942D] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {isEn ? "ATTACHED PLANNER PREFERENCES" : "প্ল্যানার থেকে সংযুক্ত পছন্দসমূহ"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="border border-[#27221A]/20 bg-[#FCF6EC] px-2.5 py-1 ontor-h6 text-[#27221A]">
                      {venueSummaryText()}
                    </span>
                    {preferredArea && (
                      <span className="border border-[#27221A]/20 bg-[#FCF6EC] px-2.5 py-1 ontor-h6 text-[#27221A]">
                        {preferredArea}
                      </span>
                    )}
                    {needsTransport && (
                      <span className="border border-[#27221A]/20 bg-[#FCF6EC] px-2.5 py-1 ontor-h6 text-[#27221A]">
                        {isEn ? "+ TRANSPORTATION" : "+ পরিবহন"}
                      </span>
                    )}
                    {needsAccommodation && (
                      <span className="border border-[#27221A]/20 bg-[#FCF6EC] px-2.5 py-1 ontor-h6 text-[#27221A]">
                        {isEn ? "+ ACCOMMODATION" : "+ আবাসন"}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {errorBanner && (
                <div
                  role="alert"
                  className="border border-rose-700/40 bg-rose-50 px-4 py-3 text-xs text-rose-900 flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorBanner}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "YOUR NAME *" : "আপনার নাম *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className={inputBase}
                  />
                  {fieldErrors.contactName && (
                    <p className="mt-1 text-[11px] text-rose-700">{fieldErrors.contactName}</p>
                  )}
                </div>
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "PHONE OR WHATSAPP *" : "ফোন বা হোয়াটসঅ্যাপ *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.contactPhone) {
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.contactPhone;
                          return next;
                        });
                      }
                    }}
                    placeholder="+88017XXXXXXXX"
                    className={`${inputBase} ${
                      fieldErrors.contactPhone ? "border-rose-600 focus:border-rose-700" : ""
                    }`}
                  />
                  {fieldErrors.contactPhone ? (
                    <p className="mt-1 text-[11px] text-rose-700">{fieldErrors.contactPhone}</p>
                  ) : (
                    <p className="mt-1 text-[10px] text-[#27221A]/55">
                      {isEn
                        ? "Bangladesh mobile format: +8801XXXXXXXXX or 01XXXXXXXXX"
                        : "বাংলাদেশি মোবাইল নম্বর: +8801XXXXXXXXX বা 01XXXXXXXXX"}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "EMAIL" : "ইমেইল"}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputBase}
                  />
                  {fieldErrors.contactEmail && (
                    <p className="mt-1 text-[11px] text-rose-700">{fieldErrors.contactEmail}</p>
                  )}
                </div>
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "EVENT TYPE" : "ইভেন্টের ধরন"}
                  </label>
                  <select
                    value={occasionSlug}
                    onChange={(e) => setOccasionSlug(e.target.value)}
                    className={`${inputBase} bg-[#FCF6EC]`}
                  >
                    {OCCASIONS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title[locale]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "EVENT DATE" : "ইভেন্টের তারিখ"}
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={inputBase}
                  />
                </div>
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "GUESTS *" : "অতিথি সংখ্যা *"}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100000}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className={inputBase}
                  />
                  {fieldErrors.expectedGuests && (
                    <p className="mt-1 text-[11px] text-rose-700">{fieldErrors.expectedGuests}</p>
                  )}
                </div>
                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn ? "BUDGET (BDT)" : "বাজেট (BDT)"}
                  </label>
                  <input
                    type="number"
                    step={1000}
                    min={0}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 500000"
                    className={inputBase}
                  />
                  {fieldErrors.budgetBdt && (
                    <p className="mt-1 text-[11px] text-rose-700">{fieldErrors.budgetBdt}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                  {isEn ? "MESSAGE & VENUE PREFERENCES" : "বিস্তারিত ও ভেন্যু পছন্দ"}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isEn
                      ? "Tell us about your venue preference, decor style, or menu notes..."
                      : "আপনার ভেন্যু পছন্দ, সাজসজ্জা বা মেনু সম্পর্কে লিখুন..."
                  }
                  className={inputBase}
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#27221A]/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newsletter}
                  onChange={(e) => setNewsletter(e.target.checked)}
                  className="mt-0.5 accent-[#27221A]"
                />
                <span>
                  {isEn
                    ? "Send me seasonal event ideas and offers by email."
                    : "ইমেইলে ইভেন্ট আইডিয়া ও বিশেষ অফার পাঠান।"}
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
              >
                <span className="inline-flex items-center gap-2">
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting
                    ? isEn
                      ? "SUBMITTING ENQUIRY..."
                      : "অনুসন্ধান পাঠানো হচ্ছে..."
                    : isEn
                      ? "SEND ENQUIRY"
                      : "অনুসন্ধান পাঠান"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3 text-xs text-[#27221A]/70 border-t border-[#27221A]/15">
                <span className="ontor-h6 text-[#27221A]/55">
                  {isEn ? "PREFER TO TALK?" : "সরাসরি কথা বলবেন?"}
                </span>
                <a
                  href={SITE_BRAND.phoneHref}
                  className="inline-flex items-center gap-1.5 ontor-h6 text-[#27221A] hover:text-[#D2942D]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {SITE_BRAND.phone}
                </a>
                <a
                  href={SITE_BRAND.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 ontor-h6 text-[#D2942D] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WHATSAPP
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
