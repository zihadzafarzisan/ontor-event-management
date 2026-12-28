import { z } from "zod";
import {
  getPaymentGateway,
  normalizePaymentProvider,
  verifySslCommerzIpn,
  verifyWebhookSignature,
} from "@/server/payments/gateways";
import type { WebhookPaymentStatus } from "@/server/payments/types";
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

const sslCommerzFormSchema = z.object({
  tran_id: z.string().trim().min(3).optional(),
  transactionRef: z.string().trim().min(3).optional(),
  val_id: z.string().trim().max(120).optional(),
  gatewayRef: z.string().trim().max(120).optional(),
  amount: z.coerce.number().finite().positive().optional(),
  amountBdt: z.coerce.number().finite().positive().optional(),
  status: z.string().trim().min(1, "status is required."),
  signature: z.string().trim().optional(),
});

function mapSslCommerzFormStatus(raw: string): WebhookPaymentStatus | null {
  const upper = raw.trim().toUpperCase();
  if (upper === "VALID" || upper === "VALIDATED" || upper === "SUCCESS") {
    return "SUCCESS";
  }
  if (
    upper === "FAILED" ||
    upper === "CANCELLED" ||
    upper === "UNATTEMPTED" ||
    upper === "EXPIRED"
  ) {
    return "FAILED";
  }
  return null;
}

async function parseFormFields(
  req: Request,
  contentType: string
): Promise<Record<string, string> | null> {
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const fields: Record<string, string> = {};
      formData.forEach((value, key) => {
        if (typeof value === "string") {
          fields[key] = value;
        }
      });
      return fields;
    }

    const rawText = await req.text();
    const params = new URLSearchParams(rawText);
    const fields: Record<string, string> = {};
    params.forEach((value, key) => {
      fields[key] = value;
    });
    return fields;
  } catch {
    return null;
  }
}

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

  const contentType = (req.headers.get("content-type") || "").toLowerCase();
  const isFormEncoded =
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data");

  let transactionRef: string;
  let amountBdt: number;
  let status: WebhookPaymentStatus;
  let gatewayRef: string | null = null;

  if (isFormEncoded) {
    if (provider !== "SSLCOMMERZ") {
      return fail("INVALID_JSON", "Webhook body must be valid JSON.", 400);
    }

    const fields = await parseFormFields(req, contentType);
    if (!fields) {
      return fail(
        "INVALID_FORM_DATA",
        "Webhook form body could not be parsed.",
        400
      );
    }

    const parsedForm = sslCommerzFormSchema.safeParse(fields);
    if (!parsedForm.success) {
      return validationFail(parsedForm.error);
    }

    const formRef = parsedForm.data.tran_id || parsedForm.data.transactionRef;
    const formAmount = parsedForm.data.amount ?? parsedForm.data.amountBdt;
    const mappedStatus = mapSslCommerzFormStatus(parsedForm.data.status);

    if (!formRef || !formAmount || !mappedStatus) {
      return fail(
        "VALIDATION_ERROR",
        "SSLCommerz IPN requires tran_id, positive amount, and a valid status.",
        400
      );
    }

    transactionRef = formRef;
    amountBdt = Math.round(formAmount);

    const sslGateway = getPaymentGateway("SSLCOMMERZ");
    if (sslGateway.isLiveConfigured()) {
      const valId = parsedForm.data.val_id?.trim() ?? "";
      if (!valId) {
        return fail(
          "INVALID_IPN_VALIDATION",
          "SSLCommerz IPN validation failed: missing val_id.",
          401
        );
      }

      const validation = await verifySslCommerzIpn({
        tranId: transactionRef,
        valId,
        amountBdt,
      });

      if (!validation.valid) {
        return fail(
          "INVALID_IPN_VALIDATION",
          "SSLCommerz IPN validation failed.",
          401
        );
      }

      status = "SUCCESS";
      gatewayRef = validation.gatewayRef;
    } else {
      const signature =
        parsedForm.data.signature ||
        req.headers.get("x-payment-signature") ||
        req.headers.get("x-webhook-signature") ||
        "";

      const isValidSignature = verifyWebhookSignature(
        provider,
        transactionRef,
        amountBdt,
        mappedStatus,
        signature
      );

      if (!isValidSignature) {
        return fail(
          "INVALID_SIGNATURE",
          "Webhook HMAC signature verification failed.",
          401
        );
      }

      status = mappedStatus;
      gatewayRef =
        parsedForm.data.val_id || parsedForm.data.gatewayRef || null;
    }
  } else {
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

    transactionRef = parsed.data.transactionRef;
    amountBdt = Math.round(parsed.data.amountBdt);
    status = parsed.data.status;
    gatewayRef = parsed.data.gatewayRef ?? null;
  }

  try {
    const settlement = await settleOnlinePaymentWebhook({
      provider,
      transactionRef,
      amountBdt,
      status,
      gatewayRef,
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
