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
    return "bg-emerald-50 text-emerald-800 border-emerald-200";
  }
  if (status === "PENDING_ONLINE" || status === "INITIATED") {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (status === "FAILED") {
    return "bg-rose-50 text-rose-800 border-rose-200";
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

  const [openPaymentBookingId, setOpenPaymentBookingId] = useState<
    string | null
  >(null);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy">
          {isEn ? "Bookings & Advance Payments" : "বুকিং ও অগ্রিম পেমেন্ট"}
        </h2>
        <p className="text-xs text-navy/70">
          {isEn
            ? "Pay your advance online via SSLCommerz, bKash, or Nagad, or submit a bank transfer slip or Banani office cash receipt for admin verification."
            : "এসএসএলকমার্জ, বিকাশ বা নগদের মাধ্যমে অনলাইনে অগ্রিম পরিশোধ করুন অথবা ব্যাংক ট্রান্সফার বা বনানী অফিসের রসিদ জমা দিন।"}
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
          <CreditCard className="mx-auto h-10 w-10 text-navy/30" />
          <h3 className="text-base font-bold text-navy">
            {isEn ? "No bookings yet" : "এখনো কোনো বুকিং নেই"}
          </h3>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Approve an itemised quotation in the Quotations tab to create your booking."
              : "বুকিং তৈরি করতে কোটেশন ট্যাব থেকে একটি কোটেশন অনুমোদন করুন।"}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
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
                className="rounded-2xl border border-card-border bg-white p-5 md:p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-navy px-2.5 py-1 font-mono text-xs font-bold text-gold">
                        {bk.bookingCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                          bk.status
                        )}`}
                      >
                        {formatStatusLabel(bk.status)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-navy">
                      {bk.eventTitle ||
                        bk.occasionLabel ||
                        (isEn ? "Confirmed Event Plan" : "ইভেন্ট বুকিং")}
                    </h3>
                    <p className="text-xs text-navy/70">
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
                      className="btn-gold py-2 px-3.5 text-xs"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {isEn
                        ? "Upload Offline Advance Proof"
                        : "অফলাইন পেমেন্ট প্রমাণ জমা দিন"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onManageGuests(bk.id)}
                      className="btn-outline-navy py-2 px-3.5 text-xs"
                    >
                      <Users className="h-3.5 w-3.5" />
                      {isEn ? "Manage Guests" : "অতিথি তালিকা"}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-4 rounded-xl bg-ivory p-4">
                  <div>
                    <p className="text-[11px] text-navy/60">
                      {isEn ? "Contract Total" : "মোট চুক্তিমূল্য"}
                    </p>
                    <p className="font-mono text-base font-bold text-navy">
                      {formatBdt(bk.totalAmountBdt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-navy/60">
                      {isEn ? "Advance Required" : "প্রয়োজনীয় অগ্রিম"}
                    </p>
                    <p className="font-mono text-base font-bold text-gold-dark">
                      {formatBdt(bk.advanceRequiredBdt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-navy/60">
                      {isEn ? "Verified Paid" : "যাচাইকৃত পরিশোধ"}
                    </p>
                    <p className="font-mono text-base font-bold text-teal">
                      {formatBdt(bk.totalPaidBdt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-navy/60">
                      {isEn ? "Balance Due" : "বকেয়া"}
                    </p>
                    <p className="font-mono text-base font-bold text-navy">
                      {formatBdt(balanceDue)}
                    </p>
                  </div>
                  <div className="sm:col-span-4 space-y-1 pt-1">
                    <div className="h-2 w-full rounded-full bg-card-border overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal transition-all"
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-navy/60">
                      {paidPct}% {isEn ? "paid" : "পরিশোধিত"}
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

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-navy/60">
                    {isEn ? "Payment History" : "পেমেন্ট ইতিহাস"}
                  </h4>
                  {!bk.payments || bk.payments.length === 0 ? (
                    <p className="text-xs text-navy/60 italic">
                      {isEn
                        ? "No payment proofs submitted yet."
                        : "এখনো কোনো পেমেন্ট প্রমাণ জমা দেওয়া হয়নি।"}
                    </p>
                  ) : (
                    <div className="divide-y divide-card-border rounded-xl border border-card-border overflow-hidden">
                      {bk.payments.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="font-mono font-bold text-navy">
                              {formatBdt(p.amountBdt)}
                            </span>
                            <span className="mx-2 text-navy/30">|</span>
                            <span className="text-navy/80">
                              {formatStatusLabel(p.method)}
                            </span>
                            {(p.referenceNote || p.referenceNo) && (
                              <span className="ml-2 font-mono text-[11px] text-navy/60">
                                Ref: {p.referenceNote || p.referenceNo}
                              </span>
                            )}
                            {(p.adminNote || p.notes) && (
                              <p className="text-[11px] text-navy/60">
                                Note: {p.adminNote || p.notes}
                              </p>
                            )}
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getPaymentStatusClass(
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
