"use client";

import React, { useState } from "react";
import { Loader2, Plus, UserPlus } from "lucide-react";
import { portalFetchJson } from "../helpers";
import type { PortalLocale, RsvpStatus } from "../types";

interface AddGuestFormProps {
  bookingId: string;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onGuestAdded: (bookingId: string) => Promise<void>;
}

export function AddGuestForm({
  bookingId,
  locale,
  onNotify,
  onClearNotice,
  onGuestAdded,
}: AddGuestFormProps) {
  const isEn = locale === "en";

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestTable, setGuestTable] = useState("");
  const [guestDietary, setGuestDietary] = useState("");
  const [guestRsvp, setGuestRsvp] = useState<RsvpStatus>("INVITED");
  const [addingGuest, setAddingGuest] = useState(false);

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId || !guestName.trim()) return;

    setAddingGuest(true);
    onClearNotice();
    try {
      const res = await portalFetchJson(`/api/v1/bookings/${bookingId}/guests`, {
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
      });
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
      await onGuestAdded(bookingId);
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
  );
}
