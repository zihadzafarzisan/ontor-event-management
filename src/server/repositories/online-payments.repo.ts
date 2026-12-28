import type {
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
} from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import type {
  OnlinePaymentRecord,
  OnlinePaymentStatus,
  PaymentProvider,
  SandboxPaymentSummary,
  WebhookPaymentStatus,
  WebhookSettlementResult,
} from "@/server/payments/types";
import {
  getMemory,
  isUniqueConstraintError,
  makeId,
  pad4,
  randomCodeSuffix,
  tryDb,
} from "./memory-state";
import type { StoredBooking, StoredPayment } from "./types";

export type OnlinePaymentErrorCode =
  | "BOOKING_NOT_FOUND"
  | "INVALID_AMOUNT"
  | "PAYMENT_NOT_FOUND"
  | "AMOUNT_MISMATCH";

export class OnlinePaymentError extends Error {
  readonly code: OnlinePaymentErrorCode;

  constructor(code: OnlinePaymentErrorCode, message?: string) {
    super(message ? `${code}: ${message}` : code);
    this.name = "OnlinePaymentError";
    this.code = code;
  }
}

const globalForOnlinePayments = globalThis as unknown as {
  __ontorOnlinePayments?: Map<string, OnlinePaymentRecord>;
  __ontorOnlinePaymentSeq?: number;
};

function getOnlinePaymentsStore(): Map<string, OnlinePaymentRecord> {
  if (!globalForOnlinePayments.__ontorOnlinePayments) {
    globalForOnlinePayments.__ontorOnlinePayments = new Map<
      string,
      OnlinePaymentRecord
    >();
  }
  return globalForOnlinePayments.__ontorOnlinePayments;
}

function nextTransactionRef(): string {
  const store = getOnlinePaymentsStore();
  const year = new Date().getFullYear();
  let seq = globalForOnlinePayments.__ontorOnlinePaymentSeq ?? 0;

  while (true) {
    seq += 1;
    const candidate = `ONP-${year}-${pad4(seq)}`;
    if (!store.has(candidate)) {
      globalForOnlinePayments.__ontorOnlinePaymentSeq = seq;
      return candidate;
    }
  }
}

function mapDbStatusToOnlineStatus(status: PaymentStatus): OnlinePaymentStatus {
  if (status === "CAPTURED" || status === "VERIFIED_OFFLINE") {
    return "PAID_ONLINE";
  }
  if (status === "FAILED" || status === "REJECTED") {
    return "FAILED";
  }
  return "PENDING_ONLINE";
}

function mapPaymentRow(p: {
  id: string;
  bookingId: string;
  submittedById: string | null;
  verifiedById: string | null;
  amountBdt: number;
  paymentType: string;
  method: string;
  status: PaymentStatus;
  referenceNo: string;
  adminNote: string | null;
  verifiedAt: Date | null;
  createdAt: Date;
}): StoredPayment {
  return {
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
  };
}

function mapBookingRow(b: {
  id: string;
  bookingCode: string;
  quotationId: string | null;
  quotation?: { enquiryId: string } | null;
  userId: string;
  venueId: string | null;
  venueName: string | null;
  eventTitle: string;
  eventDate: Date | null;
  eventTimeSlot: string | null;
  confirmedGuests: number;
  totalAmountBdt: number;
  advanceRequiredBdt: number;
  totalPaidBdt: number;
  status: BookingStatus;
  payments: Array<{
    id: string;
    bookingId: string;
    submittedById: string | null;
    verifiedById: string | null;
    amountBdt: number;
    paymentType: string;
    method: string;
    status: PaymentStatus;
    referenceNo: string;
    adminNote: string | null;
    verifiedAt: Date | null;
    createdAt: Date;
  }>;
  confirmedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): StoredBooking {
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
    payments: b.payments.map(mapPaymentRow),
    confirmedAt: b.confirmedAt ? b.confirmedAt.toISOString() : null,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  };
}

function resolvePaymentType(
  booking: {
    totalAmountBdt: number;
    advanceRequiredBdt: number;
    totalPaidBdt: number;
  },
  amountBdt: number
): PaymentType {
  if (booking.totalPaidBdt < booking.advanceRequiredBdt) {
    return "ADVANCE";
  }
  if (booking.totalPaidBdt + amountBdt >= booking.totalAmountBdt) {
    return "FINAL_BALANCE";
  }
  return "INSTALLMENT";
}

type RepoOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; code: OnlinePaymentErrorCode; message: string };

export async function createPendingOnlinePayment(input: {
  bookingId: string;
  provider: PaymentProvider;
  amountBdt: number;
  userId?: string | null;
}): Promise<OnlinePaymentRecord> {
  const roundedAmount = Math.round(input.amountBdt);
  if (!Number.isFinite(input.amountBdt) || roundedAmount <= 0) {
    throw new OnlinePaymentError(
      "INVALID_AMOUNT",
      "Payment amount must be greater than 0 BDT."
    );
  }

  const outcome = await tryDb<RepoOutcome<OnlinePaymentRecord>>(
    async () => {
      const booking = await prisma.booking.findUnique({
        where: { id: input.bookingId },
      });
      if (!booking) {
        return {
          ok: false,
          code: "BOOKING_NOT_FOUND",
          message: "Booking not found.",
        };
      }

      const year = new Date().getFullYear();
      const existingCount = await prisma.payment.count();

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const transactionRef =
          attempt === 0
            ? `ONP-${year}-${pad4(existingCount + 1)}`
            : `ONP-${year}-${pad4(existingCount + 1 + attempt)}-${randomCodeSuffix(2)}`;

        try {
          const created = await prisma.payment.create({
            data: {
              bookingId: booking.id,
              submittedById: input.userId || booking.userId,
              amountBdt: roundedAmount,
              paymentType: resolvePaymentType(booking, roundedAmount),
              method: input.provider as PaymentMethod,
              status: "INITIATED",
              referenceNo: transactionRef,
              gatewayTxnId: transactionRef,
            },
          });

          const record: OnlinePaymentRecord = {
            id: created.id,
            bookingId: booking.id,
            bookingCode: booking.bookingCode,
            eventTitle: booking.eventTitle,
            userId: input.userId || booking.userId,
            provider: input.provider,
            method: input.provider,
            transactionRef,
            amountBdt: created.amountBdt,
            status: "PENDING_ONLINE",
            referenceNote: transactionRef,
            gatewayRef: null,
            settledAt: null,
            createdAt: created.createdAt.toISOString(),
            updatedAt: created.updatedAt.toISOString(),
          };

          getOnlinePaymentsStore().set(transactionRef, record);
          return { ok: true, value: { ...record } };
        } catch (err) {
          if (isUniqueConstraintError(err) && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      throw new Error("PAYMENT_REF_GENERATION_FAILED");
    },
    () => {
      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === input.bookingId);
      if (!booking) {
        return {
          ok: false,
          code: "BOOKING_NOT_FOUND",
          message: "Booking not found.",
        };
      }

      const now = new Date().toISOString();
      const paymentId = makeId("pay");
      const transactionRef = nextTransactionRef();
      const paymentType = resolvePaymentType(booking, roundedAmount);

      const storedPayment: StoredPayment = {
        id: paymentId,
        bookingId: booking.id,
        submittedById: input.userId || booking.userId,
        verifiedById: null,
        amountBdt: roundedAmount,
        paymentType,
        method: input.provider,
        status: "INITIATED",
        referenceNote: transactionRef,
        adminNote: null,
        verifiedAt: null,
        createdAt: now,
      };

      mem.payments.unshift(storedPayment);
      booking.payments = mem.payments.filter((p) => p.bookingId === booking.id);
      booking.updatedAt = now;

      const record: OnlinePaymentRecord = {
        id: paymentId,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        eventTitle: booking.eventTitle,
        userId: input.userId || booking.userId,
        provider: input.provider,
        method: input.provider,
        transactionRef,
        amountBdt: roundedAmount,
        status: "PENDING_ONLINE",
        referenceNote: transactionRef,
        gatewayRef: null,
        settledAt: null,
        createdAt: now,
        updatedAt: now,
      };

      getOnlinePaymentsStore().set(transactionRef, record);
      return { ok: true, value: { ...record } };
    }
  );

  if (!outcome.ok) {
    throw new OnlinePaymentError(outcome.code, outcome.message);
  }

  return outcome.value;
}

export async function settleOnlinePaymentWebhook(input: {
  provider: PaymentProvider;
  transactionRef: string;
  amountBdt: number;
  status: WebhookPaymentStatus;
  gatewayRef?: string | null;
}): Promise<WebhookSettlementResult> {
  const roundedAmount = Math.round(input.amountBdt);
  if (!Number.isFinite(input.amountBdt) || roundedAmount <= 0) {
    throw new OnlinePaymentError(
      "INVALID_AMOUNT",
      "Webhook amount must be greater than 0 BDT."
    );
  }

  const normalizedRef = input.transactionRef.trim();
  const normalizedStatus: WebhookPaymentStatus =
    input.status === "SUCCESS" ? "SUCCESS" : "FAILED";

  const outcome = await tryDb<RepoOutcome<WebhookSettlementResult>>(
    async () => {
      const existing = await prisma.payment.findFirst({
        where: {
          OR: [
            { gatewayTxnId: normalizedRef },
            { referenceNo: normalizedRef },
          ],
          method: input.provider as PaymentMethod,
        },
        include: {
          booking: {
            include: {
              payments: { orderBy: { createdAt: "desc" } },
              quotation: { select: { enquiryId: true } },
            },
          },
        },
      });

      if (!existing) {
        return {
          ok: false,
          code: "PAYMENT_NOT_FOUND",
          message: `No online payment found for reference ${normalizedRef}.`,
        };
      }

      if (existing.amountBdt !== roundedAmount) {
        return {
          ok: false,
          code: "AMOUNT_MISMATCH",
          message: `Expected ${existing.amountBdt} BDT but received ${roundedAmount} BDT.`,
        };
      }

      const cached = getOnlinePaymentsStore().get(normalizedRef);

      if (existing.status === "CAPTURED") {
        const settledRecord: OnlinePaymentRecord = {
          id: existing.id,
          bookingId: existing.bookingId,
          bookingCode: existing.booking.bookingCode,
          eventTitle: existing.booking.eventTitle,
          userId: existing.submittedById || existing.booking.userId,
          provider: input.provider,
          method: input.provider,
          transactionRef: normalizedRef,
          amountBdt: existing.amountBdt,
          status: "PAID_ONLINE",
          referenceNote: existing.referenceNo,
          gatewayRef: cached?.gatewayRef ?? input.gatewayRef ?? null,
          settledAt: existing.verifiedAt
            ? existing.verifiedAt.toISOString()
            : existing.updatedAt.toISOString(),
          createdAt: existing.createdAt.toISOString(),
          updatedAt: existing.updatedAt.toISOString(),
        };
        getOnlinePaymentsStore().set(normalizedRef, settledRecord);

        return {
          ok: true,
          value: {
            alreadySettled: true,
            payment: { ...settledRecord },
            booking: mapBookingRow(existing.booking),
          },
        };
      }

      if (existing.status === "FAILED" && normalizedStatus === "FAILED") {
        const failedRecord: OnlinePaymentRecord = {
          id: existing.id,
          bookingId: existing.bookingId,
          bookingCode: existing.booking.bookingCode,
          eventTitle: existing.booking.eventTitle,
          userId: existing.submittedById || existing.booking.userId,
          provider: input.provider,
          method: input.provider,
          transactionRef: normalizedRef,
          amountBdt: existing.amountBdt,
          status: "FAILED",
          referenceNote: existing.referenceNo,
          gatewayRef: cached?.gatewayRef ?? input.gatewayRef ?? null,
          settledAt: null,
          createdAt: existing.createdAt.toISOString(),
          updatedAt: existing.updatedAt.toISOString(),
        };
        getOnlinePaymentsStore().set(normalizedRef, failedRecord);

        return {
          ok: true,
          value: {
            alreadySettled: true,
            payment: { ...failedRecord },
            booking: mapBookingRow(existing.booking),
          },
        };
      }

      const now = new Date();
      const nextDbStatus: PaymentStatus =
        normalizedStatus === "SUCCESS" ? "CAPTURED" : "FAILED";
      const noteText = input.gatewayRef?.trim()
        ? `${input.provider} gateway ref: ${input.gatewayRef.trim()}`
        : `${input.provider} online webhook (${normalizedStatus})`;

      const txResult = await prisma.$transaction(async (tx) => {
        const updatedPayment = await tx.payment.update({
          where: { id: existing.id },
          data: {
            status: nextDbStatus,
            verifiedAt: normalizedStatus === "SUCCESS" ? now : null,
            adminNote: noteText,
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
          normalizedStatus === "SUCCESS" &&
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

      const onlineRecord: OnlinePaymentRecord = {
        id: txResult.updatedPayment.id,
        bookingId: txResult.updatedBooking.id,
        bookingCode: txResult.updatedBooking.bookingCode,
        eventTitle: txResult.updatedBooking.eventTitle,
        userId:
          txResult.updatedPayment.submittedById ||
          txResult.updatedBooking.userId,
        provider: input.provider,
        method: input.provider,
        transactionRef: normalizedRef,
        amountBdt: txResult.updatedPayment.amountBdt,
        status: mapDbStatusToOnlineStatus(txResult.updatedPayment.status),
        referenceNote: txResult.updatedPayment.referenceNo,
        gatewayRef: input.gatewayRef?.trim() || null,
        settledAt:
          normalizedStatus === "SUCCESS" ? now.toISOString() : null,
        createdAt: txResult.updatedPayment.createdAt.toISOString(),
        updatedAt: now.toISOString(),
      };

      getOnlinePaymentsStore().set(normalizedRef, onlineRecord);

      return {
        ok: true,
        value: {
          alreadySettled: false,
          payment: { ...onlineRecord },
          booking: mapBookingRow(txResult.updatedBooking),
        },
      };
    },
    () => {
      const store = getOnlinePaymentsStore();
      const record = store.get(normalizedRef);

      if (!record || record.provider !== input.provider) {
        return {
          ok: false,
          code: "PAYMENT_NOT_FOUND",
          message: `No online payment found for reference ${normalizedRef}.`,
        };
      }

      if (record.amountBdt !== roundedAmount) {
        return {
          ok: false,
          code: "AMOUNT_MISMATCH",
          message: `Expected ${record.amountBdt} BDT but received ${roundedAmount} BDT.`,
        };
      }

      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === record.bookingId);
      if (!booking) {
        return {
          ok: false,
          code: "BOOKING_NOT_FOUND",
          message: "Booking not found.",
        };
      }

      const bookingPayments = mem.payments.filter(
        (p) => p.bookingId === booking.id
      );

      if (record.status === "PAID_ONLINE") {
        return {
          ok: true,
          value: {
            alreadySettled: true,
            payment: { ...record },
            booking: { ...booking, payments: bookingPayments },
          },
        };
      }

      if (record.status === "FAILED" && normalizedStatus === "FAILED") {
        return {
          ok: true,
          value: {
            alreadySettled: true,
            payment: { ...record },
            booking: { ...booking, payments: bookingPayments },
          },
        };
      }

      const now = new Date().toISOString();
      const nextOnlineStatus: OnlinePaymentStatus =
        normalizedStatus === "SUCCESS" ? "PAID_ONLINE" : "FAILED";
      const nextStoredStatus: StoredPayment["status"] =
        normalizedStatus === "SUCCESS" ? "CAPTURED" : "FAILED";

      record.status = nextOnlineStatus;
      record.gatewayRef = input.gatewayRef?.trim() || record.gatewayRef;
      record.settledAt = normalizedStatus === "SUCCESS" ? now : null;
      record.updatedAt = now;
      store.set(normalizedRef, record);

      const memPayment = mem.payments.find(
        (p) => p.id === record.id || p.referenceNote === normalizedRef
      );
      if (memPayment) {
        memPayment.status = nextStoredStatus;
        memPayment.verifiedAt = normalizedStatus === "SUCCESS" ? now : null;
        memPayment.adminNote = input.gatewayRef?.trim()
          ? `${input.provider} gateway ref: ${input.gatewayRef.trim()}`
          : `${input.provider} online webhook (${normalizedStatus})`;
      }

      const updatedPayments = mem.payments.filter(
        (p) => p.bookingId === booking.id
      );

      if (normalizedStatus === "SUCCESS") {
        booking.totalPaidBdt = updatedPayments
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
      }

      booking.updatedAt = now;
      booking.payments = updatedPayments;

      return {
        ok: true,
        value: {
          alreadySettled: false,
          payment: { ...record },
          booking: { ...booking, payments: updatedPayments },
        },
      };
    }
  );

  if (!outcome.ok) {
    throw new OnlinePaymentError(outcome.code, outcome.message);
  }

  return outcome.value;
}

export async function getSandboxPaymentByRef(
  transactionRef: string
): Promise<SandboxPaymentSummary | null> {
  const normalizedRef = transactionRef.trim();
  if (!normalizedRef) return null;

  return tryDb(
    async () => {
      const existing = await prisma.payment.findFirst({
        where: {
          OR: [
            { gatewayTxnId: normalizedRef },
            { referenceNo: normalizedRef },
          ],
        },
        include: { booking: true },
      });

      if (!existing) return null;

      const provider = existing.method as PaymentProvider;
      const cached = getOnlinePaymentsStore().get(normalizedRef);

      const payment: OnlinePaymentRecord = {
        id: existing.id,
        bookingId: existing.bookingId,
        bookingCode: existing.booking.bookingCode,
        eventTitle: existing.booking.eventTitle,
        userId: existing.submittedById || existing.booking.userId,
        provider,
        method: provider,
        transactionRef: normalizedRef,
        amountBdt: existing.amountBdt,
        status: mapDbStatusToOnlineStatus(existing.status),
        referenceNote: existing.referenceNo,
        gatewayRef: cached?.gatewayRef ?? null,
        settledAt: existing.verifiedAt ? existing.verifiedAt.toISOString() : null,
        createdAt: existing.createdAt.toISOString(),
        updatedAt: existing.updatedAt.toISOString(),
      };

      return {
        payment,
        booking: {
          id: existing.booking.id,
          bookingCode: existing.booking.bookingCode,
          eventTitle: existing.booking.eventTitle,
          eventDate: existing.booking.eventDate
            ? existing.booking.eventDate.toISOString().slice(0, 10)
            : null,
          venueName: existing.booking.venueName,
          totalAmountBdt: existing.booking.totalAmountBdt,
          advanceRequiredBdt: existing.booking.advanceRequiredBdt,
          totalPaidBdt: existing.booking.totalPaidBdt,
          status: existing.booking.status as StoredBooking["status"],
        },
      };
    },
    () => {
      const record = getOnlinePaymentsStore().get(normalizedRef);
      if (!record) return null;

      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === record.bookingId);
      if (!booking) return null;

      return {
        payment: { ...record },
        booking: {
          id: booking.id,
          bookingCode: booking.bookingCode,
          eventTitle: booking.eventTitle,
          eventDate: booking.eventDate ?? null,
          venueName: booking.venueName ?? null,
          totalAmountBdt: booking.totalAmountBdt,
          advanceRequiredBdt: booking.advanceRequiredBdt,
          totalPaidBdt: booking.totalPaidBdt,
          status: booking.status,
        },
      };
    }
  );
}
