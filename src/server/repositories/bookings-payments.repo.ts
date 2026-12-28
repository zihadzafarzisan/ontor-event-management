import type {
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
} from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import type { StoredBooking, StoredPayment } from "./types";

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

      return rows.map(mapBookingRow);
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
      return mapBookingRow(b);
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

      return mapPaymentRow(created);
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

export type VerifyOfflinePaymentResult =
  | { payment: StoredPayment; booking: StoredBooking }
  | { error: "INVALID_PAYMENT_STATE"; currentStatus: string }
  | null;

export async function verifyOfflinePayment(
  paymentId: string,
  adminId: string,
  approve: boolean,
  note?: string
): Promise<VerifyOfflinePaymentResult> {
  return tryDb<VerifyOfflinePaymentResult>(
    async () => {
      const existing = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { booking: { include: { payments: true } } },
      });
      if (!existing) return null;
      if (existing.status !== "PENDING_VERIFICATION") {
        return {
          error: "INVALID_PAYMENT_STATE",
          currentStatus: existing.status,
        };
      }

      const now = new Date();
      const newStatus: PaymentStatus = approve ? "VERIFIED_OFFLINE" : "REJECTED";

      const result = await prisma.$transaction(async (tx) => {
        const claimed = await tx.payment.updateMany({
          where: { id: paymentId, status: "PENDING_VERIFICATION" },
          data: {
            status: newStatus,
            verifiedById: adminId,
            verifiedAt: now,
            adminNote: note?.trim() || null,
          },
        });
        if (claimed.count === 0) {
          return null;
        }

        const updatedPayment = await tx.payment.findUniqueOrThrow({
          where: { id: paymentId },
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

      if (!result) {
        return {
          error: "INVALID_PAYMENT_STATE",
          currentStatus: existing.status,
        };
      }

      return {
        payment: mapPaymentRow(result.updatedPayment),
        booking: mapBookingRow(result.updatedBooking),
      };
    },
    () => {
      const mem = getMemory();
      const payment = mem.payments.find((p) => p.id === paymentId);
      if (!payment) return null;
      if (payment.status !== "PENDING_VERIFICATION") {
        return {
          error: "INVALID_PAYMENT_STATE",
          currentStatus: payment.status,
        };
      }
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
