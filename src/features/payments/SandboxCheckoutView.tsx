"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import type {
  OnlinePaymentStatus,
  PaymentProvider,
  SandboxPaymentSummary,
} from "@/server/payments/types";

interface SandboxCheckoutViewProps {
  summary: SandboxPaymentSummary;
  successSignature: string;
  failedSignature: string;
}

const PROVIDER_META: Record<
  PaymentProvider,
  {
    nameEn: string;
    nameBn: string;
    badgeClass: string;
    subtitleEn: string;
    subtitleBn: string;
  }
> = {
  SSLCOMMERZ: {
    nameEn: "SSLCommerz",
    nameBn: "এসএসএলকমার্জ",
    badgeClass: "bg-navy text-gold border-gold/40",
    subtitleEn: "Cards, Mobile Banking & Net Banking (BDT)",
    subtitleBn: "কার্ড, মোবাইল ব্যাংকিং ও নেট ব্যাংকিং (বিডিটি)",
  },
  BKASH: {
    nameEn: "bKash",
    nameBn: "বিকাশ",
    badgeClass: "bg-[#d12053] text-white border-[#d12053]",
    subtitleEn: "bKash Tokenized Wallet Checkout (BDT)",
    subtitleBn: "বিকাশ টোকেনাইজড ওয়ালেট চেকআউট (বিডিটি)",
  },
  NAGAD: {
    nameEn: "Nagad",
    nameBn: "নগদ",
    badgeClass: "bg-[#ec1c24] text-white border-[#ec1c24]",
    subtitleEn: "Nagad Merchant Checkout (BDT)",
    subtitleBn: "নগদ মার্চেন্ট চেকআউট (বিডিটি)",
  },
};

function formatBdt(amount: number): string {
  return `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;
}

export function SandboxCheckoutView({
  summary,
  successSignature,
  failedSignature,
}: SandboxCheckoutViewProps) {
  const { locale } = useLocale();
  const router = useRouter();
  const isEn = locale === "en";

  const [paymentStatus, setPaymentStatus] = useState<OnlinePaymentStatus>(
    summary.payment.status
  );
  const [bookingStatus, setBookingStatus] = useState<string>(
    summary.booking.status
  );
  const [submittingAction, setSubmittingAction] = useState<
    "SUCCESS" | "FAILED" | null
  >(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const providerInfo = PROVIDER_META[summary.payment.provider];
  const isAlreadyPaid = paymentStatus === "PAID_ONLINE";

  const triggerWebhook = async (outcome: "SUCCESS" | "FAILED") => {
    setSubmittingAction(outcome);
    setFeedback(null);

    try {
      const signature =
        outcome === "SUCCESS" ? successSignature : failedSignature;
      const gatewayRef = `SBX-${summary.payment.provider}-${Date.now()}`;

      const res = await fetch(
        `/api/v1/webhooks/payments/${summary.payment.provider.toLowerCase()}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transactionRef: summary.payment.transactionRef,
            amountBdt: summary.payment.amountBdt,
            status: outcome,
            signature,
            gatewayRef,
          }),
        }
      );

      const payload = (await res.json().catch(() => null)) as {
        data?: {
          alreadySettled?: boolean;
          payment?: { status?: OnlinePaymentStatus };
          booking?: { status?: string };
        };
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            payload?.error?.message ||
            (isEn
              ? "Webhook call failed. Please retry."
              : "ওয়েবহুক কল ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"),
        });
        return;
      }

      const nextPaymentStatus =
        payload?.data?.payment?.status ||
        (outcome === "SUCCESS" ? "PAID_ONLINE" : "FAILED");
      const nextBookingStatus =
        payload?.data?.booking?.status || bookingStatus;

      setPaymentStatus(nextPaymentStatus);
      setBookingStatus(nextBookingStatus);

      if (outcome === "SUCCESS") {
        setFeedback({
          type: "success",
          text: isEn
            ? "Payment confirmed via signed webhook. Redirecting to My Events Portal..."
            : "স্বাক্ষরিত ওয়েবহুকের মাধ্যমে পেমেন্ট নিশ্চিত হয়েছে। পোর্টালে ফিরে যাওয়া হচ্ছে...",
        });
        const targetUrl = `/my?payment=confirmed&tx=${encodeURIComponent(
          summary.payment.transactionRef
        )}&booking=${encodeURIComponent(summary.booking.bookingCode)}`;
        setTimeout(() => {
          router.push(targetUrl);
          router.refresh();
        }, 700);
      } else {
        setFeedback({
          type: "error",
          text: isEn
            ? "Simulated payment failure recorded. No balance was charged."
            : "সিমুলেটেড পেমেন্ট ব্যর্থতা রেকর্ড করা হয়েছে। কোনো টাকা কাটা হয়নি।",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: isEn
          ? "Network error while sending sandbox webhook."
          : "স্যান্ডবক্স ওয়েবহুক পাঠাতে নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <div className="min-h-[75vh] bg-ivory py-10 md:py-14">
      <div className="section-container max-w-2xl space-y-5">
        <div className="rounded-xl border border-gold/50 bg-notice-bg px-4 py-3 text-xs text-notice-text flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-gold-dark" />
          <div>
            <p className="font-bold">
              {isEn
                ? "Local Developer Sandbox Checkout"
                : "লোকাল ডেভেলপার স্যান্ডবক্স চেকআউট"}
            </p>
            <p className="mt-0.5">
              {isEn
                ? "No real money is charged. Buttons below send HMAC-SHA256 signed webhooks directly to the local payment settlement endpoint."
                : "এখানে কোনো প্রকৃত অর্থ কাটা হবে না। নিচের বাটনগুলো লোকাল পেমেন্ট এন্ডপয়েন্টে HMAC-SHA256 স্বাক্ষরিত ওয়েবহুক পাঠাবে।"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
          <div className="bg-navy px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold" />
                <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                  {isEn ? "Ontor Event Management" : "অন্তর ইভেন্ট ম্যানেজমেন্ট"}
                </span>
              </div>
              <h1 className="text-xl font-bold text-white">
                {isEn ? "Online Advance Checkout" : "অনলাইন অগ্রিম পেমেন্ট চেকআউট"}
              </h1>
              <p className="text-xs text-white/75">
                {isEn ? providerInfo.subtitleEn : providerInfo.subtitleBn}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-wide ${providerInfo.badgeClass}`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              {isEn ? providerInfo.nameEn : providerInfo.nameBn}
            </span>
          </div>

          <div className="p-6 space-y-6">
            <div className="rounded-xl border border-card-border bg-ivory p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-navy/65">
                  {isEn ? "Payable Amount (BDT)" : "পরিশোধযোগ্য পরিমাণ (বিডিটি)"}
                </p>
                <p className="font-mono text-3xl font-bold text-navy mt-0.5">
                  {formatBdt(summary.payment.amountBdt)}
                </p>
              </div>
              <div className="text-right space-y-1">
                <span className="inline-block rounded-md bg-navy px-2.5 py-1 font-mono text-xs font-bold text-gold">
                  {summary.booking.bookingCode}
                </span>
                <p className="font-mono text-[11px] text-navy/70">
                  {summary.payment.transactionRef}
                </p>
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 text-xs rounded-xl border border-card-border p-4 bg-white">
              <div>
                <dt className="text-navy/60">
                  {isEn ? "Event" : "ইভেন্ট"}
                </dt>
                <dd className="font-semibold text-navy mt-0.5">
                  {summary.booking.eventTitle}
                </dd>
              </div>
              <div>
                <dt className="text-navy/60">
                  {isEn ? "Venue" : "ভেন্যু"}
                </dt>
                <dd className="font-semibold text-navy mt-0.5">
                  {summary.booking.venueName ||
                    (isEn ? "To be finalized" : "নির্ধারণাধীন")}
                </dd>
              </div>
              <div>
                <dt className="text-navy/60">
                  {isEn ? "Payment Status" : "পেমেন্টের অবস্থা"}
                </dt>
                <dd className="mt-1">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      paymentStatus === "PAID_ONLINE"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : paymentStatus === "FAILED"
                          ? "bg-rose-50 text-rose-800 border-rose-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {paymentStatus}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-navy/60">
                  {isEn ? "Booking Status" : "বুকিংয়ের অবস্থা"}
                </dt>
                <dd className="mt-1">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      bookingStatus === "CONFIRMED"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {bookingStatus}
                  </span>
                </dd>
              </div>
            </dl>

            {feedback && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
                  feedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="space-y-3 pt-1">
              <button
                type="button"
                disabled={submittingAction !== null || isAlreadyPaid}
                onClick={() => void triggerWebhook("SUCCESS")}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-teal-dark transition disabled:opacity-60 cursor-pointer"
              >
                {submittingAction === "SUCCESS" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {isEn
                  ? "Simulate Successful Payment"
                  : "সফল পেমেন্ট সিমুলেট করুন"}
              </button>

              <button
                type="button"
                disabled={submittingAction !== null || isAlreadyPaid}
                onClick={() => void triggerWebhook("FAILED")}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-100 transition disabled:opacity-60 cursor-pointer"
              >
                {submittingAction === "FAILED" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {isEn
                  ? "Simulate Failed Payment"
                  : "ব্যর্থ পেমেন্ট সিমুলেট করুন"}
              </button>

              <Link
                href="/my"
                className="w-full btn-outline-navy py-2.5 text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                {isEn ? "Cancel & Return to /my" : "বাতিল করুন এবং /my-এ ফিরে যান"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
