"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SITE_BRAND } from "@/data/site";
import { useEnquiry } from "@/components/EnquiryContext";
import { useLocale } from "@/components/LocaleContext";

function WhatsAppOutlineIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3C7.03 3 3 6.94 3 11.8C3 13.48 3.49 15.05 4.33 16.38L3.25 20.75L7.82 19.62C9.09 20.25 10.51 20.6 12 20.6C16.97 20.6 21 16.66 21 11.8C21 6.94 16.97 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.3 8.8C9.05 8.25 8.8 8.25 8.5 8.25C8.25 8.25 7.9 8.35 7.6 8.68C7.3 9.02 6.65 9.6 6.65 10.85C6.65 12.1 7.55 13.3 7.7 13.5C7.85 13.7 9.48 16.25 12.1 17.25C14.2 18.05 14.65 17.9 15.12 17.85C15.6 17.8 16.65 17.22 16.85 16.62C17.05 16.02 17.05 15.52 16.98 15.4C16.9 15.28 16.72 15.2 16.45 15.06C16.18 14.92 14.85 14.28 14.6 14.18C14.35 14.08 14.18 14.04 14 14.32C13.82 14.6 13.3 15.2 13.15 15.38C13 15.55 12.84 15.58 12.56 15.44C12.28 15.3 11.4 15.02 10.35 14.1C9.54 13.38 9 12.5 8.84 12.22C8.68 11.95 8.82 11.8 8.96 11.66C9.1 11.53 9.26 11.32 9.4 11.15C9.54 10.98 9.58 10.85 9.68 10.67C9.78 10.48 9.73 10.32 9.66 10.18C9.58 10.04 9.45 9.15 9.3 8.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function FloatingUI() {
  const pathname = usePathname();
  const { openEnquiry } = useEnquiry();
  const { locale } = useLocale();
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    const choice = window.localStorage.getItem("ontor-cookie-choice");
    if (!choice) setShowCookie(true);
  }, []);

  if (pathname?.startsWith("/fitosauna")) {
    return null;
  }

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
        className="hidden md:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 items-center justify-center bg-[#27221A] text-[#FCF6EC] px-2.5 py-4 ontor-h6 border border-l-0 border-[#FCF6EC]/25 shadow-lg hover:bg-[#D2942D] hover:text-[#27221A] hover:border-[#D2942D] transition-colors cursor-pointer"
        style={{ writingMode: "vertical-rl" }}
      >
        {locale === "en" ? "PLAN YOUR EVENT" : "ইভেন্ট পরিকল্পনা"}
      </button>

      {/* Bottom-right architectural WhatsApp action button */}
      <a
        href={SITE_BRAND.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center bg-[#27221A] text-[#FCF6EC] border border-[#FCF6EC]/25 shadow-xl hover:bg-[#D2942D] hover:text-[#27221A] hover:border-[#D2942D] transition-colors"
      >
        <WhatsAppOutlineIcon className="h-5 w-5" />
      </a>

      {/* Architectural Cookie Preference Toast */}
      {showCookie && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-lg border border-[#27221A]/25 bg-[#FCF6EC] p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-[#27221A] ontor-dropdown-enter">
          <p className="ontor-p-sm text-center sm:text-left text-[#27221A]/85">
            {locale === "en"
              ? "We use local storage to remember your language preference."
              : "আপনার ভাষা পছন্দ সংরক্ষণের জন্য লোকাল স্টোরেজ ব্যবহার করি।"}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCookie("declined")}
              className="ontor-h6 border border-[#27221A]/30 px-3 py-2 text-[#27221A] hover:bg-[#F3EDE2] transition-colors cursor-pointer"
            >
              {locale === "en" ? "NO, THANKS" : "না, ধন্যবাদ"}
            </button>
            <button
              type="button"
              onClick={() => handleCookie("accepted")}
              className="ontor-h6 bg-[#27221A] text-[#FCF6EC] border border-[#27221A] px-3.5 py-2 hover:bg-[#D2942D] hover:text-[#27221A] hover:border-[#D2942D] transition-colors cursor-pointer"
            >
              {locale === "en" ? "ALLOW" : "অনুমতি দিন"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
