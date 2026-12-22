"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import type {
  AdminBooking,
  AdminToast,
  ApiErrorPayload,
  PendingPaymentEntry,
  UserRole,
} from "./types";
import {
  formatBdt,
  formatDate,
  formatLabel,
  isAdminRole,
  statusPillClass,
} from "./helpers";

interface BookingsVerifyTabProps {
  bookings: AdminBooking[];
  pendingPayments: PendingPaymentEntry[];
  userRole: UserRole;
  isEn: boolean;
  onPaymentVerified: () => Promise<void>;
  onNotify: (toast: AdminToast | null) => void;
}

export function BookingsVerifyTab({
  bookings,
  pendingPayments,
  userRole,
  isEn,
  onPaymentVerified,
  onNotify,
}: BookingsVerifyTabProps) {
  const [verifyingPaymentId, setVerifyingPaymentId] = useState<string | null>(
    null
  );
  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});

  const handleVerifyPayment = async (paymentId: string, approve: boolean) => {
    setVerifyingPaymentId(paymentId);
    onNotify(null);
    try {
      const res = await fetch(`/api/v1/payments/${paymentId}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approve,
          note: verifyNotes[paymentId]?.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        data?: { booking?: AdminBooking };
      } & ApiErrorPayload;

      if (!res.ok) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Payment verification failed."
              : "পেমেন্ট যাচাই ব্যর্থ হয়েছে।"),
        });
        return;
      }

      onNotify({
        type: "success",
        text: approve
          ? isEn
            ? `Payment verified! Booking ${
                json.data?.booking?.bookingCode ?? ""
              } status is now ${formatLabel(
                json.data?.booking?.status ?? "CONFIRMED"
              )}.`
            : "পেমেন্ট অনুমোদিত হয়েছে এবং বুকিং হালনাগাদ হয়েছে!"
          : isEn
          ? "Offline payment proof rejected."
          : "অফলাইন পেমেন্টের প্রমাণ বাতিল করা হয়েছে।",
      });
      await onPaymentVerified();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error verifying payment."
          : "নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setVerifyingPaymentId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Pending Verification Queue */}
      <div className="rounded-2xl border border-gold/50 bg-notice-bg/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-navy">
              {isEn
                ? "Pending Offline Payment Verification Queue"
                : "যাচাইয়ের অপেক্ষায় থাকা অফলাইন পেমেন্ট"}
            </h2>
            <p className="text-xs text-notice-text">
              {isEn
                ? "Cross-check bank deposit slips or Banani office receipts. Approving automatically updates paid BDT and confirms bookings when advance is met."
                : "ব্যাংক স্লিপ বা বনানী অফিসের রসিদ যাচাই করে অনুমোদন দিন।"}
            </p>
          </div>
          {!isAdminRole(userRole) && (
            <span className="rounded-lg bg-white/80 border border-amber-300 px-3 py-1 text-[11px] font-semibold text-amber-900">
              ADMIN+ role required to approve/reject
            </span>
          )}
        </div>

        {pendingPayments.length === 0 ? (
          <div className="rounded-xl bg-white/80 p-5 text-center text-xs text-navy/65">
            {isEn
              ? "No pending offline payments waiting for verification."
              : "কোনো অফলাইন পেমেন্ট যাচাইয়ের অপেক্ষায় নেই।"}
          </div>
        ) : (
          <div className="space-y-3">
            {pendingPayments.map(({ payment, booking }) => (
              <div
                key={payment.id}
                className="rounded-xl border border-card-border bg-white p-4 shadow-sm flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-navy px-2 py-0.5 font-mono text-[11px] font-bold text-gold">
                      {booking.bookingCode}
                    </span>
                    <span className="font-mono text-sm font-bold text-teal">
                      {formatBdt(payment.amountBdt)}
                    </span>
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      {formatLabel(payment.method)}
                    </span>
                  </div>
                  <p className="text-navy/80">
                    <strong>Ref:</strong>{" "}
                    <span className="font-mono">
                      {payment.referenceNote || payment.referenceNo || "N/A"}
                    </span>{" "}
                    ·{" "}
                    {booking.eventTitle ||
                      booking.occasionLabel ||
                      "Event Booking"}{" "}
                    · {formatDate(payment.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={verifyNotes[payment.id] || ""}
                    onChange={(e) =>
                      setVerifyNotes((prev) => ({
                        ...prev,
                        [payment.id]: e.target.value,
                      }))
                    }
                    placeholder={
                      isEn
                        ? "Verification / rejection note..."
                        : "যাচাইয়ের নোট..."
                    }
                    className="rounded-lg border border-card-border px-2.5 py-1.5 text-xs text-navy focus:border-teal focus:outline-none w-52"
                  />
                  <button
                    type="button"
                    disabled={
                      !isAdminRole(userRole) ||
                      verifyingPaymentId === payment.id
                    }
                    onClick={() => void handleVerifyPayment(payment.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark disabled:opacity-50 cursor-pointer"
                  >
                    {verifyingPaymentId === payment.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {isEn ? "Approve Payment" : "অনুমোদন"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      !isAdminRole(userRole) ||
                      verifyingPaymentId === payment.id
                    }
                    onClick={() => void handleVerifyPayment(payment.id, false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {isEn ? "Reject" : "বাতিল"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Bookings Ledger */}
      <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
        <div className="border-b border-card-border px-5 py-3.5">
          <h3 className="text-sm font-bold text-navy">
            {isEn ? "Bookings Ledger" : "সকল বুকিং লেজার"} ({bookings.length})
          </h3>
        </div>
        {bookings.length === 0 ? (
          <div className="p-8 text-center text-xs text-navy/60">
            {isEn ? "No bookings yet." : "কোনো বুকিং পাওয়া যায়নি।"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                <tr>
                  <th className="px-5 py-3">Booking Code</th>
                  <th className="px-5 py-3">Event & Date</th>
                  <th className="px-5 py-3 text-right">Total BDT</th>
                  <th className="px-5 py-3 text-right">Advance Req.</th>
                  <th className="px-5 py-3 text-right">Paid BDT</th>
                  <th className="px-5 py-3">Payments</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {bookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3 font-mono font-bold text-navy">
                      {bk.bookingCode}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-navy">
                        {bk.eventTitle || bk.occasionLabel || "Event Booking"}
                      </div>
                      <div className="text-[11px] text-navy/60">
                        {formatDate(bk.eventDate)} · {bk.confirmedGuests} guests
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-navy">
                      {formatBdt(bk.totalAmountBdt)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-gold-dark">
                      {formatBdt(bk.advanceRequiredBdt)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-teal">
                      {formatBdt(bk.totalPaidBdt)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(bk.payments || []).length === 0 ? (
                          <span className="text-navy/45">-</span>
                        ) : (
                          (bk.payments || []).map((p) => (
                            <span
                              key={p.id}
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusPillClass(
                                p.status
                              )}`}
                            >
                              {formatBdt(p.amountBdt)} · {formatLabel(p.status)}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                          bk.status
                        )}`}
                      >
                        {formatLabel(bk.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
