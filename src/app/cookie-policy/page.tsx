"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Cookie, SlidersHorizontal } from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

export default function CookiePolicyPage() {
  const { locale } = useLocale();
  const isEn = locale === "en";
  const [choice, setChoice] = useState<"accepted" | "declined" | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("ontor-cookie-choice");
      if (stored === "accepted" || stored === "declined") {
        setChoice(stored);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  const updateChoice = (next: "accepted" | "declined") => {
    try {
      window.localStorage.setItem("ontor-cookie-choice", next);
    } catch {
      // Ignore storage access errors
    }
    setChoice(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const storageItems = [
    {
      name: "ontor-locale",
      type: "localStorage",
      purpose: isEn
        ? "Remembers your chosen interface language (English or Bengali) across pages."
        : "আপনার নির্বাচিত ভাষা (ইংরেজি বা বাংলা) মনে রাখে।",
      retention: isEn ? "Until cleared by user" : "ব্যবহারকারী মুছে না দেওয়া পর্যন্ত",
    },
    {
      name: "ontor-cookie-choice",
      type: "localStorage",
      purpose: isEn
        ? "Stores your analytics consent decision ('accepted' or 'declined')."
        : "আপনার কুকি সম্মতির পছন্দ ('accepted' বা 'declined') সংরক্ষণ করে।",
      retention: isEn ? "Until updated or cleared" : "পরিবর্তন বা মুছে না দেওয়া পর্যন্ত",
    },
    {
      name: "ontor_session",
      type: "HttpOnly Cookie",
      purpose: isEn
        ? "Signed JWT session cookie keeping you securely logged into /my Client Portal and /admin Staff Console."
        : "ক্লায়েন্ট পোর্টাল (/my) ও স্টাফ কনসোলে (/admin) নিরাপদ লগইন সেশন বজায় রাখে।",
      retention: isEn ? "Up to 7 days" : "সর্বোচ্চ ৭ দিন",
    },
    {
      name: "ontor_locale",
      type: "HTTP Cookie",
      purpose: isEn
        ? "Syncs ?lang=en / ?lang=bn server-rendered language selection."
        : "?lang=en বা ?lang=bn সার্ভার ভাষা পছন্দ সংরক্ষণ করে।",
      retention: isEn ? "Session / 1 year" : "সেশন / ১ বছর",
    },
  ];

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      <section className="bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <div className="section-container max-w-4xl py-14 md:py-20 space-y-4">
          <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
            <Cookie className="h-3.5 w-3.5" />
            {isEn ? "BROWSER STORAGE TRANSPARENCY · UPDATED DECEMBER 2026" : "ব্রাউজার স্টোরেজ নীতি · সর্বশেষ হালনাগাদ ডিসেম্বর ২০২৬"}
          </span>
          <h1 className="ontor-h1 text-[#FCF6EC]">
            {isEn ? "Cookie & Browser Storage Policy" : "কুকি ও ব্রাউজার স্টোরেজ নীতি"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
            {isEn
              ? "Ontor Event Management uses minimal, privacy-respecting cookies and browser storage. Optional analytics stay disabled unless you explicitly allow them."
              : "অন্তর ইভেন্ট ম্যানেজমেন্ট ন্যূনতম ও গোপনীয়তা-সম্মত কুকি ব্যবহার করে। আপনার স্পষ্ট অনুমতি ছাড়া কোনো ঐচ্ছিক অ্যানালিটিক্স চালু হয় না।"}
          </p>
        </div>
      </section>

      <div className="section-container max-w-4xl py-14 space-y-10">
        {/* Interactive Consent Preference Card */}
        <section className="border border-[#27221A]/25 bg-[#F3EDE2] p-6 md:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="ontor-h4 text-[#27221A] flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#D2942D]" />
              {isEn ? "Manage Your Cookie Preference" : "আপনার কুকি পছন্দ পরিবর্তন করুন"}
            </h2>
            <span className="bg-[#27221A] text-[#FCF6EC] px-3 py-1 ontor-h6">
              {isEn ? "STATUS: " : "অবস্থা: "}
              {choice === "accepted"
                ? isEn
                  ? "OPTIONAL ANALYTICS ALLOWED"
                  : "ঐচ্ছিক অ্যানালিটিক্স অনুমোদিত"
                : choice === "declined"
                ? isEn
                  ? "ESSENTIAL ONLY"
                  : "শুধুমাত্র অত্যাবশ্যকীয়"
                : isEn
                ? "NOT SET (ESSENTIAL ONLY)"
                : "নির্ধারিত নয়"}
            </span>
          </div>
          <p className="text-sm text-[#27221A]/80">
            {isEn
              ? "Strictly necessary storage for language switching and /my authentication is always active. Choose whether to allow optional aggregate performance analytics:"
              : "ভাষা পরিবর্তন ও /my লগইনের জন্য অত্যাবশ্যকীয় স্টোরেজ সবসময় সক্রিয় থাকে। ঐচ্ছিক অ্যানালিটিক্সের জন্য নিচের যেকোনো একটি বেছে নিন:"}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => updateChoice("accepted")}
              className="btn-gold"
            >
              {isEn ? "ALLOW OPTIONAL ANALYTICS" : "ঐচ্ছিক অ্যানালিটিক্স অনুমতি দিন"}
            </button>
            <button
              type="button"
              onClick={() => updateChoice("declined")}
              className="btn-outline-navy"
            >
              {isEn ? "ESSENTIAL COOKIES ONLY" : "শুধুমাত্র অত্যাবশ্যকীয় কুকি"}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 ontor-h6 text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                {isEn ? "PREFERENCE SAVED" : "পছন্দ সংরক্ষিত হয়েছে"}
              </span>
            )}
          </div>
        </section>

        {/* Storage Inventory Table */}
        <section className="space-y-4">
          <h2 className="ontor-h3 text-[#27221A]">
            {isEn ? "Storage & Cookie Inventory" : "ব্যবহৃত কুকি ও স্টোরেজের তালিকা"}
          </h2>
          <div className="overflow-x-auto border border-[#27221A]/20">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#27221A]/20 bg-[#F3EDE2] ontor-h6 text-[#27221A]/70">
                  <th className="py-3.5 px-4">{isEn ? "KEY / COOKIE" : "নাম"}</th>
                  <th className="py-3.5 px-4">{isEn ? "TYPE" : "ধরন"}</th>
                  <th className="py-3.5 px-4">{isEn ? "PURPOSE" : "উদ্দেশ্য"}</th>
                  <th className="py-3.5 px-4">{isEn ? "RETENTION" : "সময়কাল"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27221A]/15 text-[#27221A]/85">
                {storageItems.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#27221A]">
                      {row.name}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{row.type}</td>
                    <td className="py-3.5 px-4">{row.purpose}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{row.retention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#27221A]/80">
          <p>
            {isEn ? "Questions about browser storage? Email " : "কুকি সংক্রান্ত প্রশ্নে ইমেইল করুন: "}
            <a href={`mailto:${SITE_BRAND.email}`} className="font-semibold text-[#27221A] underline hover:text-[#D2942D]">
              {SITE_BRAND.email}
            </a>
          </p>
          <Link href="/privacy-policy" className="btn-outline-navy shrink-0">
            {isEn ? "READ PRIVACY POLICY" : "গোপনীয়তা নীতি পড়ুন"}
          </Link>
        </div>
      </div>
    </div>
  );
}
