import type { StoredBooking } from "@/server/repositories/types";

export const PAYMENT_PROVIDERS = ["SSLCOMMERZ", "BKASH", "NAGAD"] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export type OnlinePaymentStatus = "PENDING_ONLINE" | "PAID_ONLINE" | "FAILED";

export type WebhookPaymentStatus = "SUCCESS" | "FAILED";

export function isPaymentProvider(value: string): value is PaymentProvider {
  return (PAYMENT_PROVIDERS as readonly string[]).includes(value);
}

export interface InitiateOnlinePaymentInput {
  paymentId: string;
  bookingId: string;
  bookingCode: string;
  transactionRef: string;
  provider: PaymentProvider;
  amountBdt: number;
  customerName?: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  eventTitle?: string;
}

export interface CheckoutSessionResult {
  paymentId: string;
  transactionRef: string;
  provider: PaymentProvider;
  amountBdt: number;
  checkoutUrl: string;
  mode: "sandbox" | "live";
}

export interface OnlinePaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  eventTitle: string;
  userId: string;
  provider: PaymentProvider;
  method: PaymentProvider;
  transactionRef: string;
  amountBdt: number;
  status: OnlinePaymentStatus;
  referenceNote: string;
  gatewayRef: string | null;
  settledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookPayload {
  provider: PaymentProvider;
  transactionRef: string;
  amountBdt: number;
  status: WebhookPaymentStatus;
  signature: string;
  gatewayRef?: string | null;
}

export interface WebhookSettlementResult {
  alreadySettled: boolean;
  payment: OnlinePaymentRecord;
  booking: StoredBooking;
}

export interface SandboxPaymentSummary {
  payment: OnlinePaymentRecord;
  booking: {
    id: string;
    bookingCode: string;
    eventTitle: string;
    eventDate: string | null;
    venueName: string | null;
    totalAmountBdt: number;
    advanceRequiredBdt: number;
    totalPaidBdt: number;
    status: StoredBooking["status"];
  };
}
