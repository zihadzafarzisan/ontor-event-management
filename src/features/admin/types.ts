export type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";
export type AdminTab = "leads" | "builder" | "bookings" | "directory";
export type PricingUnit = "FIXED" | "PER_GUEST" | "PER_DAY";
export type DiscountType = "NONE" | "FLAT_BDT" | "PERCENT";
export type QuotePresetKey = "wedding" | "corporate" | "birthday";

export interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AdminEnquiry {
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

export interface AdminQuotation {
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

export interface AdminPayment {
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

export interface AdminBooking {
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

export interface AdminVenue {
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

export interface AdminVendorApp {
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

export interface QuoteLineDraft {
  uid: string;
  category: string;
  titleEn: string;
  titleBn: string;
  pricingUnit: PricingUnit;
  quantity: number;
  unitPriceBdt: number;
  isOptional: boolean;
}

export interface ComputedQuoteLine extends QuoteLineDraft {
  lineTotalBdt: number;
}

export interface QuoteCalculationResult {
  computedLines: ComputedQuoteLine[];
  subtotalBdt: number;
  discountBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  balanceDueBdt: number;
}

export interface QuotePresetConfig {
  items: QuoteLineDraft[];
  discountType: DiscountType;
  discountValue: number;
  serviceChargePercent: number;
  vatPercent: number;
  advancePercent: number;
}

export interface AdminToast {
  type: "success" | "error";
  text: string;
}

export interface PendingPaymentEntry {
  payment: AdminPayment;
  booking: AdminBooking;
}

export interface AdminKpiSummary {
  totalEnquiries: number;
  newLeads: number;
  activeQuotes: number;
  totalQuotations: number;
  confirmedBookings: number;
  totalBookings: number;
  pendingPaymentsCount: number;
  pendingPayBdt: number;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

export const QUOTE_CATEGORIES = [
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

export const ENQUIRY_STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "QUOTED",
  "CONVERTED",
  "CLOSED",
  "LOST",
] as const;
