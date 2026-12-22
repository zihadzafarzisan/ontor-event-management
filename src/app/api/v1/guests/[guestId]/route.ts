import { z } from "zod";
import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import { updateGuest } from "@/server/repositories/guests.repo";
import { findGuestByIdWithBooking } from "@/server/repositories/rsvp.repo";

const patchGuestSchema = z
  .object({
    rsvpStatus: z
      .enum(["INVITED", "ATTENDING", "DECLINED", "MAYBE"])
      .optional(),
    tableNo: z.string().trim().max(40).nullable().optional(),
    dietaryNotes: z.string().trim().max(300).nullable().optional(),
    checkedIn: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.rsvpStatus !== undefined ||
      data.tableNo !== undefined ||
      data.dietaryNotes !== undefined ||
      data.checkedIn !== undefined,
    {
      message: "At least one updatable field must be provided.",
    }
  );

export async function PATCH(
  req: Request,
  context: { params: Promise<{ guestId: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { guestId } = await context.params;
  const record = await findGuestByIdWithBooking(guestId);
  if (!record) {
    return fail("NOT_FOUND", "Guest not found.", 404);
  }

  if (!canAccessResource(session, record.booking.userId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to update this guest.",
      403
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = patchGuestSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const patch: Parameters<typeof updateGuest>[1] = {};
  if (parsed.data.rsvpStatus !== undefined) {
    patch.rsvpStatus = parsed.data.rsvpStatus;
  }
  if (parsed.data.tableNo !== undefined) {
    patch.tableNo = parsed.data.tableNo ? parsed.data.tableNo : null;
  }
  if (parsed.data.dietaryNotes !== undefined) {
    patch.dietaryNotes = parsed.data.dietaryNotes
      ? parsed.data.dietaryNotes
      : null;
  }
  if (parsed.data.checkedIn !== undefined) {
    patch.checkedIn = parsed.data.checkedIn;
  }

  const updated = await updateGuest(guestId, patch);
  if (!updated) {
    return fail("NOT_FOUND", "Guest not found.", 404);
  }

  return ok(updated, 200);
}
