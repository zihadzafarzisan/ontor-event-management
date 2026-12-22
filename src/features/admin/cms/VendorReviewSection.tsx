"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Handshake,
  Loader2,
  XCircle,
} from "lucide-react";
import type { AdminToast, AdminVendorApp, ApiErrorPayload } from "../types";
import { formatLabel, statusPillClass } from "../helpers";

export interface VendorReviewSectionProps {
  vendors: AdminVendorApp[];
  loading: boolean;
  isEn: boolean;
  onVendorsChange: React.Dispatch<React.SetStateAction<AdminVendorApp[]>>;
  onDataChanged: () => Promise<void> | void;
  onNotify: (toast: AdminToast) => void;
}

export function VendorReviewSection({
  vendors,
  loading,
  isEn,
  onVendorsChange,
  onDataChanged,
  onNotify,
}: VendorReviewSectionProps) {
  const [vendorStatusFilter, setVendorStatusFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");
  const [busyVendorId, setBusyVendorId] = useState<string | null>(null);

  const handleReviewVendor = async (
    vendor: AdminVendorApp,
    status: "APPROVED" | "REJECTED"
  ) => {
    setBusyVendorId(vendor.id);
    try {
      const res = await fetch(
        `/api/v1/admin/vendors/${encodeURIComponent(vendor.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const json = (await res.json()) as {
        data?: AdminVendorApp;
      } & ApiErrorPayload;

      if (!res.ok || !json.data) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Failed to review vendor application."
              : "ভেন্ডর আবেদন আপডেট করা যায়নি।"),
        });
        return;
      }

      const updated = json.data;
      onVendorsChange((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      onNotify({
        type: "success",
        text: isEn
          ? `${vendor.businessName} marked as ${formatLabel(status)}.`
          : `${vendor.businessName} এখন ${status === "APPROVED" ? "অনুমোদিত" : "প্রত্যাখ্যাত"}।`,
      });
      await onDataChanged();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error while updating vendor application."
          : "ভেন্ডর রিভিউয়ের সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setBusyVendorId(null);
    }
  };

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      if (vendorStatusFilter === "ALL") return true;
      if (vendorStatusFilter === "PENDING") {
        return v.status === "SUBMITTED" || v.status === "UNDER_REVIEW";
      }
      return v.status === vendorStatusFilter;
    });
  }, [vendors, vendorStatusFilter]);

  const pendingVendorCount = vendors.filter(
    (v) => v.status === "SUBMITTED" || v.status === "UNDER_REVIEW"
  ).length;

  return (
    <section className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
      <div className="border-b border-card-border px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <Handshake className="h-5 w-5 text-teal" />
            {isEn
              ? `Vendor Applications Review Queue (${pendingVendorCount} pending)`
              : `ভেন্ডর আবেদন রিভিউ কিউ (${pendingVendorCount} অপেক্ষমাণ)`}
          </h2>
          <p className="text-xs text-navy/65">
            {isEn
              ? "Approve or reject partner applications with automatic audit logging."
              : "অডিট লগসহ এক ক্লিকে ভেন্ডর আবেদন অনুমোদন বা প্রত্যাখ্যান করুন।"}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map(
            (filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setVendorStatusFilter(filter)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  vendorStatusFilter === filter
                    ? "bg-navy text-white"
                    : "bg-ivory text-navy/75 hover:text-navy"
                }`}
              >
                {formatLabel(filter)}
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-navy/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-teal" />
          {isEn ? "Loading vendor queue..." : "ভেন্ডর তালিকা লোড হচ্ছে..."}
        </div>
      ) : filteredVendors.length === 0 ? (
        <div className="p-8 text-center text-xs text-navy/60">
          {isEn
            ? "No vendor applications in this filter."
            : "এই ফিল্টারে কোনো ভেন্ডর আবেদন নেই।"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
              <tr>
                <th className="px-5 py-3">{isEn ? "Business" : "প্রতিষ্ঠান"}</th>
                <th className="px-5 py-3">{isEn ? "Contact" : "যোগাযোগ"}</th>
                <th className="px-5 py-3">{isEn ? "Category & Areas" : "ক্যাটাগরি ও এলাকা"}</th>
                <th className="px-5 py-3">{isEn ? "Status" : "অবস্থা"}</th>
                <th className="px-5 py-3 text-right">{isEn ? "Decision" : "সিদ্ধান্ত"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {filteredVendors.map((vendor) => {
                const busy = busyVendorId === vendor.id;
                return (
                  <tr key={vendor.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5 align-top">
                      <div className="font-bold text-navy">{vendor.businessName}</div>
                      {vendor.portfolioUrl && (
                        <a
                          href={vendor.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-teal hover:underline"
                        >
                          {isEn ? "Portfolio" : "পোর্টফোলিও"}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {vendor.notes && (
                        <p className="mt-1 text-[11px] text-navy/60 max-w-xs">
                          {vendor.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <div className="font-medium text-navy">
                        {vendor.contactName || vendor.contactPerson || "-"}
                      </div>
                      <div className="text-[11px] text-navy/65">
                        {vendor.phone}
                      </div>
                      <div className="text-[11px] text-navy/65">
                        {vendor.email}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <div className="font-semibold text-teal">
                        {formatLabel(vendor.category || vendor.serviceCategory || "OTHER")}
                      </div>
                      <div className="mt-0.5 text-[11px] text-navy/70">
                        {Array.isArray(vendor.serviceAreas)
                          ? vendor.serviceAreas.join(", ")
                          : vendor.coverageAreas || "-"}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                          vendor.status
                        )}`}
                      >
                        {formatLabel(vendor.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy || vendor.status === "APPROVED"}
                          onClick={() => void handleReviewVendor(vendor, "APPROVED")}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 transition cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isEn ? "Approve" : "অনুমোদন"}
                        </button>
                        <button
                          type="button"
                          disabled={busy || vendor.status === "REJECTED"}
                          onClick={() => void handleReviewVendor(vendor, "REJECTED")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-45 transition cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {isEn ? "Reject" : "প্রত্যাখ্যান"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
