"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  ExternalLink,
  Handshake,
  MapPin,
  Search,
} from "lucide-react";
import { AREAS } from "@/data/site";
import type { AdminVendorApp, AdminVenue } from "./types";
import { formatLabel, statusPillClass } from "./helpers";

interface VenuesVendorsTabProps {
  venues: AdminVenue[];
  vendors: AdminVendorApp[];
  vendorsForbidden: boolean;
  isEn: boolean;
}

export function VenuesVendorsTab({
  venues,
  vendors,
  vendorsForbidden,
  isEn,
}: VenuesVendorsTabProps) {
  const [venueQuery, setVenueQuery] = useState("");
  const [venueArea, setVenueArea] = useState("");

  const filteredVenues = useMemo(() => {
    const q = venueQuery.trim().toLowerCase();
    return venues.filter((v) => {
      if (venueArea && v.area !== venueArea) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
      );
    });
  }, [venues, venueQuery, venueArea]);

  return (
    <div className="space-y-8">
      {/* Listed Venues Overview */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal" />
              {isEn
                ? `Listed Venue Directory (${filteredVenues.length} / ${venues.length})`
                : `তালিকাভুক্ত ভেন্যু তালিকা (${filteredVenues.length} / ${venues.length})`}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "Dhaka neighborhoods, Cox's Bazar beach resorts, and Sundarbans cruises."
                : "ঢাকা, কক্সবাজার ও সুন্দরবনের বাছাইকৃত ভেন্যুসমূহ।"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/45" />
              <input
                type="text"
                value={venueQuery}
                onChange={(e) => setVenueQuery(e.target.value)}
                placeholder={
                  isEn ? "Search venue name/type..." : "ভেন্যু খুঁজুন..."
                }
                className="rounded-lg border border-card-border bg-white pl-8 pr-3 py-2 text-xs text-navy focus:border-teal focus:outline-none w-52"
              />
            </div>
            <select
              value={venueArea}
              onChange={(e) => setVenueArea(e.target.value)}
              className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
            >
              <option value="">{isEn ? "All Areas" : "সকল এলাকা"}</option>
              {AREAS.filter((a) => a !== "My area is not listed").map(
                (area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVenues.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-card-border bg-white p-4 shadow-sm flex flex-col justify-between gap-2.5 hover:border-gold transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-navy">{v.name}</h3>
                  {v.isPartner && (
                    <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-gold-dark">
                      Partner
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-navy/70 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-teal" />
                  {v.area} · {v.type}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-card-border pt-2.5 text-xs">
                <span className="font-semibold text-navy">
                  {isEn ? "Capacity" : "ধারণক্ষমতা"}: {v.capacity}
                </span>
                <a
                  href={v.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                >
                  Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Incoming Vendor Partnership Applications */}
      <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
        <div className="border-b border-card-border px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <Handshake className="h-5 w-5 text-teal" />
              {isEn
                ? "Incoming Vendor Partnership Applications"
                : "ভেন্ডর পার্টনারশিপ আবেদনসমূহ"}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "Submitted via /vendors/apply by caterers, florists, AV teams, and venues."
                : "/vendors/apply থেকে প্রাপ্ত ভেন্ডর আবেদনসমূহ।"}
            </p>
          </div>
          <span className="rounded-full bg-ivory px-3 py-1 text-xs font-bold text-navy">
            {vendors.length}
          </span>
        </div>

        {vendorsForbidden ? (
          <div className="p-6 text-center text-xs text-navy/65">
            {isEn
              ? "ADMIN or SUPER_ADMIN role required to view vendor applications."
              : "ভেন্ডর আবেদন দেখার জন্য অ্যাডমিন অনুমতি প্রয়োজন।"}
          </div>
        ) : vendors.length === 0 ? (
          <div className="p-8 text-center text-xs text-navy/60">
            {isEn
              ? "No vendor partnership applications submitted yet."
              : "এখনো কোনো ভেন্ডর আবেদন জমা হয়নি।"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                <tr>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Areas</th>
                  <th className="px-5 py-3">Portfolio</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {vendors.map((v) => (
                  <tr key={v.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3">
                      <div className="font-bold text-navy">
                        {v.businessName}
                      </div>
                      {v.notes && (
                        <div className="text-[11px] text-navy/60 max-w-xs truncate">
                          {v.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-navy">
                        {v.contactName || v.contactPerson || "-"}
                      </div>
                      <div className="text-[11px] text-navy/65">
                        {v.phone} · {v.email}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-semibold text-teal">
                      {formatLabel(v.category || v.serviceCategory || "OTHER")}
                    </td>
                    <td className="px-5 py-3 text-navy/75">
                      {Array.isArray(v.serviceAreas)
                        ? v.serviceAreas.join(", ")
                        : v.coverageAreas || "-"}
                    </td>
                    <td className="px-5 py-3">
                      {v.portfolioUrl ? (
                        <a
                          href={v.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                        >
                          Link <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                          v.status
                        )}`}
                      >
                        {formatLabel(v.status)}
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
