import type {
  AdminBooking,
  AdminEnquiry,
  AdminKpiSummary,
  AdminQuotation,
  AdminVendorApp,
  AdminVenue,
  DiscountType,
  PendingPaymentEntry,
  QuoteCalculationResult,
  QuoteLineDraft,
  QuotePresetConfig,
  QuotePresetKey,
  StaffUser,
  UserRole,
} from "./types";

export interface AdminSnapshot {
  enquiries: AdminEnquiry[] | null;
  quotations: AdminQuotation[] | null;
  bookings: AdminBooking[] | null;
  venues: AdminVenue[] | null;
  vendors: AdminVendorApp[] | null;
  vendorsForbidden: boolean | null;
}

export async function fetchAdminSnapshot(): Promise<AdminSnapshot> {
  const [enqRes, quoRes, bkgRes, venRes, vndRes] = await Promise.all([
    fetch("/api/v1/enquiries", { cache: "no-store" }),
    fetch("/api/v1/quotations", { cache: "no-store" }),
    fetch("/api/v1/bookings", { cache: "no-store" }),
    fetch("/api/v1/venues", { cache: "no-store" }),
    fetch("/api/v1/vendors/apply", { cache: "no-store" }),
  ]);

  return {
    enquiries: enqRes.ok
      ? extractList<AdminEnquiry>((await enqRes.json()).data, "enquiries")
      : null,
    quotations: quoRes.ok
      ? extractList<AdminQuotation>((await quoRes.json()).data, "quotations")
      : null,
    bookings: bkgRes.ok
      ? extractList<AdminBooking>((await bkgRes.json()).data, "bookings")
      : null,
    venues: venRes.ok
      ? extractList<AdminVenue>((await venRes.json()).data, "venues")
      : null,
    vendors: vndRes.ok
      ? extractList<AdminVendorApp>((await vndRes.json()).data, "applications")
      : null,
    vendorsForbidden: vndRes.ok ? false : vndRes.status === 403 ? true : null,
  };
}

export function isStaffRole(role?: string | null): boolean {
  return role === "COORDINATOR" || role === "ADMIN" || role === "SUPER_ADMIN";
}

export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "TBD";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function statusPillClass(status: string): string {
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

export function extractStaffUser(data: unknown): StaffUser | null {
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

export function extractList<T>(data: unknown, key?: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && key) {
    const nested = (data as Record<string, unknown>)[key];
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
}

export function createDefaultLines(): QuoteLineDraft[] {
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

export function getDefaultValidUntil(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 14);
  return dt.toISOString().slice(0, 10);
}

export function buildQuotePreset(preset: QuotePresetKey): QuotePresetConfig {
  const stamp = Date.now();
  if (preset === "wedding") {
    return {
      items: createDefaultLines(),
      discountType: "FLAT_BDT",
      discountValue: 25000,
      serviceChargePercent: 10,
      vatPercent: 15,
      advancePercent: 30,
    };
  }
  if (preset === "corporate") {
    return {
      items: [
        {
          uid: `corp-1-${stamp}`,
          category: "AV_LIGHTING",
          titleEn: "P3 LED Wall, Line-Array Sound & Stage Truss",
          titleBn: "এলইডি ওয়াল, সাউন্ড সিস্টেম ও স্টেজ লাইটিং",
          pricingUnit: "PER_DAY",
          quantity: 1,
          unitPriceBdt: 165000,
          isOptional: false,
        },
        {
          uid: `corp-2-${stamp}`,
          category: "CATERING",
          titleEn: "Executive Buffet Lunch & Dual Tea Breaks",
          titleBn: "এক্সিকিউটিভ বুফে লাঞ্চ ও চা-নাশতা",
          pricingUnit: "PER_GUEST",
          quantity: 1,
          unitPriceBdt: 1150,
          isOptional: false,
        },
        {
          uid: `corp-3-${stamp}`,
          category: "COORDINATION",
          titleEn: "Registration Desk, Lanyards & Floor Crew",
          titleBn: "রেজিস্ট্রেশন ডেস্ক ও ফ্লোর ক্রু",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 55000,
          isOptional: false,
        },
      ],
      discountType: "NONE",
      discountValue: 0,
      serviceChargePercent: 10,
      vatPercent: 15,
      advancePercent: 40,
    };
  }
  return {
    items: [
      {
        uid: `bday-1-${stamp}`,
        category: "DECOR_STAGE",
        titleEn: "Themed Backdrop, Organic Balloon Arch & Cake Table",
        titleBn: "থিম ব্যাকড্রপ, বেলুন আর্চ ও কেক টেবিল",
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 55000,
        isOptional: false,
      },
      {
        uid: `bday-2-${stamp}`,
        category: "CATERING",
        titleEn: "Family Dinner Platter & Live Dessert Counter",
        titleBn: "ফ্যামিলি ডিনার ও লাইভ ডেজার্ট কাউন্টার",
        pricingUnit: "PER_GUEST",
        quantity: 1,
        unitPriceBdt: 850,
        isOptional: false,
      },
      {
        uid: `bday-3-${stamp}`,
        category: "PHOTOGRAPHY",
        titleEn: "Event Photography & Highlight Video Reel",
        titleBn: "ফটোগ্রাফি ও হাইলাইট ভিডিও",
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 28000,
        isOptional: true,
      },
    ],
    discountType: "PERCENT",
    discountValue: 5,
    serviceChargePercent: 5,
    vatPercent: 0,
    advancePercent: 30,
  };
}

export function calculateLiveQuotation(params: {
  guestCount: number;
  items: QuoteLineDraft[];
  discountType: DiscountType;
  discountValue: number;
  serviceChargePercent: number;
  vatPercent: number;
  advancePercent: number;
}): QuoteCalculationResult {
  const safeGuests = Math.max(1, Math.round(params.guestCount || 1));
  const computedLines = params.items.map((item) => {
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
  if (params.discountType === "FLAT_BDT") {
    discountBdt = Math.min(
      subtotalBdt,
      Math.max(0, Math.round(params.discountValue || 0))
    );
  } else if (params.discountType === "PERCENT") {
    const pct = Math.min(100, Math.max(0, params.discountValue || 0));
    discountBdt = Math.round((subtotalBdt * pct) / 100);
  }

  const afterDiscount = Math.max(0, subtotalBdt - discountBdt);
  const serviceChargeBdt = Math.round(
    (afterDiscount * Math.max(0, params.serviceChargePercent || 0)) / 100
  );
  const taxableBase = afterDiscount + serviceChargeBdt;
  const vatBdt = Math.round(
    (taxableBase * Math.max(0, params.vatPercent || 0)) / 100
  );
  const grandTotalBdt = Math.max(0, taxableBase + vatBdt);
  const advanceRequiredBdt = Math.round(
    (grandTotalBdt * Math.min(100, Math.max(0, params.advancePercent || 0))) /
      100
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
}

export function collectPendingPayments(
  bookings: AdminBooking[]
): PendingPaymentEntry[] {
  const items: PendingPaymentEntry[] = [];
  for (const booking of bookings) {
    for (const payment of booking.payments || []) {
      if (payment.status === "PENDING_VERIFICATION") {
        items.push({ payment, booking });
      }
    }
  }
  return items;
}

export function computeAdminKpis(
  enquiries: AdminEnquiry[],
  quotations: AdminQuotation[],
  bookings: AdminBooking[],
  pendingPayments: PendingPaymentEntry[]
): AdminKpiSummary {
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
    totalQuotations: quotations.length,
    confirmedBookings,
    totalBookings: bookings.length,
    pendingPaymentsCount: pendingPayments.length,
    pendingPayBdt,
  };
}
