"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import { SITE_BRAND } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";
import { useEnquiry } from "@/components/EnquiryContext";

type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";
type PortalTab = "enquiries" | "quotations" | "bookings" | "guests";
type AuthMode = "login" | "register";
type RsvpStatus = "INVITED" | "PENDING" | "ATTENDING" | "DECLINED" | "MAYBE";

interface PortalUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  preferredLocale?: "en" | "bn";
}

interface PortalEnquiry {
  id: string;
  referenceCode: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string | null;
  occasionSlug?: string | null;
  eventType?: string | null;
  occasionLabel?: string | null;
  eventDate?: string | null;
  expectedGuests: number;
  budgetBdt?: number | null;
  venueMode?: string | null;
  preferredArea?: string | null;
  preferredVenueId?: string | null;
  preferredVenueName?: string | null;
  customVenueNote?: string | null;
  needsTransport?: boolean;
  needsAccommodation?: boolean;
  message?: string | null;
  status: string;
  createdAt: string;
}

interface PortalQuotationItem {
  id?: string;
  category: string;
  titleEn: string;
  titleBn?: string | null;
  pricingUnit: "FIXED" | "PER_GUEST" | "PER_DAY";
  quantity: number;
  unitPriceBdt: number;
  lineTotalBdt: number;
  isOptional?: boolean;
}

interface PortalQuotation {
  id: string;
  quoteNumber: string;
  version?: number;
  enquiryId: string;
  enquiryRef?: string;
  occasionLabel?: string;
  guestCount: number;
  subtotalBdt: number;
  discountBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  status: string;
  validUntil?: string | null;
  termsNotes?: string | null;
  items: PortalQuotationItem[];
  createdAt?: string;
}

interface PortalPayment {
  id: string;
  bookingId: string;
  amountBdt: number;
  method: string;
  status: string;
  referenceNote?: string | null;
  referenceNo?: string | null;
  adminNote?: string | null;
  notes?: string | null;
  createdAt?: string;
  verifiedAt?: string | null;
}

interface PortalBooking {
  id: string;
  bookingCode: string;
  quotationId: string;
  quoteNumber?: string;
  eventTitle?: string | null;
  occasionLabel?: string;
  venueName?: string | null;
  eventDate?: string | null;
  confirmedGuests: number;
  totalAmountBdt: number;
  advanceRequiredBdt: number;
  totalPaidBdt: number;
  status: string;
  payments?: PortalPayment[];
  createdAt?: string;
}

interface PortalGuest {
  id: string;
  bookingId: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
  tableNo?: string | null;
  tableNumber?: string | null;
  dietaryNotes?: string | null;
  rsvpStatus: RsvpStatus;
  checkedIn?: boolean;
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

function formatBdt(amount: number): string {
  return `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;
}

function formatDate(dateStr?: string | null, locale: "en" | "bn" = "en"): string {
  if (!dateStr) return locale === "en" ? "TBD" : "নির্ধারিত হয়নি";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(locale === "en" ? "en-GB" : "bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function extractUser(data: unknown): PortalUser | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  const candidate =
    obj.user && typeof obj.user === "object"
      ? (obj.user as Record<string, unknown>)
      : obj;
  if (typeof candidate.id === "string" && typeof candidate.email === "string") {
    return {
      id: candidate.id,
      email: candidate.email,
      fullName:
        typeof candidate.fullName === "string"
          ? candidate.fullName
          : candidate.email.split("@")[0],
      phone: typeof candidate.phone === "string" ? candidate.phone : null,
      role: (candidate.role as UserRole) || "CLIENT",
      preferredLocale:
        candidate.preferredLocale === "bn" ? "bn" : "en",
    };
  }
  return null;
}

function extractArray<T>(data: unknown, nestedKey?: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && nestedKey) {
    const val = (data as Record<string, unknown>)[nestedKey];
    if (Array.isArray(val)) return val as T[];
  }
  return [];
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "NEW":
    case "DRAFT":
    case "INVITED":
    case "PENDING":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "UNDER_REVIEW":
    case "PENDING_ADVANCE":
    case "PENDING_VERIFICATION":
    case "MAYBE":
    case "REVISION_REQUESTED":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "QUOTED":
    case "SENT":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "APPROVED":
    case "CONFIRMED":
    case "CONVERTED":
    case "VERIFIED_OFFLINE":
    case "CAPTURED":
    case "ATTENDING":
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "REJECTED":
    case "CANCELLED":
    case "DECLINED":
    case "EXPIRED":
    case "CLOSED_LOST":
    case "SPAM":
      return "bg-rose-50 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function ClientPortalDashboard() {
  const { locale } = useLocale();
  const { openEnquiry } = useEnquiry();
  const isEn = locale === "en";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab>("enquiries");

  // Auth Gate state
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFieldErrors, setAuthFieldErrors] = useState<string[]>([]);

  // Data state
  const [loadingData, setLoadingData] = useState(false);
  const [enquiries, setEnquiries] = useState<PortalEnquiry[]>([]);
  const [quotations, setQuotations] = useState<PortalQuotation[]>([]);
  const [bookings, setBookings] = useState<PortalBooking[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [guests, setGuests] = useState<PortalGuest[]>([]);
  const [loadingGuests, setLoadingGuests] = useState(false);

  // Action feedback banners
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [approvingQuoteId, setApprovingQuoteId] = useState<string | null>(null);

  // Offline payment form state (keyed by bookingId or active booking)
  const [openPaymentBookingId, setOpenPaymentBookingId] = useState<
    string | null
  >(null);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState(false);

  // Add guest form state
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestTable, setGuestTable] = useState("");
  const [guestDietary, setGuestDietary] = useState("");
  const [guestRsvp, setGuestRsvp] = useState<RsvpStatus>("INVITED");
  const [addingGuest, setAddingGuest] = useState(false);
  const [guestFilter, setGuestFilter] = useState<string>("ALL");

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
  }, []);

  const fetchPortalData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [enqRes, quoRes, bkgRes] = await Promise.all([
        fetch("/api/v1/enquiries", { cache: "no-store" }),
        fetch("/api/v1/quotations", { cache: "no-store" }),
        fetch("/api/v1/bookings", { cache: "no-store" }),
      ]);

      if (enqRes.ok) {
        const json = await enqRes.json();
        setEnquiries(extractArray<PortalEnquiry>(json.data, "enquiries"));
      }
      if (quoRes.ok) {
        const json = await quoRes.json();
        setQuotations(extractArray<PortalQuotation>(json.data, "quotations"));
      }
      if (bkgRes.ok) {
        const json = await bkgRes.json();
        const bkgList = extractArray<PortalBooking>(json.data, "bookings");
        setBookings(bkgList);
        setSelectedBookingId((prev) => {
          if (prev && bkgList.some((b) => b.id === prev)) return prev;
          return bkgList[0]?.id ?? "";
        });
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
    if (!bookingId) {
      setGuests([]);
      return;
    }
    setLoadingGuests(true);
    try {
      const res = await fetch(`/api/v1/bookings/${bookingId}/guests`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setGuests(extractArray<PortalGuest>(json.data, "guests"));
      } else {
        setGuests([]);
      }
    } catch {
      setGuests([]);
    } finally {
      setLoadingGuests(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/v1/me", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const parsed = extractUser(json.data);
        setUser(parsed);
        if (parsed) {
          await fetchPortalData();
        }
      } else {
        setUser(null);
      }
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
    if (user && selectedBookingId) {
      void fetchGuests(selectedBookingId);
    }
  }, [user, selectedBookingId, fetchGuests]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    setAuthFieldErrors([]);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const json = (await res.json()) as { data?: unknown } & ApiErrorPayload;
      if (!res.ok) {
        setAuthError(
          json.error?.message ||
            (isEn ? "Invalid email or password." : "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
        );
        if (json.error?.details?.length) {
          setAuthFieldErrors(json.error.details.map((d) => d.message));
        }
        return;
      }
      const parsed = extractUser(json.data);
      if (parsed) {
        setUser(parsed);
        await fetchPortalData();
      } else {
        await checkSession();
      }
    } catch {
      setAuthError(
        isEn
          ? "Unable to reach authentication server."
          : "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    setAuthFieldErrors([]);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim() || undefined,
          password: regPassword,
          preferredLocale: locale,
        }),
      });
      const json = (await res.json()) as { data?: unknown } & ApiErrorPayload;
      if (!res.ok) {
        setAuthError(
          json.error?.message ||
            (isEn
              ? "Could not create account. Please check your details."
              : "অ্যাকাউন্ট তৈরি করা যায়নি। আপনার তথ্য যাচাই করুন।")
        );
        if (json.error?.details?.length) {
          setAuthFieldErrors(json.error.details.map((d) => d.message));
        }
        return;
      }
      const parsed = extractUser(json.data);
      if (parsed) {
        setUser(parsed);
        await fetchPortalData();
      } else {
        await checkSession();
      }
    } catch {
      setAuthError(
        isEn
          ? "Network error while creating account."
          : "অ্যাকাউন্ট তৈরির সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setEnquiries([]);
      setQuotations([]);
      setBookings([]);
      setGuests([]);
      setToast(null);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setAuthMode("login");
    setLoginEmail(email);
    setLoginPassword(password);
    setAuthError(null);
    setAuthFieldErrors([]);
  };

  const handleApproveQuotation = async (quotationId: string) => {
    setApprovingQuoteId(quotationId);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/quotations/${quotationId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = (await res.json()) as {
        data?: { booking?: PortalBooking };
      } & ApiErrorPayload;

      if (!res.ok) {
        showToast(
          "error",
          json.error?.message ||
            (isEn
              ? "Could not approve quotation."
              : "কোটেশন অনুমোদন করা যায়নি।")
        );
        return;
      }

      const bookingCode = json.data?.booking?.bookingCode;
      showToast(
        "success",
        isEn
          ? `Quotation approved! Booking ${bookingCode ?? ""} created — upload your offline advance receipt below to confirm.`
          : `কোটেশন অনুমোদিত হয়েছে! বুকিং ${bookingCode ?? ""} তৈরি হয়েছে — নিশ্চিত করতে নিচে অগ্রিম পেমেন্টের প্রমাণ জমা দিন।`
      );
      await fetchPortalData();
      setActiveTab("bookings");
      if (json.data?.booking?.id) {
        setSelectedBookingId(json.data.booking.id);
      }
    } catch {
      showToast(
        "error",
        isEn ? "Network error approving quotation." : "কোটেশন অনুমোদনে ত্রুটি হয়েছে।"
      );
    } finally {
      setApprovingQuoteId(null);
    }
  };

  const openOfflinePaymentForm = (booking: PortalBooking) => {
    const remainingAdvance = Math.max(
      0,
      booking.advanceRequiredBdt - booking.totalPaidBdt
    );
    const remainingTotal = Math.max(
      0,
      booking.totalAmountBdt - booking.totalPaidBdt
    );
    const suggested = remainingAdvance > 0 ? remainingAdvance : remainingTotal;
    setOpenPaymentBookingId(booking.id);
    setPaymentAmount(String(suggested || booking.advanceRequiredBdt));
    setPaymentMethod("BANK_TRANSFER");
    setPaymentReference("");
  };

  const handleSubmitOfflinePayment = async (
    e: React.FormEvent,
    bookingId: string
  ) => {
    e.preventDefault();
    const numericAmount = Number(paymentAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showToast(
        "error",
        isEn
          ? "Please enter a valid positive BDT amount."
          : "সঠিক টাকার পরিমাণ লিখুন।"
      );
      return;
    }

    setSubmittingPayment(true);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/bookings/${bookingId}/payments/offline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountBdt: Math.round(numericAmount),
          method: paymentMethod,
          referenceNote: paymentReference.trim(),
        }),
      });
      const json = (await res.json()) as ApiErrorPayload;
      if (!res.ok) {
        showToast(
          "error",
          json.error?.message ||
            (isEn
              ? "Failed to submit offline payment proof."
              : "অফলাইন পেমেন্টের প্রমাণ জমা দেওয়া যায়নি।")
        );
        return;
      }

      showToast(
        "success",
        isEn
          ? "Offline advance proof submitted for Banani office verification."
          : "অফলাইন অগ্রিম পেমেন্টের প্রমাণ যাচাইয়ের জন্য জমা হয়েছে।"
      );
      setOpenPaymentBookingId(null);
      setPaymentReference("");
      await fetchPortalData();
    } catch {
      showToast(
        "error",
        isEn
          ? "Network error submitting payment proof."
          : "পেমেন্টের প্রমাণ জমা দিতে নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !guestName.trim()) return;

    setAddingGuest(true);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/bookings/${selectedBookingId}/guests`, {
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
      const json = (await res.json()) as ApiErrorPayload;
      if (!res.ok) {
        showToast(
          "error",
          json.error?.message ||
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
      showToast(
        "success",
        isEn
          ? "Guest added to your event roster."
          : "অতিথি সফলভাবে তালিকায় যুক্ত হয়েছে।"
      );
      await fetchGuests(selectedBookingId);
    } catch {
      showToast(
        "error",
        isEn
          ? "Network error adding guest."
          : "অতিথি যুক্ত করার সময় নেটওয়ার্ক ত্রুটি হয়েছে।"
      );
    } finally {
      setAddingGuest(false);
    }
  };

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

  const isStaff =
    user &&
    (user.role === "COORDINATOR" ||
      user.role === "ADMIN" ||
      user.role === "SUPER_ADMIN");

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] bg-ivory py-20">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-navy/70">
          <Loader2 className="h-8 w-8 animate-spin text-teal" />
          <p className="text-sm font-medium">
            {isEn
              ? "Loading your Ontor Events portal..."
              : "আপনার ইভেন্ট পোর্টাল লোড হচ্ছে..."}
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated Gate
  if (!user) {
    return (
      <div className="bg-ivory py-12 md:py-20">
        <div className="section-container max-w-5xl">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Auth Form Card */}
            <div className="lg:col-span-7 rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-6">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold shadow-sm">
                  <Sparkles className="h-6 w-6" />
                </span>
                <div>
                  <h1 className="text-2xl font-bold text-navy">
                    {isEn ? "My Events Portal" : "আমার ইভেন্ট পোর্টাল"}
                  </h1>
                  <p className="text-xs text-navy/70">
                    {SITE_BRAND.name} ·{" "}
                    {isEn
                      ? "Track enquiries, approve BDT quotations & manage guest RSVPs"
                      : "অনুসন্ধান, বিডিটি কোটেশন অনুমোদন ও অতিথি আরএসভিপি পরিচালনা"}
                  </p>
                </div>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-2 rounded-xl bg-ivory p-1 border border-card-border">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError(null);
                    setAuthFieldErrors([]);
                  }}
                  className={`rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                    authMode === "login"
                      ? "bg-navy text-white shadow-sm"
                      : "text-navy/70 hover:text-navy"
                  }`}
                >
                  {isEn ? "Sign In" : "সাইন ইন"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError(null);
                    setAuthFieldErrors([]);
                  }}
                  className={`rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                    authMode === "register"
                      ? "bg-navy text-white shadow-sm"
                      : "text-navy/70 hover:text-navy"
                  }`}
                >
                  {isEn ? "Create Account" : "নতুন অ্যাকাউন্ট"}
                </button>
              </div>

              {authError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                  {authFieldErrors.length > 0 && (
                    <ul className="list-disc pl-5 space-y-0.5">
                      {authFieldErrors.map((msg, i) => (
                        <li key={i}>{msg}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {authMode === "login" ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn ? "Email Address" : "ইমেইল ঠিকানা"}
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="client@ontorevents.com"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn ? "Password" : "পাসওয়ার্ড"}
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                  >
                    {authSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    {isEn ? "Sign In to My Portal" : "পোর্টালে সাইন ইন করুন"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn ? "Full Name" : "পূর্ণ নাম"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={
                        isEn ? "e.g. Nusrat Jahan" : "যেমন: নুসরাত জাহান"
                      }
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1.5">
                        {isEn ? "Email Address" : "ইমেইল"} *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-navy mb-1.5">
                        {isEn ? "Bangladesh Phone" : "মোবাইল নম্বর"}
                      </label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+8801712345678"
                        className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      {isEn
                        ? "Password (min 8 characters)"
                        : "পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"}{" "}
                      *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a secure password"
                      className="w-full rounded-lg border border-card-border bg-white px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="btn-gold w-full py-3 text-sm disabled:opacity-60"
                  >
                    {authSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                    {isEn ? "Create Client Account" : "ক্লায়েন্ট অ্যাকাউন্ট তৈরি করুন"}
                  </button>
                </form>
              )}

              <div className="flex items-center justify-between border-t border-card-border pt-4 text-xs text-navy/70">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 hover:text-teal"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {isEn ? "Back to website" : "ওয়েবসাইটে ফিরুন"}
                </Link>
                <Link
                  href="/admin"
                  className="font-semibold text-teal hover:underline"
                >
                  {isEn ? "Staff Console →" : "স্টাফ কনসোল →"}
                </Link>
              </div>
            </div>

            {/* Demo Preview & Quick-Fill Card */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-navy p-6 text-white shadow-xl space-y-5 border border-navy-light">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/20 text-gold">
                    <KeyRound className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      {isEn
                        ? "Interactive Demo Accounts"
                        : "ডেমো অ্যাকাউন্ট প্রিভিউ"}
                    </h2>
                    <p className="text-xs text-white/70">
                      {isEn
                        ? "One-click fill to test the complete booking workflow"
                        : "এক ক্লিকেই সম্পূর্ণ পোর্টাল যাচাই করুন"}
                    </p>
                  </div>
                </div>

                {/* Client Demo */}
                <div className="rounded-xl bg-white/10 p-4 space-y-2.5 border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                      {isEn ? "Client Demo" : "ক্লায়েন্ট ডেমো"}
                    </span>
                    <span className="rounded-full bg-teal/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                      CLIENT
                    </span>
                  </div>
                  <div className="text-xs font-mono text-white/90 space-y-0.5">
                    <p>Email: client@ontorevents.com</p>
                    <p>Pass: OntorClient123!</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      fillDemo("client@ontorevents.com", "OntorClient123!")
                    }
                    className="w-full rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-navy hover:bg-[#c8a45f] transition cursor-pointer"
                  >
                    {isEn
                      ? "Fill Client Demo Credentials"
                      : "ক্লায়েন্ট ডেমো তথ্য পূরণ করুন"}
                  </button>
                </div>

                {/* Admin Demo */}
                <div className="rounded-xl bg-white/10 p-4 space-y-2.5 border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                      {isEn ? "Operations Admin Demo" : "অ্যাডমিন ডেমো"}
                    </span>
                    <span className="rounded-full bg-gold/20 border border-gold/40 px-2 py-0.5 text-[10px] font-semibold text-gold">
                      ADMIN
                    </span>
                  </div>
                  <div className="text-xs font-mono text-white/90 space-y-0.5">
                    <p>Email: admin@ontorevents.com</p>
                    <p>Pass: OntorAdmin123!</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      fillDemo("admin@ontorevents.com", "OntorAdmin123!")
                    }
                    className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
                  >
                    {isEn
                      ? "Fill Admin Demo Credentials"
                      : "অ্যাডমিন ডেমো তথ্য পূরণ করুন"}
                  </button>
                </div>

                <ul className="space-y-2 text-xs text-white/80 pt-1">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                    <span>
                      {isEn
                        ? "Review itemised BDT quotations and approve to generate a booking code."
                        : "বিস্তারিত বিডিটি কোটেশন দেখুন ও অনুমোদন করে বুকিং তৈরি করুন।"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                    <span>
                      {isEn
                        ? "Upload bank transfer or Banani office receipt proof for advance verification."
                        : "ব্যাংক ট্রান্সফার বা বনানী অফিসের রসিদের তথ্য জমা দিন।"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold mt-0.5" />
                    <span>
                      {isEn
                        ? "Track guest RSVPs, table numbers, and dietary notes in one roster."
                        : "অতিথিদের আরএসভিপি, টেবিল নম্বর ও খাবারের নোট পরিচালনা করুন।"}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Portal Workspace
  return (
    <div className="min-h-screen bg-ivory pb-16">
      {/* Top User Bar */}
      <div className="bg-navy text-white border-b border-navy-light">
        <div className="section-container py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-navy font-bold text-sm">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-white">
                    {user.fullName}
                  </h1>
                  <span className="rounded-full border border-gold/40 bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gold">
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-white/75">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchPortalData()}
              disabled={loadingData}
              className="btn-outline-light py-2 px-3 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              {isEn ? "Refresh" : "রিফ্রেশ"}
            </button>

            {isStaff && (
              <Link
                href="/admin"
                className="btn-gold py-2 px-3.5 text-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isEn ? "Operations Admin" : "অ্যাডমিন কনসোল"}
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isEn ? "Sign Out" : "সাইন আউট"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="section-container pt-6 space-y-6">
        {/* Global Notice Banner */}
        <div className="rounded-xl border border-gold/40 bg-notice-bg px-4 py-3 text-xs text-notice-text flex items-center justify-between gap-3 flex-wrap">
          <span>
            {isEn
              ? "Venue preferences are not reservations; bookings confirm upon quotation approval and verified advance payment."
              : "ভেন্যু পছন্দ চূড়ান্ত বুকিং নয়; কোটেশন অনুমোদন এবং অগ্রিম পেমেন্ট যাচাইয়ের পর বুকিং নিশ্চিত হয়।"}
          </span>
          <button
            type="button"
            onClick={() => openEnquiry()}
            className="font-semibold text-navy underline hover:text-teal cursor-pointer"
          >
            {isEn ? "+ Plan another event" : "+ নতুন ইভেন্ট পরিকল্পনা"}
          </button>
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-semibold opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* 4 Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-card-border pb-3">
          {(
            [
              {
                id: "enquiries" as const,
                icon: ClipboardList,
                label: isEn ? "My Enquiries" : "আমার অনুসন্ধান",
                count: enquiries.length,
              },
              {
                id: "quotations" as const,
                icon: FileText,
                label: isEn ? "Quotations" : "কোটেশনসমূহ",
                count: quotations.length,
              },
              {
                id: "bookings" as const,
                icon: CreditCard,
                label: isEn ? "Bookings & Payments" : "বুকিং ও পেমেন্ট",
                count: bookings.length,
              },
              {
                id: "guests" as const,
                icon: Users,
                label: isEn ? "Guest & RSVP Manager" : "অতিথি ও আরএসভিপি",
                count: guests.length,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-navy text-white shadow-sm"
                    : "bg-white text-navy/80 border border-card-border hover:border-teal hover:text-navy"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-gold text-navy"
                      : "bg-ivory text-navy/70"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MY ENQUIRIES */}
        {activeTab === "enquiries" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-navy">
                  {isEn ? "Submitted Event Plans" : "জমা দেওয়া ইভেন্ট পরিকল্পনা"}
                </h2>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Every enquiry receives a unique reference code and a free itemised BDT quotation."
                    : "প্রতিটি অনুসন্ধানের জন্য একটি রেফারেন্স কোড ও বিনামূল্যে বিডিটি কোটেশন দেওয়া হয়।"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openEnquiry()}
                  className="btn-gold py-2.5 px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  {isEn ? "Submit New Enquiry" : "নতুন অনুসন্ধান জমা দিন"}
                </button>
                <Link
                  href="/#planner"
                  className="btn-outline-navy py-2.5 px-4 text-xs"
                >
                  {isEn ? "Open Event Designer" : "ইভেন্ট ডিজাইনার খুলুন"}
                </Link>
              </div>
            </div>

            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-3">
                <ClipboardList className="mx-auto h-10 w-10 text-navy/30" />
                <h3 className="text-base font-bold text-navy">
                  {isEn ? "No enquiries yet" : "এখনো কোনো অনুসন্ধান নেই"}
                </h3>
                <p className="text-xs text-navy/70 max-w-md mx-auto">
                  {isEn
                    ? "Start designing your wedding, corporate event, or celebration online to receive an itemised BDT quotation from our Banani team."
                    : "অনলাইনে আপনার ইভেন্ট ডিজাইন শুরু করুন এবং আমাদের বনানী টিম থেকে বিস্তারিত বিডিটি কোটেশন পান।"}
                </p>
                <button
                  type="button"
                  onClick={() => openEnquiry()}
                  className="btn-gold text-xs"
                >
                  {isEn ? "Design Your First Event" : "প্রথম ইভেন্ট ডিজাইন করুন"}
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-card-border bg-white p-5 shadow-sm space-y-4 hover:border-gold transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block rounded-md bg-navy/5 border border-navy/15 px-2 py-0.5 font-mono text-xs font-bold text-navy">
                          {enq.referenceCode}
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-navy">
                          {enq.eventType ||
                            enq.occasionLabel ||
                            enq.occasionSlug ||
                            (isEn ? "Custom Event" : "কাস্টম ইভেন্ট")}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusBadgeClass(
                          enq.status
                        )}`}
                      >
                        {formatStatusLabel(enq.status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-ivory p-3 text-xs">
                      <div className="flex items-center gap-2 text-navy/80">
                        <Users className="h-3.5 w-3.5 text-teal shrink-0" />
                        <span>
                          <strong>{enq.expectedGuests}</strong>{" "}
                          {isEn ? "guests" : "অতিথি"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-navy/80">
                        <Calendar className="h-3.5 w-3.5 text-teal shrink-0" />
                        <span>{formatDate(enq.eventDate, locale)}</span>
                      </div>
                      <div className="col-span-2 flex items-start gap-2 text-navy/80">
                        <MapPin className="h-3.5 w-3.5 text-teal shrink-0 mt-0.5" />
                        <span>
                          {enq.preferredVenueName ||
                            enq.customVenueNote ||
                            enq.preferredArea ||
                            (isEn
                              ? "Ontor team recommendation requested"
                              : "ভেন্যু পরামর্শ চাওয়া হয়েছে")}
                          {enq.preferredArea && enq.preferredVenueName
                            ? ` (${enq.preferredArea})`
                            : ""}
                        </span>
                      </div>
                    </div>

                    {enq.message && (
                      <p className="text-xs text-navy/75 line-clamp-2">
                        “{enq.message}”
                      </p>
                    )}

                    <div className="flex items-center justify-between border-t border-card-border pt-3 text-[11px] text-navy/60">
                      <span>
                        {isEn ? "Submitted" : "জমা দেওয়া"}:{" "}
                        {formatDate(enq.createdAt, locale)}
                      </span>
                      {enq.budgetBdt ? (
                        <span className="font-semibold text-navy">
                          {isEn ? "Budget" : "বাজেট"}: {formatBdt(enq.budgetBdt)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: QUOTATIONS */}
        {activeTab === "quotations" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-navy">
                {isEn ? "Itemised BDT Quotations" : "বিস্তারিত বিডিটি কোটেশন"}
              </h2>
              <p className="text-xs text-navy/70">
                {isEn
                  ? "Review your line-by-line BDT breakdown and approve a quotation to create your event booking."
                  : "প্রতিটি খাতের বিস্তারিত বিডিটি হিসাব দেখে কোটেশন অনুমোদন করে বুকিং তৈরি করুন।"}
              </p>
            </div>

            {quotations.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
                <FileText className="mx-auto h-10 w-10 text-navy/30" />
                <h3 className="text-base font-bold text-navy">
                  {isEn
                    ? "No quotations issued yet"
                    : "এখনো কোনো কোটেশন ইস্যু হয়নি"}
                </h3>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Once our coordinator prepares your BDT quote, it will appear here with full itemised pricing."
                    : "আমাদের সমন্বয়কারী বিডিটি কোটেশন তৈরি করলে এখানে বিস্তারিত দেখা যাবে।"}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {quotations.map((q) => {
                  const canApprove =
                    q.status !== "APPROVED" &&
                    q.status !== "REJECTED" &&
                    q.status !== "EXPIRED";

                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden"
                    >
                      {/* Quote Header */}
                      <div className="bg-navy/5 border-b border-card-border px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-navy">
                              {q.quoteNumber}
                            </span>
                            {q.version ? (
                              <span className="rounded bg-navy/10 px-1.5 py-0.5 text-[10px] font-semibold text-navy">
                                v{q.version}
                              </span>
                            ) : null}
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                                q.status
                              )}`}
                            >
                              {formatStatusLabel(q.status)}
                            </span>
                          </div>
                          <p className="text-xs text-navy/70">
                            {q.occasionLabel
                              ? `${q.occasionLabel} · `
                              : ""}
                            {q.guestCount} {isEn ? "guests" : "অতিথি"} ·{" "}
                            {isEn ? "Valid until" : "মেয়াদ"}:{" "}
                            <strong>{formatDate(q.validUntil, locale)}</strong>
                          </p>
                        </div>

                        {canApprove ? (
                          <button
                            type="button"
                            disabled={approvingQuoteId === q.id}
                            onClick={() => void handleApproveQuotation(q.id)}
                            className="btn-gold py-2.5 px-4 text-xs disabled:opacity-60"
                          >
                            {approvingQuoteId === q.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            {isEn
                              ? "Approve Quotation & Create Booking"
                              : "কোটেশন অনুমোদন ও বুকিং তৈরি করুন"}
                          </button>
                        ) : q.status === "APPROVED" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" />
                            {isEn ? "Approved & Booked" : "অনুমোদিত ও বুকড"}
                          </span>
                        ) : null}
                      </div>

                      {/* Line Items Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-ivory text-navy/70 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-5 py-3">
                                {isEn ? "Category" : "খাত"}
                              </th>
                              <th className="px-5 py-3">
                                {isEn ? "Item Description" : "বিবরণ"}
                              </th>
                              <th className="px-5 py-3">
                                {isEn ? "Unit" : "একক"}
                              </th>
                              <th className="px-5 py-3 text-right">
                                {isEn ? "Qty" : "পরিমাণ"}
                              </th>
                              <th className="px-5 py-3 text-right">
                                {isEn ? "Unit Price" : "একক মূল্য"}
                              </th>
                              <th className="px-5 py-3 text-right">
                                {isEn ? "Line Total (BDT)" : "মোট (টাকা)"}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-card-border">
                            {(q.items || []).map((item, idx) => (
                              <tr
                                key={item.id ?? idx}
                                className={
                                  item.isOptional ? "bg-ivory/50 text-navy/60" : ""
                                }
                              >
                                <td className="px-5 py-3 font-semibold text-teal">
                                  {formatStatusLabel(item.category)}
                                </td>
                                <td className="px-5 py-3 font-medium text-navy">
                                  <span>
                                    {!isEn && item.titleBn
                                      ? item.titleBn
                                      : item.titleEn}
                                  </span>
                                  {item.isOptional && (
                                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                      {isEn ? "Optional" : "ঐচ্ছিক"}
                                    </span>
                                  )}
                                </td>
                                <td className="px-5 py-3 text-navy/70">
                                  {formatStatusLabel(item.pricingUnit)}
                                </td>
                                <td className="px-5 py-3 text-right font-mono">
                                  {item.pricingUnit === "PER_GUEST"
                                    ? `${q.guestCount} × ${item.quantity}`
                                    : item.quantity}
                                </td>
                                <td className="px-5 py-3 text-right font-mono">
                                  {formatBdt(item.unitPriceBdt)}
                                </td>
                                <td className="px-5 py-3 text-right font-mono font-semibold text-navy">
                                  {formatBdt(item.lineTotalBdt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Totals Footer */}
                      <div className="grid gap-4 md:grid-cols-12 border-t border-card-border bg-ivory/70 p-5">
                        <div className="md:col-span-7 text-xs text-navy/75 space-y-1">
                          <p className="font-semibold text-navy">
                            {isEn ? "Terms & Notes" : "শর্তাবলি ও নোট"}
                          </p>
                          <p>
                            {q.termsNotes ||
                              (isEn
                                ? "Advance payment confirms your event date, stage fabrication, and vendor allocation. Remaining balance due 7 days before the event."
                                : "অগ্রিম পেমেন্টের মাধ্যমে ইভেন্টের তারিখ ও ভেন্ডর নিশ্চিত হয়। অবশিষ্ট অর্থ ইভেন্টের ৭ দিন আগে পরিশোধযোগ্য।")}
                          </p>
                        </div>
                        <div className="md:col-span-5 space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-navy/70">
                              {isEn ? "Subtotal" : "সাবটোটাল"}
                            </span>
                            <span className="font-mono font-semibold text-navy">
                              {formatBdt(q.subtotalBdt)}
                            </span>
                          </div>
                          {q.discountBdt > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>{isEn ? "Discount" : "ছাড়"}</span>
                              <span className="font-mono font-semibold">
                                -{formatBdt(q.discountBdt)}
                              </span>
                            </div>
                          )}
                          {q.serviceChargeBdt > 0 && (
                            <div className="flex justify-between">
                              <span className="text-navy/70">
                                {isEn ? "Service Charge" : "সার্ভিস চার্জ"}
                              </span>
                              <span className="font-mono font-semibold text-navy">
                                {formatBdt(q.serviceChargeBdt)}
                              </span>
                            </div>
                          )}
                          {q.vatBdt > 0 && (
                            <div className="flex justify-between">
                              <span className="text-navy/70">
                                {isEn ? "VAT" : "ভ্যাট"}
                              </span>
                              <span className="font-mono font-semibold text-navy">
                                {formatBdt(q.vatBdt)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between border-t border-card-border pt-2 text-sm font-bold text-navy">
                            <span>{isEn ? "Grand Total" : "সর্বমোট (বিডিটি)"}</span>
                            <span className="font-mono">
                              {formatBdt(q.grandTotalBdt)}
                            </span>
                          </div>
                          <div className="flex justify-between rounded-lg bg-teal/10 px-2.5 py-1.5 font-semibold text-teal">
                            <span>
                              {isEn ? "Advance Required" : "প্রয়োজনীয় অগ্রিম"}
                            </span>
                            <span className="font-mono">
                              {formatBdt(q.advanceRequiredBdt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BOOKINGS & PAYMENTS */}
        {activeTab === "bookings" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-navy">
                {isEn ? "Bookings & Offline Advance Payments" : "বুকিং ও অগ্রিম পেমেন্ট"}
              </h2>
              <p className="text-xs text-navy/70">
                {isEn
                  ? "Submit your bank transfer slip or Banani office cash receipt reference so our finance admin can verify and confirm your booking."
                  : "বুকিং নিশ্চিত করতে ব্যাংক ট্রান্সফার অথবা বনানী অফিসের রসিদের তথ্য জমা দিন।"}
              </p>
            </div>

            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-white p-10 text-center space-y-2">
                <CreditCard className="mx-auto h-10 w-10 text-navy/30" />
                <h3 className="text-base font-bold text-navy">
                  {isEn ? "No bookings yet" : "এখনো কোনো বুকিং নেই"}
                </h3>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Approve an itemised quotation in the Quotations tab to create your booking."
                    : "বুকিং তৈরি করতে কোটেশন ট্যাব থেকে একটি কোটেশন অনুমোদন করুন।"}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {bookings.map((bk) => {
                  const paidPct =
                    bk.totalAmountBdt > 0
                      ? Math.min(
                          100,
                          Math.round((bk.totalPaidBdt / bk.totalAmountBdt) * 100)
                        )
                      : 0;
                  const balanceDue = Math.max(
                    0,
                    bk.totalAmountBdt - bk.totalPaidBdt
                  );
                  const isFormOpen = openPaymentBookingId === bk.id;

                  return (
                    <div
                      key={bk.id}
                      className="rounded-2xl border border-card-border bg-white p-5 md:p-6 shadow-sm space-y-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-navy px-2.5 py-1 font-mono text-xs font-bold text-gold">
                              {bk.bookingCode}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                                bk.status
                              )}`}
                            >
                              {formatStatusLabel(bk.status)}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-navy">
                            {bk.eventTitle ||
                              bk.occasionLabel ||
                              (isEn ? "Confirmed Event Plan" : "ইভেন্ট বুকিং")}
                          </h3>
                          <p className="text-xs text-navy/70">
                            {formatDate(bk.eventDate, locale)} ·{" "}
                            {bk.confirmedGuests} {isEn ? "guests" : "অতিথি"}
                            {bk.venueName ? ` · ${bk.venueName}` : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isFormOpen) {
                                setOpenPaymentBookingId(null);
                              } else {
                                openOfflinePaymentForm(bk);
                              }
                            }}
                            className="btn-gold py-2 px-3.5 text-xs"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            {isEn
                              ? "Upload Offline Advance Proof"
                              : "অফলাইন পেমেন্ট প্রমাণ জমা দিন"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBookingId(bk.id);
                              setActiveTab("guests");
                            }}
                            className="btn-outline-navy py-2 px-3.5 text-xs"
                          >
                            <Users className="h-3.5 w-3.5" />
                            {isEn ? "Manage Guests" : "অতিথি তালিকা"}
                          </button>
                        </div>
                      </div>

                      {/* Financial Progress */}
                      <div className="grid gap-3 sm:grid-cols-4 rounded-xl bg-ivory p-4">
                        <div>
                          <p className="text-[11px] text-navy/60">
                            {isEn ? "Contract Total" : "মোট চুক্তিমূল্য"}
                          </p>
                          <p className="font-mono text-base font-bold text-navy">
                            {formatBdt(bk.totalAmountBdt)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-navy/60">
                            {isEn ? "Advance Required" : "প্রয়োজনীয় অগ্রিম"}
                          </p>
                          <p className="font-mono text-base font-bold text-gold-dark">
                            {formatBdt(bk.advanceRequiredBdt)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-navy/60">
                            {isEn ? "Verified Paid" : "যাচাইকৃত পরিশোধ"}
                          </p>
                          <p className="font-mono text-base font-bold text-teal">
                            {formatBdt(bk.totalPaidBdt)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-navy/60">
                            {isEn ? "Balance Due" : "বকেয়া"}
                          </p>
                          <p className="font-mono text-base font-bold text-navy">
                            {formatBdt(balanceDue)}
                          </p>
                        </div>
                        <div className="sm:col-span-4 space-y-1 pt-1">
                          <div className="h-2 w-full rounded-full bg-card-border overflow-hidden">
                            <div
                              className="h-full rounded-full bg-teal transition-all"
                              style={{ width: `${paidPct}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-navy/60">
                            {paidPct}% {isEn ? "paid" : "পরিশোধিত"}
                          </p>
                        </div>
                      </div>

                      {/* Offline Advance Proof Form */}
                      {isFormOpen && (
                        <form
                          onSubmit={(e) =>
                            void handleSubmitOfflinePayment(e, bk.id)
                          }
                          className="rounded-xl border border-teal/30 bg-teal/5 p-4 space-y-4"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-navy">
                              {isEn
                                ? "Submit Offline Payment Proof (Bank Transfer / Banani Office)"
                                : "অফলাইন পেমেন্টের প্রমাণ জমা দিন (ব্যাংক / বনানী অফিস)"}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setOpenPaymentBookingId(null)}
                              className="text-xs text-navy/60 hover:text-navy cursor-pointer"
                            >
                              {isEn ? "Cancel" : "বাতিল"}
                            </button>
                          </div>

                          <div className="grid gap-3 md:grid-cols-3">
                            <div>
                              <label className="block text-xs font-semibold text-navy mb-1">
                                {isEn ? "Payment Method" : "পেমেন্ট মাধ্যম"}
                              </label>
                              <select
                                value={paymentMethod}
                                onChange={(e) =>
                                  setPaymentMethod(e.target.value)
                                }
                                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                              >
                                <option value="BANK_TRANSFER">
                                  {isEn
                                    ? "Bank Transfer / BEFTN / NPSB"
                                    : "ব্যাংক ট্রান্সফার / বিইএফটিএন"}
                                </option>
                                <option value="OFFICE_CASH">
                                  {isEn
                                    ? "Banani Office Cash / Cheque Receipt"
                                    : "বনানী অফিস ক্যাশ / চেক রসিদ"}
                                </option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-navy mb-1">
                                {isEn ? "Amount Paid (BDT)" : "পরিমাণ (বিডিটি)"} *
                              </label>
                              <input
                                type="number"
                                min={1}
                                required
                                value={paymentAmount}
                                onChange={(e) =>
                                  setPaymentAmount(e.target.value)
                                }
                                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-navy mb-1">
                                {isEn
                                  ? "Bank Slip / Receipt Reference"
                                  : "ব্যাংক স্লিপ / রসিদ নম্বর"}{" "}
                                *
                              </label>
                              <input
                                type="text"
                                required
                                value={paymentReference}
                                onChange={(e) =>
                                  setPaymentReference(e.target.value)
                                }
                                placeholder="e.g. EBL-TXN-2026-9941 or Banani Receipt #108"
                                className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={submittingPayment}
                              className="btn-gold py-2 px-5 text-xs disabled:opacity-60"
                            >
                              {submittingPayment ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              {isEn
                                ? "Submit for Verification"
                                : "যাচাইয়ের জন্য জমা দিন"}
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Payment History */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-navy/60">
                          {isEn ? "Payment History" : "পেমেন্ট ইতিহাস"}
                        </h4>
                        {!bk.payments || bk.payments.length === 0 ? (
                          <p className="text-xs text-navy/60 italic">
                            {isEn
                              ? "No payment proofs submitted yet."
                              : "এখনো কোনো পেমেন্ট প্রমাণ জমা দেওয়া হয়নি।"}
                          </p>
                        ) : (
                          <div className="divide-y divide-card-border rounded-xl border border-card-border overflow-hidden">
                            {bk.payments.map((p) => (
                              <div
                                key={p.id}
                                className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2.5 text-xs"
                              >
                                <div className="space-y-0.5">
                                  <span className="font-mono font-bold text-navy">
                                    {formatBdt(p.amountBdt)}
                                  </span>
                                  <span className="mx-2 text-navy/30">|</span>
                                  <span className="text-navy/80">
                                    {formatStatusLabel(p.method)}
                                  </span>
                                  {(p.referenceNote || p.referenceNo) && (
                                    <span className="ml-2 font-mono text-[11px] text-navy/60">
                                      Ref: {p.referenceNote || p.referenceNo}
                                    </span>
                                  )}
                                  {(p.adminNote || p.notes) && (
                                    <p className="text-[11px] text-navy/60">
                                      Note: {p.adminNote || p.notes}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                                    p.status
                                  )}`}
                                >
                                  {formatStatusLabel(p.status)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: GUEST & RSVP MANAGER */}
        {activeTab === "guests" && (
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
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
                  >
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingCode} — {b.eventTitle || b.occasionLabel || "Event"} (
                        {b.confirmedGuests} guests)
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
                      onChange={(e) =>
                        setGuestRsvp(e.target.value as RsvpStatus)
                      }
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
                                <div>{g.phone || "—"}</div>
                                {g.email && (
                                  <div className="text-[11px] text-navy/55">
                                    {g.email}
                                  </div>
                                )}
                              </td>
                              <td className="px-5 py-3 font-mono text-navy">
                                {g.tableNo || g.tableNumber || "—"}
                              </td>
                              <td className="px-5 py-3 text-navy/75">
                                {g.dietaryNotes || "—"}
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
        )}
      </div>
    </div>
  );
}
