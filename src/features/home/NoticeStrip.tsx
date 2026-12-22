"use client";

import React from "react";
import { UI_COPY } from "@/data/brand";
import { useLocale } from "@/components/LocaleContext";

export function NoticeStrip() {
  const { locale } = useLocale();

  return (
    <div className="bg-notice-bg text-notice-text border-b border-gold/30">
      <div className="section-container py-3 text-center text-xs sm:text-sm font-medium">
        {UI_COPY.noticeBanner[locale]}
      </div>
    </div>
  );
}
