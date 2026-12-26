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
    <div className="space-y-6">
      <div className="border-b border-[#27221A]/20 pb-5">
        <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
          {isEn ? "TRANSPARENT BDT BREAKDOWN" : "স্বচ্ছ বিডিটি হিসাব"}
        </span>
        <h2 className="ontor-h3 text-[#27221A]">
          {isEn ? "Itemised BDT Quotations" : "বিস্তারিত বিডিটি কোটেশন"}
        </h2>
        <p className="ontor-p-sm text-[#27221A]/70 mt-1">
          {isEn
            ? "Review your line-by-line BDT breakdown and approve a quotation to create your event booking."
            : "প্রতিটি খাতের বিস্তারিত বিডিটি হিসাব দেখে কোটেশন অনুমোদন করে বুকিং তৈরি করুন।"}
        </p>
      </div>

      {quotations.length === 0 ? (
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-12 text-center space-y-2.5">
          <FileText className="mx-auto h-9 w-9 text-[#27221A]/30" />
          <h3 className="ontor-h4 text-[#27221A]">
            {isEn
              ? "No quotations issued yet"
              : "এখনো কোনো কোটেশন ইস্যু হয়নি"}
          </h3>
          <p className="ontor-p-sm text-[#27221A]/70">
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
                className="border border-[#27221A]/25 bg-[#FCF6EC] overflow-hidden"
              >
                {/* Quote Header */}
                <div className="bg-[#F3EDE2] border-b border-[#27221A]/20 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-[#27221A] text-[#FCF6EC] px-2.5 py-0.5 font-mono text-xs font-bold">
                        {q.quoteNumber}
                      </span>
                      {q.version ? (
                        <span className="border border-[#27221A]/25 px-1.5 py-0.5 ontor-h6 text-[#27221A]">
                          v{q.version}
                        </span>
                      ) : null}
                      <span
                        className={`border px-2.5 py-0.5 ontor-h6 ${getStatusBadgeClass(
                          q.status
                        )}`}
                      >
                        {formatStatusLabel(q.status)}
                      </span>
                    </div>
                    <p className="text-xs text-[#27221A]/75">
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
                      className="btn-outline-navy py-2 px-3.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isEn ? "DOWNLOAD PDF" : "পিডিএফ ডাউনলোড"}
                    </a>

                    {canApprove ? (
                      <button
                        type="button"
                        disabled={approvingQuoteId === q.id}
                        onClick={() => void handleApproveQuotation(q.id)}
                        className="btn-gold py-2.5 px-4 disabled:opacity-60"
                      >
                        {approvingQuoteId === q.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {isEn
                          ? "APPROVE & CREATE BOOKING"
                          : "কোটেশন অনুমোদন ও বুকিং তৈরি করুন"}
                      </button>
                    ) : q.status === "APPROVED" ? (
                      <span className="inline-flex items-center gap-1.5 border border-emerald-700/35 bg-emerald-50 px-3 py-2 ontor-h6 text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isEn ? "APPROVED & BOOKED" : "অনুমোদিত ও বুকড"}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#27221A]/20 bg-[#FCF6EC] ontor-h6 text-[#27221A]/60">
                      <tr>
                        <th className="px-6 py-3.5">
                          {isEn ? "CATEGORY" : "খাত"}
                        </th>
                        <th className="px-6 py-3.5">
                          {isEn ? "ITEM DESCRIPTION" : "বিবরণ"}
                        </th>
                        <th className="px-6 py-3.5">
                          {isEn ? "UNIT" : "একক"}
                        </th>
                        <th className="px-6 py-3.5 text-right">
                          {isEn ? "QTY" : "পরিমাণ"}
                        </th>
                        <th className="px-6 py-3.5 text-right">
                          {isEn ? "UNIT PRICE" : "একক মূল্য"}
                        </th>
                        <th className="px-6 py-3.5 text-right">
                          {isEn ? "LINE TOTAL (BDT)" : "মোট (টাকা)"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27221A]/15">
                      {(q.items || []).map((item, idx) => (
                        <tr
                          key={item.id ?? idx}
                          className={
                            item.isOptional ? "bg-[#F3EDE2]/60 text-[#27221A]/60" : ""
                          }
                        >
                          <td className="px-6 py-3.5 ontor-h6 text-[#D2942D]">
                            {formatStatusLabel(item.category)}
                          </td>
                          <td className="px-6 py-3.5 font-medium text-[#27221A]">
                            <span>
                              {!isEn && item.titleBn
                                ? item.titleBn
                                : item.titleEn}
                            </span>
                            {item.isOptional && (
                              <span className="ml-2 border border-[#D2942D]/40 bg-[#F3EDE2] px-1.5 py-0.5 ontor-h6 text-[#B37D23]">
                                {isEn ? "OPTIONAL" : "ঐচ্ছিক"}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-[#27221A]/70">
                            {formatStatusLabel(item.pricingUnit)}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono">
                            {item.pricingUnit === "PER_GUEST"
                              ? `${q.guestCount} × ${item.quantity}`
                              : item.quantity}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono">
                            {formatBdt(item.unitPriceBdt)}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono font-semibold text-[#27221A]">
                            {formatBdt(item.lineTotalBdt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals Footer */}
                <div className="grid gap-6 md:grid-cols-12 border-t border-[#27221A]/20 bg-[#F3EDE2] p-6">
                  <div className="md:col-span-7 text-xs text-[#27221A]/75 space-y-1.5">
                    <p className="ontor-h6 text-[#27221A]">
                      {isEn ? "TERMS & NOTES" : "শর্তাবলি ও নোট"}
                    </p>
                    <p className="leading-relaxed">
                      {q.termsNotes ||
                        (isEn
                          ? "Advance payment confirms your event date, stage fabrication, and vendor allocation. Remaining balance due 7 days before the event."
                          : "অগ্রিম পেমেন্টের মাধ্যমে ইভেন্টের তারিখ ও ভেন্ডর নিশ্চিত হয়। অবশিষ্ট অর্থ ইভেন্টের ৭ দিন আগে পরিশোধযোগ্য।")}
                    </p>
                  </div>
                  <div className="md:col-span-5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#27221A]/70">
                        {isEn ? "Subtotal" : "সাবটোটাল"}
                      </span>
                      <span className="font-mono font-semibold text-[#27221A]">
                        {formatBdt(q.subtotalBdt)}
                      </span>
                    </div>
                    {q.discountBdt > 0 && (
                      <div className="flex justify-between text-emerald-800">
                        <span>{isEn ? "Discount" : "ছাড়"}</span>
                        <span className="font-mono font-semibold">
                          -{formatBdt(q.discountBdt)}
                        </span>
                      </div>
                    )}
                    {q.serviceChargeBdt > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#27221A]/70">
                          {isEn ? "Service Charge" : "সার্ভিস চার্জ"}
                        </span>
                        <span className="font-mono font-semibold text-[#27221A]">
                          {formatBdt(q.serviceChargeBdt)}
                        </span>
                      </div>
                    )}
                    {q.vatBdt > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#27221A]/70">
                          {isEn ? "VAT" : "ভ্যাট"}
                        </span>
                        <span className="font-mono font-semibold text-[#27221A]">
                          {formatBdt(q.vatBdt)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-[#27221A]/20 pt-2.5 text-sm font-bold text-[#27221A]">
                      <span>{isEn ? "Grand Total" : "সর্বমোট (বিডিটি)"}</span>
                      <span className="font-mono">
                        {formatBdt(q.grandTotalBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between bg-[#27221A] text-[#FCF6EC] px-3 py-2 font-semibold">
                      <span className="ontor-h6 text-[#D2942D]">
                        {isEn ? "ADVANCE REQUIRED" : "প্রয়োজনীয় অগ্রিম"}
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
