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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold text-navy/65">
          {isEn ? "Total Enquiries" : "মোট অনুসন্ধান"}
        </p>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-3xl font-bold text-navy">
            {kpis.totalEnquiries}
          </span>
          <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
            {kpis.newLeads} {isEn ? "New" : "নতুন"}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold text-navy/65">
          {isEn ? "Active Quotations" : "সক্রিয় কোটেশন"}
        </p>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-3xl font-bold text-navy">
            {kpis.activeQuotes}
          </span>
          <span className="text-xs font-semibold text-teal">
            {kpis.totalQuotations} {isEn ? "Total" : "মোট"}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold text-navy/65">
          {isEn ? "Confirmed Bookings" : "নিশ্চিত বুকিং"}
        </p>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-3xl font-bold text-teal">
            {kpis.confirmedBookings}
          </span>
          <span className="text-xs text-navy/60">
            / {kpis.totalBookings} {isEn ? "bookings" : "বুকিং"}
          </span>
        </div>
      </div>

      <div
        className={`rounded-2xl border p-5 shadow-sm ${
          kpis.pendingPaymentsCount > 0
            ? "border-gold bg-notice-bg"
            : "border-card-border bg-white"
        }`}
      >
        <p className="text-xs font-semibold text-navy/70">
          {isEn ? "Pending Offline Payments" : "যাচাইয়ের অপেক্ষায় পেমেন্ট"}
        </p>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-3xl font-bold text-navy">
            {kpis.pendingPaymentsCount}
          </span>
          <span className="font-mono text-xs font-bold text-gold-dark">
            {formatBdt(kpis.pendingPayBdt)}
          </span>
        </div>
      </div>
    </div>
  );
}
