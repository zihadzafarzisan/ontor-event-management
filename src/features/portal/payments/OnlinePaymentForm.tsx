"use client";

import React, { useState } from "react";
import { CreditCard, ExternalLink, Loader2 } from "lucide-react";
import { portalFetchJson } from "../helpers";
import type { PortalLocale } from "../types";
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

interface OnlinePaymentFormProps {
  bookingId: string;
  suggestedAmountBdt: number;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
}

export function OnlinePaymentForm({
  bookingId,
  suggestedAmountBdt,
  locale,
  onNotify,
  onClearNotice,
}: OnlinePaymentFormProps) {
  const isEn = locale === "en";

  const [provider, setProvider] = useState<PaymentProvider>("SSLCOMMERZ");
  const [customAmount, setCustomAmount] = useState<string | null>(null);
  const [initiating, setInitiating] = useState(false);

  const amountValue = customAmount ?? String(suggestedAmountBdt);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountValue);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      onNotify(
        "error",
        isEn
          ? "Please enter a valid positive BDT amount for online payment."
          : "অনলাইন পেমেন্টের জন্য সঠিক টাকার পরিমাণ লিখুন।"
      );
      return;
    }

    setInitiating(true);
    onClearNotice();
    try {
      const res = await portalFetchJson<CheckoutSessionResult>(
        `/api/v1/bookings/${bookingId}/payments/initiate`,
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
      setInitiating(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="border border-[#27221A]/20 bg-[#F3EDE2] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[#D2942D]" />
          <h4 className="ontor-h5 text-[#27221A]">
            {isEn ? "PAY ADVANCE ONLINE" : "অনলাইনে অগ্রিম পরিশোধ করুন"}
          </h4>
        </div>
        <span className="ontor-h6 text-[#27221A]/60">
          {isEn
            ? "INSTANT BDT CHECKOUT VIA SSLCOMMERZ, BKASH, OR NAGAD"
            : "এসএসএলকমার্জ, বিকাশ বা নগদে তাৎক্ষণিক বিডিটি পেমেন্ট"}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-12 items-end">
        <div className="md:col-span-6">
          <label className="block ontor-h6 text-[#27221A]/70 mb-1.5">
            {isEn ? "SELECT PAYMENT GATEWAY" : "পেমেন্ট গেটওয়ে নির্বাচন করুন"}
          </label>
          <div className="grid grid-cols-3 border-t border-l border-[#27221A]/20">
            {ONLINE_PROVIDER_OPTIONS.map((option) => {
              const active = provider === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setProvider(option.value)}
                  className={`border-r border-b border-[#27221A]/20 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-[#27221A] text-[#FCF6EC]"
                      : "bg-[#FCF6EC] text-[#27221A] hover:bg-[#FCF6EC]/70"
                  }`}
                >
                  <span className="block text-xs font-bold leading-tight">
                    {isEn ? option.labelEn : option.labelBn}
                  </span>
                  <span
                    className={`block text-[10px] mt-0.5 ${
                      active ? "text-[#D2942D]" : "text-[#27221A]/60"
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
          <label className="block ontor-h6 text-[#27221A]/70 mb-1.5">
            {isEn ? "AMOUNT (BDT) *" : "পরিমাণ (বিডিটি) *"}
          </label>
          <input
            type="number"
            min={1}
            required
            value={amountValue}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-full border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-2.5 text-xs font-mono text-[#27221A] focus:border-[#27221A] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={initiating}
            className="btn-gold w-full py-2.5 disabled:opacity-60"
          >
            {initiating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ExternalLink className="h-3.5 w-3.5" />
            )}
            {isEn ? "PAY ONLINE NOW" : "অনলাইনে পরিশোধ করুন"}
          </button>
        </div>
      </div>
    </form>
  );
}
