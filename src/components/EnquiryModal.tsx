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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-card-border">
        <div className="sticky top-0 flex items-center justify-between border-b border-card-border bg-white px-6 py-4 z-10">
          <div>
            <h2 id="enquiry-modal-title" className="text-lg font-bold text-navy">
              {isEn ? "Plan your event with us" : "আমাদের সাথে ইভেন্ট পরিকল্পনা করুন"}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "Free, non-binding enquiry · Itemised BDT quotation"
                : "বিনামূল্যে অনুসন্ধান · বিস্তারিত BDT কোটেশন"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeEnquiry}
            className="rounded-lg p-1.5 text-navy/60 hover:bg-ivory hover:text-navy cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedResult ? (
            <div className="py-4 space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal/10 text-teal">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-navy">
                  {isEn ? "Enquiry Submitted!" : "আপনার অনুসন্ধান গৃহীত হয়েছে!"}
                </h3>
                <p className="text-xs sm:text-sm text-navy/75 max-w-md mx-auto">
                  {isEn
                    ? `Thank you, ${submittedResult.contactName}. Our Banani planning desk has received your event brief and will prepare your itemised BDT quotation.`
                    : `ধন্যবাদ, ${submittedResult.contactName}। আমাদের বনানী টিম আপনার পরিকল্পনা পেয়েছে এবং শীঘ্রই বিস্তারিত BDT কোটেশন পাঠাবে।`}
                </p>
              </div>

              {/* Reference Code Card */}
              <div className="mx-auto max-w-sm rounded-xl border border-gold/50 bg-ivory p-4 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                  {isEn ? "Your Enquiry Reference Code" : "আপনার অনুসন্ধান রেফারেন্স কোড"}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-xl font-bold tracking-wide text-navy">
                    {submittedResult.referenceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyRef(submittedResult.referenceCode)}
                    className="inline-flex items-center gap-1 rounded-md border border-card-border bg-white px-2 py-1 text-[11px] font-medium text-navy hover:border-teal hover:text-teal cursor-pointer"
                    aria-label="Copy reference code"
                  >
                    {copiedRef ? (
                      <>
                        <Check className="h-3 w-3 text-teal" />
                        {isEn ? "Copied" : "কপি হয়েছে"}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        {isEn ? "Copy" : "কপি"}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Concise Summary */}
              <div className="rounded-xl border border-card-border bg-white p-4 text-left text-xs sm:text-sm space-y-1.5 text-navy/80">
                <div className="flex justify-between gap-2">
                  <span className="text-navy/60">{isEn ? "Occasion" : "ইভেন্ট"}</span>
                  <span className="font-semibold text-navy">{submittedResult.occasionLabel}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-navy/60">{isEn ? "Expected Guests" : "অতিথি সংখ্যা"}</span>
                  <span className="font-semibold text-navy">
                    {submittedResult.expectedGuests.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-navy/60">{isEn ? "Venue Preference" : "ভেন্যু পছন্দ"}</span>
                  <span className="font-semibold text-navy text-right">
                    {submittedResult.venueSummary}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <a
                  href={whatsappConfirmHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold text-xs sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  {isEn ? "Chat on WhatsApp with Ref" : "রেফারেন্সসহ হোয়াটসঅ্যাপ"}
                </a>
                <Link
                  href="/my"
                  onClick={closeEnquiry}
                  className="btn-outline-navy text-xs sm:text-sm"
                >
                  {isEn ? "Track in My Events (/my)" : "আমার ইভেন্টে দেখুন (/my)"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {hasPlannerContext && (
                <div className="rounded-xl border border-teal/25 bg-ivory/80 px-3.5 py-2.5 text-xs text-navy space-y-1">
                  <div className="font-semibold text-teal flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {isEn ? "Attached Planner Preferences" : "প্ল্যানার থেকে সংযুক্ত পছন্দসমূহ"}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-full bg-white border border-card-border px-2.5 py-0.5 font-medium">
                      {venueSummaryText()}
                    </span>
                    {preferredArea && (
                      <span className="rounded-full bg-white border border-card-border px-2.5 py-0.5 font-medium">
                        {preferredArea}
                      </span>
                    )}
                    {needsTransport && (
                      <span className="rounded-full bg-white border border-card-border px-2.5 py-0.5 font-medium">
                        {isEn ? "+ Transportation" : "+ পরিবহন"}
                      </span>
                    )}
                    {needsAccommodation && (
                      <span className="rounded-full bg-white border border-card-border px-2.5 py-0.5 font-medium">
                        {isEn ? "+ Accommodation" : "+ আবাসন"}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {errorBanner && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorBanner}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Your name *" : "আপনার নাম *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                  {fieldErrors.contactName && (
                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.contactName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Phone or WhatsApp *" : "ফোন বা হোয়াটসঅ্যাপ *"}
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
                    className={`w-full rounded-lg border px-3 py-2 text-sm text-navy focus:outline-none ${
                      fieldErrors.contactPhone
                        ? "border-red-400 focus:border-red-500"
                        : "border-card-border focus:border-teal"
                    }`}
                  />
                  {fieldErrors.contactPhone ? (
                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.contactPhone}</p>
                  ) : (
                    <p className="mt-1 text-[10px] text-navy/55">
                      {isEn
                        ? "Bangladesh mobile format: +8801XXXXXXXXX or 01XXXXXXXXX"
                        : "বাংলাদেশি মোবাইল নম্বর: +8801XXXXXXXXX বা 01XXXXXXXXX"}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Email" : "ইমেইল"}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                  {fieldErrors.contactEmail && (
                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.contactEmail}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Event type" : "ইভেন্টের ধরন"}
                  </label>
                  <select
                    value={occasionSlug}
                    onChange={(e) => setOccasionSlug(e.target.value)}
                    className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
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
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Event date" : "ইভেন্টের তারিখ"}
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Guests *" : "অতিথি সংখ্যা *"}
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100000}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                  {fieldErrors.expectedGuests && (
                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.expectedGuests}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn ? "Budget (BDT)" : "বাজেট (BDT)"}
                  </label>
                  <input
                    type="number"
                    step={1000}
                    min={0}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 500000"
                    className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                  {fieldErrors.budgetBdt && (
                    <p className="mt-1 text-[11px] text-red-600">{fieldErrors.budgetBdt}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  {isEn ? "Message & Venue Preferences" : "বিস্তারিত ও ভেন্যু পছন্দ"}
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
                  className="w-full rounded-lg border border-card-border px-3 py-2 text-sm text-navy focus:border-teal focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-navy/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newsletter}
                  onChange={(e) => setNewsletter(e.target.checked)}
                  className="mt-0.5 rounded border-card-border text-teal focus:ring-teal"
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
                className="btn-gold w-full py-3 text-sm disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEn ? "Submitting enquiry..." : "অনুসন্ধান পাঠানো হচ্ছে..."}
                  </>
                ) : isEn ? (
                  "Send enquiry"
                ) : (
                  "অনুসন্ধান পাঠান"
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-navy/70 border-t border-card-border">
                <span>{isEn ? "Prefer to talk?" : "সরাসরি কথা বলবেন?"}</span>
                <a
                  href={SITE_BRAND.phoneHref}
                  className="inline-flex items-center gap-1 font-semibold text-navy hover:text-teal"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {SITE_BRAND.phone}
                </a>
                <a
                  href={SITE_BRAND.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
