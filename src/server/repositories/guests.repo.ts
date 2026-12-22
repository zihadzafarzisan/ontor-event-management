import type { RsvpStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import type { StoredGuest } from "./types";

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

export async function listGuests(bookingId: string): Promise<StoredGuest[]> {
  return tryDb(
    async () => {
      const rows = await prisma.guest.findMany({
        where: { bookingId },
        orderBy: { createdAt: "desc" },
      });
      return rows.map(mapGuestRow);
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

      return mapGuestRow(g);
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

      return mapGuestRow(g);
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
