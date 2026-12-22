import { z } from "zod";
import {
  normalizePaymentProvider,
  verifyWebhookSignature,
} from "@/server/payments/gateways";
import {
  OnlinePaymentError,
  settleOnlinePaymentWebhook,
} from "@/server/repositories/online-payments.repo";
import { fail, ok, validationFail } from "@/server/http/response";

const webhookBodySchema = z.object({
  transactionRef: z.string().trim().min(3, "transactionRef is required."),
  amountBdt: z.coerce
    .number()
    .finite("amountBdt must be a valid number.")
    .positive("amountBdt must be greater than 0."),
  status: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .pipe(z.enum(["SUCCESS", "FAILED"])),
  signature: z.string().trim().optional(),
  gatewayRef: z.string().trim().max(120).optional().nullable(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: rawProvider } = await context.params;
  const provider = normalizePaymentProvider(rawProvider);
  if (!provider) {
    return fail(
      "INVALID_PROVIDER",
      `Unsupported payment provider: ${rawProvider}`,
      400
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Webhook body must be valid JSON.", 400);
  }

  const parsed = webhookBodySchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const signature =
    parsed.data.signature ||
    req.headers.get("x-payment-signature") ||
    req.headers.get("x-webhook-signature") ||
    "";

  const isValidSignature = verifyWebhookSignature(
    provider,
    parsed.data.transactionRef,
    parsed.data.amountBdt,
    parsed.data.status,
    signature
  );

  if (!isValidSignature) {
    return fail(
      "INVALID_SIGNATURE",
      "Webhook HMAC signature verification failed.",
      401
    );
  }

  try {
    const settlement = await settleOnlinePaymentWebhook({
      provider,
      transactionRef: parsed.data.transactionRef,
      amountBdt: Math.round(parsed.data.amountBdt),
      status: parsed.data.status,
      gatewayRef: parsed.data.gatewayRef ?? null,
    });

    return ok(settlement, 200);
  } catch (err) {
    if (err instanceof OnlinePaymentError) {
      if (err.code === "PAYMENT_NOT_FOUND" || err.code === "BOOKING_NOT_FOUND") {
        return fail("PAYMENT_NOT_FOUND", err.message, 404);
      }
      if (err.code === "AMOUNT_MISMATCH") {
        return fail("AMOUNT_MISMATCH", err.message, 409);
      }
      if (err.code === "INVALID_AMOUNT") {
        return fail("INVALID_AMOUNT", err.message, 400);
      }
    }

    const message =
      err instanceof Error ? err.message : "Failed to settle online payment.";
    return fail("WEBHOOK_SETTLEMENT_ERROR", message, 500);
  }
}
