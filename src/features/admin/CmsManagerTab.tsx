"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Handshake,
  Loader2,
  MapPin,
  PlusCircle,
  Power,
  RefreshCw,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { AREAS } from "@/data/site";
import type { AdminToast, AdminVendorApp, ApiErrorPayload, UserRole } from "./types";
import { extractList, formatLabel, isAdminRole, statusPillClass } from "./helpers";

interface ManagedVenue {
  id: string;
  slug: string;
  name: string;
  area: string;
  type: string;
  capacityMin: number;
  capacityMax: number;
  capacity: string;
  mapUrl: string;
  isPartner: boolean;
  isActive: boolean;
}

interface CmsManagerTabProps {
  userRole: UserRole;
  isEn: boolean;
  onDataChanged: () => Promise<void> | void;
  onNotify: (toast: AdminToast) => void;
}

const VENUE_TYPES = [
  "5-Star Hotel",
  "Boutique Hotel",
  "Convention Hall",
  "Banquet Hall",
  "Private Club",
  "Resort & Lawn",
  "Outdoor Lawn",
  "Conference Center",
  "Auditorium",
  "Beach Resort",
];

export function CmsManagerTab({
  userRole,
  isEn,
  onDataChanged,
  onNotify,
}: CmsManagerTabProps) {
  const canManage = isAdminRole(userRole);

  const [venues, setVenues] = useState<ManagedVenue[]>([]);
  const [vendors, setVendors] = useState<AdminVendorApp[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Venue Form State
  const [name, setName] = useState("");
  const [area, setArea] = useState("Banani");
  const [type, setType] = useState("5-Star Hotel");
  const [capacityMin, setCapacityMin] = useState("150");
  const [capacityMax, setCapacityMax] = useState("800");
  const [mapUrl, setMapUrl] = useState("");
  const [isPartner, setIsPartner] = useState(true);
  const [creatingVenue, setCreatingVenue] = useState(false);

  // Filters & busy IDs
  const [venueQuery, setVenueQuery] = useState("");
  const [venueStatusFilter, setVenueStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [vendorStatusFilter, setVendorStatusFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");
  const [busyVenueId, setBusyVenueId] = useState<string | null>(null);
  const [busyVendorId, setBusyVendorId] = useState<string | null>(null);

  const loadCmsData = useCallback(async () => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [venRes, vndRes] = await Promise.all([
        fetch("/api/v1/admin/venues", { cache: "no-store" }),
        fetch("/api/v1/vendors/apply", { cache: "no-store" }),
      ]);
      if (venRes.ok) {
        const json = await venRes.json();
        setVenues(extractList<ManagedVenue>(json.data, "venues"));
      }
      if (vndRes.ok) {
        const json = await vndRes.json();
        setVendors(extractList<AdminVendorApp>(json.data, "applications"));
      }
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Could not load CMS venues and vendor queue."
          : "সিএমএস ভেন্যু ও ভেন্ডর তালিকা লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, [canManage, isEn, onNotify]);

  useEffect(() => {
    void loadCmsData();
  }, [loadCmsData]);

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreatingVenue(true);
    try {
      const res = await fetch("/api/v1/admin/venues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          area: area.trim(),
          type: type.trim(),
          capacityMin: Number(capacityMin),
          capacityMax: Number(capacityMax),
          mapUrl: mapUrl.trim() || undefined,
          isPartner,
        }),
      });
      const json = (await res.json()) as {
        data?: ManagedVenue;
      } & ApiErrorPayload;

      if (!res.ok || !json.data) {
        const detailMsg = json.error?.details?.[0]?.message;
        onNotify({
          type: "error",
          text:
            detailMsg ||
            json.error?.message ||
            (isEn ? "Failed to add venue." : "নতুন ভেন্যু যোগ করা যায়নি।"),
        });
        return;
      }

      setVenues((prev) => [json.data as ManagedVenue, ...prev]);
      setName("");
      setMapUrl("");
      setCapacityMin("150");
      setCapacityMax("800");
      setIsPartner(true);
      onNotify({
        type: "success",
        text: isEn
          ? `Venue "${json.data.name}" added to the catalog.`
          : `"${json.data.name}" ভেন্যু তালিকায় যুক্ত হয়েছে।`,
      });
      await onDataChanged();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error while creating venue."
          : "ভেন্যু সংরক্ষণের সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setCreatingVenue(false);
    }
  };

  const handleToggleVenueActive = async (venue: ManagedVenue) => {
    setBusyVenueId(venue.id);
    try {
      const nextActive = !venue.isActive;
      const res = nextActive
        ? await fetch(`/api/v1/admin/venues/${encodeURIComponent(venue.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive: true }),
          })
        : await fetch(`/api/v1/admin/venues/${encodeURIComponent(venue.id)}`, {
            method: "DELETE",
          });

      const json = (await res.json()) as {
        data?: ManagedVenue;
      } & ApiErrorPayload;

      if (!res.ok || !json.data) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn ? "Failed to update venue status." : "ভেন্যু স্ট্যাটাস পরিবর্তন হয়নি।"),
        });
        return;
      }

      const updated = json.data;
      setVenues((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      onNotify({
        type: "success",
        text: isEn
          ? `${updated.name} is now ${updated.isActive ? "Active" : "Inactive"}.`
          : `${updated.name} এখন ${updated.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}।`,
      });
      await onDataChanged();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error while toggling venue."
          : "ভেন্যু পরিবর্তনের সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setBusyVenueId(null);
    }
  };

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
      setVendors((prev) =>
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

  const filteredVenues = useMemo(() => {
    const q = venueQuery.trim().toLowerCase();
    return venues.filter((v) => {
      if (venueStatusFilter === "ACTIVE" && !v.isActive) return false;
      if (venueStatusFilter === "INACTIVE" && v.isActive) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
      );
    });
  }, [venues, venueQuery, venueStatusFilter]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      if (vendorStatusFilter === "ALL") return true;
      if (vendorStatusFilter === "PENDING") {
        return v.status === "SUBMITTED" || v.status === "UNDER_REVIEW";
      }
      return v.status === vendorStatusFilter;
    });
  }, [vendors, vendorStatusFilter]);

  if (!canManage) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-700" />
        <h2 className="mt-3 text-base font-bold text-navy">
          {isEn
            ? "Admin Permission Required"
            : "অ্যাডমিন অনুমতি প্রয়োজন"}
        </h2>
        <p className="mt-1 text-xs text-navy/70">
          {isEn
            ? "Only ADMIN or SUPER_ADMIN staff can add/deactivate venues and approve vendor applications."
            : "শুধুমাত্র ADMIN বা SUPER_ADMIN ব্যবহারকারীরা ভেন্যু পরিচালনা ও ভেন্ডর অনুমোদন করতে পারেন।"}
        </p>
      </div>
    );
  }

  const areaOptions = AREAS.filter((a) => a !== "My area is not listed");
  const activeCount = venues.filter((v) => v.isActive).length;
  const pendingVendorCount = vendors.filter(
    (v) => v.status === "SUBMITTED" || v.status === "UNDER_REVIEW"
  ).length;

  return (
    <div className="space-y-8">
      {/* Add New Venue Card */}
      <section className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-card-border pb-3">
          <div>
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-teal" />
              {isEn ? "Add New Venue to Catalog" : "নতুন ভেন্যু যুক্ত করুন"}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "New venues immediately appear in the live event planner and record an audit trail entry."
                : "নতুন ভেন্যু তাৎক্ষণিকভাবে ইভেন্ট প্ল্যানারে প্রদর্শিত হবে এবং অডিট লগে সংরক্ষিত হবে।"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadCmsData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-card-border bg-ivory px-3 py-1.5 text-xs font-semibold text-navy hover:border-teal transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {isEn ? "Refresh" : "রিফ্রেশ"}
          </button>
        </div>

        <form onSubmit={handleCreateVenue} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Venue Name *" : "ভেন্যুর নাম *"}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isEn ? "e.g. Banani Royal Grand Hall" : "যেমন: বনানী রয়্যাল গ্র্যান্ড হল"}
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Area *" : "এলাকা *"}
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            >
              {areaOptions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Venue Type *" : "ভেন্যুর ধরন *"}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            >
              {VENUE_TYPES.map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Min Capacity *" : "সর্বনিম্ন অতিথি *"}
            </label>
            <input
              type="number"
              required
              min={10}
              max={50000}
              value={capacityMin}
              onChange={(e) => setCapacityMin(e.target.value)}
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Max Capacity *" : "সর্বোচ্চ অতিথি *"}
            </label>
            <input
              type="number"
              required
              min={10}
              max={100000}
              value={capacityMax}
              onChange={(e) => setCapacityMax(e.target.value)}
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-navy/70 mb-1">
              {isEn ? "Google Maps URL (Optional)" : "গুগল ম্যাপস লিংক (ঐচ্ছিক)"}
            </label>
            <input
              type="url"
              value={mapUrl}
              onChange={(e) => setMapUrl(e.target.value)}
              placeholder="https://maps.google.com/?q=..."
              className="w-full rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs text-navy focus:border-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={isPartner}
                onChange={(e) => setIsPartner(e.target.checked)}
                className="h-4 w-4 rounded border-card-border text-teal focus:ring-teal"
              />
              {isEn
                ? "Verified Ontor Partner Venue (Priority placement)"
                : "অন্তর পার্টনার ভেন্যু (অগ্রাধিকার তালিকা)"}
            </label>

            <button
              type="submit"
              disabled={creatingVenue}
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-light disabled:opacity-60 transition cursor-pointer"
            >
              {creatingVenue ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <PlusCircle className="h-3.5 w-3.5 text-gold" />
              )}
              {isEn ? "Publish Venue" : "ভেন্যু যুক্ত করুন"}
            </button>
          </div>
        </form>
      </section>

      {/* Live Venues List with Activate / Deactivate Toggle */}
      <section className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
        <div className="border-b border-card-border px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal" />
              {isEn
                ? `Managed Venue Catalog (${activeCount} active / ${venues.length} total)`
                : `ভেন্যু ক্যাটালগ (${activeCount} সক্রিয় / মোট ${venues.length})`}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "Activate or soft-deactivate venues without losing historical bookings."
                : "ঐতিহাসিক বুকিং ঠিক রেখে ভেন্যু সক্রিয় বা নিষ্ক্রিয় করুন।"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/45" />
              <input
                type="text"
                value={venueQuery}
                onChange={(e) => setVenueQuery(e.target.value)}
                placeholder={isEn ? "Filter venues..." : "ভেন্যু খুঁজুন..."}
                className="rounded-lg border border-card-border bg-white pl-8 pr-3 py-1.5 text-xs text-navy focus:border-teal focus:outline-none w-44"
              />
            </div>
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setVenueStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  venueStatusFilter === status
                    ? "bg-navy text-white"
                    : "bg-ivory text-navy/75 hover:text-navy"
                }`}
              >
                {status === "ALL"
                  ? isEn
                    ? "All"
                    : "সব"
                  : status === "ACTIVE"
                    ? isEn
                      ? "Active"
                      : "সক্রিয়"
                    : isEn
                      ? "Inactive"
                      : "নিষ্ক্রিয়"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-navy/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-teal" />
            {isEn ? "Loading venue catalog..." : "ভেন্যু তালিকা লোড হচ্ছে..."}
          </div>
        ) : filteredVenues.length === 0 ? (
          <div className="p-8 text-center text-xs text-navy/60">
            {isEn
              ? "No venues match the current filter."
              : "ফিল্টার অনুযায়ী কোনো ভেন্যু পাওয়া যায়নি।"}
          </div>
        ) : (
          <div className="divide-y divide-card-border max-h-[420px] overflow-y-auto">
            {filteredVenues.map((v) => {
              const busy = busyVenueId === v.id;
              return (
                <div
                  key={v.id}
                  className={`px-5 py-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between ${
                    v.isActive ? "bg-white" : "bg-slate-50/80"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          v.isActive ? "text-navy" : "text-navy/55 line-through"
                        }`}
                      >
                        {v.name}
                      </span>
                      {v.isPartner && (
                        <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-gold-dark">
                          {isEn ? "Partner" : "পার্টনার"}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          v.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-rose-200 bg-rose-50 text-rose-800"
                        }`}
                      >
                        {v.isActive
                          ? isEn
                            ? "Active"
                            : "সক্রিয়"
                          : isEn
                            ? "Inactive"
                            : "নিষ্ক্রিয়"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-navy/65 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-teal" />
                        {v.area}
                      </span>
                      <span>·</span>
                      <span>{v.type}</span>
                      <span>·</span>
                      <span>
                        {isEn ? "Capacity" : "ধারণক্ষমতা"}: {v.capacity} ({v.capacityMin}-{v.capacityMax})
                      </span>
                      <a
                        href={v.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                      >
                        Maps <ExternalLink className="h-3 w-3" />
                      </a>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleVenueActive(v)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                      v.isActive
                        ? "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                        : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    }`}
                  >
                    {busy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Power className="h-3.5 w-3.5" />
                    )}
                    {v.isActive
                      ? isEn
                        ? "Deactivate"
                        : "নিষ্ক্রিয় করুন"
                      : isEn
                        ? "Activate"
                        : "সক্রিয় করুন"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Vendor Applications Review Queue */}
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
    </div>
  );
}
