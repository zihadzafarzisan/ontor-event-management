"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useEnquiry } from "@/components/EnquiryContext";
import { useLocale } from "@/components/LocaleContext";

export function FloatingUI() {
  const { openEnquiry } = useEnquiry();
  const { locale } = useLocale();
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    const choice = window.localStorage.getItem("ontor-cookie-choice");
    if (!choice) setShowCookie(true);
  }, []);

  const handleCookie = (val: string) => {
    window.localStorage.setItem("ontor-cookie-choice", val);
    setShowCookie(false);
  };

  return (
    <>
      {/* Left-edge sticky vertical tab */}
      <button
        type="button"
        onClick={() => openEnquiry()}
        className="hidden md:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 items-center justify-center rounded-r-lg bg-navy text-gold px-2 py-4 text-xs font-semibold tracking-wider uppercase shadow-lg border border-l-0 border-gold/40 hover:bg-teal hover:text-white transition-colors cursor-pointer"
        style={{ writingMode: "vertical-rl" }}
      >
        {locale === "en" ? "Plan your event" : "ইভেন্ট পরিকল্পনা"}
      </button>

      {/* Bottom-right WhatsApp FAB */}
      <a
        href={SITE_BRAND.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl hover:scale-105 transition-transform"
      >
        <MessageCircle className="h-6 w-6" />
      </a>

      {/* Cookie Toast */}
      {showCookie && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md rounded-xl border border-card-border bg-white p-3.5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy">
          <p className="text-center sm:text-left">
            {locale === "en"
              ? "We use local storage to remember your language preference."
              : "আপনার ভাষা পছন্দ সংরক্ষণের জন্য লোকাল স্টোরেজ ব্যবহার করি।"}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCookie("declined")}
              className="rounded-md border border-card-border px-2.5 py-1.5 font-medium hover:bg-ivory cursor-pointer"
            >
              {locale === "en" ? "No, thanks" : "না, ধন্যবাদ"}
            </button>
            <button
              type="button"
              onClick={() => handleCookie("accepted")}
              className="rounded-md bg-navy text-white px-2.5 py-1.5 font-medium hover:bg-teal cursor-pointer"
            >
              {locale === "en" ? "Allow" : "অনুমতি দিন"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
