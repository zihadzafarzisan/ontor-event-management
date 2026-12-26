"use client";

import React from "react";
import Link from "next/link";
import { Calendar, ClipboardList, MapPin, Plus, Users } from "lucide-react";
import {
  formatBdt,
  formatDate,
  formatStatusLabel,
  getStatusBadgeClass,
} from "./helpers";
import type { PortalEnquiry, PortalLocale } from "./types";

interface EnquiriesTabProps {
  enquiries: PortalEnquiry[];
  locale: PortalLocale;
  onOpenEnquiry: () => void;
}

export function EnquiriesTab({
  enquiries,
  locale,
  onOpenEnquiry,
}: EnquiriesTabProps) {
  const isEn = locale === "en";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#27221A]/20 pb-5">
        <div>
          <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
            {isEn ? "ENQUIRY LEDGER" : "অনুসন্ধান তালিকা"}
          </span>
          <h2 className="ontor-h3 text-[#27221A]">
            {isEn ? "Submitted Event Plans" : "জমা দেওয়া ইভেন্ট পরিকল্পনা"}
          </h2>
          <p className="ontor-p-sm text-[#27221A]/70 mt-1">
            {isEn
              ? "Every enquiry receives a unique reference code and a free itemised BDT quotation."
              : "প্রতিটি অনুসন্ধানের জন্য একটি রেফারেন্স কোড ও বিনামূল্যে বিডিটি কোটেশন দেওয়া হয়।"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="btn-gold py-2.5 px-4"
          >
            <Plus className="h-3.5 w-3.5" />
            {isEn ? "SUBMIT NEW ENQUIRY" : "নতুন অনুসন্ধান জমা দিন"}
          </button>
          <Link href="/#planner" className="btn-outline-navy py-2.5 px-4">
            {isEn ? "OPEN EVENT DESIGNER" : "ইভেন্ট ডিজাইনার খুলুন"}
          </Link>
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-12 text-center space-y-3">
          <ClipboardList className="mx-auto h-9 w-9 text-[#27221A]/30" />
          <h3 className="ontor-h4 text-[#27221A]">
            {isEn ? "No enquiries yet" : "এখনো কোনো অনুসন্ধান নেই"}
          </h3>
          <p className="ontor-p-sm text-[#27221A]/70 max-w-md mx-auto">
            {isEn
              ? "Start designing your wedding, corporate event, or celebration online to receive an itemised BDT quotation from our Banani team."
              : "অনলাইনে আপনার ইভেন্ট ডিজাইন শুরু করুন এবং আমাদের বনানী টিম থেকে বিস্তারিত বিডিটি কোটেশন পান।"}
          </p>
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="btn-gold mt-2"
          >
            {isEn ? "DESIGN YOUR FIRST EVENT" : "প্রথম ইভেন্ট ডিজাইন করুন"}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="border border-[#27221A]/20 bg-[#FCF6EC] p-6 space-y-4 hover:border-[#27221A] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block bg-[#27221A] px-2 py-0.5 font-mono text-[11px] font-bold text-[#FCF6EC]">
                    {enq.referenceCode}
                  </span>
                  <h3 className="mt-2 ontor-h4 text-[#27221A]">
                    {enq.eventType ||
                      enq.occasionLabel ||
                      enq.occasionSlug ||
                      (isEn ? "Custom Event" : "কাস্টম ইভেন্ট")}
                  </h3>
                </div>
                <span
                  className={`border px-2.5 py-1 ontor-h6 ${getStatusBadgeClass(
                    enq.status
                  )}`}
                >
                  {formatStatusLabel(enq.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-b border-[#27221A]/15 bg-[#F3EDE2] p-4 text-xs">
                <div className="flex items-center gap-2 text-[#27221A]/85">
                  <Users className="h-3.5 w-3.5 text-[#D2942D] shrink-0" />
                  <span>
                    <strong>{enq.expectedGuests}</strong>{" "}
                    {isEn ? "guests" : "অতিথি"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[#27221A]/85">
                  <Calendar className="h-3.5 w-3.5 text-[#D2942D] shrink-0" />
                  <span>{formatDate(enq.eventDate, locale)}</span>
                </div>
                <div className="col-span-2 flex items-start gap-2 text-[#27221A]/85 pt-1 border-t border-[#27221A]/10">
                  <MapPin className="h-3.5 w-3.5 text-[#D2942D] shrink-0 mt-0.5" />
                  <span>
                    {enq.preferredVenueName ||
                      enq.customVenueNote ||
                      enq.preferredArea ||
                      (isEn
                        ? "Ontor team recommendation requested"
                        : "ভেন্যু পরামর্শ চাওয়া হয়েছে")}
                    {enq.preferredArea && enq.preferredVenueName
                      ? ` (${enq.preferredArea})`
                      : ""}
                  </span>
                </div>
              </div>

              {enq.message && (
                <p className="text-xs text-[#27221A]/75 line-clamp-2 italic">
                  &ldquo;{enq.message}&rdquo;
                </p>
              )}

              <div className="flex items-center justify-between pt-1 ontor-h6 text-[#27221A]/60">
                <span>
                  {isEn ? "SUBMITTED" : "জমা দেওয়া"}:{" "}
                  {formatDate(enq.createdAt, locale)}
                </span>
                {enq.budgetBdt ? (
                  <span className="font-mono font-bold text-[#27221A]">
                    {isEn ? "BUDGET" : "বাজেট"}: {formatBdt(enq.budgetBdt)}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
