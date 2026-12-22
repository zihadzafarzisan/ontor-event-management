import type { VenueRecord } from "@/data/venues-catalog";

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
