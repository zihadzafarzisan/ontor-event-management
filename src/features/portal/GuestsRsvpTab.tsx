"use client";

import React, { useMemo, useState } from "react";
import { FileSpreadsheet, Users } from "lucide-react";
import { AddGuestForm } from "./guests/AddGuestForm";
import { GuestCsvImportPanel } from "./guests/GuestCsvImportPanel";
import {
  GuestRosterTable,
  type GuestRowRecord,
} from "./guests/GuestRosterTable";
import type { PortalBooking, PortalGuest, PortalLocale } from "./types";

interface GuestsRsvpTabProps {
  bookings: PortalBooking[];
  selectedBookingId: string;
  onSelectBooking: (bookingId: string) => void;
  guests: PortalGuest[];
  loadingGuests: boolean;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onGuestAdded: (bookingId: string) => Promise<void>;
}

export function GuestsRsvpTab({
  bookings,
  selectedBookingId,
  onSelectBooking,
  guests,
  loadingGuests,
  locale,
  onNotify,
  onClearNotice,
  onGuestAdded,
}: GuestsRsvpTabProps) {
  const isEn = locale === "en";
  const typedGuests = guests as GuestRowRecord[];

  const [showImportDrawer, setShowImportDrawer] = useState(false);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) ?? null,
    [bookings, selectedBookingId]
  );

  const rsvpCounts = useMemo(() => {
    const counts = {
      attending: 0,
      invited: 0,
      maybe: 0,
      declined: 0,
      checkedIn: 0,
    };
    for (const g of typedGuests) {
      if (g.rsvpStatus === "ATTENDING") counts.attending += 1;
      else if (g.rsvpStatus === "DECLINED") counts.declined += 1;
      else if (g.rsvpStatus === "MAYBE") counts.maybe += 1;
      else counts.invited += 1;
      if (g.checkedIn) counts.checkedIn += 1;
    }
    return counts;
  }, [typedGuests]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-navy">
            {isEn ? "Guest & RSVP Manager" : "অতিথি ও আরএসভিপি ব্যবস্থাপনা"}
          </h2>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Import guests in bulk, share personal RSVP links, track attendance, and check guests in at the door."
              : "একসাথে সিএসভি ইমপোর্ট করুন, ব্যক্তিগত আরএসভিপি লিংক পাঠান এবং অতিথিদের উপস্থিতি ও চেক-ইন পরিচালনা করুন।"}
          </p>
        </div>

        {bookings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold text-navy">
              {isEn ? "Booking:" : "বুকিং:"}
            </label>
            <select
              value={selectedBookingId}
              onChange={(e) => onSelectBooking(e.target.value)}
              className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bookingCode} · {b.eventTitle || b.occasionLabel || "Event"}{" "}
                  ({b.confirmedGuests} guests)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowImportDrawer((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                showImportDrawer
                  ? "border-navy bg-navy text-white"
                  : "border-teal bg-teal/10 text-teal hover:bg-teal hover:text-white"
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>{isEn ? "Bulk CSV Import" : "সিএসভি বাল্ক ইমপোর্ট"}</span>
            </button>
          </div>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
          <Users className="mx-auto h-10 w-10 text-navy/30" />
          <h3 className="text-base font-bold text-navy">
            {isEn
              ? "Create a booking to manage guests"
              : "অতিথি তালিকা পরিচালনার জন্য একটি বুকিং প্রয়োজন"}
          </h3>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Once a quotation is approved, your booking will appear here for RSVP management."
              : "কোটেশন অনুমোদনের পর বুকিং তৈরি হলে এখান থেকে অতিথি যুক্ত করতে পারবেন।"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-semibold text-emerald-800">
                {isEn ? "Attending" : "উপস্থিত থাকবেন"}
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">
                {rsvpCounts.attending}
              </p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <p className="text-xs font-semibold text-sky-800">
                {isEn ? "Invited" : "আমন্ত্রিত"}
              </p>
              <p className="mt-1 text-2xl font-bold text-sky-900">
                {rsvpCounts.invited}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-semibold text-amber-800">
                {isEn ? "Maybe" : "সম্ভাব্য"}
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-900">
                {rsvpCounts.maybe}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <p className="text-xs font-semibold text-rose-800">
                {isEn ? "Declined" : "অপারগ"}
              </p>
              <p className="mt-1 text-2xl font-bold text-rose-900">
                {rsvpCounts.declined}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-teal/30 bg-teal/10 p-4 sm:col-span-1">
              <p className="text-xs font-semibold text-teal-dark">
                {isEn ? "Checked In" : "চেক-ইন সম্পন্ন"}
              </p>
              <p className="mt-1 text-2xl font-bold text-navy">
                {rsvpCounts.checkedIn}
                <span className="ml-1 text-xs font-medium text-navy/55">
                  / {typedGuests.length}
                </span>
              </p>
            </div>
          </div>

          {showImportDrawer && (
            <GuestCsvImportPanel
              bookingId={selectedBookingId}
              locale={locale}
              onNotify={onNotify}
              onClearNotice={onClearNotice}
              onImported={onGuestAdded}
              onClose={() => setShowImportDrawer(false)}
            />
          )}

          <AddGuestForm
            bookingId={selectedBookingId}
            locale={locale}
            onNotify={onNotify}
            onClearNotice={onClearNotice}
            onGuestAdded={onGuestAdded}
          />

          <GuestRosterTable
            bookingId={selectedBookingId}
            selectedBooking={selectedBooking}
            guests={typedGuests}
            loadingGuests={loadingGuests}
            locale={locale}
            onNotify={onNotify}
            onClearNotice={onClearNotice}
            onGuestUpdated={onGuestAdded}
          />
        </>
      )}
    </div>
  );
}
