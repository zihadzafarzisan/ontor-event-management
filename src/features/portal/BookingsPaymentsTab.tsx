"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Upload,
  Users,
} from "lucide-react";
import {
  formatBdt,
  formatDate,
  formatStatusLabel,
  getStatusBadgeClass,
  portalFetchJson,
} from "./helpers";
import type { PortalBooking, PortalLocale } from "./types";
import type {
  CheckoutSessionResult,
  PaymentProvider,
} from "@/server/payments/types";

const ONLINE_PROVIDER_OPTIONS: Array<{
  value: PaymentProvider;
  labelEn: string;
  labelBn: string;
  hintEn: string;
  hintBn: string;
}> = [
  {
    value: "SSLCOMMERZ",
    labelEn: "SSLCommerz",
    labelBn: "এসএসএলকমার্জ",
    hintEn: "Cards & Banks",
    hintBn: "কার্ড ও ব্যাংক",
  },
  {
    value: "BKASH",
    labelEn: "bKash",
    labelBn: "বিকাশ",
    hintEn: "Mobile Wallet",
    hintBn: "মোবাইল ওয়ালেট",
  },
  {
    value: "NAGAD",
    labelEn: "Nagad",
    labelBn: "নগদ",
    hintEn: "Mobile Wallet",
    hintBn: "মোবাইল ওয়ালেট",
  },
];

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
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const [onlineProviderByBooking, setOnlineProviderByBooking] = useState<
    Record<string, PaymentProvider>
  >({});
  const [onlineAmountByBooking, setOnlineAmountByBooking] = useState<
    Record<string, string>
  >({});
  const [initiatingOnlineBookingId, setInitiatingOnlineBookingId] = useState<
    string | null
  >(null);

  const openOfflinePaymentForm = (booking: PortalBooking) => {
    const suggested = getSuggestedAmount(booking);
    setOpenPaymentBookingId(booking.id);
    setPaymentAmount(String(suggested));
    setPaymentMethod("BANK_TRANSFER");
    setPaymentReference("");
  };

  const handleInitiateOnlinePayment = async (
    e: React.FormEvent,
    booking: PortalBooking
  ) => {
    e.preventDefault();
    const provider: PaymentProvider =
      onlineProviderByBooking[booking.id] || "SSLCOMMERZ";
    const rawAmount =
      onlineAmountByBooking[booking.id] ?? String(getSuggestedAmount(booking));
    const numericAmount = Number(rawAmount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      onNotify(
        "error",
        isEn
          ? "Please enter a valid positive BDT amount for online payment."
          : "অনলাইন পেমেন্টের জন্য সঠিক টাকার পরিমাণ লিখুন।"
      );
      return;
    }

    setInitiatingOnlineBookingId(booking.id);
    onClearNotice();
    try {
      const res = await portalFetchJson<CheckoutSessionResult>(
        `/api/v1/bookings/${booking.id}/payments/initiate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            amountBdt: Math.round(numericAmount),
          }),
        }
      );

      if (!res.ok || !res.data?.checkoutUrl) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "Could not start online checkout session."
              : "অনলাইন চেকআউট শুরু করা যায়নি।")
        );
        return;
      }

      window.location.assign(res.data.checkoutUrl);
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error while initiating online checkout."
          : "অনলাইন চেকআউট শুরু করতে নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setInitiatingOnlineBookingId(null);
    }
  };

  const handleSubmitOfflinePayment = async (
    e: React.FormEvent,
    bookingId: string
  ) => {
    e.preventDefault();
    const numericAmount = Number(paymentAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      onNotify(
        "error",
        isEn
          ? "Please enter a valid positive BDT amount."
          : "সঠিক টাকার পরিমাণ লিখুন।"
      );
      return;
    }

    setSubmittingPayment(true);
    onClearNotice();
    try {
      const res = await portalFetchJson(
        `/api/v1/bookings/${bookingId}/payments/offline`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountBdt: Math.round(numericAmount),
            method: paymentMethod,
            referenceNote: paymentReference.trim(),
          }),
        }
      );
      if (!res.ok) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "Failed to submit offline payment proof."
              : "অফলাইন পেমেন্টের প্রমাণ জমা দেওয়া যায়নি।")
        );
        return;
      }

      onNotify(
        "success",
        isEn
          ? "Offline advance proof submitted for Banani office verification."
          : "অফলাইন অগ্রিম পেমেন্টের প্রমাণ যাচাইয়ের জন্য জমা হয়েছে।"
      );
      setOpenPaymentBookingId(null);
      setPaymentReference("");
      await onPaymentSubmitted();
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error submitting payment proof."
          : "পেমেন্টের প্রমাণ জমা দিতে নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setSubmittingPayment(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy">
          {isEn
            ? "Bookings & Advance Payments"
            : "বুকিং ও অগ্রিম পেমেন্ট"}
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
            const isFormOpen = openPaymentBookingId === bk.id;
            const selectedOnlineProvider: PaymentProvider =
              onlineProviderByBooking[bk.id] || "SSLCOMMERZ";
            const onlineAmountValue =
              onlineAmountByBooking[bk.id] ?? String(getSuggestedAmount(bk));
            const isInitiatingOnline = initiatingOnlineBookingId === bk.id;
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
                      onClick={() => {
                        if (isFormOpen) {
                          setOpenPaymentBookingId(null);
                        } else {
                          openOfflinePaymentForm(bk);
                        }
                      }}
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

                {/* Financial Progress */}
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

                {/* Pay Advance Online */}
                {canPayOnline && (
                  <form
                    onSubmit={(e) => void handleInitiateOnlinePayment(e, bk)}
                    className="rounded-xl border border-navy/15 bg-ivory/70 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-teal" />
                        <h4 className="text-sm font-bold text-navy">
                          {isEn ? "Pay Advance Online" : "অনলাইনে অগ্রিম পরিশোধ করুন"}
                        </h4>
                      </div>
                      <span className="text-[11px] font-medium text-navy/65">
                        {isEn
                          ? "Instant BDT checkout via SSLCommerz, bKash, or Nagad"
                          : "এসএসএলকমার্জ, বিকাশ বা নগদে তাৎক্ষণিক বিডিটি পেমেন্ট"}
                      </span>
                    </div>

                    <div className="grid gap-3 md:grid-cols-12 items-end">
                      <div className="md:col-span-6">
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {isEn ? "Select Payment Gateway" : "পেমেন্ট গেটওয়ে নির্বাচন করুন"}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {ONLINE_PROVIDER_OPTIONS.map((option) => {
                            const active =
                              selectedOnlineProvider === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                  setOnlineProviderByBooking((prev) => ({
                                    ...prev,
                                    [bk.id]: option.value,
                                  }))
                                }
                                className={`rounded-lg border px-2.5 py-2 text-left transition cursor-pointer ${
                                  active
                                    ? "border-teal bg-navy text-white shadow-xs"
                                    : "border-card-border bg-white text-navy hover:border-teal/60"
                                }`}
                              >
                                <span className="block text-xs font-bold leading-tight">
                                  {isEn ? option.labelEn : option.labelBn}
                                </span>
                                <span
                                  className={`block text-[10px] mt-0.5 ${
                                    active ? "text-gold" : "text-navy/60"
                                  }`}
                                >
                                  {isEn ? option.hintEn : option.hintBn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {isEn ? "Amount (BDT)" : "পরিমাণ (বিডিটি)"} *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={onlineAmountValue}
                          onChange={(e) =>
                            setOnlineAmountByBooking((prev) => ({
                              ...prev,
                              [bk.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <button
                          type="submit"
                          disabled={isInitiatingOnline}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-dark transition disabled:opacity-60 cursor-pointer"
                        >
                          {isInitiatingOnline ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5" />
                          )}
                          {isEn ? "Pay Online Now" : "অনলাইনে পরিশোধ করুন"}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {/* Offline Advance Proof Form */}
                {isFormOpen && (
                  <form
                    onSubmit={(e) => void handleSubmitOfflinePayment(e, bk.id)}
                    className="rounded-xl border border-teal/30 bg-teal/5 p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-navy">
                        {isEn
                          ? "Submit Offline Payment Proof (Bank Transfer / Banani Office)"
                          : "অফলাইন পেমেন্টের প্রমাণ জমা দিন (ব্যাংক / বনানী অফিস)"}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setOpenPaymentBookingId(null)}
                        className="text-xs text-navy/60 hover:text-navy cursor-pointer"
                      >
                        {isEn ? "Cancel" : "বাতিল"}
                      </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-navy mb-1">
                          {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম"}
                        </label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                        >
                          <option value="BANK_TRANSFER">
                            {isEn
                              ? "Bank Transfer / BEFTN / NPSB"
                              : "ব্যাংক ট্রান্সফার / বিইএফটিএন"}
                          </option>
                          <option value="OFFICE_CASH">
                            {isEn
                              ? "Banani Office Cash / Cheque Receipt"
                              : "বনানী অফিস ক্যাশ / চেক রসিদ"}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy mb-1">
                          {isEn ? "Amount Paid (BDT)" : "পরিমাণ (বিডিটি)"} *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy mb-1">
                          {isEn
                            ? "Bank Slip / Receipt Reference"
                            : "ব্যাংক স্লিপ / রসিদ নম্বর"}{" "}
                          *
                        </label>
                        <input
                          type="text"
                          required
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder="e.g. EBL-TXN-2026-9941 or Banani Receipt #108"
                          className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submittingPayment}
                        className="btn-gold py-2 px-5 text-xs disabled:opacity-60"
                      >
                        {submittingPayment ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {isEn
                          ? "Submit for Verification"
                          : "যাচাইয়ের জন্য জমা দিন"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Payment History */}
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
