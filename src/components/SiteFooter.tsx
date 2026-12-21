"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { OCCASIONS, SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function SiteFooter() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMessage, setSubscribedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setErrorMessage(null);
    setSubscribedMessage(null);

    try {
      const res = await fetch("/api/v1/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, locale }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        const detailMsg = payload?.error?.details?.[0]?.message;
        const msg =
          detailMsg ||
          payload?.error?.message ||
          (locale === "en"
            ? "Could not complete subscription. Please check your email and try again."
            : "সাবস্ক্রিপশন সম্পন্ন করা যায়নি। সঠিক ইমেইল দিয়ে আবার চেষ্টা করুন।");
        setErrorMessage(msg);
        return;
      }

      setSubscribedMessage(
        locale === "en"
          ? "You're subscribed! Seasonal event ideas and Dhaka venue highlights are on the way."
          : "সাবস্ক্রিপশন সফল হয়েছে! মৌসুমি ইভেন্ট আইডিয়া ও ভেন্যু আপডেট ইমেইলে পাঠানো হবে।"
      );
      setEmail("");
    } catch {
      setErrorMessage(
        locale === "en"
          ? "Network error while subscribing. Please try again in a moment."
          : "নেটওয়ার্ক ত্রুটি হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-navy text-white/85">
      <div className="section-container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-gold ring-1 ring-gold/40">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                {SITE_BRAND.name}
              </span>
            </Link>
            <p className="max-w-sm text-sm text-white/75 leading-relaxed">
              {locale === "en"
                ? "Full-service event planning across Dhaka, Cox's Bazar, and the Sundarbans. Design your event online and receive a free, itemised BDT quotation."
                : "ঢাকা, কক্সবাজার ও সুন্দরবনে পরিপূর্ণ ইভেন্ট ম্যানেজমেন্ট সেবা। অনলাইনে পরিকল্পনা করুন এবং বিনামূল্যে বিস্তারিত কোটেশন নিন।"}
            </p>
            <div className="space-y-2 text-sm text-white/80">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-1" />
                <span>{SITE_BRAND.address[locale]}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold shrink-0" />
                <a href={SITE_BRAND.phoneHref} className="hover:text-gold transition-colors">
                  {SITE_BRAND.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold shrink-0" />
                <a href={`mailto:${SITE_BRAND.email}`} className="hover:text-gold transition-colors">
                  {SITE_BRAND.email}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-gold shrink-0 mt-1" />
                <span>{SITE_BRAND.hours[locale]}</span>
              </p>
            </div>
          </div>

          {/* Events Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
              {UI_COPY.nav.events[locale]}
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              {OCCASIONS.slice(0, 7).map((item) => (
                <li key={item.id}>
                  <a href="/#planner" className="hover:text-white transition-colors">
                    {item.title[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
              {UI_COPY.nav.services[locale]}
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {service.shortTitle[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Actions & Newsletter */}
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
                {locale === "en" ? "Plan With Us" : "যোগাযোগ ও পোর্টাল"}
              </h3>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <button
                    type="button"
                    onClick={() => openEnquiry()}
                    className="hover:text-gold transition-colors cursor-pointer"
                  >
                    {locale === "en" ? "Send an enquiry" : "অনুসন্ধান পাঠান"}
                  </button>
                </li>
                <li>
                  <a
                    href={SITE_BRAND.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-white transition-colors">
                    {UI_COPY.nav.faq[locale]}
                  </Link>
                </li>
                <li>
                  <Link href="/my" className="hover:text-white transition-colors">
                    {UI_COPY.nav.myEvents[locale]}
                  </Link>
                </li>
                <li>
                  <Link href="/vendors/apply" className="hover:text-gold transition-colors">
                    {locale === "en" ? "Become a Vendor" : "ভেন্ডর হন"}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-white/65 hover:text-gold transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {locale === "en" ? "Staff Console" : "স্টাফ কনসোল"}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2">
                {locale === "en" ? "Event ideas by email" : "ইমেইলে ইভেন্ট আইডিয়া"}
              </p>
              {subscribedMessage ? (
                <div className="rounded-lg bg-teal/30 border border-teal px-3 py-2.5 text-xs text-white flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span>{subscribedMessage}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="you@example.com"
                    aria-label={locale === "en" ? "Email address" : "ইমেইল ঠিকানা"}
                    disabled={submitting}
                    className="w-full rounded-md bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none disabled:opacity-60"
                  />
                  {errorMessage && (
                    <p className="flex items-start gap-1.5 text-[11px] text-amber-200">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full py-2 text-xs disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        {locale === "en" ? "Subscribing..." : "সাবস্ক্রাইব হচ্ছে..."}
                      </>
                    ) : locale === "en" ? (
                      "Subscribe"
                    ) : (
                      "সাবস্ক্রাইব করুন"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Legal & Compliance Links Strip */}
        <div className="mt-10 border-t border-white/15 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-white/70">
          <nav aria-label="Legal navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-gold transition-colors">
              {locale === "en" ? "Privacy Policy" : "গোপনীয়তা নীতি"}
            </Link>
            <Link href="/terms" className="hover:text-gold transition-colors">
              {locale === "en" ? "Terms & Conditions" : "শর্তাবলি"}
            </Link>
            <Link href="/cookie-policy" className="hover:text-gold transition-colors">
              {locale === "en" ? "Cookie Policy" : "কুকি নীতি"}
            </Link>
            <Link href="/cancellation-policy" className="hover:text-gold transition-colors">
              {locale === "en" ? "Cancellation & Refund Policy" : "বাতিল ও রিফান্ড নীতি"}
            </Link>
          </nav>
          <p className="text-white/55">
            © {new Date().getFullYear()} {SITE_BRAND.name}.{" "}
            {locale === "en" ? "All rights reserved." : "সর্বস্বত্ব সংরক্ষিত।"}
          </p>
        </div>

        <p className="mt-3 text-[11px] text-white/55">
          {UI_COPY.noticeBanner[locale]}
        </p>
      </div>
    </footer>
  );
}
