"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { portalFetchJson } from "../helpers";
import type { PortalLocale } from "../types";

interface OfflinePaymentFormProps {
  bookingId: string;
  suggestedAmountBdt: number;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onSubmitted: () => Promise<void>;
  onCancel: () => void;
}

export function OfflinePaymentForm({
  bookingId,
  suggestedAmountBdt,
  locale,
  onNotify,
  onClearNotice,
  onSubmitted,
  onCancel,
}: OfflinePaymentFormProps) {
  const isEn = locale === "en";

  const [paymentAmount, setPaymentAmount] = useState<string>(
    String(suggestedAmountBdt)
  );
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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
      setPaymentReference("");
      await onSubmitted();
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
    <form
      onSubmit={(e) => void handleSubmit(e)}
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
          onClick={onCancel}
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
            {isEn ? "Bank Slip / Receipt Reference" : "ব্যাংক স্লিপ / রসিদ নম্বর"}{" "}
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
          {isEn ? "Submit for Verification" : "যাচাইয়ের জন্য জমা দিন"}
        </button>
      </div>
    </form>
  );
}
