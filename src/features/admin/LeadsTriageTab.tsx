"use client";

import React, { useMemo, useState } from "react";
import { Calculator, MessageCircle, Search } from "lucide-react";
import {
  ENQUIRY_STATUSES,
  type AdminEnquiry,
  type AdminToast,
  type ApiErrorPayload,
} from "./types";
import {
  formatBdt,
  formatDate,
  formatLabel,
  statusPillClass,
} from "./helpers";

interface LeadsTriageTabProps {
  enquiries: AdminEnquiry[];
  isEn: boolean;
  onStatusUpdated: (enquiryId: string, status: string) => void;
  onOpenQuoteBuilder: (enquiry: AdminEnquiry) => void;
  onNotify: (toast: AdminToast | null) => void;
}

const FILTER_STATUSES = ["ALL", "NEW", "UNDER_REVIEW", "QUOTED", "CONVERTED"];

export function LeadsTriageTab({
  enquiries,
  isEn,
  onStatusUpdated,
  onOpenQuoteBuilder,
  onNotify,
}: LeadsTriageTabProps) {
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>("ALL");
  const [leadSearch, setLeadSearch] = useState<string>("");
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  const filteredEnquiries = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return enquiries.filter((enq) => {
      if (leadStatusFilter !== "ALL" && enq.status !== leadStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        enq.referenceCode.toLowerCase().includes(q) ||
        enq.contactName.toLowerCase().includes(q) ||
        enq.contactPhone.toLowerCase().includes(q) ||
        (enq.preferredArea || "").toLowerCase().includes(q) ||
        (enq.eventType || enq.occasionLabel || "").toLowerCase().includes(q)
      );
    });
  }, [enquiries, leadStatusFilter, leadSearch]);

  const handleUpdateLeadStatus = async (enquiryId: string, status: string) => {
    setUpdatingLeadId(enquiryId);
    onNotify(null);
    try {
      const res = await fetch(`/api/v1/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as ApiErrorPayload;
      if (!res.ok) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Could not update enquiry status."
              : "অনুসন্ধানের স্ট্যাটাস আপডেট করা যায়নি।"),
        });
        return;
      }
      onStatusUpdated(enquiryId, status);
      onNotify({
        type: "success",
        text: isEn
          ? `Lead status updated to ${formatLabel(status)}.`
          : `লিড স্ট্যাটাস ${formatLabel(status)} এ হালনাগাদ হয়েছে।`,
      });
    } catch {
      onNotify({
        type: "error",
        text: isEn ? "Network error updating lead." : "নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setUpdatingLeadId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setLeadStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                leadStatusFilter === st
                  ? "bg-navy text-white"
                  : "bg-white border border-card-border text-navy/75 hover:border-teal"
              }`}
            >
              {st === "ALL"
                ? isEn
                  ? "All Leads"
                  : "সব লিড"
                : formatLabel(st)}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45" />
          <input
            type="text"
            value={leadSearch}
            onChange={(e) => setLeadSearch(e.target.value)}
            placeholder={
              isEn
                ? "Search ref, client, phone, area..."
                : "রেফারেন্স, নাম বা এলাকা খুঁজুন..."
            }
            className="w-full rounded-lg border border-card-border bg-white pl-9 pr-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
          />
        </div>
      </div>

      {filteredEnquiries.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-white p-10 text-center text-xs text-navy/65">
          {isEn
            ? "No enquiries match the current filter."
            : "এই ফিল্টারে কোনো অনুসন্ধান পাওয়া যায়নি।"}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEnquiries.map((enq) => {
            const cleanPhone = enq.contactPhone.replace(/[^\d]/g, "");
            const waText = encodeURIComponent(
              `Hello ${enq.contactName}, this is Ontor Event Management regarding your event plan ${enq.referenceCode}.`
            );
            return (
              <div
                key={enq.id}
                className="rounded-2xl border border-card-border bg-white p-5 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-navy px-2 py-0.5 font-mono text-xs font-bold text-gold">
                      {enq.referenceCode}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClass(
                        enq.status
                      )}`}
                    >
                      {formatLabel(enq.status)}
                    </span>
                    <span className="text-xs font-semibold text-teal">
                      {enq.eventType ||
                        enq.occasionLabel ||
                        enq.occasionSlug ||
                        "Custom Event"}
                    </span>
                    <span className="text-[11px] text-navy/55">
                      · {formatDate(enq.createdAt)}
                    </span>
                  </div>

                  <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4 text-xs text-navy/80">
                    <div>
                      <strong className="text-navy">{enq.contactName}</strong>
                      <div className="font-mono text-[11px]">
                        {enq.contactPhone}
                      </div>
                    </div>
                    <div>
                      <span className="text-navy/55">Date & Guests:</span>
                      <div className="font-medium text-navy">
                        {formatDate(enq.eventDate)} · {enq.expectedGuests}{" "}
                        guests
                      </div>
                    </div>
                    <div>
                      <span className="text-navy/55">Venue / Area:</span>
                      <div className="font-medium text-navy">
                        {enq.preferredVenueName ||
                          enq.customVenueNote ||
                          enq.preferredArea ||
                          "Recommend Venue"}
                      </div>
                    </div>
                    <div>
                      <span className="text-navy/55">Budget:</span>
                      <div className="font-mono font-semibold text-navy">
                        {enq.budgetBdt ? formatBdt(enq.budgetBdt) : "Open"}
                      </div>
                    </div>
                  </div>

                  {enq.message && (
                    <p className="text-xs text-navy/70 bg-ivory rounded-lg px-3 py-2">
                      {enq.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end shrink-0">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Update status for ${enq.referenceCode}`}
                      disabled={updatingLeadId === enq.id}
                      value={enq.status}
                      onChange={(e) =>
                        void handleUpdateLeadStatus(enq.id, e.target.value)
                      }
                      className="rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
                    >
                      {ENQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {formatLabel(st)}
                        </option>
                      ))}
                    </select>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      title="Follow up on WhatsApp"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WA
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenQuoteBuilder(enq)}
                    className="btn-gold py-2 px-3.5 text-xs w-full sm:w-auto"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    {isEn ? "Create BDT Quote" : "বিডিটি কোটেশন তৈরি"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
