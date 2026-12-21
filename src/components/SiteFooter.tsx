"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { OCCASIONS, SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

export function SiteFooter() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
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
                  <Link href={`/services/${service.slug}`} className="hover:text-white transition-colors">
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
                {locale === "en" ? "Plan With Us" : "যোগাযোগ"}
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
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/90 mb-2">
                {locale === "en" ? "Event ideas by email" : "ইমেইলে ইভেন্ট আইডিয়া"}
              </p>
              {subscribed ? (
                <p className="rounded-lg bg-teal/30 border border-teal px-3 py-2 text-xs text-white">
                  {locale === "en"
                    ? "Thanks! Double opt-in confirmation will be enabled once mail is connected."
                    : "ধন্যবাদ! ইমেইল সেবা যুক্ত হলে নিশ্চিতকরণ পাঠানো হবে।"}
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-md bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                  />
                  <button type="submit" className="btn-gold w-full py-2 text-xs">
                    {locale === "en" ? "Subscribe" : "সাবস্ক্রাইব করুন"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {SITE_BRAND.name}.{" "}
            {locale === "en"
              ? "All rights reserved."
              : "সর্বস্বত্ব সংরক্ষিত।"}
          </p>
          <p className="text-center sm:text-right">
            {UI_COPY.noticeBanner[locale]}
          </p>
        </div>
      </div>
    </footer>
  );
}
