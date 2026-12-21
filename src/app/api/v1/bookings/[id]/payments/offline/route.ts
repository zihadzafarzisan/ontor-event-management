import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { findBookingById, submitOfflinePayment } from "@/server/data/store";
import { fail, ok, validationFail } from "@/server/http/response";
import { offlinePaymentSchema } from "@/server/validators/schemas";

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
      "You do not have permission to submit payment for this booking.",
      403
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = offlinePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const payment = await submitOfflinePayment({
    bookingId: booking.id,
    amountBdt: parsed.data.amountBdt,
    method: parsed.data.method,
    referenceNote: parsed.data.referenceNote,
    submittedById: session.id,
  });

  return ok(payment, 201);
}
