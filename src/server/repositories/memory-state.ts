import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { CURATED_VENUES } from "@/data/venues-catalog";
import { OCCASIONS, SERVICES } from "@/data/site";
import { isDatabaseConfigured } from "@/server/db/prisma";
import type {
  StoredBooking,
  StoredEnquiry,
  StoredGuest,
  StoredNewsletterSub,
  StoredPayment,
  StoredQuotation,
  StoredQuotationItem,
  StoredUser,
  StoredVendorApplication,
  VenueRecord,
} from "./types";

// =============================================================================
// In-Memory Global Store (pre-seeded fallback when Postgres is unavailable)
// =============================================================================

export interface MemoryState {
  users: StoredUser[];
  venues: VenueRecord[];
  occasionsCount: number;
  servicesCount: number;
  enquiries: StoredEnquiry[];
  quotations: StoredQuotation[];
  bookings: StoredBooking[];
  payments: StoredPayment[];
  guests: StoredGuest[];
  vendorApplications: StoredVendorApplication[];
  newsletterSubs: StoredNewsletterSub[];
  enquirySeq: number;
  quotationSeq: number;
  bookingSeq: number;
  dbUnreachableUntil: number;
}

const globalForStore = globalThis as unknown as {
  __ontorMemoryStore?: MemoryState;
};

function createInitialMemoryState(): MemoryState {
  const now = new Date();
  const isoNow = now.toISOString();
  const validUntil = new Date(
    now.getTime() + 14 * 24 * 60 * 60 * 1000
  ).toISOString();

  const adminId = "usr_admin_demo";
  const clientId = "usr_client_demo";

  const adminHash = bcrypt.hashSync("OntorAdmin123!", 10);
  const clientHash = bcrypt.hashSync("OntorClient123!", 10);

  const users: StoredUser[] = [
    {
      id: adminId,
      email: "admin@ontorevents.com",
      fullName: "Ontor Operations Admin",
      phone: "+8801700000001",
      passwordHash: adminHash,
      role: "ADMIN",
      preferredLocale: "en",
      isActive: true,
      createdAt: isoNow,
    },
    {
      id: clientId,
      email: "client@ontorevents.com",
      fullName: "Tasnim Rahman",
      phone: "+8801711223344",
      passwordHash: clientHash,
      role: "CLIENT",
      preferredLocale: "en",
      isActive: true,
      createdAt: isoNow,
    },
  ];

  const enquiries: StoredEnquiry[] = [
    {
      id: "enq_seed_1",
      referenceCode: "OEM-2026-0001",
      userId: clientId,
      assignedToId: adminId,
      occasionSlug: "weddings",
      eventType: "Weddings & Receptions",
      contactName: "Tasnim Rahman",
      contactPhone: "+8801711223344",
      contactEmail: "client@ontorevents.com",
      eventDate: "2026-12-18",
      expectedGuests: 450,
      budgetBdt: 1400000,
      venueMode: "CURATED",
      preferredArea: "Banani",
      preferredVenueId: "sheraton",
      preferredVenueName: "Sheraton Dhaka",
      customVenueNote: null,
      needsTransport: true,
      needsAccommodation: true,
      message:
        "Royal ivory and gold wedding reception stage with traditional kacchi catering and live fuchka counter.",
      internalNotes: "Site visit completed with Banani floral lead.",
      locale: "en",
      status: "QUOTED",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "enq_seed_2",
      referenceCode: "OEM-2026-0002",
      userId: clientId,
      assignedToId: null,
      occasionSlug: "corporate",
      eventType: "Corporate Events",
      contactName: "Tasnim Rahman",
      contactPhone: "+8801711223344",
      contactEmail: "client@ontorevents.com",
      eventDate: "2027-01-22",
      expectedGuests: 300,
      budgetBdt: 850000,
      venueMode: "CURATED",
      preferredArea: "Bashundhara R/A",
      preferredVenueId: "iccb",
      preferredVenueName:
        "International Convention City Bashundhara (ICCB)",
      customVenueNote: null,
      needsTransport: false,
      needsAccommodation: false,
      message:
        "Annual corporate awards night with LED backdrop, sound engineering, and executive buffet dinner.",
      internalNotes: null,
      locale: "en",
      status: "NEW",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  const quoteItems: StoredQuotationItem[] = [
    {
      id: "qti_seed_1",
      quotationId: "qt_seed_1",
      category: "DECOR_STAGE",
      titleEn: "Royal Ivory Floral Stage, Walkway & Fairy-Light Tunnel",
      titleBn: "রয়্যাল আইভরি ফ্লোরাল স্টেজ ও ফেয়ারি-লাইট টানেল",
      pricingUnit: "FIXED",
      quantity: 1,
      unitPriceBdt: 260000,
      lineTotalBdt: 260000,
      isOptional: false,
      sortOrder: 1,
    },
    {
      id: "qti_seed_2",
      quotationId: "qt_seed_1",
      category: "CATERING",
      titleEn: "Signature Mutton Kacchi, Roast, Borhani & Live Fuchka",
      titleBn: "স্পেশাল কাচ্চি, রোস্ট, বোরহানি ও লাইভ ফুচকা",
      pricingUnit: "PER_GUEST",
      quantity: 1,
      unitPriceBdt: 1450,
      lineTotalBdt: 652500,
      isOptional: false,
      sortOrder: 2,
    },
    {
      id: "qti_seed_3",
      quotationId: "qt_seed_1",
      category: "AV_LIGHTING",
      titleEn: "Ambient Hall Uplighting, Line-Array Sound & Stage Cues",
      titleBn: "হল আপলাইটিং ও পেশাদার সাউন্ড সিস্টেম",
      pricingUnit: "FIXED",
      quantity: 1,
      unitPriceBdt: 85000,
      lineTotalBdt: 85000,
      isOptional: false,
      sortOrder: 3,
    },
    {
      id: "qti_seed_4",
      quotationId: "qt_seed_1",
      category: "PHOTO_VIDEO",
      titleEn: "Senior Cinematography & Photography Crew (2 Days)",
      titleBn: "সিনেমাটোগ্রাফি ও ফটোগ্রাফি টিম (২ দিন)",
      pricingUnit: "PER_DAY",
      quantity: 2,
      unitPriceBdt: 45000,
      lineTotalBdt: 90000,
      isOptional: false,
      sortOrder: 4,
    },
  ];

  // subtotal = 1,087,500; discount = 27,500; net = 1,060,000; service(10%) = 106,000; vat(15% on 1,166,000) = 174,900; grand = 1,340,900; advance(30%) = 402,270
  const quotations: StoredQuotation[] = [
    {
      id: "qt_seed_1",
      quoteNumber: "QT-2026-0001",
      version: 1,
      enquiryId: "enq_seed_1",
      enquiryRef: "OEM-2026-0001",
      userId: clientId,
      createdById: adminId,
      guestCount: 450,
      subtotalBdt: 1087500,
      discountBdt: 27500,
      serviceChargeBdt: 106000,
      vatBdt: 174900,
      grandTotalBdt: 1340900,
      advanceRequiredBdt: 402270,
      status: "SENT",
      validUntil,
      termsNotes:
        "30% advance confirms date, stage fabrication, and catering block. Balance due 7 days before event.",
      items: quoteItems,
      approvedAt: null,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  const seedPayment: StoredPayment = {
    id: "pay_seed_1",
    bookingId: "bk_seed_1",
    submittedById: clientId,
    verifiedById: null,
    amountBdt: 165000,
    paymentType: "ADVANCE",
    method: "BANK_TRANSFER",
    status: "PENDING_VERIFICATION",
    referenceNote: "BEFTN-BRAC-20261220-88412 (Banani Branch Deposit)",
    adminNote: null,
    verifiedAt: null,
    createdAt: isoNow,
  };

  const bookings: StoredBooking[] = [
    {
      id: "bk_seed_1",
      bookingCode: "BK-2026-0001",
      quotationId: null,
      enquiryId: null,
      userId: clientId,
      venueId: "westin",
      venueName: "The Westin Dhaka",
      eventTitle: "Rahman Family Engagement Soirée",
      eventDate: "2026-11-28",
      eventTimeSlot: "6:30 PM – 11:00 PM",
      confirmedGuests: 220,
      totalAmountBdt: 550000,
      advanceRequiredBdt: 165000,
      totalPaidBdt: 0,
      status: "PENDING_ADVANCE",
      payments: [seedPayment],
      confirmedAt: null,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  const guests: StoredGuest[] = [
    {
      id: "gst_seed_1",
      bookingId: "bk_seed_1",
      fullName: "Dr. Mahfuzur Rahman",
      phone: "+8801711001122",
      email: "mahfuz.rahman@example.com",
      tableNo: "VIP-1",
      dietaryNotes: "Diabetic-friendly dessert",
      rsvpStatus: "ATTENDING",
      rsvpToken: "rsvp_seed_mahfuz_01",
      checkedIn: false,
      checkedInAt: null,
      createdAt: isoNow,
    },
    {
      id: "gst_seed_2",
      bookingId: "bk_seed_1",
      fullName: "Farhana Islam",
      phone: "+8801819334455",
      email: "farhana.islam@example.com",
      tableNo: "VIP-1",
      dietaryNotes: null,
      rsvpStatus: "ATTENDING",
      rsvpToken: "rsvp_seed_farhana_02",
      checkedIn: false,
      checkedInAt: null,
      createdAt: isoNow,
    },
    {
      id: "gst_seed_3",
      bookingId: "bk_seed_1",
      fullName: "Nafis Chowdhury",
      phone: "+8801912556677",
      email: "nafis.c@example.com",
      tableNo: "T-04",
      dietaryNotes: "Vegetarian main",
      rsvpStatus: "MAYBE",
      rsvpToken: "rsvp_seed_nafis_03",
      checkedIn: false,
      checkedInAt: null,
      createdAt: isoNow,
    },
    {
      id: "gst_seed_4",
      bookingId: "bk_seed_1",
      fullName: "Sadia Afrin",
      phone: "+8801614778899",
      email: "sadia.afrin@example.com",
      tableNo: "T-06",
      dietaryNotes: "No shellfish",
      rsvpStatus: "INVITED",
      rsvpToken: "rsvp_seed_sadia_04",
      checkedIn: false,
      checkedInAt: null,
      createdAt: isoNow,
    },
  ];

  const vendorApplications: StoredVendorApplication[] = [
    {
      id: "vnd_seed_1",
      businessName: "Dhaka Royal Florals & Stagecraft",
      contactName: "Kamrul Hasan",
      phone: "+8801715998877",
      email: "kamrul@royalfloralsbd.com",
      category: "Decoration & Stage",
      serviceAreas: ["Banani", "Gulshan", "Baridhara", "Uttara"],
      portfolioUrl: "https://royalfloralsbd.example.com",
      notes: "12 years of fresh-flower wedding and corporate stage fabrication.",
      status: "UNDER_REVIEW",
      createdAt: isoNow,
    },
  ];

  return {
    users,
    venues: [...CURATED_VENUES],
    occasionsCount: OCCASIONS.length,
    servicesCount: SERVICES.length,
    enquiries,
    quotations,
    bookings,
    payments: [seedPayment],
    guests,
    vendorApplications,
    newsletterSubs: [],
    enquirySeq: 2,
    quotationSeq: 1,
    bookingSeq: 1,
    dbUnreachableUntil: 0,
  };
}

export function getMemory(): MemoryState {
  if (!globalForStore.__ontorMemoryStore) {
    globalForStore.__ontorMemoryStore = createInitialMemoryState();
  }
  return globalForStore.__ontorMemoryStore;
}

export function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function pad4(n: number): string {
  return String(n).padStart(4, "0");
}

export function isUniqueConstraintError(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === "P2002";
}

export function randomCodeSuffix(bytes = 2): string {
  return crypto.randomBytes(bytes).toString("hex").toUpperCase();
}

export function isMemoryFallbackAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ALLOW_DB_MEMORY_FALLBACK === "true"
  );
}

export function canAttemptPrisma(): boolean {
  if (!isDatabaseConfigured()) return false;
  if (!isMemoryFallbackAllowed()) return true;
  const mem = getMemory();
  return Date.now() >= mem.dbUnreachableUntil;
}

export function markDbUnreachable(): void {
  const mem = getMemory();
  mem.dbUnreachableUntil = Date.now() + 30_000;
}

export async function tryDb<T>(
  dbFn: () => Promise<T>,
  memFn: () => T | Promise<T>
): Promise<T> {
  if (!isDatabaseConfigured()) {
    return await memFn();
  }
  if (!canAttemptPrisma()) {
    return await memFn();
  }
  try {
    return await dbFn();
  } catch (err) {
    if (!isMemoryFallbackAllowed()) {
      throw err;
    }

    const code = (err as { code?: string; name?: string })?.code;
    const name = (err as { name?: string })?.name;
    // Re-throw deterministic domain/unique errors; fall back only on DB connectivity/schema issues
    if (code === "P2002" || code === "P2025") {
      throw err;
    }
    if (
      name === "PrismaClientInitializationError" ||
      name === "PrismaClientKnownRequestError" ||
      name === "PrismaClientUnknownRequestError" ||
      code === "P1001" ||
      code === "P1002" ||
      code === "P1003" ||
      code === "P2021"
    ) {
      markDbUnreachable();
      return await memFn();
    }
    throw err;
  }
}
