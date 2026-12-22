"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Loader2,
  MessageCircle,
  Plus,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  formatDate,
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

type GuestRowRecord = PortalGuest & {
  rsvpToken?: string | null;
  checkedInAt?: string | null;
};

interface BulkImportApiData {
  importedCount: number;
  errors: Array<{ row: number; message: string }>;
  guests: GuestRowRecord[];
  truncated?: boolean;
}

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

const SAMPLE_CSV_CONTENT = [
  "fullName,phone,email,tableNo,dietaryNotes,rsvpStatus",
  '"Dr. Mahfuzur Rahman",+8801711001122,mahfuz.rahman@example.com,VIP-1,"Diabetic-friendly dessert, no sugar",ATTENDING',
  '"Farhana Islam",+8801819334455,farhana.islam@example.com,VIP-1,"Vegetarian main",INVITED',
  '"Nafis Chowdhury",+8801912556677,nafis.c@example.com,T-04,"No shellfish",MAYBE',
].join("\r\n");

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

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestTable, setGuestTable] = useState("");
  const [guestDietary, setGuestDietary] = useState("");
  const [guestRsvp, setGuestRsvp] = useState<RsvpStatus>("INVITED");
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestFilter, setGuestFilter] = useState<string>("ALL");

  // Bulk CSV import drawer state
  const [showImportDrawer, setShowImportDrawer] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [importingCsv, setImportingCsv] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    importedCount: number;
    errors: Array<{ row: number; message: string }>;
    truncated?: boolean;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Per-row inline update & copy state
  const [updatingGuestIds, setUpdatingGuestIds] = useState<
    Record<string, boolean>
  >({});
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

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

  const filteredGuests = useMemo(() => {
    if (guestFilter === "ALL") return typedGuests;
    if (guestFilter === "INVITED") {
      return typedGuests.filter(
        (g) => g.rsvpStatus === "INVITED" || g.rsvpStatus === "PENDING"
      );
    }
    return typedGuests.filter((g) => g.rsvpStatus === guestFilter);
  }, [typedGuests, guestFilter]);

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

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ontor-guests-sample.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCsvFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setCsvText(text);
      setCsvFileName(file.name);
      setImportSummary(null);
    } catch {
      onNotify(
        "error",
        isEn ? "Could not read CSV file." : "সিএসভি ফাইল পড়া যায়নি।"
      );
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !csvText.trim()) return;

    setImportingCsv(true);
    setImportSummary(null);
    onClearNotice();

    try {
      const res = await portalFetchJson<BulkImportApiData>(
        `/api/v1/bookings/${selectedBookingId}/guests/import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ csvText }),
        }
      );

      if (!res.ok || !res.data) {
        onNotify(
          "error",
          res.error?.message ||
            (isEn
              ? "CSV import failed. Please check the format."
              : "সিএসভি ইমপোর্ট ব্যর্থ হয়েছে। ফরম্যাট যাচাই করুন।")
        );
        return;
      }

      setImportSummary({
        importedCount: res.data.importedCount,
        errors: res.data.errors ?? [],
        truncated: res.data.truncated,
      });

      onNotify(
        "success",
        isEn
          ? `Imported ${res.data.importedCount} guest(s) into the roster.`
          : `${res.data.importedCount} জন অতিথি সফলভাবে ইমপোর্ট হয়েছে।`
      );

      setCsvText("");
      setCsvFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await onGuestAdded(selectedBookingId);
    } catch {
      onNotify(
        "error",
        isEn
          ? "Network error while importing CSV."
          : "সিএসভি ইমপোর্ট করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setImportingCsv(false);
    }
  };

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

      await onGuestAdded(selectedBookingId);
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
              onClick={() => {
                setShowImportDrawer((prev) => !prev);
                setImportSummary(null);
              }}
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
          {/* RSVP KPI Strip */}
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

          {/* Bulk CSV Import Panel */}
          {showImportDrawer && (
            <form
              onSubmit={handleBulkImport}
              className="rounded-2xl border-2 border-teal/30 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-navy flex items-center gap-2">
                    <Upload className="h-4 w-4 text-teal" />
                    {isEn
                      ? "Bulk Import Guests via CSV (Up to 2,000 rows)"
                      : "সিএসভি দিয়ে একসাথে অতিথি ইমপোর্ট (সর্বোচ্চ ২,০০০ সারি)"}
                  </h3>
                  <p className="mt-0.5 text-xs text-navy/65">
                    {isEn
                      ? "Upload a .csv file or paste CSV rows below. Supported headers: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus."
                      : "একটি .csv ফাইল আপলোড করুন অথবা নিচে পেস্ট করুন। কলাম: fullName, phone, email, whatsapp, tableNo, dietaryNotes, rsvpStatus।"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSampleCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-card-border bg-ivory px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-teal hover:text-teal cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{isEn ? "Sample CSV" : "নমুনা সিএসভি"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowImportDrawer(false)}
                    className="rounded-lg p-1.5 text-navy/50 hover:bg-ivory hover:text-navy cursor-pointer"
                    aria-label={isEn ? "Close import panel" : "বন্ধ করুন"}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-teal/50 bg-ivory/70 px-3.5 py-2 text-xs font-semibold text-navy hover:bg-ivory cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-teal" />
                  <span>
                    {isEn ? "Choose .csv File" : ".csv ফাইল নির্বাচন করুন"}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvFileChange}
                    className="hidden"
                  />
                </label>
                {csvFileName && (
                  <span className="text-xs font-medium text-teal">
                    {csvFileName}
                  </span>
                )}
              </div>

              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={SAMPLE_CSV_CONTENT}
                className="w-full rounded-xl border border-card-border bg-ivory/40 px-3.5 py-2.5 font-mono text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none"
              />

              {importSummary && (
                <div className="rounded-xl border border-card-border bg-ivory/70 p-3.5 text-xs space-y-2">
                  <p className="font-semibold text-navy">
                    {isEn
                      ? `Imported ${importSummary.importedCount} guest(s).`
                      : `${importSummary.importedCount} জন অতিথি ইমপোর্ট হয়েছে।`}
                    {importSummary.truncated && (
                      <span className="ml-2 text-amber-800">
                        {isEn
                          ? "(Input exceeded 2,000 rows and was truncated.)"
                          : "(২,০০০ সারির বেশি হওয়ায় বাকিগুলো বাদ পড়েছে।)"}
                      </span>
                    )}
                  </p>
                  {importSummary.errors.length > 0 && (
                    <div className="space-y-1 text-rose-800">
                      <p className="font-semibold">
                        {isEn
                          ? `Skipped ${importSummary.errors.length} row(s) with errors:`
                          : `ত্রুটির কারণে ${importSummary.errors.length}টি সারি বাদ পড়েছে:`}
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                        {importSummary.errors.slice(0, 10).map((err, idx) => (
                          <li key={`${err.row}-${idx}`}>
                            Row {err.row}: {err.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCsvText("");
                    setCsvFileName(null);
                    setImportSummary(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="rounded-lg border border-card-border px-3.5 py-2 text-xs font-semibold text-navy/70 hover:text-navy cursor-pointer"
                >
                  {isEn ? "Clear" : "মুছুন"}
                </button>
                <button
                  type="submit"
                  disabled={importingCsv || !csvText.trim()}
                  className="btn-gold py-2 px-5 text-xs disabled:opacity-60"
                >
                  {importingCsv ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {importingCsv
                      ? isEn
                        ? "Importing..."
                        : "ইমপোর্ট হচ্ছে..."
                      : isEn
                        ? "Import Guests"
                        : "অতিথি ইমপোর্ট করুন"}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* Add Single Guest Form */}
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
                      <th className="px-4 py-3">
                        {isEn ? "Guest Name" : "নাম"}
                      </th>
                      <th className="px-4 py-3">
                        {isEn ? "Contact" : "যোগাযোগ"}
                      </th>
                      <th className="px-4 py-3">
                        {isEn ? "Table" : "টেবিল"}
                      </th>
                      <th className="px-4 py-3">
                        {isEn ? "Dietary Notes" : "খাবারের নোট"}
                      </th>
                      <th className="px-4 py-3">
                        {isEn ? "RSVP Status" : "আরএসভিপি"}
                      </th>
                      <th className="px-4 py-3">
                        {isEn ? "Check-in" : "চেক-ইন"}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {isEn ? "Invite & RSVP Link" : "আমন্ত্রণ লিংক"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {filteredGuests.map((g) => {
                      const isRowBusy = Boolean(updatingGuestIds[g.id]);
                      const normalizedStatus =
                        g.rsvpStatus === "PENDING" ? "INVITED" : g.rsvpStatus;
                      const isCopied = copiedGuestId === g.id;

                      return (
                        <tr key={g.id} className="hover:bg-ivory/40">
                          <td className="px-4 py-3 font-semibold text-navy">
                            {g.fullName}
                          </td>
                          <td className="px-4 py-3 text-navy/75">
                            <div>{g.phone || "-"}</div>
                            {g.email && (
                              <div className="text-[11px] text-navy/55">
                                {g.email}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono text-navy">
                            {g.tableNo || g.tableNumber || "-"}
                          </td>
                          <td className="px-4 py-3 text-navy/75 max-w-[180px] truncate">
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
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer disabled:opacity-60 ${getStatusBadgeClass(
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
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer disabled:opacity-60 ${
                                g.checkedIn
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  : "border-card-border bg-white text-navy/75 hover:border-teal hover:text-teal"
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
                                    ? "Checked In"
                                    : "চেক-ইন হয়েছে"
                                  : isEn
                                    ? "Check In"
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
                                  g.rsvpToken
                                    ? `/rsvp/${g.rsvpToken}`
                                    : undefined
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-card-border bg-white px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-navy hover:bg-ivory cursor-pointer disabled:opacity-40"
                              >
                                {isCopied ? (
                                  <Check className="h-3 w-3 text-emerald-700" />
                                ) : (
                                  <Copy className="h-3 w-3 text-teal" />
                                )}
                                <span>
                                  {isCopied
                                    ? isEn
                                      ? "Copied"
                                      : "কপি হয়েছে"
                                    : isEn
                                      ? "Copy RSVP Link"
                                      : "লিংক কপি"}
                                </span>
                              </button>

                              <a
                                href={buildWhatsAppInviteHref(g)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                              >
                                <MessageCircle className="h-3 w-3" />
                                <span>
                                  {isEn ? "WhatsApp" : "হোয়াটসঅ্যাপ"}
                                </span>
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
        </>
      )}
    </div>
  );
}
