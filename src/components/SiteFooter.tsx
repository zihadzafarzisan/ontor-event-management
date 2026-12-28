"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { OCCASIONS, SERVICES, SITE_BRAND, UI_COPY } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

function ArrowUpIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 13.5V2.5M8 2.5L3.5 7M8 2.5L12.5 7"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMessage, setSubscribedMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const bottomStageRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (pathname?.startsWith("/fitosauna")) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (veilRef.current) veilRef.current.style.opacity = "0.42";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!bottomStageRef.current) return;

      if (veilRef.current) {
        gsap.fromTo(
          veilRef.current,
          { opacity: 0.86 },
          {
            opacity: 0.18,
            ease: "none",
            scrollTrigger: {
              trigger: bottomStageRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }

      if (imgRef.current) {
        gsap.fromTo(
          imgRef.current,
          { scale: 1.12, yPercent: -6 },
          {
            scale: 1.0,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: bottomStageRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    }, bottomStageRef);

    return () => ctx.revert();
  }, [pathname]);

  if (pathname?.startsWith("/fitosauna")) {
    return null;
  }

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

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#FCF6EC] text-[#27221A] border-t border-[#27221A]/15">
      {/* Tier 1: Upper Editorial Directory */}
      <div data-header="dark" className="px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-[29%_1fr] gap-10 pb-12 border-b border-[#27221A]/15">
          {/* Left Column: Statement + Live Newsletter Form */}
          <div className="flex flex-col justify-between gap-8 lg:border-r lg:border-[#27221A]/15 lg:pr-8">
            <div className="space-y-3">
              <p className="ontor-h6 text-[#D2942D]">
                {locale === "en" ? "ONTOR EVENT MANAGEMENT" : "অন্তর ইভেন্ট ম্যানেজমেন্ট"}
              </p>
              <h3 className="ontor-h3 text-[#27221A] max-w-[320px]">
                {locale === "en"
                  ? "Events across Bangladesh"
                  : "সারা দেশে আয়োজন"}
              </h3>
            </div>

            {/* Newsletter Subscription */}
            <div className="space-y-3 max-w-sm">
              <p className="ontor-h6 text-[#D2942D]">
                {locale === "en" ? "EVENT IDEAS BY EMAIL" : "ইমেইলে ইভেন্ট আইডিয়া"}
              </p>

              {subscribedMessage ? (
                <div className="border border-[#27221A]/25 bg-[#F3EDE2] px-3.5 py-3 text-xs text-[#27221A] flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#B37D23] shrink-0 mt-0.5" />
                  <span>{subscribedMessage}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="flex items-stretch border border-[#27221A]/25 p-1 bg-transparent">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={locale === "en" ? "YOUR EMAIL *" : "আপনার ইমেইল *"}
                      aria-label={locale === "en" ? "Email address" : "ইমেইল ঠিকানা"}
                      disabled={submitting}
                      className="ontor-h6 flex-1 min-w-0 bg-transparent px-2.5 py-2 text-[#27221A] placeholder:text-[#27221A]/45 focus:outline-none disabled:opacity-60 normal-case tracking-normal"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="ontor-h6 bg-[#27221A] text-[#FCF6EC] px-3.5 py-2 hover:bg-[#D2942D] hover:text-[#27221A] transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>{locale === "en" ? "SENDING" : "পাঠানো হচ্ছে"}</span>
                        </>
                      ) : locale === "en" ? (
                        "SUBSCRIBE"
                      ) : (
                        "সাবস্ক্রাইব"
                      )}
                    </button>
                  </div>

                  {errorMessage && (
                    <p className="flex items-start gap-1.5 text-xs text-[#8E2A1E]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Right 4-Column Architectural Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: EVENTS */}
            <div>
              <p className="ontor-h6 text-[#D2942D] mb-4">
                {locale === "en" ? "EVENTS" : UI_COPY.nav.events.bn}
              </p>
              <ul className="space-y-2.5">
                {OCCASIONS.slice(0, 7).map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/events/${item.id}`}
                      className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                    >
                      {item.title[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: SERVICES */}
            <div>
              <p className="ontor-h6 text-[#D2942D] mb-4">
                {locale === "en" ? "SERVICES" : UI_COPY.nav.services.bn}
              </p>
              <ul className="space-y-2.5">
                {SERVICES.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                    >
                      {service.shortTitle[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: PORTAL & TOOLS */}
            <div>
              <p className="ontor-h6 text-[#D2942D] mb-4">
                {locale === "en" ? "PORTAL & TOOLS" : "পোর্টাল ও টুলস"}
              </p>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => openEnquiry()}
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors cursor-pointer text-left"
                  >
                    {locale === "en" ? "SEND AN ENQUIRY" : "অনুসন্ধান পাঠান"}
                  </button>
                </li>
                <li>
                  <a
                    href={SITE_BRAND.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    WHATSAPP
                  </a>
                </li>
                <li>
                  <Link
                    href="/planner"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    {locale === "en" ? "EVENT PLANNER" : "ইভেন্ট প্ল্যানার"}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/gallery"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    {locale === "en" ? "PROJECT GALLERY" : "প্রজেক্ট গ্যালারি"}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/my"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    {UI_COPY.nav.myEvents[locale]}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/vendors/apply"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    {locale === "en" ? "BECOME A VENDOR" : "ভেন্ডর হন"}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="ontor-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                  >
                    {UI_COPY.nav.faq[locale]}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="ontor-h6 text-[#27221A]/65 hover:text-[#D2942D] transition-colors"
                  >
                    {locale === "en" ? "STAFF CONSOLE" : "স্টাফ কনসোল"}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: CONTACT */}
            <div>
              <p className="ontor-h6 text-[#D2942D] mb-4">
                {locale === "en" ? "CONTACT" : UI_COPY.nav.contact.bn}
              </p>
              <div className="space-y-3 ontor-h6 text-[#27221A] leading-[1.5]">
                <div>
                  <div>{SITE_BRAND.legalName}</div>
                  <div className="text-[#27221A]/75">{SITE_BRAND.address[locale]}</div>
                </div>
                <div>
                  <a
                    href={SITE_BRAND.phoneHref}
                    className="hover:text-[#D2942D] transition-colors"
                  >
                    {SITE_BRAND.phone}
                  </a>
                </div>
                <div>
                  <a
                    href={`mailto:${SITE_BRAND.email}`}
                    className="border-b border-[#27221A]/45 pb-0.5 hover:text-[#D2942D] hover:border-[#D2942D] transition-colors"
                  >
                    {SITE_BRAND.email}
                  </a>
                </div>
                <div className="text-[#27221A]/65">{SITE_BRAND.hours[locale]}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Legal & Compliance Strip */}
        <div className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p className="ontor-h6 text-[#27221A]/55 max-w-xl leading-[1.55]">
            {UI_COPY.noticeBanner[locale]}
          </p>

          <nav
            aria-label="Legal navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 ontor-h6 text-[#27221A]/65"
          >
            <Link href="/privacy-policy" className="hover:text-[#27221A] transition-colors">
              {locale === "en" ? "PRIVACY POLICY" : "গোপনীয়তা নীতি"}
            </Link>
            <Link href="/terms" className="hover:text-[#27221A] transition-colors">
              {locale === "en" ? "TERMS" : "শর্তাবলি"}
            </Link>
            <Link href="/cookie-policy" className="hover:text-[#27221A] transition-colors">
              {locale === "en" ? "COOKIE POLICY" : "কুকি নীতি"}
            </Link>
            <Link href="/cancellation-policy" className="hover:text-[#27221A] transition-colors">
              {locale === "en" ? "CANCELLATION POLICY" : "বাতিল ও রিফান্ড নীতি"}
            </Link>
          </nav>
        </div>
      </div>

      {/* Tier 2: Panoramic Celebration Stage with Scrubbed Dark Veil & Giant Watermark */}
      <div
        ref={bottomStageRef}
        data-header="light"
        className="relative min-h-[58vh] md:min-h-[66vh] w-full overflow-hidden bg-[#27221A] flex flex-col justify-end"
      >
        <img
          ref={imgRef}
          src="/ontor-events/footer-celebration.jpg"
          alt="Evening garden event celebration pavilion in Dhaka with candlelit linen tables"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />

        {/* Scrubbed Espresso Veil (0.86 -> 0.18) */}
        <div
          ref={veilRef}
          className="absolute inset-0 bg-[#27221A] pointer-events-none"
          style={{ opacity: 0.86 }}
        />

        {/* Giant ONTOR Watermark */}
        <div className="relative z-10 w-full overflow-hidden px-3 text-center">
          <div className="ontor-watermark">ONTOR</div>
        </div>

        {/* Bottom Utility Strip */}
        <div className="relative z-10 flex items-center justify-between gap-4 px-6 py-4 text-[#FCF6EC] ontor-h6 border-t border-[#FCF6EC]/20">
          <span>
            © {currentYear} {SITE_BRAND.name.toUpperCase()}.{" "}
            {locale === "en" ? "ALL RIGHTS RESERVED" : "সর্বস্বত্ব সংরক্ষিত"}
          </span>
          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-2 hover:text-[#D2942D] transition-colors cursor-pointer shrink-0"
          >
            <span>{locale === "en" ? "BACK TO TOP" : "উপরে ফিরে যান"}</span>
            <ArrowUpIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
