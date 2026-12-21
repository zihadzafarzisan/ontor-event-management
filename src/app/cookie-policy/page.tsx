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
      category: isEn ? "Strictly Necessary" : "অত্যাবশ্যকীয়",
      purpose: isEn
        ? "Remembers your chosen interface language (English or Bengali) across pages."
        : "আপনার নির্বাচিত ভাষা (ইংরেজি বা বাংলা) মনে রাখে।",
      retention: isEn ? "Until cleared by user" : "ব্যবহারকারী মুছে না দেওয়া পর্যন্ত",
    },
    {
      name: "ontor-cookie-choice",
      type: "localStorage",
      category: isEn ? "Strictly Necessary" : "অত্যাবশ্যকীয়",
      purpose: isEn
        ? "Stores your analytics consent decision ('accepted' or 'declined')."
        : "আপনার কুকি সম্মতির পছন্দ ('accepted' বা 'declined') সংরক্ষণ করে।",
      retention: isEn ? "Until updated or cleared" : "পরিবর্তন বা মুছে না দেওয়া পর্যন্ত",
    },
    {
      name: "ontor_session",
      type: "HttpOnly Cookie",
      category: isEn ? "Strictly Necessary (Auth)" : "অত্যাবশ্যকীয় (লগইন)",
      purpose: isEn
        ? "Signed JWT session cookie keeping you securely logged into /my Client Portal and /admin Staff Console."
        : "ক্লায়েন্ট পোর্টাল (/my) ও স্টাফ কনসোলে (/admin) নিরাপদ লগইন সেশন বজায় রাখে।",
      retention: isEn ? "Up to 7 days" : "সর্বোচ্চ ৭ দিন",
    },
    {
      name: "ontor_locale",
      type: "HTTP Cookie",
      category: isEn ? "Strictly Necessary" : "অত্যাবশ্যকীয়",
      purpose: isEn
        ? "Syncs ?lang=en / ?lang=bn server-rendered language selection."
        : "?lang=en বা ?lang=bn সার্ভার ভাষা পছন্দ সংরক্ষণ করে।",
      retention: isEn ? "Session / 1 year" : "সেশন / ১ বছর",
    },
  ];

  return (
    <div className="bg-ivory py-14 md:py-20">
      <div className="section-container max-w-4xl space-y-8">
        <div className="rounded-2xl bg-navy text-white p-8 md:p-10 space-y-4 shadow-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
            <Cookie className="h-3.5 w-3.5" />
            {isEn ? "Browser Storage Transparency · Updated December 2026" : "ব্রাউজার স্টোরেজ নীতি · সর্বশেষ হালনাগাদ ডিসেম্বর ২০২৬"}
          </div>
          <h1 className="heading-lg font-bold text-white">
            {isEn ? "Cookie & Browser Storage Policy" : "কুকি ও ব্রাউজার স্টোরেজ নীতি"}
          </h1>
          <p className="text-sm md:text-base text-white/80 leading-relaxed max-w-2xl">
            {isEn
              ? "Ontor Event Management uses minimal, privacy-respecting cookies and browser storage. Optional analytics stay disabled unless you explicitly allow them."
              : "অন্তর ইভেন্ট ম্যানেজমেন্ট ন্যূনতম ও গোপনীয়তা-সম্মত কুকি ব্যবহার করে। আপনার স্পষ্ট অনুমতি ছাড়া কোনো ঐচ্ছিক অ্যানালিটিক্স চালু হয় না।"}
          </p>
        </div>

        {/* Interactive Consent Preference Card */}
        <section className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-navy flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-teal" />
              {isEn ? "Manage Your Cookie Preference" : "আপনার কুকি পছন্দ পরিবর্তন করুন"}
            </h2>
            <span className="rounded-full bg-ivory border border-card-border px-3 py-1 text-xs font-semibold text-navy">
              {isEn ? "Current status: " : "বর্তমান অবস্থা: "}
              {choice === "accepted"
                ? isEn
                  ? "Optional Analytics Allowed"
                  : "ঐচ্ছিক অ্যানালিটিক্স অনুমোদিত"
                : choice === "declined"
                ? isEn
                  ? "Essential Only"
                  : "শুধুমাত্র অত্যাবশ্যকীয়"
                : isEn
                ? "Not set (Essential Only)"
                : "নির্ধারিত নয় (শুধুমাত্র অত্যাবশ্যকীয়)"}
            </span>
          </div>
          <p className="text-sm text-navy/75">
            {isEn
              ? "Strictly necessary storage for language switching and /my authentication is always active. Choose whether to allow optional aggregate performance analytics:"
              : "ভাষা পরিবর্তন ও /my লগইনের জন্য অত্যাবশ্যকীয় স্টোরেজ সবসময় সক্রিয় থাকে। ঐচ্ছিক অ্যানালিটিক্সের জন্য নিচের যেকোনো একটি বেছে নিন:"}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => updateChoice("accepted")}
              className="btn-gold text-xs"
            >
              {isEn ? "Allow optional analytics" : "ঐচ্ছিক অ্যানালিটিক্স অনুমতি দিন"}
            </button>
            <button
              type="button"
              onClick={() => updateChoice("declined")}
              className="btn-outline-navy text-xs"
            >
              {isEn ? "Essential cookies only" : "শুধুমাত্র অত্যাবশ্যকীয় কুকি"}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal">
                <CheckCircle2 className="h-4 w-4" />
                {isEn ? "Preference saved!" : "পছন্দ সংরক্ষিত হয়েছে!"}
              </span>
            )}
          </div>
        </section>

        {/* Storage Inventory Table */}
        <section className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xs space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-navy">
            {isEn ? "Storage & Cookie Inventory" : "ব্যবহৃত কুকি ও স্টোরেজের তালিকা"}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-card-border bg-ivory/70 text-navy">
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Key / Cookie" : "নাম"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Type" : "ধরন"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Purpose" : "উদ্দেশ্য"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Retention" : "সময়কাল"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border text-navy/80">
                {storageItems.map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 px-3 font-mono text-xs font-semibold text-navy">
                      {row.name}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">{row.type}</td>
                    <td className="py-3 px-3">{row.purpose}</td>
                    <td className="py-3 px-3 whitespace-nowrap">{row.retention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="rounded-2xl border border-card-border bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-navy/80">
          <p>
            {isEn ? "Questions about browser storage? Email " : "কুকি সংক্রান্ত প্রশ্নে ইমেইল করুন: "}
            <a href={`mailto:${SITE_BRAND.email}`} className="font-semibold text-teal hover:underline">
              {SITE_BRAND.email}
            </a>
          </p>
          <Link href="/privacy-policy" className="btn-outline-navy text-xs shrink-0">
            {isEn ? "Read Privacy Policy" : "গোপনীয়তা নীতি পড়ুন"}
          </Link>
        </div>
      </div>
    </div>
  );
}
