"use client";

import React, { useState } from "react";
import { CreditCard, Upload, Users } from "lucide-react";
import {
  formatBdt,
  formatDate,
  formatStatusLabel,
  getStatusBadgeClass,
} from "./helpers";
import { OfflinePaymentForm } from "./payments/OfflinePaymentForm";
import { OnlinePaymentForm } from "./payments/OnlinePaymentForm";
import type { PortalBooking, PortalLocale } from "./types";

function getSuggestedAmount(booking: PortalBooking): number {
  const remainingAdvance = Math.max(
    0,
    booking.advanceRequiredBdt - booking.totalPaidBdt
  );
  const remainingTotal = Math.max(
    0,
    booking.totalAmountBdt - booking.totalPaidBdt
  );
  return remainingAdvance > 0
    ? remainingAdvance
    : remainingTotal || booking.advanceRequiredBdt;
}

function getPaymentStatusClass(status: string): string {
  if (status === "PAID_ONLINE") {
    return "bg-emerald-50 text-emerald-900 border-emerald-700/30";
  }
  if (status === "PENDING_ONLINE" || status === "INITIATED") {
    return "bg-amber-50 text-amber-900 border-amber-700/30";
  }
  if (status === "FAILED") {
    return "bg-rose-50 text-rose-900 border-rose-700/30";
  }
  return getStatusBadgeClass(status);
}

interface BookingsPaymentsTabProps {
  bookings: PortalBooking[];
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onPaymentSubmitted: () => Promise<void>;
  onManageGuests: (bookingId: string) => void;
}

export function BookingsPaymentsTab({
  bookings,
  locale,
  onNotify,
  onClearNotice,
  onPaymentSubmitted,
  onManageGuests,
}: BookingsPaymentsTabProps) {
  const isEn = locale === "en";
  const [openPaymentBookingId, setOpenPaymentBookingId] = useState<string | null>(
    null
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-[#27221A]/20 pb-5">
        <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
          {isEn ? "SETTLEMENT & RESERVATIONS" : "বুকিং ও পেমেন্ট"}
        </span>
        <h2 className="ontor-h3 text-[#27221A]">
          {isEn ? "Bookings & Advance Payments" : "বুকিং ও অগ্রিম পেমেন্ট"}
        </h2>
        <p className="ontor-p-sm text-[#27221A]/70 mt-1">
          {isEn
            ? "Pay your advance online via SSLCommerz, bKash, or Nagad, or submit a bank transfer slip or Banani office cash receipt for admin verification."
            : "এসএসএলকমার্জ, বিকাশ বা নগদের মাধ্যমে অনলাইনে অগ্রিম পরিশোধ করুন অথবা ব্যাংক ট্রান্সফার বা বনানী অফিসের রসিদ জমা দিন।"}
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-12 text-center space-y-2.5">
          <CreditCard className="mx-auto h-9 w-9 text-[#27221A]/30" />
          <h3 className="ontor-h4 text-[#27221A]">
            {isEn ? "No bookings yet" : "এখনো কোনো বুকিং নেই"}
          </h3>
          <p className="ontor-p-sm text-[#27221A]/70">
            {isEn
              ? "Approve an itemised quotation in the Quotations tab to create your booking."
              : "বুকিং তৈরি করতে কোটেশন ট্যাব থেকে একটি কোটেশন অনুমোদন করুন।"}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((bk) => {
            const paidPct =
              bk.totalAmountBdt > 0
                ? Math.min(
                    100,
                    Math.round((bk.totalPaidBdt / bk.totalAmountBdt) * 100)
                  )
                : 0;
            const balanceDue = Math.max(0, bk.totalAmountBdt - bk.totalPaidBdt);
            const suggestedAmount = getSuggestedAmount(bk);
            const isFormOpen = openPaymentBookingId === bk.id;
            const canPayOnline =
              balanceDue > 0 &&
              bk.status !== "CANCELLED" &&
              bk.status !== "REFUNDED";

            return (
              <div
                key={bk.id}
                className="border border-[#27221A]/25 bg-[#FCF6EC] p-6 space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-[#27221A] px-2.5 py-1 font-mono text-xs font-bold text-[#D2942D]">
                        {bk.bookingCode}
                      </span>
                      <span
                        className={`border px-2.5 py-0.5 ontor-h6 ${getStatusBadgeClass(
                          bk.status
                        )}`}
                      >
                        {formatStatusLabel(bk.status)}
                      </span>
                    </div>
                    <h3 className="ontor-h4 text-[#27221A]">
                      {bk.eventTitle ||
                        bk.occasionLabel ||
                        (isEn ? "Confirmed Event Plan" : "ইভেন্ট বুকিং")}
                    </h3>
                    <p className="text-xs text-[#27221A]/70">
                      {formatDate(bk.eventDate, locale)} · {bk.confirmedGuests}{" "}
                      {isEn ? "guests" : "অতিথি"}
                      {bk.venueName ? ` · ${bk.venueName}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenPaymentBookingId(isFormOpen ? null : bk.id)
                      }
                      className="btn-gold py-2.5 px-4"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {isEn
                        ? "UPLOAD OFFLINE PROOF"
                        : "অফলাইন পেমেন্ট প্রমাণ জমা দিন"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onManageGuests(bk.id)}
                      className="btn-outline-navy py-2.5 px-4"
                    >
                      <Users className="h-3.5 w-3.5" />
                      {isEn ? "MANAGE GUESTS" : "অতিথি তালিকা"}
                    </button>
                  </div>
                </div>

                {/* 4-Column Financial Hairline Strip */}
                <div className="grid sm:grid-cols-4 border border-[#27221A]/20 bg-[#F3EDE2]">
                  <div className="p-4 border-b sm:border-b-0 sm:border-r border-[#27221A]/15">
                    <p className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "CONTRACT TOTAL" : "মোট চুক্তিমূল্য"}
                    </p>
                    <p className="font-mono text-base font-bold text-[#27221A] mt-1">
                      {formatBdt(bk.totalAmountBdt)}
                    </p>
                  </div>
                  <div className="p-4 border-b sm:border-b-0 sm:border-r border-[#27221A]/15">
                    <p className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "ADVANCE REQUIRED" : "প্রয়োজনীয় অগ্রিম"}
                    </p>
                    <p className="font-mono text-base font-bold text-[#B37D23] mt-1">
                      {formatBdt(bk.advanceRequiredBdt)}
                    </p>
                  </div>
                  <div className="p-4 border-b sm:border-b-0 sm:border-r border-[#27221A]/15">
                    <p className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "VERIFIED PAID" : "যাচাইকৃত পরিশোধ"}
                    </p>
                    <p className="font-mono text-base font-bold text-emerald-800 mt-1">
                      {formatBdt(bk.totalPaidBdt)}
                    </p>
                  </div>
                  <div className="p-4">
                    <p className="ontor-h6 text-[#27221A]/55">
                      {isEn ? "BALANCE DUE" : "বকেয়া"}
                    </p>
                    <p className="font-mono text-base font-bold text-[#27221A] mt-1">
                      {formatBdt(balanceDue)}
                    </p>
                  </div>
                  <div className="sm:col-span-4 border-t border-[#27221A]/15 px-4 py-3 space-y-1.5">
                    <div className="h-1.5 w-full bg-[#27221A]/15 overflow-hidden">
                      <div
                        className="h-full bg-[#27221A] transition-all"
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                    <p className="ontor-h6 text-[#27221A]/60">
                      {paidPct}% {isEn ? "PAID" : "পরিশোধিত"}
                    </p>
                  </div>
                </div>

                {canPayOnline && (
                  <OnlinePaymentForm
                    bookingId={bk.id}
                    suggestedAmountBdt={suggestedAmount}
                    locale={locale}
                    onNotify={onNotify}
                    onClearNotice={onClearNotice}
                  />
                )}

                {isFormOpen && (
                  <OfflinePaymentForm
                    bookingId={bk.id}
                    suggestedAmountBdt={suggestedAmount}
                    locale={locale}
                    onNotify={onNotify}
                    onClearNotice={onClearNotice}
                    onSubmitted={async () => {
                      setOpenPaymentBookingId(null);
                      await onPaymentSubmitted();
                    }}
                    onCancel={() => setOpenPaymentBookingId(null)}
                  />
                )}

                <div className="space-y-2.5">
                  <h4 className="ontor-h6 text-[#27221A]/60">
                    {isEn ? "PAYMENT HISTORY" : "পেমেন্ট ইতিহাস"}
                  </h4>
                  {!bk.payments || bk.payments.length === 0 ? (
                    <p className="text-xs text-[#27221A]/60 italic">
                      {isEn
                        ? "No payment proofs submitted yet."
                        : "এখনো কোনো পেমেন্ট প্রমাণ জমা দেওয়া হয়নি।"}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#27221A]/15 border border-[#27221A]/20">
                      {bk.payments.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-[#FCF6EC] px-4 py-3 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-mono font-bold text-[#27221A]">
                              {formatBdt(p.amountBdt)}
                            </span>
                            <span className="mx-2 text-[#27221A]/30">|</span>
                            <span className="text-[#27221A]/80">
                              {formatStatusLabel(p.method)}
                            </span>
                            {(p.referenceNote || p.referenceNo) && (
                              <span className="ml-2 font-mono text-[11px] text-[#27221A]/60">
                                Ref: {p.referenceNote || p.referenceNo}
                              </span>
                            )}
                            {(p.adminNote || p.notes) && (
                              <p className="text-[11px] text-[#27221A]/60">
                                Note: {p.adminNote || p.notes}
                              </p>
                            )}
                          </div>
                          <span
                            className={`border px-2.5 py-0.5 ontor-h6 ${getPaymentStatusClass(
                              p.status
                            )}`}
                          >
                            {formatStatusLabel(p.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
