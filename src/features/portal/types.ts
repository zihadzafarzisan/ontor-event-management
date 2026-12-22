export type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";
export type PortalTab = "enquiries" | "quotations" | "bookings" | "guests";
export type AuthMode = "login" | "register";
export type RsvpStatus = "INVITED" | "PENDING" | "ATTENDING" | "DECLINED" | "MAYBE";
export type PortalLocale = "en" | "bn";

export interface PortalUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  preferredLocale?: PortalLocale;
}

export interface PortalEnquiry {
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

export interface PortalQuotationItem {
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

export interface PortalQuotation {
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

export interface PortalPayment {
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

export interface PortalBooking {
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

export interface PortalGuest {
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

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

export interface PortalApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: ApiErrorPayload["error"];
}

export interface PortalToast {
  type: "success" | "error";
  text: string;
}
