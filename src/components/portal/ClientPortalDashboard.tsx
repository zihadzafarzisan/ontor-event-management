"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle, CheckCircle2, ClipboardList, CreditCard, FileText,
  Loader2, LogOut, MessageSquare, RefreshCw, ShieldCheck, Users,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import {
  fetchBookingGuests, fetchCurrentPortalUser, fetchPortalWorkspaceData, logoutPortalSession,
} from "@/features/portal/helpers";
import type {
  PortalBooking, PortalEnquiry, PortalGuest, PortalQuotation, PortalTab, PortalToast, PortalUser,
} from "@/features/portal/types";
import { PortalAuthGate } from "@/features/portal/PortalAuthGate";
import { EnquiriesTab } from "@/features/portal/EnquiriesTab";
import { QuotationsTab } from "@/features/portal/QuotationsTab";
import { BookingsPaymentsTab } from "@/features/portal/BookingsPaymentsTab";
import { GuestsRsvpTab } from "@/features/portal/GuestsRsvpTab";
import { BookingMessagesPanel } from "@/features/messages/BookingMessagesPanel";

export function ClientPortalDashboard() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab | "messages">("enquiries");
  const [loadingData, setLoadingData] = useState(false);
  const [enquiries, setEnquiries] = useState<PortalEnquiry[]>([]);
  const [quotations, setQuotations] = useState<PortalQuotation[]>([]);
  const [bookings, setBookings] = useState<PortalBooking[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [guests, setGuests] = useState<PortalGuest[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(false);
  const [toast, setToast] = useState<PortalToast | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => setToast({ type, text }), []);
  const clearToast = useCallback(() => setToast(null), []);

  const fetchPortalData = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await fetchPortalWorkspaceData();
      if (data.enquiries) setEnquiries(data.enquiries);
      if (data.quotations) setQuotations(data.quotations);
      if (data.bookings) {
        const bkgList = data.bookings;
        setBookings(bkgList);
        setSelectedBookingId((prev) => (prev && bkgList.some((b) => b.id === prev) ? prev : (bkgList[0]?.id ?? "")));
      }
    } catch {
      showToast("error", isEn ? "Could not load portal records. Please try refreshing." : "পোর্টালের তথ্য লোড করা যায়নি। অনুগ্রহ করে রিফ্রেশ করুন।");
    } finally {
      setLoadingData(false);
    }
  }, [isEn, showToast]);

  const fetchGuests = useCallback(async (bookingId: string) => {
    if (!bookingId) return setGuests([]);
    setLoadingGuests(true);
    try { setGuests(await fetchBookingGuests(bookingId)); }
    catch { setGuests([]); }
    finally { setLoadingGuests(false); }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const parsed = await fetchCurrentPortalUser();
      setUser(parsed);
      if (parsed) await fetchPortalData();
    } catch { setUser(null); }
    finally { setCheckingAuth(false); }
  }, [fetchPortalData]);

  useEffect(() => { void checkSession(); }, [checkSession]);
  useEffect(() => { if (user && selectedBookingId) void fetchGuests(selectedBookingId); }, [user, selectedBookingId, fetchGuests]);

  const handleAuthenticated = useCallback(async (parsed: PortalUser | null) => {
    if (parsed) { setUser(parsed); await fetchPortalData(); } else { await checkSession(); }
  }, [checkSession, fetchPortalData]);

  const handleLogout = async () => {
    try { await logoutPortalSession(); } finally {
      setUser(null); setEnquiries([]); setQuotations([]); setBookings([]);
      setSelectedBookingId(""); setGuests([]); setToast(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] bg-ivory py-20">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-navy/70">
          <Loader2 className="h-8 w-8 animate-spin text-teal" />
          <p className="text-sm font-medium">{isEn ? "Loading your Ontor Events portal..." : "আপনার ইভেন্ট পোর্টাল লোড হচ্ছে..."}</p>
        </div>
      </div>
    );
  }

  if (!user) return <PortalAuthGate locale={locale} onAuthenticated={handleAuthenticated} />;

  const isStaff = user.role === "COORDINATOR" || user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  const tabs = [
    { id: "enquiries" as const, icon: ClipboardList, label: isEn ? "My Enquiries" : "আমার অনুসন্ধান", count: enquiries.length },
    { id: "quotations" as const, icon: FileText, label: isEn ? "Quotations" : "কোটেশনসমূহ", count: quotations.length },
    { id: "bookings" as const, icon: CreditCard, label: isEn ? "Bookings & Payments" : "বুকিং ও পেমেন্ট", count: bookings.length },
    { id: "guests" as const, icon: Users, label: isEn ? "Guest & RSVP Manager" : "অতিথি ও আরএসভিপি", count: guests.length },
    { id: "messages" as const, icon: MessageSquare, label: isEn ? "Messages" : "বার্তা", count: bookings.length },
  ];
  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) ?? bookings[0] ?? null;

  return (
    <div className="min-h-screen bg-ivory pb-16">
      <div className="bg-navy text-white border-b border-navy-light">
        <div className="section-container py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-navy font-bold text-sm">
              {user.fullName.charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-white">{user.fullName}</h1>
                <span className="rounded-full border border-gold/40 bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gold">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-white/75">{user.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => void fetchPortalData()} disabled={loadingData} className="btn-outline-light py-2 px-3 text-xs">
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
              {isEn ? "Refresh" : "রিফ্রেশ"}
            </button>
            {isStaff && (
              <Link href="/admin" className="btn-gold py-2 px-3.5 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isEn ? "Operations Admin" : "অ্যাডমিন কনসোল"}
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer">
              <LogOut className="h-3.5 w-3.5" />
              {isEn ? "Sign Out" : "সাইন আউট"}
            </button>
          </div>
        </div>
      </div>

      <div className="section-container pt-6 space-y-6">
        <div className="rounded-xl border border-gold/40 bg-notice-bg px-4 py-3 text-xs text-notice-text flex items-center justify-between gap-3 flex-wrap">
          <span>
            {isEn
              ? "Venue preferences are not reservations; bookings confirm upon quotation approval and verified advance payment."
              : "ভেন্যু পছন্দ চূড়ান্ত বুকিং নয়; কোটেশন অনুমোদন এবং অগ্রিম পেমেন্ট যাচাইয়ের পর বুকিং নিশ্চিত হয়।"}
          </span>
          <button type="button" onClick={() => openEnquiry()} className="font-semibold text-navy underline hover:text-teal cursor-pointer">
            {isEn ? "+ Plan another event" : "+ নতুন ইভেন্ট পরিকল্পনা"}
          </button>
        </div>

        {toast && (
          <div className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${toast.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
            <div className="flex items-center gap-2">
              {toast.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" /> : <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />}
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={clearToast} className="text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer">✕</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-card-border pb-3">
          {tabs.map(({ id, icon: Icon, label, count }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active ? "bg-navy text-white shadow-sm" : "bg-white text-navy/80 border border-card-border hover:border-teal hover:text-navy"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? "bg-gold text-navy" : "bg-ivory text-navy/70"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "enquiries" && <EnquiriesTab enquiries={enquiries} locale={locale} onOpenEnquiry={() => openEnquiry()} />}
        {activeTab === "quotations" && (
          <QuotationsTab
            quotations={quotations} locale={locale} onNotify={showToast} onClearNotice={clearToast}
            onQuotationApproved={async (bookingId) => { await fetchPortalData(); setActiveTab("bookings"); if (bookingId) setSelectedBookingId(bookingId); }}
          />
        )}
        {activeTab === "bookings" && (
          <BookingsPaymentsTab
            bookings={bookings} locale={locale} onNotify={showToast} onClearNotice={clearToast} onPaymentSubmitted={fetchPortalData}
            onManageGuests={(bookingId) => { setSelectedBookingId(bookingId); setActiveTab("guests"); }}
          />
        )}
        {activeTab === "guests" && (
          <GuestsRsvpTab
            bookings={bookings} selectedBookingId={selectedBookingId} onSelectBooking={setSelectedBookingId}
            guests={guests} loadingGuests={loadingGuests} locale={locale} onNotify={showToast} onClearNotice={clearToast} onGuestAdded={fetchGuests}
          />
        )}
        {activeTab === "messages" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy">
                  {isEn ? "Coordinator Messages" : "সমন্বয়কারী বার্তা"}
                </h2>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Exchange floor plans, stage approvals, and timing updates for each booking."
                    : "প্রতিটি বুকিংয়ের ফ্লোর প্ল্যান, স্টেজ অনুমোদন ও সময়সূচী নিয়ে সরাসরি কথা বলুন।"}
                </p>
              </div>

              {bookings.length > 0 && (
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-navy">
                    {isEn ? "Booking:" : "বুকিং:"}
                  </label>
                  <select
                    value={selectedBooking?.id ?? ""}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
                  >
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingCode} · {b.eventTitle || b.occasionLabel || "Event"}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {selectedBooking ? (
              <BookingMessagesPanel
                bookingId={selectedBooking.id}
                bookingCode={selectedBooking.bookingCode}
              />
            ) : (
              <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
                <MessageSquare className="mx-auto h-10 w-10 text-navy/30" />
                <h3 className="text-base font-bold text-navy">
                  {isEn
                    ? "No active booking threads yet"
                    : "এখনও কোনো বুকিং থ্রেড তৈরি হয়নি"}
                </h3>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Approve a quotation to create a booking and start messaging your event coordinator."
                    : "কোটেশন অনুমোদনের পর বুকিং তৈরি হলে এখান থেকে সমন্বয়কারীর সাথে কথা বলতে পারবেন।"}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
