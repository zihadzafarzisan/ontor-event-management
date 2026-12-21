"use client";

import React from "react";
import Link from "next/link";
import { CalendarClock, CloudLightning, RefreshCw, ShieldAlert } from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

export default function CancellationPolicyPage() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const tiers = [
    {
      window: isEn ? "30+ calendar days before event" : "ইভেন্টের ৩০+ দিন আগে",
      refund: isEn
        ? "75% refund of paid Ontor service advance (or 100% credit toward one rescheduled date within 6 months)"
        : "অন্তর সার্ভিস অগ্রিমের ৭৫% রিফান্ড (অথবা ৬ মাসের মধ্যে পুনর্নির্ধারণে ১০০% ক্রেডিট)",
      retained: "25%",
    },
    {
      window: isEn ? "15 to 29 calendar days before event" : "ইভেন্টের ১৫ থেকে ২৯ দিন আগে",
      refund: isEn
        ? "50% refund of paid Ontor service fees (minus any custom fabrication materials already purchased)"
        : "অন্তর সার্ভিস ফির ৫০% রিফান্ড (ইতিমধ্যে কেনা কাস্টম উপকরণ বাদে)",
      retained: "50%",
    },
    {
      window: isEn ? "7 to 14 calendar days before event" : "ইভেন্টের ৭ থেকে ১৪ দিন আগে",
      refund: isEn
        ? "20% refund of paid Ontor service fees"
        : "অন্তর সার্ভিস ফির ২০% রিফান্ড",
      retained: "80%",
    },
    {
      window: isEn ? "Less than 7 calendar days or No-Show" : "৭ দিনের কম বা অনুপস্থিতি",
      refund: isEn ? "0% refund (Non-refundable)" : "০% রিফান্ড (অফেরতযোগ্য)",
      retained: "100%",
    },
  ];

  return (
    <div className="bg-ivory py-14 md:py-20">
      <div className="section-container max-w-4xl space-y-8">
        <div className="rounded-2xl bg-navy text-white p-8 md:p-10 space-y-4 shadow-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
            <CalendarClock className="h-3.5 w-3.5" />
            {isEn ? "30-Day Standard Notice Policy · Updated December 2026" : "৩০ দিনের নোটিশ নীতি · সর্বশেষ হালনাগাদ ডিসেম্বর ২০২৬"}
          </div>
          <h1 className="heading-lg font-bold text-white">
            {isEn
              ? "Cancellation, Rescheduling & Refund Policy"
              : "বাতিল, তারিখ পরিবর্তন ও রিফান্ড নীতি"}
          </h1>
          <p className="text-sm md:text-base text-white/80 leading-relaxed max-w-2xl">
            {isEn
              ? "Clear, transparent cancellation tiers, complimentary rescheduling rules, third-party venue deposit rules, and Force Majeure protections for events across Bangladesh."
              : "স্বচ্ছ বাতিলকরণ স্তর, তারিখ পরিবর্তনের নিয়ম, তৃতীয় পক্ষের ভেন্যু ডিপোজিট এবং অপ্রত্যাশিত প্রাকৃতিক দুর্যোগ (Force Majeure) সংক্রান্ত নীতিমালা।"}
          </p>
        </div>

        {/* Standard Tiers Table */}
        <section className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xs space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-navy">
            {isEn ? "1. Client-Initiated Cancellation Tiers" : "১. ক্লায়েন্ট কর্তৃক বুকিং বাতিলের স্তরসমূহ"}
          </h2>
          <p className="text-sm text-navy/75">
            {isEn
              ? "All cancellation requests must be submitted in writing via your /my Client Portal or by email to contact@ontorevents.com. Refund percentages apply to Ontor Event Management service fees after deducting non-recoverable third-party venue/vendor deposits."
              : "বুকিং বাতিলের অনুরোধ লিখিতভাবে /my ক্লায়েন্ট পোর্টাল বা contact@ontorevents.com-এ পাঠাতে হবে। তৃতীয় পক্ষের অফেরতযোগ্য ভেন্যু বা ভেন্ডর ডিপোজিট বাদ দিয়ে নিচের হারে রিফান্ড প্রযোজ্য হবে।"}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-card-border bg-ivory/70 text-navy">
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Notice Window" : "নোটিশের সময়"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isEn ? "Refund / Credit" : "রিফান্ড / ক্রেডিট"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Retained" : "কর্তন"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border text-navy/80">
                {tiers.map((tier) => (
                  <tr key={tier.window}>
                    <td className="py-3 px-3 font-semibold text-navy">{tier.window}</td>
                    <td className="py-3 px-3">{tier.refund}</td>
                    <td className="py-3 px-3 text-right font-semibold text-navy">{tier.retained}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Rescheduling & Pass-through */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-card-border bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base md:text-lg font-bold text-navy flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-teal shrink-0" />
              {isEn ? "2. Rescheduling & Date Changes" : "২. তারিখ পরিবর্তন (Rescheduling)"}
            </h2>
            <ul className="space-y-2 text-sm text-navy/80 list-disc pl-5">
              <li>
                {isEn
                  ? "30+ days notice: One (1) complimentary date change within 6 months (no Ontor admin fee), subject to venue/vendor availability and seasonal rate differences."
                  : "৩০+ দিন আগে জানালে ৬ মাসের মধ্যে ১ বার বিনামূল্যে তারিখ পরিবর্তন করা যাবে (ভেন্যু প্রাপ্যতা ও মৌসুমি ভাড়ার পার্থক্য সাপেক্ষে)।"}
              </li>
              <li>
                {isEn
                  ? "15–29 days notice: Permitted with a 10% re-coordination fee plus any third-party transfer charges."
                  : "১৫–২৯ দিন আগে জানালে ১০% পুনঃসমন্বয় চার্জ এবং তৃতীয় পক্ষের চার্জ প্রযোজ্য।"}
              </li>
              <li>
                {isEn
                  ? "Under 15 days: Evaluated case-by-case in writing depending on perishable and crew commitments."
                  : "১৫ দিনের কম সময়ে হলে ভেন্যু, ক্যাটারিং ও টিমের প্রতিশ্রুতি বিবেচনায় সিদ্ধান্ত নেওয়া হবে।"}
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-card-border bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base md:text-lg font-bold text-navy flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-teal shrink-0" />
              {isEn ? "3. Third-Party Venue Deposits" : "৩. তৃতীয় পক্ষের ভেন্যু ডিপোজিট"}
            </h2>
            <p className="text-sm text-navy/80 leading-relaxed">
              {isEn
                ? "Deposits paid on your behalf to 5-star hotels, convention halls (ICCB, Sena Kunja, private clubs), Cox's Bazar beach resorts, or Sundarbans cruise vessels follow each partner's own cancellation terms. We actively advocate on your behalf to recover maximum refunds or date credits and provide itemised receipts for any non-recoverable deductions."
                : "৫-তারকা হোটেল, কনভেনশন হল (আইসিসিবি, সেনাকুঞ্জ, প্রাইভেট ক্লাব), কক্সবাজার রিসোর্ট বা সুন্দরবন জাহাজে পরিশোধিত ডিপোজিট সংশ্লিষ্ট প্রতিষ্ঠানের নিয়ম অনুযায়ী পরিচালিত হয়। আমরা সর্বোচ্চ ফেরত বা ক্রেডিট আদায়ে আপনার পক্ষে সহায়তা করি এবং প্রতিটি কর্তনের রসিদ প্রদান করি।"}
            </p>
          </section>
        </div>

        {/* Force Majeure & Refund Timeline */}
        <section className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xs space-y-3">
          <h2 className="text-lg md:text-xl font-bold text-navy flex items-center gap-2">
            <CloudLightning className="h-4 w-4 text-teal shrink-0" />
            {isEn ? "4. Force Majeure & Refund Processing" : "৪. প্রাকৃতিক দুর্যোগ (Force Majeure) ও রিফান্ড সময়কাল"}
          </h2>
          <p className="text-sm text-navy/80 leading-relaxed">
            {isEn
              ? "In qualifying Force Majeure events (such as BMD Cyclone Danger Signals affecting Cox's Bazar or the Sundarbans, severe flooding, government lockdowns, or official venue closures), we prioritize penalty-free postponement within 6–9 months applying 100% of Ontor service payments as credit. If postponement is impossible, all unspent Ontor service fees (less documented out-of-pocket costs) are refunded."
              : "ঘূর্ণিঝড়ের বিপদ সংকেত, ভয়াবহ বন্যা, সরকারি লকডাউন বা কর্তৃপক্ষের ভেন্যু বন্ধ ঘোষণার মতো অপ্রত্যাশিত পরিস্থিতিতে কোনো জরিমানা ছাড়াই ৬–৯ মাসের মধ্যে তারিখ পরিবর্তনের অগ্রাধিকার দেওয়া হয়। তারিখ পরিবর্তন অসম্ভব হলে অব্যবহৃত সার্ভিস ফি ফেরত দেওয়া হয়।"}
          </p>
          <p className="text-sm text-navy/80 leading-relaxed">
            {isEn
              ? "Approved Phase 1 refunds are processed within 7 to 14 business days via BEFTN/NPSB bank transfer or Account Payee Cheque in the booking holder's name only."
              : "অনুমোদিত রিফান্ড ৭ থেকে ১৪ কর্মদিবসের মধ্যে বুকিং হোল্ডারের নামে ব্যাংক ট্রান্সফার (BEFTN/NPSB) বা অ্যাকাউন্ট পেয়ি চেকের মাধ্যমে পরিশোধ করা হয়।"}
          </p>
        </section>

        <div className="rounded-2xl border border-card-border bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-navy/80">
          <p>
            {isEn ? "Need to modify or reschedule a booking? Use " : "বুকিং পরিবর্তন করতে ব্যবহার করুন: "}
            <Link href="/my" className="font-semibold text-teal hover:underline">
              /my
            </Link>{" "}
            {isEn ? "or email " : "অথবা ইমেইল করুন "}
            <a href={`mailto:${SITE_BRAND.email}`} className="font-semibold text-teal hover:underline">
              {SITE_BRAND.email}
            </a>
          </p>
          <Link href="/terms" className="btn-gold text-xs shrink-0">
            {isEn ? "Terms & Conditions" : "শর্তাবলি"}
          </Link>
        </div>
      </div>
    </div>
  );
}
