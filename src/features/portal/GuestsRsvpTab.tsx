"use client";

import React, { useMemo, useState } from "react";
import { Loader2, Plus, UserPlus, Users } from "lucide-react";
import {
  formatStatusLabel,
  getStatusBadgeClass,
  portalFetchJson,
} from "./helpers";
import type {
  PortalBooking,
  PortalGuest,
  PortalLocale,
  RsvpStatus,
} from "./types";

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

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestTable, setGuestTable] = useState("");
  const [guestDietary, setGuestDietary] = useState("");
  const [guestRsvp, setGuestRsvp] = useState<RsvpStatus>("INVITED");
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestFilter, setGuestFilter] = useState<string>("ALL");

  const rsvpCounts = useMemo(() => {
    const counts = {
      attending: 0,
      invited: 0,
      maybe: 0,
      declined: 0,
    };
    for (const g of guests) {
      if (g.rsvpStatus === "ATTENDING") counts.attending += 1;
      else if (g.rsvpStatus === "DECLINED") counts.declined += 1;
      else if (g.rsvpStatus === "MAYBE") counts.maybe += 1;
      else counts.invited += 1;
    }
    return counts;
  }, [guests]);

  const filteredGuests = useMemo(() => {
    if (guestFilter === "ALL") return guests;
    if (guestFilter === "INVITED") {
      return guests.filter(
        (g) => g.rsvpStatus === "INVITED" || g.rsvpStatus === "PENDING"
      );
    }
    return guests.filter((g) => g.rsvpStatus === guestFilter);
  }, [guests, guestFilter]);

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !guestName.trim()) return;

    setAddingGuest(true);
    onClearNotice();
    try {
      const res = await portalFetchJson(
        `/api/v1/bookings/${selectedBookingId}/guests`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: guestName.trim(),
            phone: guestPhone.trim() || undefined,
            email: guestEmail.trim() || undefined,
            tableNo: guestTable.trim() || undefined,
            dietaryNotes: guestDietary.trim() || undefined,
            rsvpStatus: guestRsvp,
          }),
        }
      );
      if (!res.ok) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn ? "Could not add guest." : "অতিথি যুক্ত করা যায়নি।")
        );
        return;
      }

      setGuestName("");
      setGuestPhone("");
      setGuestEmail("");
      setGuestTable("");
      setGuestDietary("");
      setGuestRsvp("INVITED");
      onNotify(
        "success",
        isEn
          ? "Guest added to your event roster."
          : "অতিথি সফলভাবে তালিকায় যুক্ত হয়েছে।"
      );
      await onGuestAdded(selectedBookingId);
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error adding guest."
          : "অতিথি যুক্ত করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setAddingGuest(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-navy">
            {isEn ? "Guest & RSVP Manager" : "অতিথি ও আরএসভিপি ব্যবস্থাপনা"}
          </h2>
          <p className="text-xs text-navy/70">
            {isEn
              ? "Track attendance, assign seating tables, and note dietary preferences for each booking."
              : "প্রতিটি বুকিংয়ের অতিথি তালিকা, টেবিল নম্বর ও খাবারের বিশেষ নোট সংরক্ষণ করুন।"}
          </p>
        </div>

        {bookings.length > 0 && (
          <div className="flex items-center gap-2">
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
          {/* RSVP KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
          </div>

          {/* Add Guest Form */}
          <form
            onSubmit={handleAddGuest}
            className="rounded-2xl border border-card-border bg-white p-5 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-bold text-navy flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-teal" />
              {isEn ? "Add Guest to Roster" : "তালিকায় নতুন অতিথি যুক্ত করুন"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isEn ? "Full Name *" : "পূর্ণ নাম *"}
                className="rounded-lg border border-card-border px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none lg:col-span-2"
              />
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder={isEn ? "Phone (+8801...)" : "মোবাইল"}
                className="rounded-lg border border-card-border px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              />
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder={isEn ? "Email" : "ইমেইল"}
                className="rounded-lg border border-card-border px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              />
              <input
                type="text"
                value={guestTable}
                onChange={(e) => setGuestTable(e.target.value)}
                placeholder={isEn ? "Table No. (e.g. VIP-1)" : "টেবিল নং"}
                className="rounded-lg border border-card-border px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              />
              <select
                value={guestRsvp}
                onChange={(e) => setGuestRsvp(e.target.value as RsvpStatus)}
                className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              >
                <option value="INVITED">Invited</option>
                <option value="ATTENDING">Attending</option>
                <option value="MAYBE">Maybe</option>
                <option value="DECLINED">Declined</option>
              </select>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={guestDietary}
                onChange={(e) => setGuestDietary(e.target.value)}
                placeholder={
                  isEn
                    ? "Dietary notes (e.g. Vegetarian, No Beef, Diabetic-friendly)"
                    : "খাবারের নোট (যেমন: নিরামিষ, চিনিমুক্ত)"
                }
                className="flex-1 rounded-lg border border-card-border px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
              />
              <button
                type="submit"
                disabled={addingGuest}
                className="btn-gold py-2 px-5 text-xs disabled:opacity-60 shrink-0"
              >
                {addingGuest ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                {isEn ? "Add Guest" : "অতিথি যুক্ত করুন"}
              </button>
            </div>
          </form>

          {/* Guest Roster Table */}
          <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-card-border px-5 py-3.5">
              <h3 className="text-sm font-bold text-navy">
                {isEn ? "Guest Roster" : "অতিথি তালিকা"} ({filteredGuests.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "ATTENDING", "INVITED", "MAYBE", "DECLINED"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setGuestFilter(st)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        guestFilter === st
                          ? "bg-navy text-white"
                          : "bg-ivory text-navy/70 hover:text-navy"
                      }`}
                    >
                      {st === "ALL"
                        ? isEn
                          ? "All"
                          : "সব"
                        : formatStatusLabel(st)}
                    </button>
                  )
                )}
              </div>
            </div>

            {loadingGuests ? (
              <div className="p-8 text-center text-xs text-navy/60 flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-teal" />
                {isEn ? "Loading guest roster..." : "অতিথি তালিকা লোড হচ্ছে..."}
              </div>
            ) : filteredGuests.length === 0 ? (
              <div className="p-8 text-center text-xs text-navy/60">
                {isEn
                  ? "No guests match this filter."
                  : "এই ফিল্টারে কোনো অতিথি পাওয়া যায়নি।"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                    <tr>
                      <th className="px-5 py-3">
                        {isEn ? "Guest Name" : "নাম"}
                      </th>
                      <th className="px-5 py-3">
                        {isEn ? "Contact" : "যোগাযোগ"}
                      </th>
                      <th className="px-5 py-3">
                        {isEn ? "Table" : "টেবিল"}
                      </th>
                      <th className="px-5 py-3">
                        {isEn ? "Dietary Notes" : "খাবারের নোট"}
                      </th>
                      <th className="px-5 py-3">
                        {isEn ? "RSVP Status" : "আরএসভিপি"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {filteredGuests.map((g) => (
                      <tr key={g.id} className="hover:bg-ivory/40">
                        <td className="px-5 py-3 font-semibold text-navy">
                          {g.fullName}
                        </td>
                        <td className="px-5 py-3 text-navy/75">
                          <div>{g.phone || "-"}</div>
                          {g.email && (
                            <div className="text-[11px] text-navy/55">
                              {g.email}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3 font-mono text-navy">
                          {g.tableNo || g.tableNumber || "-"}
                        </td>
                        <td className="px-5 py-3 text-navy/75">
                          {g.dietaryNotes || "-"}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                              g.rsvpStatus
                            )}`}
                          >
                            {formatStatusLabel(g.rsvpStatus)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
