import { z } from "zod";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import {
  findGuestByRsvpToken,
  submitPublicRsvp,
} from "@/server/repositories/rsvp.repo";

const publicRsvpSchema = z.object({
  rsvpStatus: z.enum(["ATTENDING", "DECLINED", "MAYBE"]),
  dietaryNotes: z.string().trim().max(300).optional().nullable(),
});

export async function GET(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`public-rsvp-get:${ip}`, 120, 60_000);
  if (!limit.allowed) {
    return rateLimitFail(limit.retryAfterSec);
  }

  const { token } = await context.params;
  if (!token || token.trim().length < 4 || token.length > 160) {
    return fail("NOT_FOUND", "RSVP invitation not found.", 404);
  }

  const lookup = await findGuestByRsvpToken(token);
  if (!lookup) {
    return fail("NOT_FOUND", "RSVP invitation not found.", 404);
  }

  return ok(
    {
      guest: {
        id: lookup.guest.id,
        fullName: lookup.guest.fullName,
        tableNo: lookup.guest.tableNo ?? null,
        dietaryNotes: lookup.guest.dietaryNotes ?? null,
        rsvpStatus: lookup.guest.rsvpStatus,
        checkedIn: lookup.guest.checkedIn,
        rsvpToken: lookup.guest.rsvpToken,
      },
      bookingCode: lookup.bookingCode,
      eventTitle: lookup.eventTitle ?? null,
      venueName: lookup.venueName ?? null,
      eventDate: lookup.eventDate ?? null,
      eventTimeSlot: lookup.eventTimeSlot ?? null,
      confirmedGuests: lookup.confirmedGuests,
    },
    200
  );
}

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`public-rsvp-post:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitFail(limit.retryAfterSec);
  }

  const { token } = await context.params;
  if (!token || token.trim().length < 4 || token.length > 160) {
    return fail("NOT_FOUND", "RSVP invitation not found.", 404);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = publicRsvpSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const updated = await submitPublicRsvp(token, {
    rsvpStatus: parsed.data.rsvpStatus,
    ...(parsed.data.dietaryNotes !== undefined
      ? { dietaryNotes: parsed.data.dietaryNotes ?? "" }
      : {}),
  });

  if (!updated) {
    return fail("NOT_FOUND", "RSVP invitation not found.", 404);
  }

  return ok(updated, 200);
}
