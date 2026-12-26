"use client";

import React from "react";
import Link from "next/link";
import { Lock, Mail, MapPin, Shield } from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

export default function PrivacyPolicyPage() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const sections = [
    {
      title: isEn ? "1. Information We Collect" : "১. আমরা যেসব তথ্য সংগ্রহ করি",
      items: isEn
        ? [
            "Customer Enquiry Data: Your name, phone/WhatsApp number, email, event type, tentative date, guest count, venue preference, budget (BDT), and event notes submitted via our Event Design Studio or Enquiry Modal.",
            "Client Portal (/my) Accounts: Full name, email address, securely hashed password (never stored in plaintext), preferred language (EN/BN), and session cookies.",
            "Guest & RSVP Lists: Guest names, contact details, RSVP status, table numbers, and dietary notes entered by confirmed hosts inside the Client Portal.",
            "Booking, Payment & Vendor Records: Approved quotation snapshots, offline bank transfer / Banani office receipt references, corporate invoicing details, and vendor partnership applications.",
            "Newsletter Preferences: Email address and locale when you subscribe for seasonal event ideas.",
          ]
        : [
            "অনুসন্ধানের তথ্য: ইভেন্ট ডিজাইন স্টুডিও বা ফর্মের মাধ্যমে দেওয়া আপনার নাম, ফোন/হোয়াটসঅ্যাপ, ইমেইল, ইভেন্টের ধরন, তারিখ, অতিথি সংখ্যা, ভেন্যু পছন্দ ও বাজেট (BDT)।",
            "ক্লায়েন্ট পোর্টাল (/my) অ্যাকাউন্ট: নাম, ইমেইল, নিরাপদে এনক্রিপ্টেড পাসওয়ার্ড, পছন্দের ভাষা (ইংরেজি/বাংলা) এবং সেশন কুকি।",
            "অতিথি ও RSVP তালিকা: নিশ্চিত বুকিংয়ের হোস্ট কর্তৃক পোর্টালে যুক্ত অতিথির নাম, ফোন, টেবিল নম্বর এবং খাবারের বিশেষ নোট।",
            "বুকিং, পেমেন্ট ও ভেন্ডর তথ্য: অনুমোদিত কোটেশন, ব্যাংক ট্রান্সফার বা বনানী অফিসের রসিদ রেফারেন্স এবং ভেন্ডর পার্টনারশিপ আবেদন।",
            "নিউজলেটার পছন্দ: মৌসুমি ইভেন্ট আইডিয়া পাওয়ার জন্য সাবস্ক্রাইব করা ইমেইল ঠিকানা।",
          ],
    },
    {
      title: isEn ? "2. How We Use & Protect Your Data" : "২. তথ্যের ব্যবহার ও সুরক্ষা",
      items: isEn
        ? [
            "Prepare free, itemised BDT quotations, verify venue feasibility across Dhaka, Cox's Bazar, and the Sundarbans, and coordinate booked events.",
            "We never sell, rent, or market to your event guests' contact information. Guest lists are processed strictly for seating, catering dietary counts, and check-in hospitality.",
            "All connections are encrypted over HTTPS/TLS. Passwords use strong slow hashing (bcrypt), sessions use HttpOnly SameSite=Lax cookies, and role-based access control (RBAC) isolates every client's records.",
          ]
        : [
            "বিনামূল্যে বিস্তারিত BDT কোটেশন তৈরি, ভেন্যুর প্রাপ্যতা যাচাই এবং নিশ্চিত ইভেন্ট পরিচালনা করতে আপনার তথ্য ব্যবহৃত হয়।",
            "আমরা কখনোই আপনার বা আপনার অতিথিদের ব্যক্তিগত তথ্য বিক্রি বা মার্কেটিংয়ের জন্য তৃতীয় পক্ষকে দিই না।",
            "সব ডেটা HTTPS এনক্রিপশনে সুরক্ষিত, পাসওয়ার্ড bcrypt-এ হ্যাশ করা হয় এবং প্রতিটি ক্লায়েন্টের তথ্য রোল-ভিত্তিক অ্যাক্সেস কন্ট্রোলের (RBAC) মাধ্যমে আলাদা রাখা হয়।",
          ],
    },
    {
      title: isEn ? "3. Sharing & Retention Schedule" : "৩. তথ্য শেয়ারিং ও সংরক্ষণ সময়কাল",
      items: isEn
        ? [
            "Event Delivery Partners: Shared strictly on a need-to-know basis with hotels, convention halls, caterers, decor teams, or transport fleets solely to check availability or deliver your approved event.",
            "Unconverted Enquiries: Retained up to 18 months from last interaction, then purged or anonymized.",
            "Guest & RSVP Lists: Automatically purged 90 days after event completion unless exported or deleted earlier by the host.",
            "Confirmed Booking & Financial Records: Retained for 6 years in accordance with Bangladesh commercial and tax regulations.",
          ]
        : [
            "ইভেন্ট পার্টনার: শুধুমাত্র আপনার অনুমোদিত ইভেন্ট বাস্তবায়ন বা প্রাপ্যতা যাচাইয়ের জন্য হোটেল, কনভেনশন হল, ক্যাটারার বা পরিবহন পার্টনারের সাথে প্রয়োজনীয় তথ্য শেয়ার করা হয়।",
            "অনিশ্চিত অনুসন্ধান: সর্বশেষ যোগাযোগ থেকে ১৮ মাস পর্যন্ত সংরক্ষণ করা হয়।",
            "অতিথি ও RSVP তালিকা: ইভেন্ট শেষ হওয়ার ৯০ দিন পর স্থায়ীভাবে মুছে ফেলা হয়।",
            "বুকিং ও আর্থিক রেকর্ড: বাংলাদেশের বাণিজ্যিক ও কর বিধিমালা অনুযায়ী ৬ বছর সংরক্ষণ করা হয়।",
          ],
    },
    {
      title: isEn ? "4. Your Privacy Rights" : "৪. আপনার গোপনীয়তার অধিকার",
      items: isEn
        ? [
            "Request access, correction, or permanent deletion of your enquiry, guest entry, vendor application, or Client Portal account at any time.",
            "Unsubscribe from marketing emails at any time, or manage browser storage preferences under our Cookie Policy.",
            "We acknowledge privacy requests within 3 business days and fulfill substantive requests within 15 business days (BST).",
          ]
        : [
            "যেকোনো সময় আপনার ব্যক্তিগত তথ্য দেখতে, সংশোধন করতে বা মুছে ফেলার অনুরোধ করতে পারেন।",
            "যেকোনো সময় নিউজলেটার থেকে আনসাবস্ক্রাইব করতে এবং কুকি নীতি অনুযায়ী ব্রাউজার স্টোরেজ নিয়ন্ত্রণ করতে পারবেন।",
            "গোপনীয়তা সংক্রান্ত অনুরোধ আমরা ৩ কর্মদিবসের মধ্যে গ্রহণ করি এবং ১৫ কর্মদিবসের মধ্যে নিষ্পত্তি করি।",
          ],
    },
  ];

  return (
    <div className="bg-[#FCF6EC] text-[#27221A]">
      <section className="bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <div className="section-container max-w-4xl py-14 md:py-20 space-y-4">
          <span className="inline-flex items-center gap-2 border border-[#D2942D]/50 px-3 py-1 ontor-h6 text-[#D2942D]">
            <Shield className="h-3.5 w-3.5" />
            {isEn ? "LEGAL & COMPLIANCE · UPDATED DECEMBER 2026" : "আইন ও নীতিমালা · সর্বশেষ হালনাগাদ ডিসেম্বর ২০২৬"}
          </span>
          <h1 className="ontor-h1 text-[#FCF6EC]">
            {isEn ? "Privacy Policy" : "গোপনীয়তা নীতি (Privacy Policy)"}
          </h1>
          <p className="ontor-p text-[#FCF6EC]/80 max-w-2xl">
            {isEn
              ? "How Ontor Event Management Bangladesh collects, uses, safeguards, and retains personal data across our website, Event Design Studio, Client Portal, and Vendor Portal."
              : "অন্তর ইভেন্ট ম্যানেজমেন্ট বাংলাদেশ কীভাবে আমাদের ওয়েবসাইট, ইভেন্ট ডিজাইন স্টুডিও, ক্লায়েন্ট পোর্টাল ও ভেন্ডর পোর্টালে আপনার ব্যক্তিগত তথ্য সংগ্রহ ও সুরক্ষিত রাখে।"}
          </p>
        </div>
      </section>

      <div className="section-container max-w-4xl py-14 space-y-8">
        <div className="border-t border-[#27221A]/20 divide-y divide-[#27221A]/20">
          {sections.map((section) => (
            <section key={section.title} className="py-8 space-y-4">
              <h2 className="ontor-h4 text-[#27221A] flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-[#D2942D] shrink-0" />
                {section.title}
              </h2>
              <ul className="space-y-2.5 text-sm text-[#27221A]/80 leading-relaxed list-disc pl-5">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="ontor-h5 text-[#27221A]">
              {isEn ? "PRIVACY DESK CONTACT" : "গোপনীয়তা ডেস্ক যোগাযোগ"}
            </h3>
            <p className="text-xs sm:text-sm text-[#27221A]/80 flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#D2942D] shrink-0" />
              <a href={`mailto:${SITE_BRAND.email}`} className="font-semibold text-[#27221A] hover:text-[#D2942D]">
                {SITE_BRAND.email}
              </a>
            </p>
            <p className="text-xs sm:text-sm text-[#27221A]/80 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#D2942D] shrink-0" />
              <span>{SITE_BRAND.address[locale]}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/cookie-policy" className="btn-outline-navy">
              {isEn ? "COOKIE POLICY" : "কুকি নীতি"}
            </Link>
            <Link href="/terms" className="btn-gold">
              {isEn ? "TERMS & CONDITIONS" : "শর্তাবলি"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
