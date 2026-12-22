import crypto from "node:crypto";
import type {
  BookingStatus,
  PaymentStatus,
  RsvpStatus,
} from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import type { ParsedGuestRow } from "@/server/guests/csv-parser";
import { getMemory, makeId, tryDb } from "./memory-state";
import type { StoredBooking, StoredGuest, StoredPayment } from "./types";

function generateRsvpToken(): string {
  return `rsvp_${crypto.randomBytes(12).toString("hex")}`;
}

function mapRsvpFromDb(status: RsvpStatus): StoredGuest["rsvpStatus"] {
  if (status === "PENDING") return "INVITED";
  return status;
}

function mapGuestRow(g: {
  id: string;
  bookingId: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  tableNumber: string | null;
  dietaryNotes: string | null;
  rsvpStatus: RsvpStatus;
  rsvpToken: string;
  checkedInAt: Date | null;
  createdAt: Date;
}): StoredGuest {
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

export async function bulkImportGuests(
  bookingId: string,
  rows: ParsedGuestRow[]
): Promise<{ importedCount: number; guests: StoredGuest[] }> {
  if (rows.length === 0) {
    return { importedCount: 0, guests: [] };
  }

  return tryDb(
    async () => {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: { id: true },
      });
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const prepared = rows.map((row) => ({
        bookingId,
        fullName: row.fullName.trim(),
        phone: row.phone?.trim() || null,
        email: row.email?.trim().toLowerCase() || null,
        whatsappNumber: row.whatsapp?.trim() || row.phone?.trim() || null,
        tableNumber: row.tableNo?.trim() || null,
        dietaryNotes: row.dietaryNotes?.trim() || null,
        rsvpStatus: (row.rsvpStatus ?? "INVITED") as RsvpStatus,
        rsvpToken: generateRsvpToken(),
      }));

      const tokens = prepared.map((item) => item.rsvpToken);
      const batchSize = 500;

      await prisma.$transaction(async (tx) => {
        for (let i = 0; i < prepared.length; i += batchSize) {
          const chunk = prepared.slice(i, i + batchSize);
          await tx.guest.createMany({ data: chunk });
        }
      });

      const inserted = await prisma.guest.findMany({
        where: {
          bookingId,
          rsvpToken: { in: tokens },
        },
        orderBy: { createdAt: "desc" },
      });

      const byToken = new Map(inserted.map((g) => [g.rsvpToken, mapGuestRow(g)]));
      const orderedGuests: StoredGuest[] = [];
      for (const token of tokens) {
        const mapped = byToken.get(token);
        if (mapped) orderedGuests.push(mapped);
      }

      return {
        importedCount: orderedGuests.length,
        guests: orderedGuests,
      };
    },
    () => {
      const mem = getMemory();
      const booking = mem.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      const now = new Date().toISOString();
      const created: StoredGuest[] = rows.map((row) => ({
        id: makeId("gst"),
        bookingId,
        fullName: row.fullName.trim(),
        phone: row.phone?.trim() || row.whatsapp?.trim() || null,
        email: row.email?.trim().toLowerCase() || null,
        tableNo: row.tableNo?.trim() || null,
        dietaryNotes: row.dietaryNotes?.trim() || null,
        rsvpStatus: row.rsvpStatus ?? "INVITED",
        rsvpToken: generateRsvpToken(),
        checkedIn: false,
        checkedInAt: null,
        createdAt: now,
      }));

      mem.guests.unshift(...created);

      return {
        importedCount: created.length,
        guests: created,
      };
    }
  );
}

export async function findGuestByIdWithBooking(
  guestId: string
): Promise<{ guest: StoredGuest; booking: StoredBooking } | null> {
  return tryDb(
    async () => {
      const record = await prisma.guest.findUnique({
        where: { id: guestId },
        include: {
          booking: {
            include: {
              payments: { orderBy: { createdAt: "desc" } },
              quotation: { select: { enquiryId: true } },
            },
          },
        },
      });

      if (!record || !record.booking) return null;

      return {
        guest: mapGuestRow(record),
        booking: mapBookingRow(record.booking),
      };
    },
    () => {
      const mem = getMemory();
      const guest = mem.guests.find((g) => g.id === guestId);
      if (!guest) return null;

      const booking = mem.bookings.find((b) => b.id === guest.bookingId);
      if (!booking) return null;

      return {
        guest: { ...guest },
        booking: {
          ...booking,
          payments: mem.payments.filter((p) => p.bookingId === booking.id),
        },
      };
    }
  );
}

export interface PublicRsvpGuestLookup {
  guest: StoredGuest;
  bookingCode: string;
  eventDate?: string | null;
  confirmedGuests: number;
  eventTitle?: string | null;
  venueName?: string | null;
  eventTimeSlot?: string | null;
}

export async function findGuestByRsvpToken(
  token: string
): Promise<PublicRsvpGuestLookup | null> {
  const cleanToken = token.trim();
  if (!cleanToken) return null;

  return tryDb(
    async () => {
      const record = await prisma.guest.findUnique({
        where: { rsvpToken: cleanToken },
        include: {
          booking: {
            select: {
              bookingCode: true,
              eventTitle: true,
              venueName: true,
              eventDate: true,
              eventTimeSlot: true,
              confirmedGuests: true,
            },
          },
        },
      });

      if (!record || !record.booking) return null;

      return {
        guest: mapGuestRow(record),
        bookingCode: record.booking.bookingCode,
        eventDate: record.booking.eventDate
          ? record.booking.eventDate.toISOString().slice(0, 10)
          : null,
        confirmedGuests: record.booking.confirmedGuests,
        eventTitle: record.booking.eventTitle,
        venueName: record.booking.venueName,
        eventTimeSlot: record.booking.eventTimeSlot,
      };
    },
    () => {
      const mem = getMemory();
      const guest = mem.guests.find((g) => g.rsvpToken === cleanToken);
      if (!guest) return null;

      const booking = mem.bookings.find((b) => b.id === guest.bookingId);
      if (!booking) return null;

      return {
        guest: { ...guest },
        bookingCode: booking.bookingCode,
        eventDate: booking.eventDate ?? null,
        confirmedGuests: booking.confirmedGuests,
        eventTitle: booking.eventTitle,
        venueName: booking.venueName ?? null,
        eventTimeSlot: booking.eventTimeSlot ?? null,
      };
    }
  );
}

export async function submitPublicRsvp(
  token: string,
  input: {
    rsvpStatus: "ATTENDING" | "DECLINED" | "MAYBE";
    dietaryNotes?: string;
  }
): Promise<StoredGuest | null> {
  const cleanToken = token.trim();
  if (!cleanToken) return null;

  return tryDb(
    async () => {
      const existing = await prisma.guest.findUnique({
        where: { rsvpToken: cleanToken },
        select: { id: true },
      });
      if (!existing) return null;

      const updated = await prisma.guest.update({
        where: { id: existing.id },
        data: {
          rsvpStatus: input.rsvpStatus as RsvpStatus,
          ...(input.dietaryNotes !== undefined
            ? { dietaryNotes: input.dietaryNotes.trim() || null }
            : {}),
        },
      });

      return mapGuestRow(updated);
    },
    () => {
      const mem = getMemory();
      const guest = mem.guests.find((g) => g.rsvpToken === cleanToken);
      if (!guest) return null;

      guest.rsvpStatus = input.rsvpStatus;
      if (input.dietaryNotes !== undefined) {
        guest.dietaryNotes = input.dietaryNotes.trim() || null;
      }

      return { ...guest };
    }
  );
}
