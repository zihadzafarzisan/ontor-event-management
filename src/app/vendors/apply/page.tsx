"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

const VENDOR_CATEGORIES = [
  { value: "DECOR_STAGE", en: "Stage Design & Floral Decor", bn: "স্টেজ ডিজাইন ও ফ্লোরাল ডেকোর" },
  { value: "CATERING", en: "Catering & Live Food Stalls", bn: "ক্যাটারিং ও লাইভ ফুড কাউন্টার" },
  { value: "PHOTO_VIDEO", en: "Photography & Cinematography", bn: "ফটোগ্রাফি ও সিনেমাটোগ্রাফি" },
  { value: "AV_LIGHTING", en: "AV, Sound & Lighting Production", bn: "এভি, সাউন্ড ও লাইটিং" },
  { value: "VENUE_PARTNER", en: "Hotel, Convention Hall or Resort", bn: "হোটেল, কনভেনশন হল বা রিসোর্ট" },
  { value: "TRANSPORT", en: "Fleet & Guest Transportation", bn: "পরিবহন ও ফ্লিট সার্ভিস" },
  { value: "ENTERTAINMENT", en: "Live Music, Emcee & Performers", bn: "লাইভ মিউজিক, সঞ্চালক ও শিল্পী" },
  { value: "LOGISTICS", en: "Printing, Fabrication & Event Staffing", bn: "প্রিন্টিং, ফ্যাব্রিকেশন ও স্টাফিং" },
];

const SERVICE_AREA_OPTIONS = [
  "All Dhaka",
  "Banani & Gulshan",
  "Baridhara & Bashundhara R/A",
  "Uttara & Cantonment",
  "Dhanmondi & Mohammadpur",
  "Shahbagh & Bailey Road",
  "Purbachal & Narayanganj",
  "Cox's Bazar",
  "Sundarbans, Khulna",
];

interface VendorSubmitSuccess {
  id: string;
  businessName: string;
  category: string;
  status?: string;
}

export default function VendorApplyPage() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(VENDOR_CATEGORIES[0].value);
  const [serviceAreas, setServiceAreas] = useState<string[]>(["All Dhaka"]);
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successData, setSuccessData] = useState<VendorSubmitSuccess | null>(null);

  const toggleArea = (area: string) => {
    setServiceAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
    );
    if (fieldErrors.serviceAreas) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.serviceAreas;
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setFieldErrors({});

    if (serviceAreas.length === 0) {
      setFieldErrors({
        serviceAreas: isEn
          ? "Please select at least one service area."
          : "অনুগ্রহ করে অন্তত একটি সেবার এলাকা নির্বাচন করুন।",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/vendors/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: businessName.trim(),
          contactName: contactName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          category,
          serviceAreas,
          portfolioUrl: portfolioUrl.trim() || undefined,
          notes: notes.trim() || undefined,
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
              ? "Please review the highlighted fields and try again."
              : "অনুগ্রহ করে চিহ্নিত তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।")
        );
        return;
      }

      setSuccessData({
        id: payload?.data?.id || "VND-PENDING",
        businessName: payload?.data?.businessName || businessName.trim(),
        category: payload?.data?.category || category,
        status: payload?.data?.status || "PENDING",
      });
    } catch {
      setErrorBanner(
        isEn
          ? "Network error while submitting your application. Please try again."
          : "নেটওয়ার্ক ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setBusinessName("");
    setContactName("");
    setPhone("");
    setEmail("");
    setCategory(VENDOR_CATEGORIES[0].value);
    setServiceAreas(["All Dhaka"]);
    setPortfolioUrl("");
    setNotes("");
    setErrorBanner(null);
    setFieldErrors({});
    setSuccessData(null);
  };

  const inputClass =
    "w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 text-sm text-[#27221A] placeholder:text-[#27221A]/40 focus:border-[#27221A] focus:outline-none";

  return (
    <div className="bg-[#FCF6EC] text-[#27221A] py-12 md:py-20">
      <div className="section-container max-w-6xl">
        <div className="grid lg:grid-cols-12 border border-[#27221A]/20">
          {/* Left Editorial Partner Pitch Panel */}
          <div className="lg:col-span-5 bg-[#27221A] text-[#FCF6EC] flex flex-col justify-between">
            <div className="relative h-56 w-full overflow-hidden">
              <img
                src="/ontor-events/catering-feast.jpg"
                alt="Bangladeshi royal wedding feast and event partner craftsmanship"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#27221A] via-[#27221A]/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <span className="inline-flex items-center gap-2 bg-[#D2942D] px-2.5 py-1 ontor-h6 text-[#27221A]">
                  <Briefcase className="h-3 w-3" />
                  {isEn ? "PARTNER NETWORK" : "পার্টনার নেটওয়ার্ক"}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
              <div className="space-y-4">
                <h1 className="ontor-h2 text-[#FCF6EC]">
                  {isEn
                    ? "Partner with Ontor Event Management"
                    : "অন্তর ইভেন্ট ম্যানেজমেন্টের ভেন্ডর পার্টনার হন"}
                </h1>
                <p className="ontor-p-sm text-[#FCF6EC]/75 leading-relaxed">
                  {isEn
                    ? "Join our vetted network of caterers, floral studios, AV engineers, photographers, venues, and fleet providers serving weddings, corporate summits, and destination events across Bangladesh."
                    : "ঢাকা, কক্সবাজার ও সুন্দরবনে বিয়ে, কর্পোরেট ইভেন্ট ও ডেস্টিনেশন আয়োজনের জন্য আমাদের যাচাইকৃত ক্যাটারার, ডেকোরেশন, এভি, ফটোগ্রাফি ও ভেন্যু নেটওয়ার্কে যুক্ত হোন।"}
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-[#FCF6EC]/85 pt-2">
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#D2942D] shrink-0 mt-0.5" />
                    <span>
                      {isEn
                        ? "Qualified, pre-scoped event briefs with clear BDT budgets"
                        : "সুস্পষ্ট BDT বাজেটসহ যাচাইকৃত ইভেন্ট ব্রিফ"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Building2 className="h-4 w-4 text-[#D2942D] shrink-0 mt-0.5" />
                    <span>
                      {isEn
                        ? "Work across 48 vetted venues in Dhaka, Cox's Bazar & Sundarbans"
                        : "ঢাকা, কক্সবাজার ও সুন্দরবনের ৪৮টি তালিকাভুক্ত ভেন্যুতে কাজের সুযোগ"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#D2942D] shrink-0 mt-0.5" />
                    <span>
                      {isEn
                        ? "Dedicated Banani operations desk & transparent payment schedules"
                        : "বনানী অপারেশনস ডেস্ক ও স্বচ্ছ পেমেন্ট শিডিউল"}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="border-t border-[#FCF6EC]/15 pt-5 space-y-2 text-xs text-[#FCF6EC]/70">
                <p className="ontor-h6 text-[#D2942D]">
                  {isEn ? "ONBOARDING REVIEW PROCESS" : "যাচাইকরণ প্রক্রিয়া"}
                </p>
                <p>
                  {isEn
                    ? "Our Banani procurement team reviews applications within 3–5 business days. Shortlisted partners are invited for a brief portfolio and rate-card alignment call."
                    : "আমাদের বনানী প্রকিউরমেন্ট টিম ৩–৫ কর্মদিবসের মধ্যে আবেদন পর্যালোচনা করে। নির্বাচিত পার্টনারদের সাথে পোর্টফোলিও ও রেট-কার্ড নিয়ে যোগাযোগ করা হয়।"}
                </p>
                <p className="ontor-h6 text-[#FCF6EC]/55 pt-1">
                  {SITE_BRAND.email} · {SITE_BRAND.phone}
                </p>
              </div>
            </div>
          </div>

          {/* Right Application Form */}
          <div className="lg:col-span-7 bg-[#FCF6EC] p-6 sm:p-10">
            {successData ? (
              <div className="py-10 text-center space-y-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#27221A] bg-[#F3EDE2] text-[#D2942D]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block bg-[#27221A] px-3 py-1 font-mono text-xs font-bold text-[#FCF6EC]">
                    {isEn ? "APPLICATION ID: " : "আবেদন আইডি: "}
                    {successData.id}
                  </span>
                  <h2 className="ontor-h3 text-[#27221A] pt-2">
                    {isEn ? "Vendor Application Received" : "আপনার ভেন্ডর আবেদন গৃহীত হয়েছে"}
                  </h2>
                  <p className="ontor-p-sm text-[#27221A]/75 max-w-md mx-auto">
                    {isEn
                      ? `Thank you for applying with ${successData.businessName}. Our Banani vendor partnerships desk will review your portfolio and reach out within 3–5 business days.`
                      : `${successData.businessName}-এর পক্ষ থেকে আবেদনের জন্য ধন্যবাদ। আমাদের টিম ৩–৫ কর্মদিবসের মধ্যে আপনার সাথে যোগাযোগ করবে।`}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button type="button" onClick={resetForm} className="btn-outline-navy">
                    {isEn ? "SUBMIT ANOTHER APPLICATION" : "আরেকটি আবেদন করুন"}
                  </button>
                  <Link href="/" className="btn-gold">
                    {isEn ? "RETURN TO HOME" : "হোমে ফিরে যান"}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-[#27221A]/20 pb-5">
                  <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
                    {isEn ? "PARTNERSHIP APPLICATION" : "ভেন্ডর আবেদন"}
                  </span>
                  <h2 className="ontor-h3 text-[#27221A]">
                    {isEn ? "Vendor Partnership Form" : "ভেন্ডর পার্টনারশিপ আবেদন ফর্ম"}
                  </h2>
                  <p className="ontor-p-sm text-[#27221A]/70 mt-1">
                    {isEn
                      ? "Tell us about your business, service category, and coverage areas."
                      : "আপনার প্রতিষ্ঠান, সেবার ধরন এবং সেবার এলাকা সম্পর্কে তথ্য দিন।"}
                  </p>
                </div>

                {errorBanner && (
                  <div
                    role="alert"
                    className="border border-rose-700/40 bg-rose-50 px-4 py-3 text-xs text-rose-950 flex items-start gap-2"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorBanner}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "BUSINESS / TRADE NAME *" : "প্রতিষ্ঠানের নাম *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={isEn ? "e.g. Dhaka Royal Florals" : "যেমন: ঢাকা রয়্যাল ফ্লোরালস"}
                      className={inputClass}
                    />
                    {fieldErrors.businessName && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.businessName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "PRIMARY CONTACT PERSON *" : "যোগাযোগকারীর নাম *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={isEn ? "e.g. Mahmudul Hasan" : "যেমন: মাহমুদুল হাসান"}
                      className={inputClass}
                    />
                    {fieldErrors.contactName && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.contactName}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "BANGLADESH PHONE / WHATSAPP *" : "ফোন বা হোয়াটসঅ্যাপ (বাংলাদেশ) *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className={inputClass}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "BUSINESS EMAIL *" : "ইমেইল ঠিকানা *"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="partners@yourstudio.com"
                      className={inputClass}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "SERVICE CATEGORY *" : "সেবার ধরন *"}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={`${inputClass} bg-[#FCF6EC]`}
                    >
                      {VENDOR_CATEGORIES.map((item) => (
                        <option key={item.value} value={item.value}>
                          {isEn ? item.en : item.bn}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.category && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.category}</p>
                    )}
                  </div>

                  <div>
                    <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                      {isEn ? "PORTFOLIO / WEBSITE / FACEBOOK" : "পোর্টফোলিও বা ওয়েবসাইট লিংক"}
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://..."
                      className={inputClass}
                    />
                    {fieldErrors.portfolioUrl && (
                      <p className="mt-1 text-xs text-rose-700">{fieldErrors.portfolioUrl}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-2">
                    {isEn ? "SERVICE COVERAGE AREAS *" : "সেবার এলাকাসমূহ *"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_AREA_OPTIONS.map((area) => {
                      const active = serviceAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => toggleArea(area)}
                          className={`border px-3 py-1.5 ontor-h6 transition-colors cursor-pointer ${
                            active
                              ? "bg-[#27221A] text-[#FCF6EC] border-[#27221A]"
                              : "bg-[#F3EDE2] text-[#27221A] border-[#27221A]/20 hover:border-[#27221A]"
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.serviceAreas && (
                    <p className="mt-1 text-xs text-rose-700">{fieldErrors.serviceAreas}</p>
                  )}
                </div>

                <div>
                  <label className="block ontor-h6 text-[#27221A]/75 mb-1.5">
                    {isEn
                      ? "EXPERIENCE, CAPACITY & STARTING BDT RATES"
                      : "অভিজ্ঞতা, সক্ষমতা ও প্রাথমিক BDT রেট"}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? "Share team size, typical event capacity, notable past clients, or BDT pricing notes..."
                        : "আপনার টিমের আকার, পূর্ববর্তী কাজের অভিজ্ঞতা বা প্রাথমিক বাজেট সম্পর্কে লিখুন..."
                    }
                    className={inputClass}
                  />
                  {fieldErrors.notes && (
                    <p className="mt-1 text-xs text-rose-700">{fieldErrors.notes}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ontor-rect-btn ontor-rect-btn--solid-dark w-full disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting
                      ? isEn
                        ? "SUBMITTING APPLICATION..."
                        : "আবেদন পাঠানো হচ্ছে..."
                      : isEn
                        ? "SUBMIT VENDOR APPLICATION"
                        : "ভেন্ডর আবেদন জমা দিন"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
