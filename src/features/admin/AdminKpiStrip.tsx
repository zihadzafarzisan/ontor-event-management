"use client";

import React from "react";
import type { AdminKpiSummary } from "./types";
import { formatBdt } from "./helpers";

interface AdminKpiStripProps {
  kpis: AdminKpiSummary;
  isEn: boolean;
}

export function AdminKpiStrip({ kpis, isEn }: AdminKpiStripProps) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#27221A]/20">
      <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-5">
        <p className="ontor-h6 text-[#27221A]/60">
          {isEn ? "TOTAL ENQUIRIES" : "মোট অনুসন্ধান"}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-3xl font-bold text-[#27221A]">
            {kpis.totalEnquiries}
          </span>
          <span className="border border-[#27221A]/25 bg-[#F3EDE2] px-2 py-0.5 ontor-h6 text-[#27221A]">
            {kpis.newLeads} {isEn ? "NEW" : "নতুন"}
          </span>
        </div>
      </div>

      <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-5">
        <p className="ontor-h6 text-[#27221A]/60">
          {isEn ? "ACTIVE QUOTATIONS" : "সক্রিয় কোটেশন"}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-3xl font-bold text-[#27221A]">
            {kpis.activeQuotes}
          </span>
          <span className="ontor-h6 text-[#D2942D]">
            {kpis.totalQuotations} {isEn ? "TOTAL" : "মোট"}
          </span>
        </div>
      </div>

      <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-5">
        <p className="ontor-h6 text-[#27221A]/60">
          {isEn ? "CONFIRMED BOOKINGS" : "নিশ্চিত বুকিং"}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-3xl font-bold text-emerald-800">
            {kpis.confirmedBookings}
          </span>
          <span className="ontor-h6 text-[#27221A]/55">
            / {kpis.totalBookings} {isEn ? "BOOKINGS" : "বুকিং"}
          </span>
        </div>
      </div>

      <div
        className={`border-r border-b border-[#27221A]/20 p-5 ${
          kpis.pendingPaymentsCount > 0 ? "bg-[#F3EDE2]" : "bg-[#FCF6EC]"
        }`}
      >
        <p className="ontor-h6 text-[#27221A]/65">
          {isEn ? "PENDING OFFLINE PAYMENTS" : "যাচাইয়ের অপেক্ষায় পেমেন্ট"}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-3xl font-bold text-[#27221A]">
            {kpis.pendingPaymentsCount}
          </span>
          <span className="font-mono text-xs font-bold text-[#B37D23]">
            {formatBdt(kpis.pendingPayBdt)}
          </span>
        </div>
      </div>
    </div>
  );
}
