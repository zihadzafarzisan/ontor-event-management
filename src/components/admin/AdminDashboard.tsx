"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileText,
  Handshake,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { AREAS } from "@/data/site";
import { useLocale } from "@/components/LocaleContext";

type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";
type AdminTab = "leads" | "builder" | "bookings" | "directory";
type PricingUnit = "FIXED" | "PER_GUEST" | "PER_DAY";
type DiscountType = "NONE" | "FLAT_BDT" | "PERCENT";

interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

interface AdminEnquiry {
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
  preferredVenueName?: string | null;
  customVenueNote?: string | null;
  needsTransport?: boolean;
  needsAccommodation?: boolean;
  message?: string | null;
  internalNotes?: string | null;
  status: string;
  createdAt: string;
}

interface AdminQuotation {
  id: string;
  quoteNumber: string;
  version?: number;
  enquiryId: string;
  guestCount: number;
  subtotalBdt: number;
  discountBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  status: string;
  validUntil?: string | null;
  createdAt?: string;
}

interface AdminPayment {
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
}

interface AdminBooking {
  id: string;
  bookingCode: string;
  quotationId: string;
  eventTitle?: string | null;
  occasionLabel?: string;
  venueName?: string | null;
  eventDate?: string | null;
  confirmedGuests: number;
  totalAmountBdt: number;
  advanceRequiredBdt: number;
  totalPaidBdt: number;
  status: string;
  payments?: AdminPayment[];
  createdAt?: string;
}

interface AdminVenue {
  id: string;
  slug?: string;
  name: string;
  area: string;
  type: string;
  capacity: string;
  capacityMin?: number;
  capacityMax?: number;
  mapUrl: string;
  isPartner?: boolean;
}

interface AdminVendorApp {
  id: string;
  businessName: string;
  contactName?: string;
  contactPerson?: string;
  phone: string;
  email: string;
  category?: string;
  serviceCategory?: string;
  serviceAreas?: string[];
  coverageAreas?: string;
  portfolioUrl?: string | null;
  notes?: string | null;
  status: string;
  createdAt?: string;
}

interface QuoteLineDraft {
  uid: string;
  category: string;
  titleEn: string;
  titleBn: string;
  pricingUnit: PricingUnit;
  quantity: number;
  unitPriceBdt: number;
  isOptional: boolean;
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

const QUOTE_CATEGORIES = [
  "VENUE",
  "DECOR_STAGE",
  "CATERING",
  "AV_LIGHTING",
  "PHOTOGRAPHY",
  "TRANSPORT",
  "ACCOMMODATION",
  "COORDINATION",
  "OTHER",
] as const;

const ENQUIRY_STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "QUOTED",
  "CONVERTED",
  "CLOSED",
  "LOST",
] as const;

function isStaffRole(role?: string | null): boolean {
  return role === "COORDINATOR" || role === "ADMIN" || role === "SUPER_ADMIN";
}

function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

function formatBdt(amount: number): string {
  return `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "TBD";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusPillClass(status: string): string {
  switch (status) {
    case "NEW":
    case "DRAFT":
    case "SUBMITTED":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "UNDER_REVIEW":
    case "PENDING_ADVANCE":
    case "PENDING_VERIFICATION":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "QUOTED":
    case "SENT":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "APPROVED":
    case "CONFIRMED":
    case "CONVERTED":
    case "VERIFIED_OFFLINE":
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "REJECTED":
    case "CANCELLED":
    case "CLOSED_LOST":
    case "SPAM":
    case "EXPIRED":
      return "bg-rose-50 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function extractStaffUser(data: unknown): StaffUser | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  const c =
    obj.user && typeof obj.user === "object"
      ? (obj.user as Record<string, unknown>)
      : obj;
  if (typeof c.id === "string" && typeof c.email === "string") {
    return {
      id: c.id,
      email: c.email,
      fullName:
        typeof c.fullName === "string" ? c.fullName : c.email.split("@")[0],
      role: (c.role as UserRole) || "CLIENT",
    };
  }
  return null;
}

function extractList<T>(data: unknown, key?: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && key) {
    const nested = (data as Record<string, unknown>)[key];
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
}

function createDefaultLines(): QuoteLineDraft[] {
  return [
    {
      uid: "line-1",
      category: "DECOR_STAGE",
      titleEn: "Custom Stage, Entry Tunnel & Floral Styling",
      titleBn: "কাস্টম স্টেজ, এন্ট্রি টানেল ও ফ্লোরাল সাজসজ্জা",
      pricingUnit: "FIXED",
      quantity: 1,
      unitPriceBdt: 220000,
      isOptional: false,
    },
    {
      uid: "line-2",
      category: "CATERING",
      titleEn: "Traditional Kacchi, Roast & Live Fuchka Catering",
      titleBn: "ঐতিহ্যবাহী কাচ্চি, রোস্ট ও লাইভ ফুচকা ক্যাটারিং",
      pricingUnit: "PER_GUEST",
      quantity: 1,
      unitPriceBdt: 1350,
      isOptional: false,
    },
    {
      uid: "line-3",
      category: "COORDINATION",
      titleEn: "Full Floor Coordination & Run-of-Show Management",
      titleBn: "সম্পূর্ণ ফ্লোর সমন্বয় ও ইভেন্ট পরিচালনা",
      pricingUnit: "FIXED",
      quantity: 1,
      unitPriceBdt: 45000,
      isOptional: false,
    },
  ];
}

function getDefaultValidUntil(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 14);
  return dt.toISOString().slice(0, 10);
}

export function AdminDashboard() {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");

  // Staff sign-in gate
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Core data
  const [loading, setLoading] = useState(false);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [quotations, setQuotations] = useState<AdminQuotation[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [venues, setVenues] = useState<AdminVenue[]>([]);
  const [vendors, setVendors] = useState<AdminVendorApp[]>([]);
  const [vendorsForbidden, setVendorsForbidden] = useState(false);

  // Banner feedback
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Tab 1: Lead triage filters
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>("ALL");
  const [leadSearch, setLeadSearch] = useState<string>("");
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  // Tab 2: Quotation builder state
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>("");
  const [quoteGuests, setQuoteGuests] = useState<number>(300);
  const [quoteItems, setQuoteItems] = useState<QuoteLineDraft[]>(
    createDefaultLines
  );
  const [discountType, setDiscountType] = useState<DiscountType>("NONE");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [serviceChargePercent, setServiceChargePercent] = useState<number>(10);
  const [vatPercent, setVatPercent] = useState<number>(15);
  const [advancePercent, setAdvancePercent] = useState<number>(30);
  const [validUntil, setValidUntil] = useState<string>(getDefaultValidUntil);
  const [termsNotes, setTermsNotes] = useState<string>(
    "30% advance confirms date and vendor allocation. Remaining balance due 7 days before the event."
  );
  const [submittingQuote, setSubmittingQuote] = useState(false);

  // Tab 3: Payment verification
  const [verifyingPaymentId, setVerifyingPaymentId] = useState<string | null>(
    null
  );
  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});

  // Tab 4: Venues & Vendors directory
  const [venueQuery, setVenueQuery] = useState("");
  const [venueArea, setVenueArea] = useState("");

  const fetchAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [enqRes, quoRes, bkgRes, venRes, vndRes] = await Promise.all([
        fetch("/api/v1/enquiries", { cache: "no-store" }),
        fetch("/api/v1/quotations", { cache: "no-store" }),
        fetch("/api/v1/bookings", { cache: "no-store" }),
        fetch("/api/v1/venues", { cache: "no-store" }),
        fetch("/api/v1/vendors/apply", { cache: "no-store" }),
      ]);

      if (enqRes.ok) {
        const json = await enqRes.json();
        const list = extractList<AdminEnquiry>(json.data, "enquiries");
        setEnquiries(list);
        setSelectedEnquiryId((prev) => {
          if (prev && list.some((e) => e.id === prev)) return prev;
          return list[0]?.id ?? "";
        });
      }
      if (quoRes.ok) {
        const json = await quoRes.json();
        setQuotations(extractList<AdminQuotation>(json.data, "quotations"));
      }
      if (bkgRes.ok) {
        const json = await bkgRes.json();
        setBookings(extractList<AdminBooking>(json.data, "bookings"));
      }
      if (venRes.ok) {
        const json = await venRes.json();
        setVenues(extractList<AdminVenue>(json.data, "venues"));
      }
      if (vndRes.ok) {
        const json = await vndRes.json();
        setVendors(extractList<AdminVendorApp>(json.data, "applications"));
        setVendorsForbidden(false);
      } else if (vndRes.status === 403) {
        setVendorsForbidden(true);
      }
    } catch {
      setToast({
        type: "error",
        text: isEn
          ? "Failed to load admin console data."
          : "অ্যাডমিন কনসোলের তথ্য লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/v1/me", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const parsed = extractStaffUser(json.data);
        setUser(parsed);
        if (parsed && isStaffRole(parsed.role)) {
          await fetchAllAdminData();
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, [fetchAllAdminData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const json = (await res.json()) as { data?: unknown } & ApiErrorPayload;
      if (!res.ok) {
        setAuthError(
          json.error?.message ||
            (isEn
              ? "Invalid staff credentials."
              : "স্টাফ ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
        );
        return;
      }
      const parsed = extractStaffUser(json.data);
      if (parsed && !isStaffRole(parsed.role)) {
        setUser(parsed);
        setAuthError(
          isEn
            ? "This account has CLIENT access only. Sign in with an ADMIN or COORDINATOR account."
            : "এই অ্যাকাউন্টটি শুধুমাত্র ক্লায়েন্টের জন্য। অনুগ্রহ করে অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
        );
        return;
      }
      if (parsed) {
        setUser(parsed);
        await fetchAllAdminData();
      } else {
        await checkSession();
      }
    } catch {
      setAuthError(
        isEn
          ? "Could not connect to authentication server."
          : "অথেনটিকেশন সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।"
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
      setVendors([]);
      setToast(null);
    }
  };

  // Tab 1: Update Lead Status
  const handleUpdateLeadStatus = async (enquiryId: string, status: string) => {
    setUpdatingLeadId(enquiryId);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as ApiErrorPayload;
      if (!res.ok) {
        setToast({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Could not update enquiry status."
              : "অনুসন্ধানের স্ট্যাটাস আপডেট করা যায়নি।"),
        });
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiryId ? { ...e, status } : e))
      );
      setToast({
        type: "success",
        text: isEn
          ? `Lead status updated to ${formatLabel(status)}.`
          : `লিড স্ট্যাটাস ${formatLabel(status)} এ হালনাগাদ হয়েছে।`,
      });
    } catch {
      setToast({
        type: "error",
        text: isEn ? "Network error updating lead." : "নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setUpdatingLeadId(null);
    }
  };

  // Jump from Lead Triage to Quotation Builder
  const openQuoteBuilderForLead = (enq: AdminEnquiry) => {
    setSelectedEnquiryId(enq.id);
    setQuoteGuests(enq.expectedGuests || 200);
    setActiveTab("builder");
  };

  // Tab 2: Live BDT quotation calculation (mirrors server quote-engine.ts)
  const liveCalc = useMemo(() => {
    const safeGuests = Math.max(1, Math.round(quoteGuests || 1));
    const computedLines = quoteItems.map((item) => {
      const qty = Math.max(1, Math.round(item.quantity || 1));
      const unitPrice = Math.max(0, Math.round(item.unitPriceBdt || 0));
      const lineTotalBdt =
        item.pricingUnit === "PER_GUEST"
          ? Math.round(unitPrice * safeGuests * qty)
          : Math.round(unitPrice * qty);
      return { ...item, lineTotalBdt };
    });

    const subtotalBdt = computedLines
      .filter((i) => !i.isOptional)
      .reduce((sum, i) => sum + i.lineTotalBdt, 0);

    let discountBdt = 0;
    if (discountType === "FLAT_BDT") {
      discountBdt = Math.min(subtotalBdt, Math.max(0, Math.round(discountValue || 0)));
    } else if (discountType === "PERCENT") {
      const pct = Math.min(100, Math.max(0, discountValue || 0));
      discountBdt = Math.round((subtotalBdt * pct) / 100);
    }

    const afterDiscount = Math.max(0, subtotalBdt - discountBdt);
    const serviceChargeBdt = Math.round(
      (afterDiscount * Math.max(0, serviceChargePercent || 0)) / 100
    );
    const taxableBase = afterDiscount + serviceChargeBdt;
    const vatBdt = Math.round(
      (taxableBase * Math.max(0, vatPercent || 0)) / 100
    );
    const grandTotalBdt = Math.max(0, taxableBase + vatBdt);
    const advanceRequiredBdt = Math.round(
      (grandTotalBdt * Math.min(100, Math.max(0, advancePercent || 0))) / 100
    );
    const balanceDueBdt = Math.max(0, grandTotalBdt - advanceRequiredBdt);

    return {
      computedLines,
      subtotalBdt,
      discountBdt,
      serviceChargeBdt,
      vatBdt,
      grandTotalBdt,
      advanceRequiredBdt,
      balanceDueBdt,
    };
  }, [
    quoteGuests,
    quoteItems,
    discountType,
    discountValue,
    serviceChargePercent,
    vatPercent,
    advancePercent,
  ]);

  const addQuoteLine = () => {
    setQuoteItems((prev) => [
      ...prev,
      {
        uid: `line-${Date.now()}-${prev.length}`,
        category: "OTHER",
        titleEn: "",
        titleBn: "",
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 0,
        isOptional: false,
      },
    ]);
  };

  const updateQuoteLine = <K extends keyof QuoteLineDraft>(
    uid: string,
    field: K,
    value: QuoteLineDraft[K]
  ) => {
    setQuoteItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, [field]: value } : item))
    );
  };

  const removeQuoteLine = (uid: string) => {
    setQuoteItems((prev) =>
      prev.length > 1 ? prev.filter((item) => item.uid !== uid) : prev
    );
  };

  const applyPreset = (preset: "wedding" | "corporate" | "birthday") => {
    if (preset === "wedding") {
      setQuoteItems(createDefaultLines());
      setDiscountType("FLAT_BDT");
      setDiscountValue(25000);
      setServiceChargePercent(10);
      setVatPercent(15);
      setAdvancePercent(30);
    } else if (preset === "corporate") {
      setQuoteItems([
        {
          uid: `corp-1-${Date.now()}`,
          category: "AV_LIGHTING",
          titleEn: "P3 LED Wall, Line-Array Sound & Stage Truss",
          titleBn: "এলইডি ওয়াল, সাউন্ড সিস্টেম ও স্টেজ লাইটিং",
          pricingUnit: "PER_DAY",
          quantity: 1,
          unitPriceBdt: 165000,
          isOptional: false,
        },
        {
          uid: `corp-2-${Date.now()}`,
          category: "CATERING",
          titleEn: "Executive Buffet Lunch & Dual Tea Breaks",
          titleBn: "এক্সিকিউটিভ বুফে লাঞ্চ ও চা-নাশতা",
          pricingUnit: "PER_GUEST",
          quantity: 1,
          unitPriceBdt: 1150,
          isOptional: false,
        },
        {
          uid: `corp-3-${Date.now()}`,
          category: "COORDINATION",
          titleEn: "Registration Desk, Lanyards & Floor Crew",
          titleBn: "রেজিস্ট্রেশন ডেস্ক ও ফ্লোর ক্রু",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 55000,
          isOptional: false,
        },
      ]);
      setDiscountType("NONE");
      setDiscountValue(0);
      setServiceChargePercent(10);
      setVatPercent(15);
      setAdvancePercent(40);
    } else {
      setQuoteItems([
        {
          uid: `bday-1-${Date.now()}`,
          category: "DECOR_STAGE",
          titleEn: "Themed Backdrop, Organic Balloon Arch & Cake Table",
          titleBn: "থিম ব্যাকড্রপ, বেলুন আর্চ ও কেক টেবিল",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 55000,
          isOptional: false,
        },
        {
          uid: `bday-2-${Date.now()}`,
          category: "CATERING",
          titleEn: "Family Dinner Platter & Live Dessert Counter",
          titleBn: "ফ্যামিলি ডিনার ও লাইভ ডেজার্ট কাউন্টার",
          pricingUnit: "PER_GUEST",
          quantity: 1,
          unitPriceBdt: 850,
          isOptional: false,
        },
        {
          uid: `bday-3-${Date.now()}`,
          category: "PHOTOGRAPHY",
          titleEn: "Event Photography & Highlight Video Reel",
          titleBn: "ফটোগ্রাফি ও হাইলাইট ভিডিও",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 28000,
          isOptional: true,
        },
      ]);
      setDiscountType("PERCENT");
      setDiscountValue(5);
      setServiceChargePercent(5);
      setVatPercent(0);
      setAdvancePercent(30);
    }
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiryId) {
      setToast({
        type: "error",
        text: isEn
          ? "Please select an enquiry first."
          : "অনুগ্রহ করে আগে একটি অনুসন্ধান নির্বাচন করুন।",
      });
      return;
    }

    const cleanedItems = quoteItems
      .filter((i) => i.titleEn.trim().length > 0)
      .map((i) => ({
        category: i.category,
        titleEn: i.titleEn.trim(),
        titleBn: i.titleBn.trim() || undefined,
        pricingUnit: i.pricingUnit,
        quantity: Math.max(1, Math.round(i.quantity || 1)),
        unitPriceBdt: Math.max(0, Math.round(i.unitPriceBdt || 0)),
        isOptional: Boolean(i.isOptional),
      }));

    if (cleanedItems.length === 0) {
      setToast({
        type: "error",
        text: isEn
          ? "Add at least one line item with a title."
          : "কমপক্ষে একটি আইটেম যুক্ত করুন।",
      });
      return;
    }

    setSubmittingQuote(true);
    setToast(null);
    try {
      const res = await fetch("/api/v1/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: selectedEnquiryId,
          guestCount: Math.max(1, Math.round(quoteGuests || 1)),
          discountType,
          discountValue: Math.max(0, Math.round(discountValue || 0)),
          serviceChargePercent: Math.max(0, serviceChargePercent || 0),
          vatPercent: Math.max(0, vatPercent || 0),
          advancePercent: Math.min(100, Math.max(0, advancePercent || 0)),
          validUntil: validUntil
            ? new Date(`${validUntil}T17:59:59.000Z`).toISOString()
            : undefined,
          termsNotes: termsNotes.trim() || undefined,
          items: cleanedItems,
        }),
      });
      const json = (await res.json()) as {
        data?: AdminQuotation;
      } & ApiErrorPayload;

      if (!res.ok) {
        setToast({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Could not issue quotation. Check input values."
              : "কোটেশন তৈরি করা যায়নি। তথ্য যাচাই করুন।"),
        });
        return;
      }

      setToast({
        type: "success",
        text: isEn
          ? `Quotation ${json.data?.quoteNumber ?? ""} issued (${formatBdt(
              json.data?.grandTotalBdt ?? liveCalc.grandTotalBdt
            )}) and linked enquiry marked QUOTED!`
          : `কোটেশন ${json.data?.quoteNumber ?? ""} সফলভাবে ইস্যু হয়েছে!`,
      });
      await fetchAllAdminData();
    } catch {
      setToast({
        type: "error",
        text: isEn
          ? "Network error creating quotation."
          : "কোটেশন তৈরিতে নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setSubmittingQuote(false);
    }
  };

  // Tab 3: Verify / Reject Offline Payment
  const handleVerifyPayment = async (paymentId: string, approve: boolean) => {
    setVerifyingPaymentId(paymentId);
    setToast(null);
    try {
      const res = await fetch(`/api/v1/payments/${paymentId}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approve,
          note: verifyNotes[paymentId]?.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        data?: { booking?: AdminBooking };
      } & ApiErrorPayload;

      if (!res.ok) {
        setToast({
          type: "error",
          text:
            json.error?.message ||
            (isEn
              ? "Payment verification failed."
              : "পেমেন্ট যাচাই ব্যর্থ হয়েছে।"),
        });
        return;
      }

      setToast({
        type: "success",
        text: approve
          ? isEn
            ? `Payment verified! Booking ${
                json.data?.booking?.bookingCode ?? ""
              } status is now ${formatLabel(
                json.data?.booking?.status ?? "CONFIRMED"
              )}.`
            : "পেমেন্ট অনুমোদিত হয়েছে এবং বুকিং হালনাগাদ হয়েছে!"
          : isEn
          ? "Offline payment proof rejected."
          : "অফলাইন পেমেন্টের প্রমাণ বাতিল করা হয়েছে।",
      });
      await fetchAllAdminData();
    } catch {
      setToast({
        type: "error",
        text: isEn
          ? "Network error verifying payment."
          : "নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setVerifyingPaymentId(null);
    }
  };

  // Computed metrics & filtered lists
  const pendingPayments = useMemo(() => {
    const items: Array<{ payment: AdminPayment; booking: AdminBooking }> = [];
    for (const booking of bookings) {
      for (const payment of booking.payments || []) {
        if (payment.status === "PENDING_VERIFICATION") {
          items.push({ payment, booking });
        }
      }
    }
    return items;
  }, [bookings]);

  const kpis = useMemo(() => {
    const newLeads = enquiries.filter((e) => e.status === "NEW").length;
    const activeQuotes = quotations.filter(
      (q) => q.status === "SENT" || q.status === "DRAFT" || q.status === "APPROVED"
    ).length;
    const confirmedBookings = bookings.filter(
      (b) => b.status === "CONFIRMED" || b.status === "IN_PREPARATION"
    ).length;
    const pendingPayBdt = pendingPayments.reduce(
      (sum, item) => sum + (item.payment.amountBdt || 0),
      0
    );
    return {
      totalEnquiries: enquiries.length,
      newLeads,
      activeQuotes,
      confirmedBookings,
      totalBookings: bookings.length,
      pendingPaymentsCount: pendingPayments.length,
      pendingPayBdt,
    };
  }, [enquiries, quotations, bookings, pendingPayments]);

  const filteredEnquiries = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    return enquiries.filter((enq) => {
      if (leadStatusFilter !== "ALL" && enq.status !== leadStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        enq.referenceCode.toLowerCase().includes(q) ||
        enq.contactName.toLowerCase().includes(q) ||
        enq.contactPhone.toLowerCase().includes(q) ||
        (enq.preferredArea || "").toLowerCase().includes(q) ||
        (enq.eventType || enq.occasionLabel || "").toLowerCase().includes(q)
      );
    });
  }, [enquiries, leadStatusFilter, leadSearch]);

  const filteredVenues = useMemo(() => {
    const q = venueQuery.trim().toLowerCase();
    return venues.filter((v) => {
      if (venueArea && v.area !== venueArea) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q)
      );
    });
  }, [venues, venueQuery, venueArea]);

  if (checkingAuth) {
    return (
      <div className="min-h-[65vh] bg-ivory py-20">
        <div className="section-container flex flex-col items-center justify-center gap-3 text-navy/70">
          <Loader2 className="h-8 w-8 animate-spin text-teal" />
          <p className="text-sm font-medium">
            {isEn
              ? "Verifying staff session..."
              : "স্টাফ সেশন যাচাই করা হচ্ছে..."}
          </p>
        </div>
      </div>
    );
  }

  // Staff Access Gate (unauthenticated or CLIENT role)
  if (!user || !isStaffRole(user.role)) {
    return (
      <div className="bg-ivory py-12 md:py-20">
        <div className="section-container max-w-xl">
          <div className="rounded-2xl border border-card-border bg-white p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
                <ShieldAlert className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-2xl font-bold text-navy">
                  {isEn
                    ? "Operations Admin Console"
                    : "অপারেশনস অ্যাডমিন কনসোল"}
                </h1>
                <p className="text-xs text-navy/70">
                  {isEn
                    ? "Restricted to Ontor Event Management Coordinators & Admins"
                    : "শুধুমাত্র অন্তর ইভেন্ট ম্যানেজমেন্টের সমন্বয়কারী ও অ্যাডমিনদের জন্য"}
                </p>
              </div>
            </div>

            {user && !isStaffRole(user.role) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
                <p className="font-semibold">
                  {isEn
                    ? `Signed in as ${user.fullName} (${user.role})`
                    : `${user.fullName} (${user.role}) হিসেবে সাইন ইন আছেন`}
                </p>
                <p>
                  {isEn
                    ? "Client accounts cannot access internal operations. Sign in with a staff account below or return to your Client Portal."
                    : "ক্লায়েন্ট অ্যাকাউন্ট থেকে অ্যাডমিন প্যানেলে প্রবেশ করা যাবে না। নিচে স্টাফ অ্যাকাউন্ট দিয়ে লগইন করুন।"}
                </p>
                <Link
                  href="/my"
                  className="inline-flex items-center gap-1 font-semibold text-teal underline"
                >
                  {isEn ? "Go to My Events Portal →" : "আমার ইভেন্ট পোর্টালে যান →"}
                </Link>
              </div>
            )}

            {/* Demo Staff Credential Helper */}
            <div className="rounded-xl bg-navy p-4 text-white flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-gold flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5" />
                  {isEn ? "Demo Staff Credentials" : "ডেমো স্টাফ তথ্য"}
                </p>
                <p className="font-mono text-white/90">
                  admin@ontorevents.com / OntorAdmin123!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@ontorevents.com");
                  setPassword("OntorAdmin123!");
                  setAuthError(null);
                }}
                className="rounded-lg bg-gold px-3 py-2 text-xs font-semibold text-navy hover:bg-[#c8a45f] transition shrink-0 cursor-pointer"
              >
                {isEn ? "Fill Staff Demo" : "স্টাফ ডেমো পূরণ করুন"}
              </button>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  {isEn ? "Staff Email" : "স্টাফ ইমেইল"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ontorevents.com"
                  className="w-full rounded-lg border border-card-border px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  {isEn ? "Password" : "পাসওয়ার্ড"}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-card-border px-3.5 py-2.5 text-sm text-navy focus:border-teal focus:outline-none"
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
                {isEn ? "Sign In to Operations Console" : "অ্যাডমিন কনসোলে প্রবেশ করুন"}
              </button>
            </form>

            <div className="flex items-center justify-between border-t border-card-border pt-4 text-xs text-navy/70">
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-teal"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isEn ? "Back to website" : "ওয়েবসাইটে ফিরুন"}
              </Link>
              <Link href="/my" className="font-semibold text-teal hover:underline">
                {isEn ? "Client Portal (/my)" : "ক্লায়েন্ট পোর্টাল (/my)"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Operations Admin Console
  return (
    <div className="min-h-screen bg-ivory pb-16">
      {/* Top Operations Header */}
      <div className="bg-navy text-white border-b border-navy-light">
        <div className="section-container py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-navy shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-white">
                  {isEn
                    ? "Ontor Operations Command"
                    : "অন্তর অপারেশনস কমান্ড"}
                </h1>
                <span className="rounded-full bg-gold/20 border border-gold/40 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-white/75">
                {user.fullName} · {user.email} · Banani, Dhaka HQ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchAllAdminData()}
              disabled={loading}
              className="btn-outline-light py-2 px-3 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {isEn ? "Sync" : "রিফ্রেশ"}
            </button>
            <Link href="/my" className="btn-outline-light py-2 px-3 text-xs">
              {isEn ? "Client Portal" : "ক্লায়েন্ট পোর্টাল"}
            </Link>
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

      <div className="section-container pt-6 space-y-6">
        {/* Top KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-navy/65">
              {isEn ? "Total Enquiries" : "মোট অনুসন্ধান"}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-navy">
                {kpis.totalEnquiries}
              </span>
              <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                {kpis.newLeads} {isEn ? "New" : "নতুন"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-navy/65">
              {isEn ? "Active Quotations" : "সক্রিয় কোটেশন"}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-navy">
                {kpis.activeQuotes}
              </span>
              <span className="text-xs font-semibold text-teal">
                {quotations.length} {isEn ? "Total" : "মোট"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-card-border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-navy/65">
              {isEn ? "Confirmed Bookings" : "নিশ্চিত বুকিং"}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-teal">
                {kpis.confirmedBookings}
              </span>
              <span className="text-xs text-navy/60">
                / {kpis.totalBookings} {isEn ? "bookings" : "বুকিং"}
              </span>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 shadow-sm ${
              kpis.pendingPaymentsCount > 0
                ? "border-gold bg-notice-bg"
                : "border-card-border bg-white"
            }`}
          >
            <p className="text-xs font-semibold text-navy/70">
              {isEn ? "Pending Offline Payments" : "যাচাইয়ের অপেক্ষায় পেমেন্ট"}
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-navy">
                {kpis.pendingPaymentsCount}
              </span>
              <span className="font-mono text-xs font-bold text-gold-dark">
                {formatBdt(kpis.pendingPayBdt)}
              </span>
            </div>
          </div>
        </div>

        {/* Toast */}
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
              className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* 4 Admin Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-card-border pb-3">
          {(
            [
              {
                id: "leads" as const,
                icon: ClipboardList,
                label: isEn ? "Lead Triage" : "লিড ট্রায়াজ",
                badge: kpis.totalEnquiries,
              },
              {
                id: "builder" as const,
                icon: Calculator,
                label: isEn ? "BDT Quotation Builder" : "বিডিটি কোটেশন বিল্ডার",
                badge: quotations.length,
              },
              {
                id: "bookings" as const,
                icon: CreditCard,
                label: isEn
                  ? "Bookings & Payment Verification"
                  : "বুকিং ও পেমেন্ট যাচাই",
                badge: kpis.pendingPaymentsCount || bookings.length,
                highlight: kpis.pendingPaymentsCount > 0,
              },
              {
                id: "directory" as const,
                icon: Building2,
                label: isEn ? "Venues & Vendors" : "ভেন্যু ও ভেন্ডর",
                badge: venues.length,
              },
            ] as Array<{
              id: AdminTab;
              icon: React.ComponentType<{ className?: string }>;
              label: string;
              badge: number;
              highlight?: boolean;
            }>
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
                    tab.highlight && !active
                      ? "bg-amber-100 text-amber-900"
                      : active
                      ? "bg-gold text-navy"
                      : "bg-ivory text-navy/70"
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LEAD TRIAGE */}
        {activeTab === "leads" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "NEW", "UNDER_REVIEW", "QUOTED", "CONVERTED"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLeadStatusFilter(st)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        leadStatusFilter === st
                          ? "bg-navy text-white"
                          : "bg-white border border-card-border text-navy/75 hover:border-teal"
                      }`}
                    >
                      {st === "ALL"
                        ? isEn
                          ? "All Leads"
                          : "সব লিড"
                        : formatLabel(st)}
                    </button>
                  )
                )}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/45" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder={
                    isEn
                      ? "Search ref, client, phone, area..."
                      : "রেফারেন্স, নাম বা এলাকা খুঁজুন..."
                  }
                  className="w-full rounded-lg border border-card-border bg-white pl-9 pr-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                />
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-white p-10 text-center text-xs text-navy/65">
                {isEn
                  ? "No enquiries match the current filter."
                  : "এই ফিল্টারে কোনো অনুসন্ধান পাওয়া যায়নি।"}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEnquiries.map((enq) => {
                  const cleanPhone = enq.contactPhone.replace(/[^\d]/g, "");
                  const waText = encodeURIComponent(
                    `Hello ${enq.contactName}, this is Ontor Event Management regarding your event plan ${enq.referenceCode}.`
                  );
                  return (
                    <div
                      key={enq.id}
                      className="rounded-2xl border border-card-border bg-white p-5 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-navy px-2 py-0.5 font-mono text-xs font-bold text-gold">
                            {enq.referenceCode}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClass(
                              enq.status
                            )}`}
                          >
                            {formatLabel(enq.status)}
                          </span>
                          <span className="text-xs font-semibold text-teal">
                            {enq.eventType ||
                              enq.occasionLabel ||
                              enq.occasionSlug ||
                              "Custom Event"}
                          </span>
                          <span className="text-[11px] text-navy/55">
                            · {formatDate(enq.createdAt)}
                          </span>
                        </div>

                        <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4 text-xs text-navy/80">
                          <div>
                            <strong className="text-navy">
                              {enq.contactName}
                            </strong>
                            <div className="font-mono text-[11px]">
                              {enq.contactPhone}
                            </div>
                          </div>
                          <div>
                            <span className="text-navy/55">Date & Guests:</span>
                            <div className="font-medium text-navy">
                              {formatDate(enq.eventDate)} · {enq.expectedGuests}{" "}
                              guests
                            </div>
                          </div>
                          <div>
                            <span className="text-navy/55">Venue / Area:</span>
                            <div className="font-medium text-navy">
                              {enq.preferredVenueName ||
                                enq.customVenueNote ||
                                enq.preferredArea ||
                                "Recommend Venue"}
                            </div>
                          </div>
                          <div>
                            <span className="text-navy/55">Budget:</span>
                            <div className="font-mono font-semibold text-navy">
                              {enq.budgetBdt ? formatBdt(enq.budgetBdt) : "Open"}
                            </div>
                          </div>
                        </div>

                        {enq.message && (
                          <p className="text-xs text-navy/70 bg-ivory rounded-lg px-3 py-2">
                            {enq.message}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end shrink-0">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${enq.referenceCode}`}
                            disabled={updatingLeadId === enq.id}
                            value={enq.status}
                            onChange={(e) =>
                              void handleUpdateLeadStatus(
                                enq.id,
                                e.target.value
                              )
                            }
                            className="rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-semibold text-navy focus:border-teal focus:outline-none"
                          >
                            {ENQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {formatLabel(st)}
                              </option>
                            ))}
                          </select>

                          <a
                            href={`https://wa.me/${cleanPhone}?text=${waText}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                            title="Follow up on WhatsApp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WA
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => openQuoteBuilderForLead(enq)}
                          className="btn-gold py-2 px-3.5 text-xs w-full sm:w-auto"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          {isEn ? "Create BDT Quote" : "বিডিটি কোটেশন তৈরি"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BDT QUOTATION BUILDER */}
        {activeTab === "builder" && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateQuotation}
              className="grid gap-6 lg:grid-cols-12 items-start"
            >
              {/* Builder Main Panel */}
              <div className="lg:col-span-8 rounded-2xl border border-card-border bg-white p-5 md:p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-navy">
                      {isEn
                        ? "Interactive BDT Quotation Builder"
                        : "ইন্টারেক্টিভ বিডিটি কোটেশন বিল্ডার"}
                    </h2>
                    <p className="text-xs text-navy/65">
                      {isEn
                        ? "Build itemised BDT line items; server validates and calculates final integer BDT totals."
                        : "বিস্তারিত বিডিটি আইটেম যুক্ত করুন ও লাইভ হিসাব দেখুন।"}
                    </p>
                  </div>

                  {/* Quick Package Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyPreset("wedding")}
                      className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
                    >
                      Wedding Preset
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("corporate")}
                      className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
                    >
                      Corporate Preset
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("birthday")}
                      className="rounded-lg border border-card-border bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-navy hover:border-gold cursor-pointer"
                    >
                      Birthday Preset
                    </button>
                  </div>
                </div>

                {/* Enquiry & Guest Count */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Target Enquiry" : "নির্বাচিত অনুসন্ধান"} *
                    </label>
                    <select
                      required
                      value={selectedEnquiryId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedEnquiryId(nextId);
                        const match = enquiries.find((en) => en.id === nextId);
                        if (match?.expectedGuests) {
                          setQuoteGuests(match.expectedGuests);
                        }
                      }}
                      className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-medium text-navy focus:border-teal focus:outline-none"
                    >
                      <option value="">
                        {isEn
                          ? "— Select an enquiry —"
                          : "— একটি অনুসন্ধান বাছাই করুন —"}
                      </option>
                      {enquiries.map((enq) => (
                        <option key={enq.id} value={enq.id}>
                          {enq.referenceCode} — {enq.contactName} (
                          {enq.eventType || enq.occasionLabel || enq.occasionSlug || "Event"},{" "}
                          {enq.expectedGuests} guests)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {isEn ? "Quoted Guest Count" : "অতিথি সংখ্যা"} *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      required
                      value={quoteGuests}
                      onChange={(e) => setQuoteGuests(Number(e.target.value))}
                      className="w-full rounded-lg border border-card-border px-3 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                    />
                  </div>
                </div>

                {/* Dynamic Line Items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-navy/70">
                      {isEn ? "Itemised Line Items" : "বিস্তারিত খাতসমূহ"}
                    </h3>
                    <button
                      type="button"
                      onClick={addQuoteLine}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {isEn ? "Add Line Item" : "নতুন আইটেম"}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {liveCalc.computedLines.map((item, idx) => (
                      <div
                        key={item.uid}
                        className="rounded-xl border border-card-border bg-ivory/60 p-3.5 space-y-3"
                      >
                        <div className="grid gap-2.5 sm:grid-cols-12">
                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Category
                            </label>
                            <select
                              value={item.category}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "category",
                                  e.target.value
                                )
                              }
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                            >
                              {QUOTE_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {formatLabel(cat)}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-5">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Item Title (EN) *
                            </label>
                            <input
                              type="text"
                              required
                              value={item.titleEn}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "titleEn",
                                  e.target.value
                                )
                              }
                              placeholder={`Line item #${idx + 1}`}
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Title (BN optional)
                            </label>
                            <input
                              type="text"
                              value={item.titleBn}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "titleBn",
                                  e.target.value
                                )
                              }
                              placeholder="বাংলা শিরোনাম (ঐচ্ছিক)"
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-12 items-end">
                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Pricing Unit
                            </label>
                            <select
                              value={item.pricingUnit}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "pricingUnit",
                                  e.target.value as PricingUnit
                                )
                              }
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                            >
                              <option value="FIXED">FIXED</option>
                              <option value="PER_GUEST">PER_GUEST</option>
                              <option value="PER_DAY">PER_DAY</option>
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Qty
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "quantity",
                                  Number(e.target.value)
                                )
                              }
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-navy/60 mb-1">
                              Unit Price (BDT)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={item.unitPriceBdt}
                              onChange={(e) =>
                                updateQuoteLine(
                                  item.uid,
                                  "unitPriceBdt",
                                  Number(e.target.value)
                                )
                              }
                              className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy focus:border-teal focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-4 flex items-center justify-between gap-2 pb-1">
                            <label className="inline-flex items-center gap-1.5 text-xs text-navy/80 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.isOptional}
                                onChange={(e) =>
                                  updateQuoteLine(
                                    item.uid,
                                    "isOptional",
                                    e.target.checked
                                  )
                                }
                                className="rounded border-card-border accent-teal"
                              />
                              <span>Optional</span>
                            </label>

                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-navy">
                                {formatBdt(item.lineTotalBdt)}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeQuoteLine(item.uid)}
                                disabled={quoteItems.length <= 1}
                                className="rounded p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                                title="Remove line item"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Discount / Service / VAT / Advance / Validity */}
                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6 border-t border-card-border pt-4">
                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Discount Type
                    </label>
                    <select
                      value={discountType}
                      onChange={(e) =>
                        setDiscountType(e.target.value as DiscountType)
                      }
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                    >
                      <option value="NONE">None</option>
                      <option value="FLAT_BDT">Flat BDT</option>
                      <option value="PERCENT">Percent (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Discount Val
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={discountType === "NONE"}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(Number(e.target.value))}
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy disabled:bg-ivory"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Service %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={serviceChargePercent}
                      onChange={(e) =>
                        setServiceChargePercent(Number(e.target.value))
                      }
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      VAT %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={vatPercent}
                      onChange={(e) => setVatPercent(Number(e.target.value))}
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Advance %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={advancePercent}
                      onChange={(e) =>
                        setAdvancePercent(Number(e.target.value))
                      }
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs font-mono text-navy"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Valid Until
                    </label>
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="w-full rounded-lg border border-card-border bg-white px-2.5 py-2 text-xs text-navy"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-navy mb-1">
                      Terms & Notes
                    </label>
                    <input
                      type="text"
                      value={termsNotes}
                      onChange={(e) => setTermsNotes(e.target.value)}
                      className="w-full rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy"
                    />
                  </div>
                </div>
              </div>

              {/* Live BDT Financial Summary Sidebar */}
              <div className="lg:col-span-4 rounded-2xl bg-navy p-6 text-white shadow-xl space-y-5 lg:sticky lg:top-24">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <h3 className="text-base font-bold text-gold">
                    {isEn ? "Live BDT Preview" : "লাইভ বিডিটি প্রিভিউ"}
                  </h3>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-mono">
                    {Math.max(1, quoteGuests)} guests
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-white/80">
                    <span>Subtotal (Mandatory)</span>
                    <span className="font-mono font-semibold text-white">
                      {formatBdt(liveCalc.subtotalBdt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-300">
                    <span>Discount</span>
                    <span className="font-mono font-semibold">
                      -{formatBdt(liveCalc.discountBdt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>Service Charge ({serviceChargePercent}%)</span>
                    <span className="font-mono font-semibold text-white">
                      {formatBdt(liveCalc.serviceChargeBdt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-white/80">
                    <span>VAT ({vatPercent}%)</span>
                    <span className="font-mono font-semibold text-white">
                      {formatBdt(liveCalc.vatBdt)}
                    </span>
                  </div>
                  <div className="border-t border-white/20 pt-3 flex justify-between text-base font-bold">
                    <span>Grand Total</span>
                    <span className="font-mono text-gold">
                      {formatBdt(liveCalc.grandTotalBdt)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-teal/30 border border-teal/50 p-3 space-y-1">
                    <div className="flex justify-between font-semibold text-white">
                      <span>Advance Required ({advancePercent}%)</span>
                      <span className="font-mono text-gold">
                        {formatBdt(liveCalc.advanceRequiredBdt)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-white/75">
                      <span>Remaining Balance</span>
                      <span className="font-mono">
                        {formatBdt(liveCalc.balanceDueBdt)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingQuote || !selectedEnquiryId}
                  className="btn-gold w-full py-3 text-sm disabled:opacity-50"
                >
                  {submittingQuote ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
                  {isEn ? "Issue BDT Quotation" : "বিডিটি কোটেশন ইস্যু করুন"}
                </button>
              </div>
            </form>

            {/* Recent Issued Quotations Table */}
            <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
              <div className="border-b border-card-border px-5 py-3.5">
                <h3 className="text-sm font-bold text-navy">
                  {isEn ? "Issued Quotations" : "ইস্যুকৃত কোটেশনসমূহ"} (
                  {quotations.length})
                </h3>
              </div>
              {quotations.length === 0 ? (
                <div className="p-6 text-center text-xs text-navy/60">
                  {isEn ? "No quotations issued yet." : "কোনো কোটেশন নেই।"}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                      <tr>
                        <th className="px-5 py-3">Quote #</th>
                        <th className="px-5 py-3">Guests</th>
                        <th className="px-5 py-3 text-right">Grand Total</th>
                        <th className="px-5 py-3 text-right">Advance</th>
                        <th className="px-5 py-3">Valid Until</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border">
                      {quotations.map((q) => (
                        <tr key={q.id} className="hover:bg-ivory/40">
                          <td className="px-5 py-3 font-mono font-bold text-navy">
                            {q.quoteNumber}
                          </td>
                          <td className="px-5 py-3">{q.guestCount}</td>
                          <td className="px-5 py-3 text-right font-mono font-bold text-navy">
                            {formatBdt(q.grandTotalBdt)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-teal font-semibold">
                            {formatBdt(q.advanceRequiredBdt)}
                          </td>
                          <td className="px-5 py-3">
                            {formatDate(q.validUntil)}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                                q.status
                              )}`}
                            >
                              {formatLabel(q.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: BOOKINGS & PAYMENT VERIFICATION */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            {/* Pending Verification Queue */}
            <div className="rounded-2xl border border-gold/50 bg-notice-bg/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-navy">
                    {isEn
                      ? "Pending Offline Payment Verification Queue"
                      : "যাচাইয়ের অপেক্ষায় থাকা অফলাইন পেমেন্ট"}
                  </h2>
                  <p className="text-xs text-notice-text">
                    {isEn
                      ? "Cross-check bank deposit slips or Banani office receipts. Approving automatically updates paid BDT and confirms bookings when advance is met."
                      : "ব্যাংক স্লিপ বা বনানী অফিসের রসিদ যাচাই করে অনুমোদন দিন।"}
                  </p>
                </div>
                {!isAdminRole(user.role) && (
                  <span className="rounded-lg bg-white/80 border border-amber-300 px-3 py-1 text-[11px] font-semibold text-amber-900">
                    ADMIN+ role required to approve/reject
                  </span>
                )}
              </div>

              {pendingPayments.length === 0 ? (
                <div className="rounded-xl bg-white/80 p-5 text-center text-xs text-navy/65">
                  {isEn
                    ? "All caught up — no pending offline payments waiting for verification."
                    : "কোনো অফলাইন পেমেন্ট যাচাইয়ের অপেক্ষায় নেই।"}
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingPayments.map(({ payment, booking }) => (
                    <div
                      key={payment.id}
                      className="rounded-xl border border-card-border bg-white p-4 shadow-sm flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-navy px-2 py-0.5 font-mono text-[11px] font-bold text-gold">
                            {booking.bookingCode}
                          </span>
                          <span className="font-mono text-sm font-bold text-teal">
                            {formatBdt(payment.amountBdt)}
                          </span>
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            {formatLabel(payment.method)}
                          </span>
                        </div>
                        <p className="text-navy/80">
                          <strong>Ref:</strong>{" "}
                          <span className="font-mono">
                            {payment.referenceNote ||
                              payment.referenceNo ||
                              "N/A"}
                          </span>{" "}
                          · {booking.eventTitle || booking.occasionLabel || "Event Booking"} ·{" "}
                          {formatDate(payment.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={verifyNotes[payment.id] || ""}
                          onChange={(e) =>
                            setVerifyNotes((prev) => ({
                              ...prev,
                              [payment.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            isEn
                              ? "Verification / rejection note..."
                              : "যাচাইয়ের নোট..."
                          }
                          className="rounded-lg border border-card-border px-2.5 py-1.5 text-xs text-navy focus:border-teal focus:outline-none w-52"
                        />
                        <button
                          type="button"
                          disabled={
                            !isAdminRole(user.role) ||
                            verifyingPaymentId === payment.id
                          }
                          onClick={() =>
                            void handleVerifyPayment(payment.id, true)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-dark disabled:opacity-50 cursor-pointer"
                        >
                          {verifyingPaymentId === payment.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          {isEn ? "Approve Payment" : "অনুমোদন"}
                        </button>
                        <button
                          type="button"
                          disabled={
                            !isAdminRole(user.role) ||
                            verifyingPaymentId === payment.id
                          }
                          onClick={() =>
                            void handleVerifyPayment(payment.id, false)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {isEn ? "Reject" : "বাতিল"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* All Bookings Ledger */}
            <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
              <div className="border-b border-card-border px-5 py-3.5">
                <h3 className="text-sm font-bold text-navy">
                  {isEn ? "Bookings Ledger" : "সকল বুকিং লেজার"} ({bookings.length})
                </h3>
              </div>
              {bookings.length === 0 ? (
                <div className="p-8 text-center text-xs text-navy/60">
                  {isEn ? "No bookings yet." : "কোনো বুকিং পাওয়া যায়নি।"}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                      <tr>
                        <th className="px-5 py-3">Booking Code</th>
                        <th className="px-5 py-3">Event & Date</th>
                        <th className="px-5 py-3 text-right">Total BDT</th>
                        <th className="px-5 py-3 text-right">Advance Req.</th>
                        <th className="px-5 py-3 text-right">Paid BDT</th>
                        <th className="px-5 py-3">Payments</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border">
                      {bookings.map((bk) => (
                        <tr key={bk.id} className="hover:bg-ivory/40">
                          <td className="px-5 py-3 font-mono font-bold text-navy">
                            {bk.bookingCode}
                          </td>
                          <td className="px-5 py-3">
                            <div className="font-semibold text-navy">
                              {bk.eventTitle || bk.occasionLabel || "Event Booking"}
                            </div>
                            <div className="text-[11px] text-navy/60">
                              {formatDate(bk.eventDate)} · {bk.confirmedGuests}{" "}
                              guests
                            </div>
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-semibold text-navy">
                            {formatBdt(bk.totalAmountBdt)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-gold-dark">
                            {formatBdt(bk.advanceRequiredBdt)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-bold text-teal">
                            {formatBdt(bk.totalPaidBdt)}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex flex-wrap gap-1">
                              {(bk.payments || []).length === 0 ? (
                                <span className="text-navy/45">—</span>
                              ) : (
                                (bk.payments || []).map((p) => (
                                  <span
                                    key={p.id}
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusPillClass(
                                      p.status
                                    )}`}
                                  >
                                    {formatBdt(p.amountBdt)} ·{" "}
                                    {formatLabel(p.status)}
                                  </span>
                                ))
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                                bk.status
                              )}`}
                            >
                              {formatLabel(bk.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: VENUES & VENDORS */}
        {activeTab === "directory" && (
          <div className="space-y-8">
            {/* Curated Venues Overview */}
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-teal" />
                    {isEn
                      ? `Curated Venue Directory (${filteredVenues.length} / ${venues.length})`
                      : `কিউরেটেড ভেন্যু তালিকা (${filteredVenues.length} / ${venues.length})`}
                  </h2>
                  <p className="text-xs text-navy/65">
                    {isEn
                      ? "Dhaka neighborhoods, Cox's Bazar beach resorts, and Sundarbans cruises."
                      : "ঢাকা, কক্সবাজার ও সুন্দরবনের বাছাইকৃত ভেন্যুসমূহ।"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/45" />
                    <input
                      type="text"
                      value={venueQuery}
                      onChange={(e) => setVenueQuery(e.target.value)}
                      placeholder={
                        isEn ? "Search venue name/type..." : "ভেন্যু খুঁজুন..."
                      }
                      className="rounded-lg border border-card-border bg-white pl-8 pr-3 py-2 text-xs text-navy focus:border-teal focus:outline-none w-52"
                    />
                  </div>
                  <select
                    value={venueArea}
                    onChange={(e) => setVenueArea(e.target.value)}
                    className="rounded-lg border border-card-border bg-white px-3 py-2 text-xs text-navy focus:border-teal focus:outline-none"
                  >
                    <option value="">
                      {isEn ? "All Areas" : "সকল এলাকা"}
                    </option>
                    {AREAS.filter((a) => a !== "My area is not listed").map(
                      (area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredVenues.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-card-border bg-white p-4 shadow-sm flex flex-col justify-between gap-2.5 hover:border-gold transition"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-navy">
                          {v.name}
                        </h3>
                        {v.isPartner && (
                          <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-gold-dark">
                            Partner
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-navy/70 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-teal" />
                        {v.area} · {v.type}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-card-border pt-2.5 text-xs">
                      <span className="font-semibold text-navy">
                        {isEn ? "Capacity" : "ধারণক্ষমতা"}: {v.capacity}
                      </span>
                      <a
                        href={v.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                      >
                        Maps
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Incoming Vendor Partnership Applications */}
            <div className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
              <div className="border-b border-card-border px-5 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-navy flex items-center gap-2">
                    <Handshake className="h-5 w-5 text-teal" />
                    {isEn
                      ? "Incoming Vendor Partnership Applications"
                      : "ভেন্ডর পার্টনারশিপ আবেদনসমূহ"}
                  </h2>
                  <p className="text-xs text-navy/65">
                    {isEn
                      ? "Submitted via /vendors/apply by caterers, florists, AV teams, and venues."
                      : "/vendors/apply থেকে প্রাপ্ত ভেন্ডর আবেদনসমূহ।"}
                  </p>
                </div>
                <span className="rounded-full bg-ivory px-3 py-1 text-xs font-bold text-navy">
                  {vendors.length}
                </span>
              </div>

              {vendorsForbidden ? (
                <div className="p-6 text-center text-xs text-navy/65">
                  {isEn
                    ? "ADMIN or SUPER_ADMIN role required to view vendor applications."
                    : "ভেন্ডর আবেদন দেখার জন্য অ্যাডমিন অনুমতি প্রয়োজন।"}
                </div>
              ) : vendors.length === 0 ? (
                <div className="p-8 text-center text-xs text-navy/60">
                  {isEn
                    ? "No vendor partnership applications submitted yet."
                    : "এখনো কোনো ভেন্ডর আবেদন জমা হয়নি।"}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
                      <tr>
                        <th className="px-5 py-3">Business</th>
                        <th className="px-5 py-3">Contact</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Areas</th>
                        <th className="px-5 py-3">Portfolio</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border">
                      {vendors.map((v) => (
                        <tr key={v.id} className="hover:bg-ivory/40">
                          <td className="px-5 py-3">
                            <div className="font-bold text-navy">
                              {v.businessName}
                            </div>
                            {v.notes && (
                              <div className="text-[11px] text-navy/60 max-w-xs truncate">
                                {v.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <div className="font-medium text-navy">
                              {v.contactName || v.contactPerson || "—"}
                            </div>
                            <div className="text-[11px] text-navy/65">
                              {v.phone} · {v.email}
                            </div>
                          </td>
                          <td className="px-5 py-3 font-semibold text-teal">
                            {formatLabel(
                              v.category || v.serviceCategory || "OTHER"
                            )}
                          </td>
                          <td className="px-5 py-3 text-navy/75">
                            {Array.isArray(v.serviceAreas)
                              ? v.serviceAreas.join(", ")
                              : v.coverageAreas || "—"}
                          </td>
                          <td className="px-5 py-3">
                            {v.portfolioUrl ? (
                              <a
                                href={v.portfolioUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                              >
                                Link <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusPillClass(
                                v.status
                              )}`}
                            >
                              {formatLabel(v.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
