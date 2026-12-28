"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleContext";

export function FloatingUI() {
  const pathname = usePathname();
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
