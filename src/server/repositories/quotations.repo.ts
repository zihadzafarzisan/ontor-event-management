import type { PricingUnit, QuotationStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import {
  getMemory,
  isUniqueConstraintError,
  makeId,
  pad4,
  randomCodeSuffix,
  tryDb,
} from "./memory-state";
import type {
  CreateQuotationInput,
  StoredBooking,
  StoredQuotation,
  StoredQuotationItem,
} from "./types";

function mapQuotationItems(
  items: Array<{
    id: string;
    quotationId: string;
    category: string;
    titleEn: string;
    titleBn: string | null;
    pricingUnit: PricingUnit;
    quantity: number;
    unitPriceBdt: number;
    lineTotalBdt: number;
    isOptional: boolean;
    sortOrder: number;
  }>
): StoredQuotationItem[] {
  return items.map((it) => ({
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
  }));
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

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const quoteNumber =
          attempt === 0
            ? `QT-${year}-${pad4(existingCount + 1)}`
            : `QT-${year}-${pad4(existingCount + 1 + attempt)}-${randomCodeSuffix(2)}`;

        try {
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
            items: mapQuotationItems(created.items),
            approvedAt: created.approvedAt
              ? created.approvedAt.toISOString()
              : null,
            createdAt: created.createdAt.toISOString(),
            updatedAt: created.updatedAt.toISOString(),
          };
        } catch (err) {
          if (isUniqueConstraintError(err) && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      throw new Error("QUOTATION_CODE_GENERATION_FAILED");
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
        items: mapQuotationItems(q.items),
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
        items: mapQuotationItems(q.items),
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
      const bookingCount = await prisma.booking.count();

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const bookingCode =
          attempt === 0
            ? `BK-${year}-${pad4(bookingCount + 1)}`
            : `BK-${year}-${pad4(bookingCount + 1 + attempt)}-${randomCodeSuffix(2)}`;
        const now = new Date();

        try {
          const { updatedQuote, booking, ownerId, enquiryRef } =
            await prisma.$transaction(async (tx) => {
              const existing = await tx.quotation.findUnique({
                where: { id: quotationId },
                include: {
                  items: { orderBy: { sortOrder: "asc" } },
                  enquiry: true,
                  booking: { select: { id: true } },
                },
              });
              if (!existing) {
                throw new Error("QUOTATION_NOT_FOUND");
              }
              if (existing.status === "APPROVED" || existing.booking) {
                throw new Error("QUOTATION_ALREADY_APPROVED");
              }
              if (
                existing.status === "EXPIRED" ||
                existing.status === "REJECTED"
              ) {
                throw new Error("QUOTATION_EXPIRED");
              }
              if (existing.validUntil.getTime() < now.getTime()) {
                throw new Error("QUOTATION_EXPIRED");
              }

              const claimed = await tx.quotation.updateMany({
                where: {
                  id: quotationId,
                  status: { notIn: ["APPROVED", "EXPIRED", "REJECTED"] },
                },
                data: { status: "APPROVED", approvedAt: now },
              });
              if (claimed.count !== 1) {
                throw new Error("QUOTATION_ALREADY_APPROVED");
              }

              const updatedQuote = await tx.quotation.findUniqueOrThrow({
                where: { id: quotationId },
                include: { items: { orderBy: { sortOrder: "asc" } } },
              });

              await tx.enquiry.update({
                where: { id: existing.enquiryId },
                data: { status: "CONVERTED" },
              });

              const resolvedOwnerId = existing.enquiry.userId ?? userId;
              const createdBooking = await tx.booking.create({
                data: {
                  bookingCode,
                  quotationId: existing.id,
                  userId: resolvedOwnerId,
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

              return {
                updatedQuote,
                booking: createdBooking,
                ownerId: resolvedOwnerId,
                enquiryRef: existing.enquiry.referenceCode,
              };
            });

          const storedQuote: StoredQuotation = {
            id: updatedQuote.id,
            quoteNumber: updatedQuote.quoteNumber,
            version: updatedQuote.version,
            enquiryId: updatedQuote.enquiryId,
            enquiryRef,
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
            items: mapQuotationItems(updatedQuote.items),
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
            enquiryId: updatedQuote.enquiryId,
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
        } catch (err) {
          if (isUniqueConstraintError(err)) {
            const target = (
              err as { meta?: { target?: string | string[] } } | null
            )?.meta?.target;
            const targetText = Array.isArray(target)
              ? target.join(",")
              : String(target ?? "");
            if (targetText.includes("quotation")) {
              throw new Error("QUOTATION_ALREADY_APPROVED");
            }
            if (attempt < 4) {
              continue;
            }
          }
          throw err;
        }
      }

      throw new Error("BOOKING_CODE_GENERATION_FAILED");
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
      if (quotation.status === "EXPIRED" || quotation.status === "REJECTED") {
        throw new Error("QUOTATION_EXPIRED");
      }
      if (quotation.validUntil) {
        const expiry = new Date(quotation.validUntil).getTime();
        if (Number.isFinite(expiry) && expiry < Date.now()) {
          throw new Error("QUOTATION_EXPIRED");
        }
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
