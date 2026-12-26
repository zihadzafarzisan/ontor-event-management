"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  UserCheck,
} from "lucide-react";
import {
  formatDate,
  formatStatusLabel,
  getStatusBadgeClass,
  portalFetchJson,
} from "../helpers";
import type { PortalBooking, PortalGuest, PortalLocale } from "../types";

export type GuestRowRecord = PortalGuest & {
  rsvpToken?: string | null;
  checkedInAt?: string | null;
};

interface GuestRosterTableProps {
  bookingId: string;
  selectedBooking: PortalBooking | null;
  guests: GuestRowRecord[];
  loadingGuests: boolean;
  locale: PortalLocale;
  onNotify: (type: "success" | "error", text: string) => void;
  onClearNotice: () => void;
  onGuestUpdated: (bookingId: string) => Promise<void>;
}

function sanitizeWhatsAppPhone(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

function buildPublicRsvpUrl(token: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/rsvp/${token}`;
  }
  return `/rsvp/${token}`;
}

export function GuestRosterTable({
  bookingId,
  selectedBooking,
  guests,
  loadingGuests,
  locale,
  onNotify,
  onClearNotice,
  onGuestUpdated,
}: GuestRosterTableProps) {
  const isEn = locale === "en";

  const [guestFilter, setGuestFilter] = useState<string>("ALL");
  const [updatingGuestIds, setUpdatingGuestIds] = useState<
    Record<string, boolean>
  >({});
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  const filteredGuests = useMemo(() => {
    if (guestFilter === "ALL") return guests;
    if (guestFilter === "INVITED") {
      return guests.filter(
        (g) => g.rsvpStatus === "INVITED" || g.rsvpStatus === "PENDING"
      );
    }
    return guests.filter((g) => g.rsvpStatus === guestFilter);
  }, [guests, guestFilter]);

  const handleInlinePatch = async (
    guestId: string,
    patch: {
      rsvpStatus?: "INVITED" | "ATTENDING" | "DECLINED" | "MAYBE";
      checkedIn?: boolean;
    }
  ) => {
    setUpdatingGuestIds((prev) => ({ ...prev, [guestId]: true }));
    onClearNotice();
    try {
      const res = await portalFetchJson(`/api/v1/guests/${guestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      if (!res.ok) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "Could not update guest."
              : "অতিথির তথ্য হালনাগাদ করা যায়নি।")
        );
        return;
      }

      await onGuestUpdated(bookingId);
      if (patch.checkedIn !== undefined) {
        onNotify(
          "success",
          patch.checkedIn
            ? isEn
              ? "Guest marked as checked in."
              : "অতিথি চেক-ইন হিসেবে চিহ্নিত হয়েছে।"
            : isEn
              ? "Guest check-in cleared."
              : "অতিথির চেক-ইন বাতিল করা হয়েছে।"
        );
      } else if (patch.rsvpStatus) {
        onNotify(
          "success",
          isEn
            ? `RSVP status updated to ${formatStatusLabel(patch.rsvpStatus)}.`
            : "আরএসভিপি অবস্থা হালনাগাদ হয়েছে।"
        );
      }
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error updating guest."
          : "হালনাগাদ করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setUpdatingGuestIds((prev) => {
        const next = { ...prev };
        delete next[guestId];
        return next;
      });
    }
  };

  const handleCopyRsvpLink = async (guest: GuestRowRecord) => {
    if (!guest.rsvpToken) {
      onNotify(
        "error",
        isEn
          ? "RSVP link is unavailable for this guest."
          : "এই অতিথির জন্য আরএসভিপি লিংক পাওয়া যায়নি।"
      );
      return;
    }

    const url = buildPublicRsvpUrl(guest.rsvpToken);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedGuestId(guest.id);
      setTimeout(() => {
        setCopiedGuestId((curr) => (curr === guest.id ? null : curr));
      }, 2000);
      onNotify(
        "success",
        isEn
          ? `Copied RSVP link for ${guest.fullName}.`
          : `${guest.fullName}-এর আরএসভিপি লিংক কপি হয়েছে।`
      );
    } catch {
      onNotify(
        "error",
        isEn
          ? "Could not copy link to clipboard."
          : "লিংক কপি করা যায়নি।"
      );
    }
  };

  const buildWhatsAppInviteHref = (guest: GuestRowRecord): string => {
    const token = guest.rsvpToken ?? "";
    const rsvpUrl = token ? buildPublicRsvpUrl(token) : "";
    const eventTitle =
      selectedBooking?.eventTitle ||
      selectedBooking?.occasionLabel ||
      (isEn ? "our upcoming event" : "আমাদের আসন্ন অনুষ্ঠান");
    const dateLabel = selectedBooking?.eventDate
      ? formatDate(selectedBooking.eventDate, locale)
      : null;
    const venueLabel = selectedBooking?.venueName || null;

    const messageParts = isEn
      ? [
          `Hello ${guest.fullName},`,
          `You are warmly invited to ${eventTitle}${dateLabel ? ` on ${dateLabel}` : ""}${venueLabel ? ` at ${venueLabel}` : ""}.`,
          rsvpUrl
            ? `Please confirm your attendance and dietary notes here: ${rsvpUrl}`
            : "Please let us know your RSVP confirmation.",
        ]
      : [
          `আসসালামু আলাইকুম ${guest.fullName},`,
          `আপনাকে ${eventTitle}${dateLabel ? ` (${dateLabel})` : ""}${venueLabel ? `, ভেন্যু: ${venueLabel}` : ""}-এ সাদর আমন্ত্রণ জানাচ্ছি।`,
          rsvpUrl
            ? `অনুগ্রহ করে আপনার উপস্থিতি ও খাবারের পছন্দ নিশ্চিত করুন: ${rsvpUrl}`
            : "অনুগ্রহ করে আপনার উপস্থিতি নিশ্চিত করুন।",
        ];

    const phone = sanitizeWhatsAppPhone(guest.phone);
    const encoded = encodeURIComponent(messageParts.join("\n"));
    return phone
      ? `https://wa.me/${phone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  return (
    <div className="border border-[#27221A]/25 bg-[#FCF6EC] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27221A]/20 bg-[#F3EDE2] px-5 py-4">
        <h3 className="ontor-h5 text-[#27221A]">
          {isEn ? "GUEST ROSTER" : "অতিথি তালিকা"} ({filteredGuests.length})
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "ATTENDING", "INVITED", "MAYBE", "DECLINED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setGuestFilter(st)}
              className={`border px-2.5 py-1 ontor-h6 transition-colors cursor-pointer ${
                guestFilter === st
                  ? "border-[#27221A] bg-[#27221A] text-[#FCF6EC]"
                  : "border-[#27221A]/20 bg-[#FCF6EC] text-[#27221A]/75 hover:border-[#27221A]"
              }`}
            >
              {st === "ALL"
                ? isEn
                  ? "ALL"
                  : "সব"
                : formatStatusLabel(st)}
            </button>
          ))}
        </div>
      </div>

      {loadingGuests ? (
        <div className="p-8 text-center text-xs text-[#27221A]/65 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#D2942D]" />
          {isEn ? "Loading guest roster..." : "অতিথি তালিকা লোড হচ্ছে..."}
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#27221A]/65">
          {isEn
            ? "No guests match this filter."
            : "এই ফিল্টারে কোনো অতিথি পাওয়া যায়নি।"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#27221A]/20 bg-[#FCF6EC] ontor-h6 text-[#27221A]/60">
              <tr>
                <th className="px-4 py-3.5">{isEn ? "GUEST NAME" : "নাম"}</th>
                <th className="px-4 py-3.5">{isEn ? "CONTACT" : "যোগাযোগ"}</th>
                <th className="px-4 py-3.5">{isEn ? "TABLE" : "টেবিল"}</th>
                <th className="px-4 py-3.5">
                  {isEn ? "DIETARY NOTES" : "খাবারের নোট"}
                </th>
                <th className="px-4 py-3.5">
                  {isEn ? "RSVP STATUS" : "আরএসভিপি"}
                </th>
                <th className="px-4 py-3.5">{isEn ? "CHECK-IN" : "চেক-ইন"}</th>
                <th className="px-4 py-3.5 text-right">
                  {isEn ? "INVITE & RSVP LINK" : "আমন্ত্রণ লিংক"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27221A]/15">
              {filteredGuests.map((g) => {
                const isRowBusy = Boolean(updatingGuestIds[g.id]);
                const normalizedStatus =
                  g.rsvpStatus === "PENDING" ? "INVITED" : g.rsvpStatus;
                const isCopied = copiedGuestId === g.id;

                return (
                  <tr key={g.id} className="hover:bg-[#F3EDE2]/55">
                    <td className="px-4 py-3 font-semibold text-[#27221A]">
                      {g.fullName}
                    </td>
                    <td className="px-4 py-3 text-[#27221A]/75">
                      <div>{g.phone || "-"}</div>
                      {g.email && (
                        <div className="text-[11px] text-[#27221A]/55">
                          {g.email}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#27221A]">
                      {g.tableNo || g.tableNumber || "-"}
                    </td>
                    <td className="px-4 py-3 text-[#27221A]/75 max-w-[180px] truncate">
                      {g.dietaryNotes || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`RSVP status for ${g.fullName}`}
                        disabled={isRowBusy}
                        value={normalizedStatus}
                        onChange={(e) =>
                          void handleInlinePatch(g.id, {
                            rsvpStatus: e.target.value as
                              | "INVITED"
                              | "ATTENDING"
                              | "DECLINED"
                              | "MAYBE",
                          })
                        }
                        className={`border px-2.5 py-1 ontor-h6 focus:outline-none cursor-pointer disabled:opacity-60 ${getStatusBadgeClass(
                          normalizedStatus
                        )}`}
                      >
                        <option value="INVITED">Invited</option>
                        <option value="ATTENDING">Attending</option>
                        <option value="MAYBE">Maybe</option>
                        <option value="DECLINED">Declined</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() =>
                          void handleInlinePatch(g.id, {
                            checkedIn: !g.checkedIn,
                          })
                        }
                        className={`inline-flex items-center gap-1 border px-2.5 py-1 ontor-h6 transition-colors cursor-pointer disabled:opacity-60 ${
                          g.checkedIn
                            ? "border-emerald-700/35 bg-emerald-50 text-emerald-900"
                            : "border-[#27221A]/25 bg-[#FCF6EC] text-[#27221A]/75 hover:bg-[#27221A] hover:text-[#FCF6EC]"
                        }`}
                      >
                        {isRowBusy ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : g.checkedIn ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <UserCheck className="h-3 w-3" />
                        )}
                        <span>
                          {g.checkedIn
                            ? isEn
                              ? "CHECKED IN"
                              : "চেক-ইন হয়েছে"
                            : isEn
                              ? "CHECK IN"
                              : "চেক-ইন"}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={!g.rsvpToken}
                          onClick={() => void handleCopyRsvpLink(g)}
                          title={
                            g.rsvpToken ? `/rsvp/${g.rsvpToken}` : undefined
                          }
                          className="inline-flex items-center gap-1 border border-[#27221A]/25 bg-[#FCF6EC] px-2.5 py-1 ontor-h6 text-[#27221A] hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer disabled:opacity-40"
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-emerald-700" />
                          ) : (
                            <Copy className="h-3 w-3 text-[#D2942D]" />
                          )}
                          <span>
                            {isCopied
                              ? isEn
                                ? "COPIED"
                                : "কপি হয়েছে"
                              : isEn
                                ? "COPY RSVP"
                                : "লিংক কপি"}
                          </span>
                        </button>

                        <a
                          href={buildWhatsAppInviteHref(g)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 ontor-h6 text-emerald-900 hover:bg-emerald-100 transition-colors"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>{isEn ? "WHATSAPP" : "হোয়াটসঅ্যাপ"}</span>
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
