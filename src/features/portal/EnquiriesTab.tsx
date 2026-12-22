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
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-navy">
            {isEn ? "Submitted Event Plans" : "জমা দেওয়া ইভেন্ট পরিকল্পনা"}
          </h2>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Every enquiry receives a unique reference code and a free itemised BDT quotation."
              : "প্রতিটি অনুসন্ধানের জন্য একটি রেফারেন্স কোড ও বিনামূল্যে বিডিটি কোটেশন দেওয়া হয়।"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="btn-gold py-2.5 px-4 text-xs"
          >
            <Plus className="h-4 w-4" />
            {isEn ? "Submit New Enquiry" : "নতুন অনুসন্ধান জমা দিন"}
          </button>
          <Link
            href="/#planner"
            className="btn-outline-navy py-2.5 px-4 text-xs"
          >
            {isEn ? "Open Event Designer" : "ইভেন্ট ডিজাইনার খুলুন"}
          </Link>
        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-3">
          <ClipboardList className="mx-auto h-10 w-10 text-navy/30" />
          <h3 className="text-base font-bold text-navy">
            {isEn ? "No enquiries yet" : "এখনো কোনো অনুসন্ধান নেই"}
          </h3>
          <p className="text-xs text-navy/70 max-w-md mx-auto">
            {isEn
              ? "Start designing your wedding, corporate event, or celebration online to receive an itemised BDT quotation from our Banani team."
              : "অনলাইনে আপনার ইভেন্ট ডিজাইন শুরু করুন এবং আমাদের বনানী টিম থেকে বিস্তারিত বিডিটি কোটেশন পান।"}
          </p>
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="btn-gold text-xs"
          >
            {isEn ? "Design Your First Event" : "প্রথম ইভেন্ট ডিজাইন করুন"}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-card-border bg-white p-5 shadow-sm space-y-4 hover:border-gold transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-md bg-navy/5 border border-navy/15 px-2 py-0.5 font-mono text-xs font-bold text-navy">
                    {enq.referenceCode}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-navy">
                    {enq.eventType ||
                      enq.occasionLabel ||
                      enq.occasionSlug ||
                      (isEn ? "Custom Event" : "কাস্টম ইভেন্ট")}
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusBadgeClass(
                    enq.status
                  )}`}
                >
                  {formatStatusLabel(enq.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-ivory p-3 text-xs">
                <div className="flex items-center gap-2 text-navy/80">
                  <Users className="h-3.5 w-3.5 text-teal shrink-0" />
                  <span>
                    <strong>{enq.expectedGuests}</strong>{" "}
                    {isEn ? "guests" : "অতিথি"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-navy/80">
                  <Calendar className="h-3.5 w-3.5 text-teal shrink-0" />
                  <span>{formatDate(enq.eventDate, locale)}</span>
                </div>
                <div className="col-span-2 flex items-start gap-2 text-navy/80">
                  <MapPin className="h-3.5 w-3.5 text-teal shrink-0 mt-0.5" />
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
                <p className="text-xs text-navy/75 line-clamp-2">
                  “{enq.message}”
                </p>
              )}

              <div className="flex items-center justify-between border-t border-card-border pt-3 text-[11px] text-navy/60">
                <span>
                  {isEn ? "Submitted" : "জমা দেওয়া"}:{" "}
                  {formatDate(enq.createdAt, locale)}
                </span>
                {enq.budgetBdt ? (
                  <span className="font-semibold text-navy">
                    {isEn ? "Budget" : "বাজেট"}: {formatBdt(enq.budgetBdt)}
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
