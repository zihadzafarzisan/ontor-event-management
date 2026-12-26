"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Loader2,
  LogOut,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";
import {
  fetchBookingGuests,
  fetchCurrentPortalUser,
  fetchPortalWorkspaceData,
  logoutPortalSession,
} from "@/features/portal/helpers";
import type {
  PortalBooking,
  PortalEnquiry,
  PortalGuest,
  PortalQuotation,
  PortalTab,
  PortalToast,
  PortalUser,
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

  const showToast = useCallback(
    (type: "success" | "error", text: string) => setToast({ type, text }),
    []
  );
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
        setSelectedBookingId((prev) =>
          prev && bkgList.some((b) => b.id === prev) ? prev : (bkgList[0]?.id ?? "")
        );
      }
    } catch {
      showToast(
        "error",
        isEn
          ? "Could not load portal records. Please try refreshing."
          : "পোর্টালের তথ্য লোড করা যায়নি। অনুগ্রহ করে রিফ্রেশ করুন।"
      );
    } finally {
      setLoadingData(false);
    }
  }, [isEn, showToast]);

  const fetchGuests = useCallback(async (bookingId: string) => {
    if (!bookingId) return setGuests([]);
    setLoadingGuests(true);
    try {
      setGuests(await fetchBookingGuests(bookingId));
    } catch {
      setGuests([]);
    } finally {
      setLoadingGuests(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const parsed = await fetchCurrentPortalUser();
      setUser(parsed);
      if (parsed) await fetchPortalData();
    } catch {
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, [fetchPortalData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);
  useEffect(() => {
    if (user && selectedBookingId) void fetchGuests(selectedBookingId);
  }, [user, selectedBookingId, fetchGuests]);

  const handleAuthenticated = useCallback(
    async (parsed: PortalUser | null) => {
      if (parsed) {
        setUser(parsed);
        await fetchPortalData();
      } else {
        await checkSession();
      }
    },
    [checkSession, fetchPortalData]
  );

  const handleLogout = async () => {
    try {
      await logoutPortalSession();
    } finally {
      setUser(null);
      setEnquiries([]);
      setQuotations([]);
      setBookings([]);
      setSelectedBookingId("");
      setGuests([]);
      setToast(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] bg-[#FCF6EC] py-24">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-[#27221A]/70">
          <Loader2 className="h-7 w-7 animate-spin text-[#D2942D]" />
          <p className="ontor-h6">
            {isEn ? "LOADING YOUR ONTOR EVENTS PORTAL..." : "আপনার ইভেন্ট পোর্টাল লোড হচ্ছে..."}
          </p>
        </div>
      </div>
    );
  }

  if (!user) return <PortalAuthGate locale={locale} onAuthenticated={handleAuthenticated} />;

  const isStaff =
    user.role === "COORDINATOR" ||
    user.role === "ADMIN" ||
    user.role === "SUPER_ADMIN";

  const tabs = [
    {
      id: "enquiries" as const,
      num: "01",
      icon: ClipboardList,
      label: isEn ? "MY ENQUIRIES" : "আমার অনুসন্ধান",
      count: enquiries.length,
    },
    {
      id: "quotations" as const,
      num: "02",
      icon: FileText,
      label: isEn ? "QUOTATIONS" : "কোটেশনসমূহ",
      count: quotations.length,
    },
    {
      id: "bookings" as const,
      num: "03",
      icon: CreditCard,
      label: isEn ? "BOOKINGS & PAYMENTS" : "বুকিং ও পেমেন্ট",
      count: bookings.length,
    },
    {
      id: "guests" as const,
      num: "04",
      icon: Users,
      label: isEn ? "GUEST & RSVP" : "অতিথি ও আরএসভিপি",
      count: guests.length,
    },
    {
      id: "messages" as const,
      num: "05",
      icon: MessageSquare,
      label: isEn ? "MESSAGES" : "বার্তা",
      count: bookings.length,
    },
  ];

  const selectedBooking =
    bookings.find((b) => b.id === selectedBookingId) ?? bookings[0] ?? null;

  return (
    <div className="min-h-screen bg-[#FCF6EC] text-[#27221A] pb-20">
      {/* Architectural Editorial Portal Banner */}
      <div className="relative overflow-hidden bg-[#27221A] text-[#FCF6EC] border-b border-[#FCF6EC]/15">
        <img
          src="/ontor-events/stage-lighting.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#27221A]/75 pointer-events-none" />

        <div className="relative z-10 section-container py-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <div className="w-[180px] border-t border-[#FCF6EC]/40 pt-2">
              <span className="ontor-h6 text-[#D2942D]">
                {isEn ? "MY EVENTS CLIENT PORTAL" : "আমার ইভেন্ট ক্লায়েন্ট পোর্টাল"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="inline-flex h-11 w-11 items-center justify-center border border-[#D2942D] bg-[#D2942D] text-[#27221A] font-bold text-base">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="ontor-h3 text-[#FCF6EC]">{user.fullName}</h1>
                  <span className="border border-[#D2942D]/50 bg-[#D2942D]/15 px-2.5 py-0.5 ontor-h6 text-[#D2942D]">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-[#FCF6EC]/70 mt-0.5">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchPortalData()}
              disabled={loadingData}
              className="btn-outline-light py-2.5 px-3.5"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              {isEn ? "REFRESH" : "রিফ্রেশ"}
            </button>
            {isStaff && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 border border-[#D2942D] bg-[#D2942D] px-4 py-2.5 ontor-h6 text-[#27221A] hover:bg-[#FCF6EC] hover:border-[#FCF6EC] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isEn ? "OPERATIONS ADMIN" : "অ্যাডমিন কনসোল"}
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="btn-outline-light py-2.5 px-3.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isEn ? "SIGN OUT" : "সাইন আউট"}
            </button>
          </div>
        </div>
      </div>

      <div className="section-container pt-8 space-y-8">
        {/* Hairline Notice Strip */}
        <div className="border border-[#27221A]/20 bg-[#F3EDE2] px-5 py-3.5 text-xs text-[#27221A]/85 flex items-center justify-between gap-4 flex-wrap">
          <span>
            {isEn
              ? "Venue preferences are not reservations; bookings confirm upon quotation approval and verified advance payment."
              : "ভেন্যু পছন্দ চূড়ান্ত বুকিং নয়; কোটেশন অনুমোদন এবং অগ্রিম পেমেন্ট যাচাইয়ের পর বুকিং নিশ্চিত হয়।"}
          </span>
          <button
            type="button"
            onClick={() => openEnquiry()}
            className="ontor-h6 text-[#27221A] border-b border-[#27221A] pb-0.5 hover:text-[#D2942D] hover:border-[#D2942D] transition-colors cursor-pointer"
          >
            {isEn ? "+ PLAN ANOTHER EVENT" : "+ নতুন ইভেন্ট পরিকল্পনা"}
          </button>
        </div>

        {/* Toast Alert */}
        {toast && (
          <div
            className={`border px-5 py-3.5 text-xs flex items-center justify-between gap-3 ${
              toast.type === "success"
                ? "border-emerald-700/35 bg-emerald-50 text-emerald-950"
                : "border-rose-700/35 bg-rose-50 text-rose-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={clearToast}
              className="ontor-h6 opacity-70 hover:opacity-100 cursor-pointer"
            >
              CLOSE ×
            </button>
          </div>
        )}

        {/* Architectural Bordered Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t border-l border-[#27221A]/20">
          {tabs.map(({ id, num, icon: Icon, label, count }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`group border-r border-b border-[#27221A]/20 p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#27221A] text-[#FCF6EC]"
                    : "bg-[#FCF6EC] text-[#27221A] hover:bg-[#F3EDE2]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className={`ontor-h6 ${
                      active ? "text-[#D2942D]" : "text-[#27221A]/45"
                    }`}
                  >
                    {num}
                  </span>
                  <span
                    className={`ontor-h6 px-2 py-0.5 ${
                      active
                        ? "bg-[#D2942D] text-[#27221A]"
                        : "bg-[#F3EDE2] text-[#27221A]/75"
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div className="flex items-center gap-2 ontor-h5">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tab View */}
        {activeTab === "enquiries" && (
          <EnquiriesTab
            enquiries={enquiries}
            locale={locale}
            onOpenEnquiry={() => openEnquiry()}
          />
        )}
        {activeTab === "quotations" && (
          <QuotationsTab
            quotations={quotations}
            locale={locale}
            onNotify={showToast}
            onClearNotice={clearToast}
            onQuotationApproved={async (bookingId) => {
              await fetchPortalData();
              setActiveTab("bookings");
              if (bookingId) setSelectedBookingId(bookingId);
            }}
          />
        )}
        {activeTab === "bookings" && (
          <BookingsPaymentsTab
            bookings={bookings}
            locale={locale}
            onNotify={showToast}
            onClearNotice={clearToast}
            onPaymentSubmitted={fetchPortalData}
            onManageGuests={(bookingId) => {
              setSelectedBookingId(bookingId);
              setActiveTab("guests");
            }}
          />
        )}
        {activeTab === "guests" && (
          <GuestsRsvpTab
            bookings={bookings}
            selectedBookingId={selectedBookingId}
            onSelectBooking={setSelectedBookingId}
            guests={guests}
            loadingGuests={loadingGuests}
            locale={locale}
            onNotify={showToast}
            onClearNotice={clearToast}
            onGuestAdded={fetchGuests}
          />
        )}
        {activeTab === "messages" && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#27221A]/20 pb-5">
              <div>
                <span className="ontor-eyebrow text-[#D2942D] block mb-1.5">
                  {isEn ? "DIRECT COORDINATION" : "সরাসরি যোগাযোগ"}
                </span>
                <h2 className="ontor-h3 text-[#27221A]">
                  {isEn ? "Coordinator Messages" : "সমন্বয়কারী বার্তা"}
                </h2>
                <p className="ontor-p-sm text-[#27221A]/70 mt-1">
                  {isEn
                    ? "Exchange floor plans, stage approvals, and timing updates for each booking."
                    : "প্রতিটি বুকিংয়ের ফ্লোর প্ল্যান, স্টেজ অনুমোদন ও সময়সূচী নিয়ে সরাসরি কথা বলুন।"}
                </p>
              </div>

              {bookings.length > 0 && (
                <div className="flex items-center gap-3">
                  <label className="ontor-h6 text-[#27221A]/70">
                    {isEn ? "BOOKING:" : "বুকিং:"}
                  </label>
                  <select
                    value={selectedBooking?.id ?? ""}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    className="border border-[#27221A]/25 bg-[#FCF6EC] px-3.5 py-2 text-xs font-semibold text-[#27221A] focus:border-[#27221A] focus:outline-none"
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
              <div className="border border-[#27221A]/20 bg-[#F3EDE2] p-12 text-center space-y-2.5">
                <MessageSquare className="mx-auto h-9 w-9 text-[#27221A]/30" />
                <h3 className="ontor-h4 text-[#27221A]">
                  {isEn
                    ? "No active booking threads yet"
                    : "এখনও কোনো বুকিং থ্রেড তৈরি হয়নি"}
                </h3>
                <p className="ontor-p-sm text-[#27221A]/70 max-w-md mx-auto">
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
