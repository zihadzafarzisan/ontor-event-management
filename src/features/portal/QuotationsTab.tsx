"use client";

import React, { useState } from "react";
import { CheckCircle2, Download, FileText, Loader2 } from "lucide-react";
import {
  formatBdt,
  formatDate,
  formatStatusLabel,
  getStatusBadgeClass,
  portalFetchJson,
} from "./helpers";
import type { PortalBooking, PortalLocale, PortalQuotation } from "./types";

interface QuotationsTabProps {
  quotations: PortalQuotation[];
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onQuotationApproved: (bookingId?: string) => Promise<void>;
}

export function QuotationsTab({
  quotations,
  locale,
  onNotify,
  onClearNotice,
  onQuotationApproved,
}: QuotationsTabProps) {
  const isEn = locale === "en";
  const [approvingQuoteId, setApprovingQuoteId] = useState<string | null>(null);

  const handleApproveQuotation = async (quotationId: string) => {
    setApprovingQuoteId(quotationId);
    onClearNotice();
    try {
      const res = await portalFetchJson<{ booking?: PortalBooking }>(
        `/api/v1/quotations/${quotationId}/approve`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!res.ok) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "Could not approve quotation."
              : "কোটেশন অনুমোদন করা যায়নি।")
        );
        return;
      }

      const bookingCode = res.data?.booking?.bookingCode;
      onNotify(
        "success",
        isEn
          ? `Quotation approved. Booking ${bookingCode ?? ""} created. Upload your offline advance receipt below to confirm.`
          : `কোটেশন অনুমোদিত হয়েছে। বুকিং ${bookingCode ?? ""} তৈরি হয়েছে। নিশ্চিত করতে নিচে অগ্রিম পেমেন্টের প্রমাণ জমা দিন।`
      );
      await onQuotationApproved(res.data?.booking?.id);
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error approving quotation."
          : "কোটেশন অনুমোদনে ত্রুটি হয়েছে।"
      );
    } finally {
      setApprovingQuoteId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy">
          {isEn ? "Itemised BDT Quotations" : "বিস্তারিত বিডিটি কোটেশন"}
        </h2>
        <p className="text-xs text-navy/70">
          {isEn
            ? "Review your line-by-line BDT breakdown and approve a quotation to create your event booking."
            : "প্রতিটি খাতের বিস্তারিত বিডিটি হিসাব দেখে কোটেশন অনুমোদন করে বুকিং তৈরি করুন।"}
        </p>
      </div>

      {quotations.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
          <FileText className="mx-auto h-10 w-10 text-navy/30" />
          <h3 className="text-base font-bold text-navy">
            {isEn
              ? "No quotations issued yet"
              : "এখনো কোনো কোটেশন ইস্যু হয়নি"}
          </h3>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Once our coordinator prepares your BDT quote, it will appear here with full itemised pricing."
              : "আমাদের সমন্বয়কারী বিডিটি কোটেশন তৈরি করলে এখানে বিস্তারিত দেখা যাবে।"}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {quotations.map((q) => {
            const canApprove =
              q.status !== "APPROVED" &&
              q.status !== "REJECTED" &&
              q.status !== "EXPIRED";

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden"
              >
                {/* Quote Header */}
                <div className="bg-navy/5 border-b border-card-border px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-navy">
                        {q.quoteNumber}
                      </span>
                      {q.version ? (
                        <span className="rounded bg-navy/10 px-1.5 py-0.5 text-[10px] font-semibold text-navy">
                          v{q.version}
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                          q.status
                        )}`}
                      >
                        {formatStatusLabel(q.status)}
                      </span>
                    </div>
                    <p className="text-xs text-navy/70">
                      {q.occasionLabel ? `${q.occasionLabel} · ` : ""}
                      {q.guestCount} {isEn ? "guests" : "অতিথি"} ·{" "}
                      {isEn ? "Valid until" : "মেয়াদ"}:{" "}
                      <strong>{formatDate(q.validUntil, locale)}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`/api/v1/quotations/${q.id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-navy py-2 px-3.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isEn ? "Download PDF" : "পিডিএফ ডাউনলোড"}
                    </a>

                    {canApprove ? (
                      <button
                        type="button"
                        disabled={approvingQuoteId === q.id}
                        onClick={() => void handleApproveQuotation(q.id)}
                        className="btn-gold py-2.5 px-4 text-xs disabled:opacity-60"
                      >
                        {approvingQuoteId === q.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {isEn
                          ? "Approve Quotation & Create Booking"
                          : "কোটেশন অনুমোদন ও বুকিং তৈরি করুন"}
                      </button>
                    ) : q.status === "APPROVED" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        {isEn ? "Approved & Booked" : "অনুমোদিত ও বুকড"}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-ivory text-navy/70 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-5 py-3">
                          {isEn ? "Category" : "খাত"}
                        </th>
                        <th className="px-5 py-3">
                          {isEn ? "Item Description" : "বিবরণ"}
                        </th>
                        <th className="px-5 py-3">
                          {isEn ? "Unit" : "একক"}
                        </th>
                        <th className="px-5 py-3 text-right">
                          {isEn ? "Qty" : "পরিমাণ"}
                        </th>
                        <th className="px-5 py-3 text-right">
                          {isEn ? "Unit Price" : "একক মূল্য"}
                        </th>
                        <th className="px-5 py-3 text-right">
                          {isEn ? "Line Total (BDT)" : "মোট (টাকা)"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border">
                      {(q.items || []).map((item, idx) => (
                        <tr
                          key={item.id ?? idx}
                          className={
                            item.isOptional ? "bg-ivory/50 text-navy/60" : ""
                          }
                        >
                          <td className="px-5 py-3 font-semibold text-teal">
                            {formatStatusLabel(item.category)}
                          </td>
                          <td className="px-5 py-3 font-medium text-navy">
                            <span>
                              {!isEn && item.titleBn
                                ? item.titleBn
                                : item.titleEn}
                            </span>
                            {item.isOptional && (
                              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                {isEn ? "Optional" : "ঐচ্ছিক"}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-navy/70">
                            {formatStatusLabel(item.pricingUnit)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono">
                            {item.pricingUnit === "PER_GUEST"
                              ? `${q.guestCount} × ${item.quantity}`
                              : item.quantity}
                          </td>
                          <td className="px-5 py-3 text-right font-mono">
                            {formatBdt(item.unitPriceBdt)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-semibold text-navy">
                            {formatBdt(item.lineTotalBdt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals Footer */}
                <div className="grid gap-4 md:grid-cols-12 border-t border-card-border bg-ivory/70 p-5">
                  <div className="md:col-span-7 text-xs text-navy/75 space-y-1">
                    <p className="font-semibold text-navy">
                      {isEn ? "Terms & Notes" : "শর্তাবলি ও নোট"}
                    </p>
                    <p>
                      {q.termsNotes ||
                        (isEn
                          ? "Advance payment confirms your event date, stage fabrication, and vendor allocation. Remaining balance due 7 days before the event."
                          : "অগ্রিম পেমেন্টের মাধ্যমে ইভেন্টের তারিখ ও ভেন্ডর নিশ্চিত হয়। অবশিষ্ট অর্থ ইভেন্টের ৭ দিন আগে পরিশোধযোগ্য।")}
                    </p>
                  </div>
                  <div className="md:col-span-5 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-navy/70">
                        {isEn ? "Subtotal" : "সাবটোটাল"}
                      </span>
                      <span className="font-mono font-semibold text-navy">
                        {formatBdt(q.subtotalBdt)}
                      </span>
                    </div>
                    {q.discountBdt > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>{isEn ? "Discount" : "ছাড়"}</span>
                        <span className="font-mono font-semibold">
                          -{formatBdt(q.discountBdt)}
                        </span>
                      </div>
                    )}
                    {q.serviceChargeBdt > 0 && (
                      <div className="flex justify-between">
                        <span className="text-navy/70">
                          {isEn ? "Service Charge" : "সার্ভিস চার্জ"}
                        </span>
                        <span className="font-mono font-semibold text-navy">
                          {formatBdt(q.serviceChargeBdt)}
                        </span>
                      </div>
                    )}
                    {q.vatBdt > 0 && (
                      <div className="flex justify-between">
                        <span className="text-navy/70">
                          {isEn ? "VAT" : "ভ্যাট"}
                        </span>
                        <span className="font-mono font-semibold text-navy">
                          {formatBdt(q.vatBdt)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-card-border pt-2 text-sm font-bold text-navy">
                      <span>{isEn ? "Grand Total" : "সর্বমোট (বিডিটি)"}</span>
                      <span className="font-mono">
                        {formatBdt(q.grandTotalBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-lg bg-teal/10 px-2.5 py-1.5 font-semibold text-teal">
                      <span>
                        {isEn ? "Advance Required" : "প্রয়োজনীয় অগ্রিম"}
                      </span>
                      <span className="font-mono">
                        {formatBdt(q.advanceRequiredBdt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
