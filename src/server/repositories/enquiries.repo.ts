import type { EnquiryStatus, VenueMode } from "@prisma/client";
import { CURATED_VENUES } from "@/data/venues-catalog";
import { OCCASIONS } from "@/data/site";
import { prisma } from "@/server/db/prisma";
import {
  getMemory,
  isUniqueConstraintError,
  makeId,
  pad4,
  randomCodeSuffix,
  tryDb,
} from "./memory-state";
import type { CreateEnquiryInput, StoredEnquiry } from "./types";

function mapEnquiryRow(
  e: {
    id: string;
    referenceCode: string;
    userId: string | null;
    assignedToId: string | null;
    occasionSlug: string | null;
    eventType: string | null;
    contactName: string;
    contactPhone: string;
    contactEmail: string | null;
    eventDate: Date | null;
    expectedGuests: number;
    budgetBdt: number | null;
    venueMode: VenueMode;
    preferredArea: string | null;
    preferredVenueId: string | null;
    preferredVenueName: string | null;
    customVenueNote: string | null;
    needsTransport: boolean;
    needsAccommodation: boolean;
    message: string | null;
    internalNotes: string | null;
    locale: string;
    status: EnquiryStatus;
    createdAt: Date;
    updatedAt: Date;
  },
  fallbackEventType = "Custom Event"
): StoredEnquiry {
  return {
    id: e.id,
    referenceCode: e.referenceCode,
    userId: e.userId,
    assignedToId: e.assignedToId,
    occasionSlug: e.occasionSlug,
    eventType: e.eventType ?? fallbackEventType,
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
      const baseCount = await prisma.enquiry.count();

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const referenceCode =
          attempt === 0
            ? `OEM-${year}-${pad4(baseCount + 1)}`
            : `OEM-${year}-${pad4(baseCount + 1 + attempt)}-${randomCodeSuffix(2)}`;

        try {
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
              preferredArea:
                input.preferredArea?.trim() || venueMatch?.area || null,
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

          return mapEnquiryRow(created, resolvedEventType);
        } catch (err) {
          if (isUniqueConstraintError(err) && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      throw new Error("ENQUIRY_CODE_GENERATION_FAILED");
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

      return rows.map((e) => mapEnquiryRow(e));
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
      return mapEnquiryRow(e);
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
      return mapEnquiryRow(e);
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
