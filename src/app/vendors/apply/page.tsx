"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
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

  return (
    <div className="bg-ivory py-14 md:py-20">
      <div className="section-container max-w-5xl grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Partner Pitch Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-navy via-navy-light to-teal p-7 md:p-8 text-white shadow-lg space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
              <Briefcase className="h-3.5 w-3.5" />
              {isEn ? "Partner Network" : "পার্টনার নেটওয়ার্ক"}
            </span>
            <h1 className="heading-lg font-bold text-white">
              {isEn
                ? "Partner with Ontor Event Management"
                : "অন্তর ইভেন্ট ম্যানেজমেন্টের ভেন্ডর পার্টনার হন"}
            </h1>
            <p className="text-sm text-white/80 leading-relaxed">
              {isEn
                ? "Join our vetted network of caterers, floral studios, AV engineers, photographers, venues, and fleet providers serving weddings, corporate summits, and destination events across Bangladesh."
                : "ঢাকা, কক্সবাজার ও সুন্দরবনে বিয়ে, কর্পোরেট ইভেন্ট ও ডেস্টিনেশন আয়োজনের জন্য আমাদের যাচাইকৃত ক্যাটারার, ডেকোরেশন, এভি, ফটোগ্রাফি ও ভেন্যু নেটওয়ার্কে যুক্ত হোন।"}
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-white/85 pt-1">
              <li className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Qualified, pre-scoped event briefs with clear BDT budgets"
                    : "সুস্পষ্ট BDT বাজেটসহ যাচাইকৃত ইভেন্ট ব্রিফ"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Building2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Work across 48 vetted venues in Dhaka, Cox's Bazar & Sundarbans"
                    : "ঢাকা, কক্সবাজার ও সুন্দরবনের ৪৮টি তালিকাভুক্ত ভেন্যুতে কাজের সুযোগ"}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? "Dedicated Banani operations desk & transparent payment schedules"
                    : "বনানী অপারেশনস ডেস্ক ও স্বচ্ছ পেমেন্ট শিডিউল"}
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-card-border bg-white p-5 text-xs sm:text-sm text-navy/80 space-y-2">
            <p className="font-bold text-navy">
              {isEn ? "Onboarding Review Process" : "যাচাইকরণ প্রক্রিয়া"}
            </p>
            <p>
              {isEn
                ? "Our Banani procurement team reviews applications within 3–5 business days. Shortlisted partners are invited for a brief portfolio and rate-card alignment call."
                : "আমাদের বনানী প্রকিউরমেন্ট টিম ৩–৫ কর্মদিবসের মধ্যে আবেদন পর্যালোচনা করে। নির্বাচিত পার্টনারদের সাথে পোর্টফোলিও ও রেট-কার্ড নিয়ে যোগাযোগ করা হয়।"}
            </p>
            <p className="text-xs text-navy/60">
              {SITE_BRAND.email} · {SITE_BRAND.phone}
            </p>
          </div>
        </div>

        {/* Right Application Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl">
            {successData ? (
              <div className="py-8 text-center space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal/10 text-teal">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-ivory border border-card-border px-3 py-1 text-xs font-mono font-semibold text-navy">
                    {isEn ? "Application ID: " : "আবেদন আইডি: "}
                    {successData.id}
                  </span>
                  <h2 className="text-2xl font-bold text-navy">
                    {isEn ? "Vendor Application Received!" : "আপনার ভেন্ডর আবেদন গৃহীত হয়েছে!"}
                  </h2>
                  <p className="text-sm text-navy/75 max-w-md mx-auto leading-relaxed">
                    {isEn
                      ? `Thank you for applying with ${successData.businessName}. Our Banani vendor partnerships desk will review your portfolio and reach out within 3–5 business days.`
                      : `${successData.businessName}-এর পক্ষ থেকে আবেদনের জন্য ধন্যবাদ। আমাদের টিম ৩–৫ কর্মদিবসের মধ্যে আপনার সাথে যোগাযোগ করবে।`}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button type="button" onClick={resetForm} className="btn-outline-navy text-xs">
                    {isEn ? "Submit another application" : "আরেকটি আবেদন করুন"}
                  </button>
                  <Link href="/" className="btn-gold text-xs">
                    {isEn ? "Return to Home" : "হোমে ফিরে যান"}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-card-border pb-4">
                  <h2 className="text-xl font-bold text-navy">
                    {isEn ? "Vendor Partnership Application" : "ভেন্ডর পার্টনারশিপ আবেদন ফর্ম"}
                  </h2>
                  <p className="text-xs text-navy/65 mt-1">
                    {isEn
                      ? "Tell us about your business, service category, and coverage areas."
                      : "আপনার প্রতিষ্ঠান, সেবার ধরন এবং সেবার এলাকা সম্পর্কে তথ্য দিন।"}
                  </p>
                </div>

                {errorBanner && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800 flex items-start gap-2"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorBanner}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Business / Trade Name *" : "প্রতিষ্ঠানের নাম *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={isEn ? "e.g. Dhaka Royal Florals" : "যেমন: ঢাকা রয়্যাল ফ্লোরালস"}
                      className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                    {fieldErrors.businessName && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.businessName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Primary Contact Person *" : "যোগাযোগকারীর নাম *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={isEn ? "e.g. Mahmudul Hasan" : "যেমন: মাহমুদুল হাসান"}
                      className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                    {fieldErrors.contactName && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.contactName}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Bangladesh Phone / WhatsApp *" : "ফোন বা হোয়াটসঅ্যাপ (বাংলাদেশ) *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+8801712345678"
                      className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Business Email *" : "ইমেইল ঠিকানা *"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="partners@yourstudio.com"
                      className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Service Category *" : "সেবার ধরন *"}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-card-border bg-white px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    >
                      {VENDOR_CATEGORIES.map((item) => (
                        <option key={item.value} value={item.value}>
                          {isEn ? item.en : item.bn}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.category && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.category}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Portfolio / Website / Facebook Page" : "পোর্টফোলিও বা ওয়েবসাইট লিংক"}
                    </label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                    {fieldErrors.portfolioUrl && (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors.portfolioUrl}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-2">
                    {isEn ? "Service Coverage Areas *" : "সেবার এলাকাসমূহ *"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_AREA_OPTIONS.map((area) => {
                      const active = serviceAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => toggleArea(area)}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? "bg-navy text-white border-navy"
                              : "bg-ivory text-navy border-card-border hover:border-teal"
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.serviceAreas && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.serviceAreas}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    {isEn
                      ? "Experience, Capacity & Starting BDT Rates"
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
                    className="w-full rounded-lg border border-card-border px-3 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                  />
                  {fieldErrors.notes && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.notes}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold w-full py-3.5 text-sm md:text-base disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {isEn ? "Submitting application..." : "আবেদন পাঠানো হচ্ছে..."}
                    </>
                  ) : isEn ? (
                    "Submit Vendor Application"
                  ) : (
                    "ভেন্ডর আবেদন জমা দিন"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
