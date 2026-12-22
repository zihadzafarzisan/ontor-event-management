import { z } from "zod";
import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { findBookingById } from "@/server/repositories/bookings-payments.repo";
import {
  createPendingOnlinePayment,
  OnlinePaymentError,
} from "@/server/repositories/online-payments.repo";
import { initiateGatewayCheckout } from "@/server/payments/gateways";
import { PAYMENT_PROVIDERS } from "@/server/payments/types";
import { fail, ok, validationFail } from "@/server/http/response";

const initiateOnlinePaymentSchema = z.object({
  provider: z.enum(PAYMENT_PROVIDERS),
  amountBdt: z.coerce
    .number()
    .finite("Amount must be a valid number.")
    .positive("Amount must be greater than 0 BDT.")
    .max(100_000_000, "Amount exceeds the maximum transaction limit."),
});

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
      "You do not have permission to initiate payment for this booking.",
      403
    );
  }

  if (booking.status === "CANCELLED" || booking.status === "REFUNDED") {
    return fail(
      "BOOKING_NOT_PAYABLE",
      "Online payments are not allowed for cancelled or refunded bookings.",
      409
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = initiateOnlinePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  try {
    const pendingPayment = await createPendingOnlinePayment({
      bookingId: booking.id,
      provider: parsed.data.provider,
      amountBdt: Math.round(parsed.data.amountBdt),
      userId: session.id,
    });

    const checkoutSession = await initiateGatewayCheckout({
      paymentId: pendingPayment.id,
      bookingId: booking.id,
      bookingCode: booking.bookingCode,
      transactionRef: pendingPayment.transactionRef,
      provider: parsed.data.provider,
      amountBdt: pendingPayment.amountBdt,
      customerName: session.fullName,
      customerEmail: session.email,
      eventTitle: booking.eventTitle,
    });

    return ok(checkoutSession, 201);
  } catch (err) {
    if (err instanceof OnlinePaymentError) {
      if (err.code === "BOOKING_NOT_FOUND") {
        return fail("NOT_FOUND", err.message, 404);
      }
      if (err.code === "INVALID_AMOUNT") {
        return fail("INVALID_AMOUNT", err.message, 422);
      }
    }
    const message =
      err instanceof Error
        ? err.message
        : "Failed to initiate online payment session.";
    return fail("GATEWAY_INIT_ERROR", message, 502);
  }
}
