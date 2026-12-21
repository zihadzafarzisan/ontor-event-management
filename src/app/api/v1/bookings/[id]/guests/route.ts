import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { addGuest, findBookingById, listGuests } from "@/server/data/store";
import { fail, ok, validationFail } from "@/server/http/response";
import { addGuestSchema } from "@/server/validators/schemas";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { id } = await context.params;
  const booking = await findBookingById(id);
  if (!booking) {
    return fail("NOT_FOUND", "Booking not found.", 404);
  }

  if (!canAccessResource(session, booking.userId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to view guests for this booking.",
      403
    );
  }

  const guests = await listGuests(booking.id);
  const { searchParams } = new URL(req.url);
  const rsvpStatus = searchParams.get("rsvpStatus")?.trim();
  const q = searchParams.get("q")?.trim().toLowerCase();

  const summary = {
    total: guests.length,
    attending: guests.filter((g) => g.rsvpStatus === "ATTENDING").length,
    invited: guests.filter((g) => g.rsvpStatus === "INVITED").length,
    declined: guests.filter((g) => g.rsvpStatus === "DECLINED").length,
    maybe: guests.filter((g) => g.rsvpStatus === "MAYBE").length,
  };

  const filtered = guests.filter((g) => {
    if (rsvpStatus && rsvpStatus !== "ALL" && g.rsvpStatus !== rsvpStatus) {
      return false;
    }
    if (q) {
      const hay = `${g.fullName} ${g.email ?? ""} ${g.phone ?? ""} ${g.tableNo ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return ok(filtered, 200, {
    total: filtered.length,
    summary,
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { id } = await context.params;
  const booking = await findBookingById(id);
  if (!booking) {
    return fail("NOT_FOUND", "Booking not found.", 404);
  }

  if (!canAccessResource(session, booking.userId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to add guests to this booking.",
      403
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = addGuestSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const guest = await addGuest({
    bookingId: booking.id,
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    email: parsed.data.email,
    tableNo: parsed.data.tableNo ?? undefined,
    dietaryNotes: parsed.data.dietaryNotes ?? undefined,
    rsvpStatus: parsed.data.rsvpStatus,
  });

  return ok(guest, 201);
}
