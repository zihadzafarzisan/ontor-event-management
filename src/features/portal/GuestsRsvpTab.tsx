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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#27221A]/20 pb-5">
        <div>
          <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
            {isEn ? "ATTENDANCE & CHECK-IN" : "অতিথি ও আরএসভিপি"}
          </span>
          <h2 className="ontor-h3 text-[#27221A]">
            {isEn ? "Guest & RSVP Manager" : "অতিথি ও আরএসভিপি ব্যবস্থাপনা"}
          </h2>
          <p className="ontor-p-sm text-[#27221A]/70 mt-1">
            {isEn
              ? "Import guests in bulk, share personal RSVP links, track attendance, and check guests in at the door."
              : "একসাথে সিএসভি ইমপোর্ট করুন, ব্যক্তিগত আরএসভিপি লিংক পাঠান এবং অতিথিদের উপস্থিতি ও চেক-ইন পরিচালনা করুন।"}
          </p>
        </div>

        {bookings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="ontor-h6 text-[#27221A]/70">
              {isEn ? "BOOKING:" : "বুকিং:"}
            </label>
            <select
              value={selectedBookingId}
              onChange={(e) => onSelectBooking(e.target.value)}
              className="border border-[#27221A]/25 bg-[#FCF6EC] px-3 py-2 text-xs font-semibold text-[#27221A] focus:border-[#27221A] focus:outline-none"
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
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 ontor-h6 transition-colors cursor-pointer ${
                showImportDrawer
                  ? "border-[#27221A] bg-[#27221A] text-[#FCF6EC]"
                  : "border-[#27221A]/30 bg-[#F3EDE2] text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC]"
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>{isEn ? "BULK CSV IMPORT" : "সিএসভি বাল্ক ইমপোর্ট"}</span>
            </button>
          </div>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-12 text-center space-y-2.5">
          <Users className="mx-auto h-9 w-9 text-[#27221A]/30" />
          <h3 className="ontor-h4 text-[#27221A]">
            {isEn
              ? "Create a booking to manage guests"
              : "অতিথি তালিকা পরিচালনার জন্য একটি বুকিং প্রয়োজন"}
          </h3>
          <p className="ontor-p-sm text-[#27221A]/70">
            {isEn
              ? "Once a quotation is approved, your booking will appear here for RSVP management."
              : "কোটেশন অনুমোদনের পর বুকিং তৈরি হলে এখান থেকে অতিথি যুক্ত করতে পারবেন।"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-l border-[#27221A]/20">
            <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-4">
              <p className="ontor-h6 text-emerald-800">
                {isEn ? "ATTENDING" : "উপস্থিত থাকবেন"}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#27221A]">
                {rsvpCounts.attending}
              </p>
            </div>
            <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-4">
              <p className="ontor-h6 text-[#27221A]/60">
                {isEn ? "INVITED" : "আমন্ত্রিত"}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#27221A]">
                {rsvpCounts.invited}
              </p>
            </div>
            <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-4">
              <p className="ontor-h6 text-[#D2942D]">
                {isEn ? "MAYBE" : "সম্ভাব্য"}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#27221A]">
                {rsvpCounts.maybe}
              </p>
            </div>
            <div className="border-r border-b border-[#27221A]/20 bg-[#FCF6EC] p-4">
              <p className="ontor-h6 text-rose-800">
                {isEn ? "DECLINED" : "অপারগ"}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#27221A]">
                {rsvpCounts.declined}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 border-r border-b border-[#27221A]/20 bg-[#F3EDE2] p-4">
              <p className="ontor-h6 text-[#27221A]">
                {isEn ? "CHECKED IN" : "চেক-ইন সম্পন্ন"}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#27221A]">
                {rsvpCounts.checkedIn}
                <span className="ml-1 text-xs font-medium text-[#27221A]/55">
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
