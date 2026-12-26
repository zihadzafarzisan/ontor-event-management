"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, FileText, Scale } from "lucide-react";
import { SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

export default function TermsPage() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const sections = [
    {
      title: isEn ? "1. Scope & Non-Binding Enquiries" : "১. পরিধি ও বাধ্যতামূলক নয় এমন অনুসন্ধান",
      body: isEn
        ? [
            "Submitting an event plan via our Event Design Studio (#planner), Enquiry Modal, phone, WhatsApp, or email is 100% free and non-binding for both you and Ontor Event Management Bangladesh.",
            "Receiving an automated enquiry reference code (e.g., OEM-2026-NNNN) does not create a service contract, freeze pricing, or hold a third-party venue date.",
          ]
        : [
            "ইভেন্ট ডিজাইন স্টুডিও, ফর্ম, ফোন বা হোয়াটসঅ্যাপের মাধ্যমে পরিকল্পনা পাঠানো সম্পূর্ণ বিনামূল্যে এবং এটি কোনো বাধ্যতামূলক চুক্তি তৈরি করে না।",
            "স্বয়ংক্রিয় রেফারেন্স কোড (যেমন OEM-2026-NNNN) পাওয়া মানেই কোনো ভেন্যু বা তারিখ চূড়ান্তভাবে সংরক্ষিত হওয়া নয়।",
          ],
    },
    {
      title: isEn ? "2. Non-Reservation Venue Disclaimer" : "২. ভেন্যু পছন্দ সংক্রান্ত ঘোষণা",
      body: isEn
        ? [
            "Selecting a listed hotel, convention hall, club, Cox's Bazar beach resort, or Sundarbans vessel indicates preference only. All third-party venues operate under their own availability rules, peak-season surcharges (Nov–Mar), and deposit requirements.",
            "If you choose 'I have my own venue' (residence, rooftop, club, or office), you are responsible for venue access permissions, load-in/load-out slots, power capacity, and local society/municipal permissions.",
          ]
        : [
            "ভেন্যু তালিকা থেকে কোনো হোটেল, কনভেনশন হল, রিসোর্ট বা জাহাজ নির্বাচন করা কেবল আপনার পছন্দ প্রকাশ করে; চূড়ান্ত প্রাপ্যতা সংশ্লিষ্ট ভেন্যুর নিয়ম ও মৌসুমের ওপর নির্ভরশীল।",
            "'আমার নিজস্ব ভেন্যু আছে' নির্বাচন করলে ভেন্যুর প্রবেশাধিকার, বিদ্যুৎ সুবিধা এবং প্রয়োজনীয় অনুমতি নিশ্চিত করার দায়িত্ব ক্লায়েন্টের।",
          ],
    },
    {
      title: isEn ? "3. Itemised BDT Quotations & Validity" : "৩. বিস্তারিত BDT কোটেশন ও মেয়াদ",
      body: isEn
        ? [
            "All formal quotations are issued in Bangladeshi Taka (BDT / ৳) with transparent line items covering decor/stage, catering, AV, coordination, transport, accommodation, and applicable service charges or VAT.",
            "Quotations remain valid until the expiry date stated on the document (typically 7 calendar days, or 72 hours for peak-season / short-notice dates). Guest-count changes exceeding ±10% or scope additions require a revised quotation.",
          ]
        : [
            "সকল আনুষ্ঠানিক কোটেশন বাংলাদেশি টাকায় (BDT) ডেকোরেশন, ক্যাটারিং, এভি, সমন্বয় ও প্রযোজ্য চার্জসহ বিস্তারিতভাবে প্রদান করা হয়।",
            "প্রতিটি কোটেশনের নির্দিষ্ট মেয়াদ থাকে (সাধারণত ৭ দিন, পিক সিজনে ৭২ ঘণ্টা)। অতিথি সংখ্যা ±১০%-এর বেশি পরিবর্তিত হলে সংশোধিত কোটেশন প্রয়োজন হবে।",
          ],
    },
    {
      title: isEn ? "4. Booking Confirmation & Payments" : "৪. বুকিং নিশ্চিতকরণ ও পেমেন্ট",
      body: isEn
        ? [
            "A booking becomes binding only when you formally approve an active quotation (in /my or in writing) AND Ontor Event Management verifies receipt of the agreed advance payment via bank transfer or our Banani, Dhaka office.",
            "Final guest counts, dietary lists, and stage/menu sign-offs must be provided 7–10 days before the event date so our fabrication and culinary teams can prepare on schedule.",
          ]
        : [
            "সক্রিয় কোটেশন অনুমোদন এবং ব্যাংক ট্রান্সফার বা আমাদের বনানী অফিসে নির্ধারিত অগ্রিম পেমেন্ট যাচাই হওয়ার পরই বুকিং চূড়ান্ত হয়।",
            "সুষ্ঠু বাস্তবায়নের জন্য ইভেন্টের ৭–১০ দিন আগে চূড়ান্ত অতিথি সংখ্যা, খাবারের তালিকা ও ডিজাইন অনুমোদন দিতে হবে।",
          ],
    },
    {
      title: isEn ? "5. Liability, IP & Governing Law" : "৫. দায়বদ্ধতা, মেধাস্বত্ব ও প্রযোজ্য আইন",
      body: isEn
        ? [
            "Ontor Event Management's aggregate liability for any booked event is capped at the total service fees actually paid to us for that event (excluding disbursed third-party venue/vendor deposits). Hosts remain responsible for personal valuables and guest-caused venue damage.",
            "Custom stage mockups and design boards shared during consultation remain our intellectual property until contracted.",
            "These Terms are governed by the laws of the People's Republic of Bangladesh, with exclusive jurisdiction in the courts of Dhaka following a 15-business-day good-faith amicable resolution period.",
          ]
        : [
            "যেকোনো বুকড ইভেন্টের ক্ষেত্রে আমাদের সর্বোচ্চ দায়বদ্ধতা সেই ইভেন্টের জন্য আমাদের পরিশোধিত মোট সার্ভিস ফির মধ্যে সীমাবদ্ধ থাকবে। ব্যক্তিগত মূল্যবান সামগ্রীর দায়িত্ব হোস্ট ও অতিথিদের।",
            "আলোচনার সময় শেয়ার করা কাস্টম স্টেজ মকআপ ও ডিজাইন আমাদের মেধাস্বত্ব হিসেবে সংরক্ষিত।",
            "এই শর্তাবলি গণপ্রজাতন্ত্রী বাংলাদেশের প্রচলিত আইন দ্বারা পরিচালিত এবং যেকোনো বিরোধের ক্ষেত্রে ঢাকার আদালত চূড়ান্ত এখতিয়ারভুক্ত।",
          ],
    },
  ];

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      <section className="bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <div className="section-container max-w-4xl py-14 md:py-20 space-y-4">
          <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
            <Scale className="h-3.5 w-3.5" />
            {isEn ? "GOVERNING LAW: BANGLADESH · UPDATED DECEMBER 2026" : "প্রযোজ্য আইন: বাংলাদেশ · সর্বশেষ হালনাগাদ ডিসেম্বর ২০২৬"}
          </span>
          <h1 className="ontor-h1 text-[#FCF6EC]">
            {isEn ? "Terms and Conditions" : "শর্তাবলি (Terms & Conditions)"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
            {isEn
              ? "Please read these terms carefully before submitting an event enquiry, approving a BDT quotation, or using the Ontor Event Management Client Portal."
              : "অনুসন্ধান পাঠানোর, BDT কোটেশন অনুমোদনের বা ক্লায়েন্ট পোর্টাল ব্যবহারের আগে অনুগ্রহ করে নিচের শর্তাবলি মনোযোগ দিয়ে পড়ুন।"}
          </p>
        </div>
      </section>

      <div className="section-container max-w-4xl py-14 space-y-8">
        <div className="border border-[#D2942D]/60 bg-[#F3EDE2] text-[#27221A] p-5 flex items-start gap-3 text-sm font-medium">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-[#D2942D]" />
          <span>{UI_COPY.noticeBanner[locale]}</span>
        </div>

        <div className="border-t border-[#27221A]/20 divide-y divide-[#27221A]/20">
          {sections.map((section) => (
            <section key={section.title} className="py-8 space-y-3">
              <h2 className="ontor-h4 text-[#27221A] flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-[#D2942D] shrink-0" />
                {section.title}
              </h2>
              <div className="space-y-2.5 text-sm text-[#27221A]/80 leading-relaxed">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#27221A]/80 space-y-1">
            <p className="font-bold text-[#27221A]">{SITE_BRAND.legalName}</p>
            <p>
              {SITE_BRAND.address[locale]} · {SITE_BRAND.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/cancellation-policy" className="btn-outline-navy">
              {isEn ? "CANCELLATION POLICY" : "বাতিল ও রিফান্ড নীতি"}
            </Link>
            <Link href="/privacy-policy" className="btn-gold">
              {isEn ? "PRIVACY POLICY" : "গোপনীয়তা নীতি"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
