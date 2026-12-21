import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type {
  BookingStatus,
  EnquiryStatus,
  PaymentMethod,
  PaymentStatus,
  PricingUnit,
  QuotationStatus,
  Role,
  RsvpStatus,
  VenueMode,
} from "@prisma/client";
import { CURATED_VENUES, type VenueRecord } from "@/data/venues-catalog";
import { OCCASIONS, SERVICES } from "@/data/site";
import { isDatabaseConfigured, prisma } from "@/server/db/prisma";

export type { VenueRecord };

export type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  passwordHash: string;
  role: UserRole;
  preferredLocale: "en" | "bn";
  isActive: boolean;
  createdAt: string;
}

export interface StoredEnquiry {
  id: string;
  referenceCode: string;
  userId?: string | null;
  assignedToId?: string | null;
  occasionSlug?: string | null;
  eventType: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string | null;
  eventDate?: string | null;
  expectedGuests: number;
  budgetBdt?: number | null;
  venueMode: "RECOMMEND" | "CURATED" | "OWN_VENUE" | "UNLISTED";
  preferredArea?: string | null;
  preferredVenueId?: string | null;
  preferredVenueName?: string | null;
  customVenueNote?: string | null;
  needsTransport: boolean;
  needsAccommodation: boolean;
  message?: string | null;
  internalNotes?: string | null;
  locale: "en" | "bn";
  status:
    | "NEW"
    | "UNDER_REVIEW"
    | "QUOTED"
    | "CONVERTED"
    | "CLOSED_LOST"
    | "SPAM";
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnquiryInput {
  userId?: string | null;
  contactName: string;
  contactPhone: string;
  contactEmail?: string | null;
  occasionSlug?: string | null;
  eventType?: string | null;
  eventDate?: string | null;
  expectedGuests?: number;
  budgetBdt?: number | null;
  venueMode?: "RECOMMEND" | "CURATED" | "OWN_VENUE" | "UNLISTED";
  preferredArea?: string | null;
  preferredVenueId?: string | null;
  preferredVenueName?: string | null;
  customVenueNote?: string | null;
  needsTransport?: boolean;
  needsAccommodation?: boolean;
  message?: string | null;
  locale?: "en" | "bn";
}

export interface StoredQuotationItem {
  id: string;
  quotationId: string;
  category: string;
  titleEn: string;
  titleBn?: string | null;
  pricingUnit: "FIXED" | "PER_GUEST" | "PER_DAY";
  quantity: number;
  unitPriceBdt: number;
  lineTotalBdt: number;
  isOptional: boolean;
  sortOrder: number;
}

export interface StoredQuotation {
  id: string;
  quoteNumber: string;
  version: number;
  enquiryId: string;
  enquiryRef?: string;
  userId?: string | null;
  createdById?: string | null;
  guestCount: number;
  subtotalBdt: number;
  discountBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  status:
    | "DRAFT"
    | "SENT"
    | "REVISION_REQUESTED"
    | "APPROVED"
    | "REJECTED"
    | "EXPIRED";
  validUntil: string;
  termsNotes?: string | null;
  items: StoredQuotationItem[];
  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuotationInput {
  enquiryId: string;
  createdById?: string | null;
  guestCount: number;
  items: Array<{
    category: string;
    titleEn: string;
    titleBn?: string | null;
    pricingUnit: "FIXED" | "PER_GUEST" | "PER_DAY";
    quantity: number;
    unitPriceBdt: number;
    lineTotalBdt: number;
    isOptional?: boolean;
  }>;
  subtotalBdt: number;
  discountBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  validUntil?: string;
  termsNotes?: string | null;
  status?:
    | "DRAFT"
    | "SENT"
    | "REVISION_REQUESTED"
    | "APPROVED"
    | "REJECTED"
    | "EXPIRED";
}

export interface StoredPayment {
  id: string;
  bookingId: string;
  submittedById?: string | null;
  verifiedById?: string | null;
  amountBdt: number;
  paymentType: "ADVANCE" | "INSTALLMENT" | "FINAL_BALANCE" | "REFUND";
  method: string;
  status:
    | "PENDING_VERIFICATION"
    | "VERIFIED_OFFLINE"
    | "INITIATED"
    | "CAPTURED"
    | "FAILED"
    | "REJECTED"
    | "REFUNDED";
  referenceNote: string;
  adminNote?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface StoredBooking {
  id: string;
  bookingCode: string;
  quotationId?: string | null;
  enquiryId?: string | null;
  userId: string;
  venueId?: string | null;
  venueName?: string | null;
  eventTitle: string;
  eventDate?: string | null;
  eventTimeSlot?: string | null;
  confirmedGuests: number;
  totalAmountBdt: number;
  advanceRequiredBdt: number;
  totalPaidBdt: number;
  status:
    | "PENDING_ADVANCE"
    | "CONFIRMED"
    | "IN_PREPARATION"
    | "COMPLETED"
    | "CANCELLED"
    | "REFUNDED";
  payments: StoredPayment[];
  confirmedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredGuest {
  id: string;
  bookingId: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
  tableNo?: string | null;
  dietaryNotes?: string | null;
  rsvpStatus: "INVITED" | "ATTENDING" | "DECLINED" | "MAYBE";
  rsvpToken: string;
  checkedIn: boolean;
  checkedInAt?: string | null;
  createdAt: string;
}

export interface StoredVendorApplication {
  id: string;
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
  serviceAreas: string[];
  portfolioUrl?: string | null;
  notes?: string | null;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface StoredNewsletterSub {
  id: string;
  email: string;
  locale: "en" | "bn";
  status: "PENDING_CONFIRM" | "SUBSCRIBED" | "UNSUBSCRIBED";
  verifyToken: string;
  confirmedAt?: string | null;
  createdAt: string;
}

// =============================================================================
// In-Memory Global Store (pre-seeded fallback when Postgres is unavailable)
// =============================================================================

interface MemoryState {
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

function getMemory(): MemoryState {
  if (!globalForStore.__ontorMemoryStore) {
    globalForStore.__ontorMemoryStore = createInitialMemoryState();
  }
  return globalForStore.__ontorMemoryStore;
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function pad4(n: number): string {
  return String(n).padStart(4, "0");
}

function canAttemptPrisma(): boolean {
  if (!isDatabaseConfigured()) return false;
  const mem = getMemory();
  return Date.now() >= mem.dbUnreachableUntil;
}

function markDbUnreachable(): void {
  const mem = getMemory();
  mem.dbUnreachableUntil = Date.now() + 30_000;
}

async function tryDb<T>(
  dbFn: () => Promise<T>,
  memFn: () => T | Promise<T>
): Promise<T> {
  if (!canAttemptPrisma()) {
    return await memFn();
  }
  try {
    return await dbFn();
  } catch (err) {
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
    markDbUnreachable();
    return await memFn();
  }
}

function mapRsvpFromDb(status: RsvpStatus): StoredGuest["rsvpStatus"] {
  if (status === "PENDING") return "INVITED";
  return status;
}

function mapPaymentMethodToDb(method: string): PaymentMethod {
  const upper = method.trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (
    upper === "BANK_TRANSFER" ||
    upper === "OFFICE_CASH" ||
    upper === "SSLCOMMERZ" ||
    upper === "BKASH" ||
    upper === "NAGAD"
  ) {
    return upper as PaymentMethod;
  }
  if (upper.includes("OFFICE") || upper.includes("CASH")) {
    return "OFFICE_CASH";
  }
  return "BANK_TRANSFER";
}

// =============================================================================
// Public Repository API
// =============================================================================

export async function getDatabaseHealth(): Promise<{
  mode: "postgresql" | "memory";
  ok: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { mode: "memory", ok: true };
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { mode: "postgresql", ok: true };
  } catch {
    markDbUnreachable();
    return { mode: "memory", ok: true };
  }
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  return tryDb(
    async () => {
      const u = await prisma.user.findUnique({ where: { email: normalized } });
      if (!u) return null;
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        passwordHash: u.passwordHash ?? "",
        role: u.role as UserRole,
        preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      return mem.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
    }
  );
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  return tryDb(
    async () => {
      const u = await prisma.user.findUnique({ where: { id } });
      if (!u) return null;
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        passwordHash: u.passwordHash ?? "",
        role: u.role as UserRole,
        preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      return mem.users.find((u) => u.id === id) ?? null;
    }
  );
}

export async function createUser(input: {
  email: string;
  fullName: string;
  phone?: string;
  passwordHash: string;
  role?: UserRole;
  preferredLocale?: "en" | "bn";
}): Promise<StoredUser> {
  const normalized = input.email.trim().toLowerCase();
  const role: UserRole = input.role ?? "CLIENT";
  const preferredLocale = input.preferredLocale ?? "en";

  return tryDb(
    async () => {
      const u = await prisma.user.create({
        data: {
          email: normalized,
          fullName: input.fullName.trim(),
          phone: input.phone?.trim() || null,
          passwordHash: input.passwordHash,
          role: role as Role,
          preferredLocale,
        },
      });
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        passwordHash: u.passwordHash ?? "",
        role: u.role as UserRole,
        preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      if (mem.users.some((u) => u.email.toLowerCase() === normalized)) {
        throw new Error("EMAIL_ALREADY_EXISTS");
      }
      const user: StoredUser = {
        id: makeId("usr"),
        email: normalized,
        fullName: input.fullName.trim(),
        phone: input.phone?.trim() || null,
        passwordHash: input.passwordHash,
        role,
        preferredLocale,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      mem.users.push(user);
      return user;
    }
  );
}

export async function listVenues(filter?: {
  area?: string;
  q?: string;
  minCapacity?: number;
}): Promise<VenueRecord[]> {
  const area = filter?.area?.trim();
  const q = filter?.q?.trim().toLowerCase();
  const minCapacity =
    typeof filter?.minCapacity === "number" && !Number.isNaN(filter.minCapacity)
      ? filter.minCapacity
      : undefined;

  return tryDb(
    async () => {
      const rows = await prisma.venue.findMany({
        where: {
          isActive: true,
          ...(area && area.toLowerCase() !== "all"
            ? { area: { equals: area, mode: "insensitive" } }
            : {}),
          ...(minCapacity ? { capacityMax: { gte: minCapacity } } : {}),
          ...(q
            ? {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { area: { contains: q, mode: "insensitive" } },
                  { venueType: { contains: q, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: [{ isPartner: "desc" }, { name: "asc" }],
      });

      if (rows.length === 0 && !area && !q && !minCapacity) {
        return [...CURATED_VENUES];
      }

      return rows.map((v) => ({
        id: v.id,
        slug: v.slug,
        name: v.name,
        area: v.area,
        type: v.venueType,
        capacityMin: v.capacityMin,
        capacityMax: v.capacityMax,
        capacity: v.capacityLabel,
        mapUrl: v.mapUrl,
        isPartner: v.isPartner,
        isActive: v.isActive,
      }));
    },
    () => {
      const mem = getMemory();
      return mem.venues.filter((v) => {
        if (!v.isActive) return false;
        if (
          area &&
          area.toLowerCase() !== "all" &&
          v.area.toLowerCase() !== area.toLowerCase()
        ) {
          return false;
        }
        if (minCapacity && v.capacityMax < minCapacity) {
          return false;
        }
        if (q) {
          const hay = `${v.name} ${v.area} ${v.type}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }
  );
}

export async function createEnquiry(
  input: CreateEnquiryInput
): Promise<StoredEnquiry> {
  const year = new Date().getFullYear();
  const occasionMatch = input.occasionSlug
    ? OCCASIONS.find((o) => o.id === input.occasionSlug)
    : undefined;
  const resolvedEventType =
    input.eventType?.trim() || occasionMatch?.title.en || "Custom Event";

  const venueMatch = input.preferredVenueId
    ? CURATED_VENUES.find(
        (v) => v.id === input.preferredVenueId || v.slug === input.preferredVenueId
      )
    : undefined;
  const resolvedVenueName =
    input.preferredVenueName?.trim() || venueMatch?.name || null;

  return tryDb(
    async () => {
      const count = await prisma.enquiry.count();
      const referenceCode = `OEM-${year}-${pad4(count + 1)}`;

      const created = await prisma.enquiry.create({
        data: {
          referenceCode,
          userId: input.userId || null,
          occasionSlug: input.occasionSlug || null,
          eventType: resolvedEventType,
          contactName: input.contactName.trim(),
          contactPhone: input.contactPhone.trim(),
          contactEmail: input.contactEmail?.trim().toLowerCase() || null,
          eventDate: input.eventDate ? new Date(input.eventDate) : null,
          expectedGuests: input.expectedGuests ?? 100,
          budgetBdt: input.budgetBdt ?? null,
          venueMode: (input.venueMode ?? "RECOMMEND") as VenueMode,
          preferredArea: input.preferredArea?.trim() || venueMatch?.area || null,
          preferredVenueId: venueMatch ? venueMatch.id : null,
          preferredVenueName: resolvedVenueName,
          customVenueNote: input.customVenueNote?.trim() || null,
          needsTransport: Boolean(input.needsTransport),
          needsAccommodation: Boolean(input.needsAccommodation),
          message: input.message?.trim() || null,
          locale: input.locale ?? "en",
          status: "NEW",
        },
      });

      return {
        id: created.id,
        referenceCode: created.referenceCode,
        userId: created.userId,
        assignedToId: created.assignedToId,
        occasionSlug: created.occasionSlug,
        eventType: created.eventType ?? resolvedEventType,
        contactName: created.contactName,
        contactPhone: created.contactPhone,
        contactEmail: created.contactEmail,
        eventDate: created.eventDate
          ? created.eventDate.toISOString().slice(0, 10)
          : null,
        expectedGuests: created.expectedGuests,
        budgetBdt: created.budgetBdt,
        venueMode: created.venueMode as StoredEnquiry["venueMode"],
        preferredArea: created.preferredArea,
        preferredVenueId: created.preferredVenueId,
        preferredVenueName: created.preferredVenueName,
        customVenueNote: created.customVenueNote,
        needsTransport: created.needsTransport,
        needsAccommodation: created.needsAccommodation,
        message: created.message,
        internalNotes: created.internalNotes,
        locale: created.locale === "bn" ? "bn" : "en",
        status: created.status as StoredEnquiry["status"],
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      mem.enquirySeq += 1;
      const now = new Date().toISOString();
      const record: StoredEnquiry = {
        id: makeId("enq"),
        referenceCode: `OEM-${year}-${pad4(mem.enquirySeq)}`,
        userId: input.userId || null,
        assignedToId: null,
        occasionSlug: input.occasionSlug || null,
        eventType: resolvedEventType,
        contactName: input.contactName.trim(),
        contactPhone: input.contactPhone.trim(),
        contactEmail: input.contactEmail?.trim().toLowerCase() || null,
        eventDate: input.eventDate || null,
        expectedGuests: input.expectedGuests ?? 100,
        budgetBdt: input.budgetBdt ?? null,
        venueMode: input.venueMode ?? "RECOMMEND",
        preferredArea: input.preferredArea?.trim() || venueMatch?.area || null,
        preferredVenueId: input.preferredVenueId || null,
        preferredVenueName: resolvedVenueName,
        customVenueNote: input.customVenueNote?.trim() || null,
        needsTransport: Boolean(input.needsTransport),
        needsAccommodation: Boolean(input.needsAccommodation),
        message: input.message?.trim() || null,
        internalNotes: null,
        locale: input.locale ?? "en",
        status: "NEW",
        createdAt: now,
        updatedAt: now,
      };
      mem.enquiries.unshift(record);
      return record;
    }
  );
}

export async function listEnquiries(filter?: {
  userId?: string;
  status?: string;
}): Promise<StoredEnquiry[]> {
  return tryDb(
    async () => {
      const rows = await prisma.enquiry.findMany({
        where: {
          ...(filter?.userId ? { userId: filter.userId } : {}),
          ...(filter?.status && filter.status !== "ALL"
            ? { status: filter.status as EnquiryStatus }
            : {}),
        },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((e) => ({
        id: e.id,
        referenceCode: e.referenceCode,
        userId: e.userId,
        assignedToId: e.assignedToId,
        occasionSlug: e.occasionSlug,
        eventType: e.eventType ?? "Custom Event",
        contactName: e.contactName,
        contactPhone: e.contactPhone,
        contactEmail: e.contactEmail,
        eventDate: e.eventDate ? e.eventDate.toISOString().slice(0, 10) : null,
        expectedGuests: e.expectedGuests,
        budgetBdt: e.budgetBdt,
        venueMode: e.venueMode as StoredEnquiry["venueMode"],
        preferredArea: e.preferredArea,
        preferredVenueId: e.preferredVenueId,
        preferredVenueName: e.preferredVenueName,
        customVenueNote: e.customVenueNote,
        needsTransport: e.needsTransport,
        needsAccommodation: e.needsAccommodation,
        message: e.message,
        internalNotes: e.internalNotes,
        locale: e.locale === "bn" ? "bn" : "en",
        status: e.status as StoredEnquiry["status"],
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      return mem.enquiries.filter((e) => {
        if (filter?.userId && e.userId !== filter.userId) return false;
        if (
          filter?.status &&
          filter.status !== "ALL" &&
          e.status !== filter.status
        ) {
          return false;
        }
        return true;
      });
    }
  );
}

export async function findEnquiryById(
  id: string
): Promise<StoredEnquiry | null> {
  return tryDb(
    async () => {
      const e = await prisma.enquiry.findUnique({ where: { id } });
      if (!e) return null;
      return {
        id: e.id,
        referenceCode: e.referenceCode,
        userId: e.userId,
        assignedToId: e.assignedToId,
        occasionSlug: e.occasionSlug,
        eventType: e.eventType ?? "Custom Event",
        contactName: e.contactName,
        contactPhone: e.contactPhone,
        contactEmail: e.contactEmail,
        eventDate: e.eventDate ? e.eventDate.toISOString().slice(0, 10) : null,
        expectedGuests: e.expectedGuests,
        budgetBdt: e.budgetBdt,
        venueMode: e.venueMode as StoredEnquiry["venueMode"],
        preferredArea: e.preferredArea,
        preferredVenueId: e.preferredVenueId,
        preferredVenueName: e.preferredVenueName,
        customVenueNote: e.customVenueNote,
        needsTransport: e.needsTransport,
        needsAccommodation: e.needsAccommodation,
        message: e.message,
        internalNotes: e.internalNotes,
        locale: e.locale === "bn" ? "bn" : "en",
        status: e.status as StoredEnquiry["status"],
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      return mem.enquiries.find((e) => e.id === id) ?? null;
    }
  );
}

export async function updateEnquiry(
  id: string,
  patch: { status?: string; internalNotes?: string; assignedToId?: string }
): Promise<StoredEnquiry | null> {
  return tryDb(
    async () => {
      const existing = await prisma.enquiry.findUnique({ where: { id } });
      if (!existing) return null;
      const e = await prisma.enquiry.update({
        where: { id },
        data: {
          ...(patch.status ? { status: patch.status as EnquiryStatus } : {}),
          ...(patch.internalNotes !== undefined
            ? { internalNotes: patch.internalNotes }
            : {}),
          ...(patch.assignedToId !== undefined
            ? { assignedToId: patch.assignedToId || null }
            : {}),
        },
      });
      return {
        id: e.id,
        referenceCode: e.referenceCode,
        userId: e.userId,
        assignedToId: e.assignedToId,
        occasionSlug: e.occasionSlug,
        eventType: e.eventType ?? "Custom Event",
        contactName: e.contactName,
        contactPhone: e.contactPhone,
        contactEmail: e.contactEmail,
        eventDate: e.eventDate ? e.eventDate.toISOString().slice(0, 10) : null,
        expectedGuests: e.expectedGuests,
        budgetBdt: e.budgetBdt,
        venueMode: e.venueMode as StoredEnquiry["venueMode"],
        preferredArea: e.preferredArea,
        preferredVenueId: e.preferredVenueId,
        preferredVenueName: e.preferredVenueName,
        customVenueNote: e.customVenueNote,
        needsTransport: e.needsTransport,
        needsAccommodation: e.needsAccommodation,
        message: e.message,
        internalNotes: e.internalNotes,
        locale: e.locale === "bn" ? "bn" : "en",
        status: e.status as StoredEnquiry["status"],
        createdAt: e.createdAt.toISOString(),
        updatedAt: e.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const target = mem.enquiries.find((e) => e.id === id);
      if (!target) return null;
      if (patch.status) {
        target.status = patch.status as StoredEnquiry["status"];
      }
      if (patch.internalNotes !== undefined) {
        target.internalNotes = patch.internalNotes;
      }
      if (patch.assignedToId !== undefined) {
        target.assignedToId = patch.assignedToId || null;
      }
      target.updatedAt = new Date().toISOString();
      return target;
    }
  );
}

export async function createQuotation(
  input: CreateQuotationInput
): Promise<StoredQuotation> {
  const year = new Date().getFullYear();
  const validUntilDate = input.validUntil
    ? new Date(input.validUntil)
    : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const status = input.status ?? "SENT";

  return tryDb(
    async () => {
      const enquiry = await prisma.enquiry.findUnique({
        where: { id: input.enquiryId },
      });
      if (!enquiry) {
        throw new Error("ENQUIRY_NOT_FOUND");
      }

      const existingCount = await prisma.quotation.count();
      const quoteNumber = `QT-${year}-${pad4(existingCount + 1)}`;

      const created = await prisma.$transaction(async (tx) => {
        const qt = await tx.quotation.create({
          data: {
            quoteNumber,
            version: 1,
            enquiryId: input.enquiryId,
            createdById: input.createdById || null,
            guestCount: input.guestCount,
            subtotalBdt: input.subtotalBdt,
            discountBdt: input.discountBdt,
            serviceChargeBdt: input.serviceChargeBdt,
            vatBdt: input.vatBdt,
            grandTotalBdt: input.grandTotalBdt,
            advanceRequiredBdt: input.advanceRequiredBdt,
            status: status as QuotationStatus,
            validUntil: validUntilDate,
            termsNotes: input.termsNotes ?? null,
            items: {
              create: input.items.map((item, idx) => ({
                category: item.category,
                titleEn: item.titleEn,
                titleBn: item.titleBn ?? null,
                pricingUnit: item.pricingUnit as PricingUnit,
                quantity: item.quantity,
                unitPriceBdt: item.unitPriceBdt,
                lineTotalBdt: item.lineTotalBdt,
                isOptional: Boolean(item.isOptional),
                sortOrder: idx + 1,
              })),
            },
          },
          include: { items: { orderBy: { sortOrder: "asc" } } },
        });

        await tx.enquiry.update({
          where: { id: input.enquiryId },
          data: { status: "QUOTED" },
        });

        return qt;
      });

      return {
        id: created.id,
        quoteNumber: created.quoteNumber,
        version: created.version,
        enquiryId: created.enquiryId,
        enquiryRef: enquiry.referenceCode,
        userId: enquiry.userId,
        createdById: created.createdById,
        guestCount: created.guestCount,
        subtotalBdt: created.subtotalBdt,
        discountBdt: created.discountBdt,
        serviceChargeBdt: created.serviceChargeBdt,
        vatBdt: created.vatBdt,
        grandTotalBdt: created.grandTotalBdt,
        advanceRequiredBdt: created.advanceRequiredBdt,
        status: created.status as StoredQuotation["status"],
        validUntil: created.validUntil.toISOString(),
        termsNotes: created.termsNotes,
        items: created.items.map((it) => ({
          id: it.id,
          quotationId: it.quotationId,
          category: it.category,
          titleEn: it.titleEn,
          titleBn: it.titleBn,
          pricingUnit: it.pricingUnit as StoredQuotationItem["pricingUnit"],
          quantity: it.quantity,
          unitPriceBdt: it.unitPriceBdt,
          lineTotalBdt: it.lineTotalBdt,
          isOptional: it.isOptional,
          sortOrder: it.sortOrder,
        })),
        approvedAt: created.approvedAt ? created.approvedAt.toISOString() : null,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const enquiry = mem.enquiries.find((e) => e.id === input.enquiryId);
      if (!enquiry) {
        throw new Error("ENQUIRY_NOT_FOUND");
      }

      mem.quotationSeq += 1;
      const now = new Date().toISOString();
      const qtId = makeId("qt");

      const items: StoredQuotationItem[] = input.items.map((item, idx) => ({
        id: makeId("qti"),
        quotationId: qtId,
        category: item.category,
        titleEn: item.titleEn,
        titleBn: item.titleBn ?? null,
        pricingUnit: item.pricingUnit,
        quantity: item.quantity,
        unitPriceBdt: item.unitPriceBdt,
        lineTotalBdt: item.lineTotalBdt,
        isOptional: Boolean(item.isOptional),
        sortOrder: idx + 1,
      }));

      const quotation: StoredQuotation = {
        id: qtId,
        quoteNumber: `QT-${year}-${pad4(mem.quotationSeq)}`,
        version: 1,
        enquiryId: enquiry.id,
        enquiryRef: enquiry.referenceCode,
        userId: enquiry.userId ?? null,
        createdById: input.createdById ?? null,
        guestCount: input.guestCount,
        subtotalBdt: input.subtotalBdt,
        discountBdt: input.discountBdt,
        serviceChargeBdt: input.serviceChargeBdt,
        vatBdt: input.vatBdt,
        grandTotalBdt: input.grandTotalBdt,
        advanceRequiredBdt: input.advanceRequiredBdt,
        status,
        validUntil: validUntilDate.toISOString(),
        termsNotes: input.termsNotes ?? null,
        items,
        approvedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      mem.quotations.unshift(quotation);
      enquiry.status = "QUOTED";
      enquiry.updatedAt = now;
      return quotation;
    }
  );
}

export async function listQuotations(filter?: {
  enquiryId?: string;
  userId?: string;
}): Promise<StoredQuotation[]> {
  return tryDb(
    async () => {
      const rows = await prisma.quotation.findMany({
        where: {
          ...(filter?.enquiryId ? { enquiryId: filter.enquiryId } : {}),
          ...(filter?.userId ? { enquiry: { userId: filter.userId } } : {}),
        },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
          enquiry: { select: { userId: true, referenceCode: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((q) => ({
        id: q.id,
        quoteNumber: q.quoteNumber,
        version: q.version,
        enquiryId: q.enquiryId,
        enquiryRef: q.enquiry.referenceCode,
        userId: q.enquiry.userId,
        createdById: q.createdById,
        guestCount: q.guestCount,
        subtotalBdt: q.subtotalBdt,
        discountBdt: q.discountBdt,
        serviceChargeBdt: q.serviceChargeBdt,
        vatBdt: q.vatBdt,
        grandTotalBdt: q.grandTotalBdt,
        advanceRequiredBdt: q.advanceRequiredBdt,
        status: q.status as StoredQuotation["status"],
        validUntil: q.validUntil.toISOString(),
        termsNotes: q.termsNotes,
        items: q.items.map((it) => ({
          id: it.id,
          quotationId: it.quotationId,
          category: it.category,
          titleEn: it.titleEn,
          titleBn: it.titleBn,
          pricingUnit: it.pricingUnit as StoredQuotationItem["pricingUnit"],
          quantity: it.quantity,
          unitPriceBdt: it.unitPriceBdt,
          lineTotalBdt: it.lineTotalBdt,
          isOptional: it.isOptional,
          sortOrder: it.sortOrder,
        })),
        approvedAt: q.approvedAt ? q.approvedAt.toISOString() : null,
        createdAt: q.createdAt.toISOString(),
        updatedAt: q.updatedAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      return mem.quotations.filter((q) => {
        if (filter?.enquiryId && q.enquiryId !== filter.enquiryId) return false;
        if (filter?.userId && q.userId !== filter.userId) return false;
        return true;
      });
    }
  );
}

export async function findQuotationById(
  id: string
): Promise<StoredQuotation | null> {
  return tryDb(
    async () => {
      const q = await prisma.quotation.findUnique({
        where: { id },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
          enquiry: { select: { userId: true, referenceCode: true } },
        },
      });
      if (!q) return null;
      return {
        id: q.id,
        quoteNumber: q.quoteNumber,
        version: q.version,
        enquiryId: q.enquiryId,
        enquiryRef: q.enquiry.referenceCode,
        userId: q.enquiry.userId,
        createdById: q.createdById,
        guestCount: q.guestCount,
        subtotalBdt: q.subtotalBdt,
        discountBdt: q.discountBdt,
        serviceChargeBdt: q.serviceChargeBdt,
        vatBdt: q.vatBdt,
        grandTotalBdt: q.grandTotalBdt,
        advanceRequiredBdt: q.advanceRequiredBdt,
        status: q.status as StoredQuotation["status"],
        validUntil: q.validUntil.toISOString(),
        termsNotes: q.termsNotes,
        items: q.items.map((it) => ({
          id: it.id,
          quotationId: it.quotationId,
          category: it.category,
          titleEn: it.titleEn,
          titleBn: it.titleBn,
          pricingUnit: it.pricingUnit as StoredQuotationItem["pricingUnit"],
          quantity: it.quantity,
          unitPriceBdt: it.unitPriceBdt,
          lineTotalBdt: it.lineTotalBdt,
          isOptional: it.isOptional,
          sortOrder: it.sortOrder,
        })),
        approvedAt: q.approvedAt ? q.approvedAt.toISOString() : null,
        createdAt: q.createdAt.toISOString(),
        updatedAt: q.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      return mem.quotations.find((q) => q.id === id) ?? null;
    }
  );
}

export async function approveQuotationAndCreateBooking(
  quotationId: string,
  userId: string
): Promise<{ quotation: StoredQuotation; booking: StoredBooking }> {
  const year = new Date().getFullYear();

  return tryDb(
    async () => {
      const existing = await prisma.quotation.findUnique({
        where: { id: quotationId },
        include: {
          items: { orderBy: { sortOrder: "asc" } },
          enquiry: true,
          booking: { include: { payments: true } },
        },
      });
      if (!existing) {
        throw new Error("QUOTATION_NOT_FOUND");
      }
      if (existing.status === "APPROVED" && existing.booking) {
        throw new Error("QUOTATION_ALREADY_APPROVED");
      }

      const bookingCount = await prisma.booking.count();
      const bookingCode = `BK-${year}-${pad4(bookingCount + 1)}`;
      const now = new Date();
      const ownerId = existing.enquiry.userId ?? userId;

      const { updatedQuote, booking } = await prisma.$transaction(async (tx) => {
        const updatedQuote = await tx.quotation.update({
          where: { id: quotationId },
          data: { status: "APPROVED", approvedAt: now },
          include: { items: { orderBy: { sortOrder: "asc" } } },
        });

        await tx.enquiry.update({
          where: { id: existing.enquiryId },
          data: { status: "CONVERTED" },
        });

        const booking = await tx.booking.create({
          data: {
            bookingCode,
            quotationId: existing.id,
            userId: ownerId,
            venueId: existing.enquiry.preferredVenueId,
            venueName:
              existing.enquiry.preferredVenueName ??
              existing.enquiry.preferredArea ??
              "Venue to be finalized",
            eventTitle:
              existing.enquiry.eventType ??
              `Event ${existing.enquiry.referenceCode}`,
            eventDate: existing.enquiry.eventDate,
            confirmedGuests: existing.guestCount,
            totalAmountBdt: existing.grandTotalBdt,
            advanceRequiredBdt: existing.advanceRequiredBdt,
            totalPaidBdt: 0,
            status: "PENDING_ADVANCE",
          },
          include: { payments: true },
        });

        return { updatedQuote, booking };
      });

      const storedQuote: StoredQuotation = {
        id: updatedQuote.id,
        quoteNumber: updatedQuote.quoteNumber,
        version: updatedQuote.version,
        enquiryId: updatedQuote.enquiryId,
        enquiryRef: existing.enquiry.referenceCode,
        userId: ownerId,
        createdById: updatedQuote.createdById,
        guestCount: updatedQuote.guestCount,
        subtotalBdt: updatedQuote.subtotalBdt,
        discountBdt: updatedQuote.discountBdt,
        serviceChargeBdt: updatedQuote.serviceChargeBdt,
        vatBdt: updatedQuote.vatBdt,
        grandTotalBdt: updatedQuote.grandTotalBdt,
        advanceRequiredBdt: updatedQuote.advanceRequiredBdt,
        status: updatedQuote.status as StoredQuotation["status"],
        validUntil: updatedQuote.validUntil.toISOString(),
        termsNotes: updatedQuote.termsNotes,
        items: updatedQuote.items.map((it) => ({
          id: it.id,
          quotationId: it.quotationId,
          category: it.category,
          titleEn: it.titleEn,
          titleBn: it.titleBn,
          pricingUnit: it.pricingUnit as StoredQuotationItem["pricingUnit"],
          quantity: it.quantity,
          unitPriceBdt: it.unitPriceBdt,
          lineTotalBdt: it.lineTotalBdt,
          isOptional: it.isOptional,
          sortOrder: it.sortOrder,
        })),
        approvedAt: updatedQuote.approvedAt
          ? updatedQuote.approvedAt.toISOString()
          : null,
        createdAt: updatedQuote.createdAt.toISOString(),
        updatedAt: updatedQuote.updatedAt.toISOString(),
      };

      const storedBooking: StoredBooking = {
        id: booking.id,
        bookingCode: booking.bookingCode,
        quotationId: booking.quotationId,
        enquiryId: existing.enquiryId,
        userId: booking.userId,
        venueId: booking.venueId,
        venueName: booking.venueName,
        eventTitle: booking.eventTitle,
        eventDate: booking.eventDate
          ? booking.eventDate.toISOString().slice(0, 10)
          : null,
        eventTimeSlot: booking.eventTimeSlot,
        confirmedGuests: booking.confirmedGuests,
        totalAmountBdt: booking.totalAmountBdt,
        advanceRequiredBdt: booking.advanceRequiredBdt,
        totalPaidBdt: booking.totalPaidBdt,
        status: booking.status as StoredBooking["status"],
        payments: [],
        confirmedAt: null,
        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString(),
      };

      return { quotation: storedQuote, booking: storedBooking };
    },
    () => {
      const mem = getMemory();
      const quotation = mem.quotations.find((q) => q.id === quotationId);
      if (!quotation) {
        throw new Error("QUOTATION_NOT_FOUND");
      }
      if (quotation.status === "APPROVED") {
        throw new Error("QUOTATION_ALREADY_APPROVED");
      }

      const enquiry = mem.enquiries.find((e) => e.id === quotation.enquiryId);
      const now = new Date().toISOString();

      quotation.status = "APPROVED";
      quotation.approvedAt = now;
      quotation.updatedAt = now;

      if (enquiry) {
        enquiry.status = "CONVERTED";
        enquiry.updatedAt = now;
      }

      mem.bookingSeq += 1;
      const booking: StoredBooking = {
        id: makeId("bk"),
        bookingCode: `BK-${year}-${pad4(mem.bookingSeq)}`,
        quotationId: quotation.id,
        enquiryId: quotation.enquiryId,
        userId: quotation.userId ?? enquiry?.userId ?? userId,
        venueId: enquiry?.preferredVenueId ?? null,
        venueName:
          enquiry?.preferredVenueName ??
          enquiry?.preferredArea ??
          "Venue to be finalized",
        eventTitle:
          enquiry?.eventType ?? `Event (${quotation.quoteNumber})`,
        eventDate: enquiry?.eventDate ?? null,
        eventTimeSlot: null,
        confirmedGuests: quotation.guestCount,
        totalAmountBdt: quotation.grandTotalBdt,
        advanceRequiredBdt: quotation.advanceRequiredBdt,
        totalPaidBdt: 0,
        status: "PENDING_ADVANCE",
        payments: [],
        confirmedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      mem.bookings.unshift(booking);
      return { quotation, booking };
    }
  );
}

export async function listBookings(filter?: {
  userId?: string;
}): Promise<StoredBooking[]> {
  return tryDb(
    async () => {
      const rows = await prisma.booking.findMany({
        where: filter?.userId ? { userId: filter.userId } : undefined,
        include: {
          payments: { orderBy: { createdAt: "desc" } },
          quotation: { select: { enquiryId: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      return rows.map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        quotationId: b.quotationId,
        enquiryId: b.quotation?.enquiryId ?? null,
        userId: b.userId,
        venueId: b.venueId,
        venueName: b.venueName,
        eventTitle: b.eventTitle,
        eventDate: b.eventDate ? b.eventDate.toISOString().slice(0, 10) : null,
        eventTimeSlot: b.eventTimeSlot,
        confirmedGuests: b.confirmedGuests,
        totalAmountBdt: b.totalAmountBdt,
        advanceRequiredBdt: b.advanceRequiredBdt,
        totalPaidBdt: b.totalPaidBdt,
        status: b.status as StoredBooking["status"],
        payments: b.payments.map((p) => ({
          id: p.id,
          bookingId: p.bookingId,
          submittedById: p.submittedById,
          verifiedById: p.verifiedById,
          amountBdt: p.amountBdt,
          paymentType: p.paymentType as StoredPayment["paymentType"],
          method: p.method,
          status: p.status as StoredPayment["status"],
          referenceNote: p.referenceNo,
          adminNote: p.adminNote,
          verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
          createdAt: p.createdAt.toISOString(),
        })),
        confirmedAt: b.confirmedAt ? b.confirmedAt.toISOString() : null,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      const filtered = filter?.userId
        ? mem.bookings.filter((b) => b.userId === filter.userId)
        : mem.bookings;
      return filtered.map((b) => ({
        ...b,
        payments: mem.payments.filter((p) => p.bookingId === b.id),
      }));
    }
  );
}

export async function findBookingById(
  id: string
): Promise<StoredBooking | null> {
  return tryDb(
    async () => {
      const b = await prisma.booking.findUnique({
        where: { id },
        include: {
          payments: { orderBy: { createdAt: "desc" } },
          quotation: { select: { enquiryId: true } },
        },
      });
      if (!b) return null;
      return {
        id: b.id,
        bookingCode: b.bookingCode,
        quotationId: b.quotationId,
        enquiryId: b.quotation?.enquiryId ?? null,
        userId: b.userId,
        venueId: b.venueId,
        venueName: b.venueName,
        eventTitle: b.eventTitle,
        eventDate: b.eventDate ? b.eventDate.toISOString().slice(0, 10) : null,
        eventTimeSlot: b.eventTimeSlot,
        confirmedGuests: b.confirmedGuests,
        totalAmountBdt: b.totalAmountBdt,
        advanceRequiredBdt: b.advanceRequiredBdt,
        totalPaidBdt: b.totalPaidBdt,
        status: b.status as StoredBooking["status"],
        payments: b.payments.map((p) => ({
          id: p.id,
          bookingId: p.bookingId,
          submittedById: p.submittedById,
          verifiedById: p.verifiedById,
          amountBdt: p.amountBdt,
          paymentType: p.paymentType as StoredPayment["paymentType"],
          method: p.method,
          status: p.status as StoredPayment["status"],
          referenceNote: p.referenceNo,
          adminNote: p.adminNote,
          verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
          createdAt: p.createdAt.toISOString(),
        })),
        confirmedAt: b.confirmedAt ? b.confirmedAt.toISOString() : null,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const b = mem.bookings.find((item) => item.id === id);
      if (!b) return null;
      return {
        ...b,
        payments: mem.payments.filter((p) => p.bookingId === b.id),
      };
    }
  );
}

export async function submitOfflinePayment(input: {
  bookingId: string;
  amountBdt: number;
  method: string;
  referenceNote: string;
  submittedById: string;
}): Promise<StoredPayment> {
  return tryDb(
    async () => {
      const booking = await prisma.booking.findUnique({
        where: { id: input.bookingId },
      });
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const created = await prisma.payment.create({
        data: {
          bookingId: input.bookingId,
          submittedById: input.submittedById,
          amountBdt: Math.round(input.amountBdt),
          paymentType: "ADVANCE",
          method: mapPaymentMethodToDb(input.method),
          status: "PENDING_VERIFICATION",
          referenceNo: input.referenceNote.trim(),
        },
      });

      return {
        id: created.id,
        bookingId: created.bookingId,
        submittedById: created.submittedById,
        verifiedById: created.verifiedById,
        amountBdt: created.amountBdt,
        paymentType: created.paymentType as StoredPayment["paymentType"],
        method: created.method,
        status: created.status as StoredPayment["status"],
        referenceNote: created.referenceNo,
        adminNote: created.adminNote,
        verifiedAt: created.verifiedAt ? created.verifiedAt.toISOString() : null,
        createdAt: created.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === input.bookingId);
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const payment: StoredPayment = {
        id: makeId("pay"),
        bookingId: input.bookingId,
        submittedById: input.submittedById,
        verifiedById: null,
        amountBdt: Math.round(input.amountBdt),
        paymentType: "ADVANCE",
        method: mapPaymentMethodToDb(input.method),
        status: "PENDING_VERIFICATION",
        referenceNote: input.referenceNote.trim(),
        adminNote: null,
        verifiedAt: null,
        createdAt: new Date().toISOString(),
      };

      mem.payments.unshift(payment);
      booking.payments = mem.payments.filter((p) => p.bookingId === booking.id);
      return payment;
    }
  );
}

export async function verifyOfflinePayment(
  paymentId: string,
  adminId: string,
  approve: boolean,
  note?: string
): Promise<{ payment: StoredPayment; booking: StoredBooking } | null> {
  return tryDb(
    async () => {
      const existing = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { booking: { include: { payments: true } } },
      });
      if (!existing) return null;

      const now = new Date();
      const newStatus: PaymentStatus = approve ? "VERIFIED_OFFLINE" : "REJECTED";

      const result = await prisma.$transaction(async (tx) => {
        const updatedPayment = await tx.payment.update({
          where: { id: paymentId },
          data: {
            status: newStatus,
            verifiedById: adminId,
            verifiedAt: now,
            adminNote: note?.trim() || null,
          },
        });

        const allPayments = await tx.payment.findMany({
          where: { bookingId: existing.bookingId },
          orderBy: { createdAt: "desc" },
        });

        const totalPaidBdt = allPayments
          .filter(
            (p) => p.status === "VERIFIED_OFFLINE" || p.status === "CAPTURED"
          )
          .reduce((sum, p) => sum + p.amountBdt, 0);

        const shouldConfirm =
          totalPaidBdt >= existing.booking.advanceRequiredBdt &&
          existing.booking.status === "PENDING_ADVANCE";

        const updatedBooking = await tx.booking.update({
          where: { id: existing.bookingId },
          data: {
            totalPaidBdt,
            ...(shouldConfirm
              ? {
                  status: "CONFIRMED" as BookingStatus,
                  confirmedAt: now,
                }
              : {}),
          },
          include: {
            payments: { orderBy: { createdAt: "desc" } },
            quotation: { select: { enquiryId: true } },
          },
        });

        return { updatedPayment, updatedBooking };
      });

      const storedPayment: StoredPayment = {
        id: result.updatedPayment.id,
        bookingId: result.updatedPayment.bookingId,
        submittedById: result.updatedPayment.submittedById,
        verifiedById: result.updatedPayment.verifiedById,
        amountBdt: result.updatedPayment.amountBdt,
        paymentType: result.updatedPayment
          .paymentType as StoredPayment["paymentType"],
        method: result.updatedPayment.method,
        status: result.updatedPayment.status as StoredPayment["status"],
        referenceNote: result.updatedPayment.referenceNo,
        adminNote: result.updatedPayment.adminNote,
        verifiedAt: result.updatedPayment.verifiedAt
          ? result.updatedPayment.verifiedAt.toISOString()
          : null,
        createdAt: result.updatedPayment.createdAt.toISOString(),
      };

      const b = result.updatedBooking;
      const storedBooking: StoredBooking = {
        id: b.id,
        bookingCode: b.bookingCode,
        quotationId: b.quotationId,
        enquiryId: b.quotation?.enquiryId ?? null,
        userId: b.userId,
        venueId: b.venueId,
        venueName: b.venueName,
        eventTitle: b.eventTitle,
        eventDate: b.eventDate ? b.eventDate.toISOString().slice(0, 10) : null,
        eventTimeSlot: b.eventTimeSlot,
        confirmedGuests: b.confirmedGuests,
        totalAmountBdt: b.totalAmountBdt,
        advanceRequiredBdt: b.advanceRequiredBdt,
        totalPaidBdt: b.totalPaidBdt,
        status: b.status as StoredBooking["status"],
        payments: b.payments.map((p) => ({
          id: p.id,
          bookingId: p.bookingId,
          submittedById: p.submittedById,
          verifiedById: p.verifiedById,
          amountBdt: p.amountBdt,
          paymentType: p.paymentType as StoredPayment["paymentType"],
          method: p.method,
          status: p.status as StoredPayment["status"],
          referenceNote: p.referenceNo,
          adminNote: p.adminNote,
          verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
          createdAt: p.createdAt.toISOString(),
        })),
        confirmedAt: b.confirmedAt ? b.confirmedAt.toISOString() : null,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt.toISOString(),
      };

      return { payment: storedPayment, booking: storedBooking };
    },
    () => {
      const mem = getMemory();
      const payment = mem.payments.find((p) => p.id === paymentId);
      if (!payment) return null;
      const booking = mem.bookings.find((b) => b.id === payment.bookingId);
      if (!booking) return null;

      const now = new Date().toISOString();
      payment.status = approve ? "VERIFIED_OFFLINE" : "REJECTED";
      payment.verifiedById = adminId;
      payment.verifiedAt = now;
      payment.adminNote = note?.trim() || null;

      const bookingPayments = mem.payments.filter(
        (p) => p.bookingId === booking.id
      );
      booking.totalPaidBdt = bookingPayments
        .filter(
          (p) => p.status === "VERIFIED_OFFLINE" || p.status === "CAPTURED"
        )
        .reduce((sum, p) => sum + p.amountBdt, 0);

      if (
        booking.totalPaidBdt >= booking.advanceRequiredBdt &&
        booking.status === "PENDING_ADVANCE"
      ) {
        booking.status = "CONFIRMED";
        booking.confirmedAt = now;
      }
      booking.updatedAt = now;
      booking.payments = bookingPayments;

      return { payment, booking: { ...booking, payments: bookingPayments } };
    }
  );
}

export async function listGuests(bookingId: string): Promise<StoredGuest[]> {
  return tryDb(
    async () => {
      const rows = await prisma.guest.findMany({
        where: { bookingId },
        orderBy: { createdAt: "desc" },
      });
      return rows.map((g) => ({
        id: g.id,
        bookingId: g.bookingId,
        fullName: g.fullName,
        phone: g.phone,
        email: g.email,
        tableNo: g.tableNumber,
        dietaryNotes: g.dietaryNotes,
        rsvpStatus: mapRsvpFromDb(g.rsvpStatus),
        rsvpToken: g.rsvpToken,
        checkedIn: Boolean(g.checkedInAt),
        checkedInAt: g.checkedInAt ? g.checkedInAt.toISOString() : null,
        createdAt: g.createdAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      return mem.guests.filter((g) => g.bookingId === bookingId);
    }
  );
}

export async function addGuest(input: {
  bookingId: string;
  fullName: string;
  phone?: string;
  email?: string;
  tableNo?: string;
  dietaryNotes?: string;
  rsvpStatus?: "INVITED" | "ATTENDING" | "DECLINED" | "MAYBE";
}): Promise<StoredGuest> {
  const rsvpStatus = input.rsvpStatus ?? "INVITED";

  return tryDb(
    async () => {
      const booking = await prisma.booking.findUnique({
        where: { id: input.bookingId },
      });
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const g = await prisma.guest.create({
        data: {
          bookingId: input.bookingId,
          fullName: input.fullName.trim(),
          phone: input.phone?.trim() || null,
          email: input.email?.trim().toLowerCase() || null,
          tableNumber: input.tableNo?.trim() || null,
          dietaryNotes: input.dietaryNotes?.trim() || null,
          rsvpStatus: rsvpStatus as RsvpStatus,
        },
      });

      return {
        id: g.id,
        bookingId: g.bookingId,
        fullName: g.fullName,
        phone: g.phone,
        email: g.email,
        tableNo: g.tableNumber,
        dietaryNotes: g.dietaryNotes,
        rsvpStatus: mapRsvpFromDb(g.rsvpStatus),
        rsvpToken: g.rsvpToken,
        checkedIn: Boolean(g.checkedInAt),
        checkedInAt: g.checkedInAt ? g.checkedInAt.toISOString() : null,
        createdAt: g.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === input.bookingId);
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const guest: StoredGuest = {
        id: makeId("gst"),
        bookingId: input.bookingId,
        fullName: input.fullName.trim(),
        phone: input.phone?.trim() || null,
        email: input.email?.trim().toLowerCase() || null,
        tableNo: input.tableNo?.trim() || null,
        dietaryNotes: input.dietaryNotes?.trim() || null,
        rsvpStatus,
        rsvpToken: makeId("rsvp"),
        checkedIn: false,
        checkedInAt: null,
        createdAt: new Date().toISOString(),
      };
      mem.guests.unshift(guest);
      return guest;
    }
  );
}

export async function updateGuest(
  guestId: string,
  patch: Partial<
    Pick<StoredGuest, "rsvpStatus" | "tableNo" | "dietaryNotes" | "checkedIn">
  >
): Promise<StoredGuest | null> {
  return tryDb(
    async () => {
      const existing = await prisma.guest.findUnique({
        where: { id: guestId },
      });
      if (!existing) return null;

      const g = await prisma.guest.update({
        where: { id: guestId },
        data: {
          ...(patch.rsvpStatus
            ? { rsvpStatus: patch.rsvpStatus as RsvpStatus }
            : {}),
          ...(patch.tableNo !== undefined
            ? { tableNumber: patch.tableNo }
            : {}),
          ...(patch.dietaryNotes !== undefined
            ? { dietaryNotes: patch.dietaryNotes }
            : {}),
          ...(patch.checkedIn !== undefined
            ? { checkedInAt: patch.checkedIn ? new Date() : null }
            : {}),
        },
      });

      return {
        id: g.id,
        bookingId: g.bookingId,
        fullName: g.fullName,
        phone: g.phone,
        email: g.email,
        tableNo: g.tableNumber,
        dietaryNotes: g.dietaryNotes,
        rsvpStatus: mapRsvpFromDb(g.rsvpStatus),
        rsvpToken: g.rsvpToken,
        checkedIn: Boolean(g.checkedInAt),
        checkedInAt: g.checkedInAt ? g.checkedInAt.toISOString() : null,
        createdAt: g.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const guest = mem.guests.find((g) => g.id === guestId);
      if (!guest) return null;
      if (patch.rsvpStatus) guest.rsvpStatus = patch.rsvpStatus;
      if (patch.tableNo !== undefined) guest.tableNo = patch.tableNo;
      if (patch.dietaryNotes !== undefined) {
        guest.dietaryNotes = patch.dietaryNotes;
      }
      if (patch.checkedIn !== undefined) {
        guest.checkedIn = patch.checkedIn;
        guest.checkedInAt = patch.checkedIn ? new Date().toISOString() : null;
      }
      return guest;
    }
  );
}

export async function subscribeNewsletter(
  email: string,
  locale: "en" | "bn"
): Promise<{ subscriber: StoredNewsletterSub; token: string }> {
  const normalized = email.trim().toLowerCase();
  const token = crypto.randomBytes(20).toString("hex");

  return tryDb(
    async () => {
      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { email: normalized },
      });

      const sub = existing
        ? await prisma.newsletterSubscriber.update({
            where: { email: normalized },
            data: {
              locale,
              status:
                existing.status === "SUBSCRIBED"
                  ? "SUBSCRIBED"
                  : "PENDING_CONFIRM",
              verifyToken: existing.verifyToken || token,
            },
          })
        : await prisma.newsletterSubscriber.create({
            data: {
              email: normalized,
              locale,
              status: "PENDING_CONFIRM",
              verifyToken: token,
            },
          });

      const subscriber: StoredNewsletterSub = {
        id: sub.id,
        email: sub.email,
        locale: sub.locale === "bn" ? "bn" : "en",
        status: sub.status as StoredNewsletterSub["status"],
        verifyToken: sub.verifyToken,
        confirmedAt: sub.confirmedAt ? sub.confirmedAt.toISOString() : null,
        createdAt: sub.createdAt.toISOString(),
      };
      return { subscriber, token: subscriber.verifyToken };
    },
    () => {
      const mem = getMemory();
      const existing = mem.newsletterSubs.find(
        (s) => s.email.toLowerCase() === normalized
      );
      if (existing) {
        existing.locale = locale;
        return { subscriber: existing, token: existing.verifyToken };
      }
      const subscriber: StoredNewsletterSub = {
        id: makeId("nws"),
        email: normalized,
        locale,
        status: "PENDING_CONFIRM",
        verifyToken: token,
        confirmedAt: null,
        createdAt: new Date().toISOString(),
      };
      mem.newsletterSubs.unshift(subscriber);
      return { subscriber, token };
    }
  );
}

export async function confirmNewsletter(
  token: string
): Promise<StoredNewsletterSub | null> {
  const cleaned = token.trim();
  if (!cleaned) return null;

  return tryDb(
    async () => {
      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { verifyToken: cleaned },
      });
      if (!existing) return null;

      const updated = await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          status: "SUBSCRIBED",
          confirmedAt: new Date(),
        },
      });

      return {
        id: updated.id,
        email: updated.email,
        locale: updated.locale === "bn" ? "bn" : "en",
        status: updated.status as StoredNewsletterSub["status"],
        verifyToken: updated.verifyToken,
        confirmedAt: updated.confirmedAt
          ? updated.confirmedAt.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const existing = mem.newsletterSubs.find(
        (s) => s.verifyToken === cleaned
      );
      if (!existing) return null;
      existing.status = "SUBSCRIBED";
      existing.confirmedAt = new Date().toISOString();
      return existing;
    }
  );
}

export async function createVendorApplication(input: {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
  serviceAreas: string[];
  portfolioUrl?: string;
  notes?: string;
}): Promise<StoredVendorApplication> {
  return tryDb(
    async () => {
      const created = await prisma.vendorApplication.create({
        data: {
          businessName: input.businessName.trim(),
          contactPerson: input.contactName.trim(),
          phone: input.phone.trim(),
          email: input.email.trim().toLowerCase(),
          serviceCategory: input.category.trim(),
          coverageAreas: input.serviceAreas,
          portfolioUrl: input.portfolioUrl?.trim() || null,
          notes: input.notes?.trim() || null,
          status: "SUBMITTED",
        },
      });

      return {
        id: created.id,
        businessName: created.businessName,
        contactName: created.contactPerson,
        phone: created.phone,
        email: created.email,
        category: created.serviceCategory,
        serviceAreas: created.coverageAreas,
        portfolioUrl: created.portfolioUrl,
        notes: created.notes,
        status: created.status as StoredVendorApplication["status"],
        createdAt: created.createdAt.toISOString(),
      };
    },
    () => {
      const mem = getMemory();
      const record: StoredVendorApplication = {
        id: makeId("vnd"),
        businessName: input.businessName.trim(),
        contactName: input.contactName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim().toLowerCase(),
        category: input.category.trim(),
        serviceAreas: input.serviceAreas,
        portfolioUrl: input.portfolioUrl?.trim() || null,
        notes: input.notes?.trim() || null,
        status: "SUBMITTED",
        createdAt: new Date().toISOString(),
      };
      mem.vendorApplications.unshift(record);
      return record;
    }
  );
}

export async function listVendorApplications(): Promise<
  StoredVendorApplication[]
> {
  return tryDb(
    async () => {
      const rows = await prisma.vendorApplication.findMany({
        orderBy: { createdAt: "desc" },
      });
      return rows.map((v) => ({
        id: v.id,
        businessName: v.businessName,
        contactName: v.contactPerson,
        phone: v.phone,
        email: v.email,
        category: v.serviceCategory,
        serviceAreas: v.coverageAreas,
        portfolioUrl: v.portfolioUrl,
        notes: v.notes,
        status: v.status as StoredVendorApplication["status"],
        createdAt: v.createdAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      return [...mem.vendorApplications];
    }
  );
}
