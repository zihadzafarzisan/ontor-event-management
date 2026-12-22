"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { BookingMessagesPanel } from "@/features/messages/BookingMessagesPanel";
import type { AdminBooking, AdminToast, UserRole } from "./types";
import { formatDate, isAdminRole } from "./helpers";
import { UserRbacSection } from "./governance/UserRbacSection";
import { AuditLogsSection } from "./governance/AuditLogsSection";

interface GovernanceTabProps {
  currentUserId: string;
  userRole: UserRole;
  bookings: AdminBooking[];
  isEn: boolean;
  onNotify: (toast: AdminToast) => void;
}

export function GovernanceTab({
  currentUserId,
  userRole,
  bookings,
  isEn,
  onNotify,
}: GovernanceTabProps) {
  const canAdmin = isAdminRole(userRole);
  const [auditRefreshKey, setAuditRefreshKey] = useState(0);
  const [selectedBookingId, setSelectedBookingId] = useState<string>(
    bookings[0]?.id ?? ""
  );

  useEffect(() => {
    if (!selectedBookingId && bookings.length > 0) {
      setSelectedBookingId(bookings[0].id);
    } else if (
      selectedBookingId &&
      bookings.length > 0 &&
      !bookings.some((b) => b.id === selectedBookingId)
    ) {
      setSelectedBookingId(bookings[0].id);
    }
  }, [bookings, selectedBookingId]);

  const selectedBooking =
    bookings.find((b) => b.id === selectedBookingId) ?? bookings[0] ?? null;

  return (
    <div className="space-y-8">
      <UserRbacSection
        currentUserId={currentUserId}
        canAdmin={canAdmin}
        isEn={isEn}
        onNotify={onNotify}
        onUserUpdated={() => setAuditRefreshKey((k) => k + 1)}
      />

      <AuditLogsSection
        canAdmin={canAdmin}
        isEn={isEn}
        onNotify={onNotify}
        refreshKey={auditRefreshKey}
      />

      {/* Booking Messages Quick View */}
      <section className="rounded-2xl border border-card-border bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-card-border pb-3">
          <div>
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-teal" />
              {isEn
                ? "Booking Messages Quick View"
                : "বুকিং বার্তা কুইক ভিউ"}
            </h2>
            <p className="text-xs text-navy/65">
              {isEn
                ? "Respond directly to client booking threads and trigger WhatsApp alerts."
                : "ক্লায়েন্টের বুকিং থ্রেডে সরাসরি উত্তর দিন এবং হোয়াটসঅ্যাপ নোটিফিকেশন পাঠান।"}
            </p>
          </div>

          {bookings.length > 0 && (
            <select
              aria-label={isEn ? "Select booking" : "বুকিং নির্বাচন করুন"}
              value={selectedBooking?.id ?? ""}
              onChange={(e) => setSelectedBookingId(e.target.value)}
              className="rounded-lg border border-card-border bg-ivory/40 px-3 py-2 text-xs font-semibold text-navy focus:border-teal focus:bg-white focus:outline-none max-w-xs"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bookingCode} - {b.eventTitle || b.occasionLabel || formatDate(b.eventDate)}
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedBooking ? (
          <BookingMessagesPanel
            bookingId={selectedBooking.id}
            bookingCode={selectedBooking.bookingCode}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-card-border bg-ivory/40 p-8 text-center text-xs text-navy/60">
            {isEn
              ? "No bookings available yet to display messages."
              : "বার্তা দেখানোর জন্য এখনো কোনো বুকিং নেই।"}
          </div>
        )}
      </section>
    </div>
  );
}
