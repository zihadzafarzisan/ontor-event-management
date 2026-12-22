"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  PlusCircle,
  Power,
  RefreshCw,
  Search,
} from "lucide-react";
import { AREAS } from "@/data/site";
import type { AdminToast, ApiErrorPayload } from "../types";

export interface ManagedVenue {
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

export interface VenueCmsSectionProps {
  venues: ManagedVenue[];
  loading: boolean;
  isEn: boolean;
  onVenuesChange: React.Dispatch<React.SetStateAction<ManagedVenue[]>>;
  onRefresh: () => Promise<void> | void;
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

export function VenueCmsSection({
  venues,
  loading,
  isEn,
  onVenuesChange,
  onRefresh,
  onDataChanged,
  onNotify,
}: VenueCmsSectionProps) {
  const [name, setName] = useState("");
  const [area, setArea] = useState("Banani");
  const [type, setType] = useState("5-Star Hotel");
  const [capacityMin, setCapacityMin] = useState("150");
  const [capacityMax, setCapacityMax] = useState("800");
  const [mapUrl, setMapUrl] = useState("");
  const [isPartner, setIsPartner] = useState(true);
  const [creatingVenue, setCreatingVenue] = useState(false);

  const [venueQuery, setVenueQuery] = useState("");
  const [venueStatusFilter, setVenueStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [busyVenueId, setBusyVenueId] = useState<string | null>(null);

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

      onVenuesChange((prev) => [json.data as ManagedVenue, ...prev]);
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
      onVenuesChange((prev) =>
        prev.map((v) => (v.id === updated.id ? updated : v))
      );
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

  const areaOptions = AREAS.filter((a) => a !== "My area is not listed");
  const activeCount = venues.filter((v) => v.isActive).length;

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
            onClick={() => void onRefresh()}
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
    </div>
  );
}
