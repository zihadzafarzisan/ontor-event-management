import crypto from "node:crypto";
import type {
  CheckoutSessionResult,
  InitiateOnlinePaymentInput,
  PaymentProvider,
} from "./types";
import { isPaymentProvider } from "./types";

const DEFAULT_SANDBOX_WEBHOOK_SECRET = "ontor-sandbox-webhook-secret";

export interface PaymentGateway {
  readonly provider: PaymentProvider;
  readonly displayName: string;
  isLiveConfigured(): boolean;
  initiateCheckout(
    input: InitiateOnlinePaymentInput
  ): Promise<CheckoutSessionResult>;
}

function getWebhookSecret(): string {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 16) {
      throw new Error(
        "PAYMENT_WEBHOOK_SECRET must be configured with at least 16 characters in production."
      );
    }
    return secret;
  }
  return secret || DEFAULT_SANDBOX_WEBHOOK_SECRET;
}

function getSiteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

export function normalizePaymentProvider(
  value: string
): PaymentProvider | null {
  const normalized = value.trim().toUpperCase().replace(/[\s-]+/g, "_");
  return isPaymentProvider(normalized) ? normalized : null;
}

export function computeWebhookSignature(
  provider: PaymentProvider,
  transactionRef: string,
  amountBdt: number,
  status: string
): string {
  const canonicalPayload = [
    provider.trim().toUpperCase(),
    transactionRef.trim(),
    String(Math.round(amountBdt)),
    status.trim().toUpperCase(),
  ].join("|");

  return crypto
    .createHmac("sha256", getWebhookSecret())
    .update(canonicalPayload, "utf8")
    .digest("hex");
}

export function verifyWebhookSignature(
  provider: PaymentProvider,
  transactionRef: string,
  amountBdt: number,
  status: string,
  signature: string
): boolean {
  const cleaned = signature.trim();
  if (!cleaned || !/^[0-9a-f]+$/i.test(cleaned)) {
    return false;
  }

  const expected = computeWebhookSignature(
    provider,
    transactionRef,
    amountBdt,
    status
  );

  const actualBuf = Buffer.from(cleaned, "hex");
  const expectedBuf = Buffer.from(expected, "hex");
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function buildSandboxSession(
  input: InitiateOnlinePaymentInput
): CheckoutSessionResult {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_PAYMENT_SANDBOX !== "true"
  ) {
    throw new Error(
      `SANDBOX_DISABLED: ${input.provider} live credentials are not configured and sandbox checkout is disabled in production.`
    );
  }

  const amountBdt = Math.round(input.amountBdt);
  const sig = computeWebhookSignature(
    input.provider,
    input.transactionRef,
    amountBdt,
    "SUCCESS"
  );

  const params = new URLSearchParams({
    provider: input.provider,
    amount: String(amountBdt),
    booking: input.bookingCode,
    sig,
  });

  const checkoutUrl = `/pay/sandbox/${encodeURIComponent(
    input.transactionRef
  )}?${params.toString()}`;

  return {
    paymentId: input.paymentId,
    transactionRef: input.transactionRef,
    provider: input.provider,
    amountBdt,
    checkoutUrl,
    mode: "sandbox",
  };
}

class SslCommerzGateway implements PaymentGateway {
  readonly provider: PaymentProvider = "SSLCOMMERZ";
  readonly displayName = "SSLCommerz";

  isLiveConfigured(): boolean {
    return Boolean(
      process.env.SSLCOMMERZ_STORE_ID?.trim() &&
        process.env.SSLCOMMERZ_STORE_PASSWD?.trim()
    );
  }

  async initiateCheckout(
    input: InitiateOnlinePaymentInput
  ): Promise<CheckoutSessionResult> {
    if (!this.isLiveConfigured()) {
      return buildSandboxSession(input);
    }

    const storeId = process.env.SSLCOMMERZ_STORE_ID!.trim();
    const storePasswd = process.env.SSLCOMMERZ_STORE_PASSWD!.trim();
    const useGatewaySandbox = process.env.SSLCOMMERZ_SANDBOX === "true";
    const endpoint = useGatewaySandbox
      ? "https://sandbox.sslcommerz.com/gwprocess/v4/api.php"
      : "https://securepay.sslcommerz.com/gwprocess/v4/api.php";

    const origin = getSiteOrigin();
    const amountBdt = Math.round(input.amountBdt);

    const form = new URLSearchParams({
      store_id: storeId,
      store_passwd: storePasswd,
      total_amount: String(amountBdt),
      currency: "BDT",
      tran_id: input.transactionRef,
      success_url: `${origin}/my?payment=confirmed&tx=${encodeURIComponent(input.transactionRef)}`,
      fail_url: `${origin}/my?payment=failed&tx=${encodeURIComponent(input.transactionRef)}`,
      cancel_url: `${origin}/my?payment=cancelled&tx=${encodeURIComponent(input.transactionRef)}`,
      ipn_url: `${origin}/api/v1/webhooks/payments/sslcommerz`,
      cus_name: input.customerName || "Ontor Event Client",
      cus_email: input.customerEmail || "client@ontorevents.com",
      cus_phone: input.customerPhone || "+8801700000000",
      cus_add1: "Banani, Dhaka",
      cus_city: "Dhaka",
      cus_country: "Bangladesh",
      shipping_method: "NO",
      product_name: input.eventTitle || `Booking ${input.bookingCode}`,
      product_category: "Event Management",
      product_profile: "non-physical-goods",
    });

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    if (!response.ok) {
      throw new Error(`SSLCOMMERZ_INIT_FAILED: HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      status?: string;
      GatewayPageURL?: string;
      failedreason?: string;
    };

    if (!data.GatewayPageURL) {
      throw new Error(
        `SSLCOMMERZ_INIT_FAILED: ${data.failedreason || "Missing GatewayPageURL"}`
      );
    }

    return {
      paymentId: input.paymentId,
      transactionRef: input.transactionRef,
      provider: this.provider,
      amountBdt,
      checkoutUrl: data.GatewayPageURL,
      mode: "live",
    };
  }
}

class BkashGateway implements PaymentGateway {
  readonly provider: PaymentProvider = "BKASH";
  readonly displayName = "bKash";

  isLiveConfigured(): boolean {
    return Boolean(
      process.env.BKASH_APP_KEY?.trim() &&
        process.env.BKASH_APP_SECRET?.trim() &&
        process.env.BKASH_USERNAME?.trim() &&
        process.env.BKASH_PASSWORD?.trim()
    );
  }

  async initiateCheckout(
    input: InitiateOnlinePaymentInput
  ): Promise<CheckoutSessionResult> {
    if (!this.isLiveConfigured()) {
      return buildSandboxSession(input);
    }

    const baseUrl = (
      process.env.BKASH_BASE_URL ||
      "https://tokenized.pay.bka.sh/v1.2.0-beta"
    ).replace(/\/+$/, "");

    const grantRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        username: process.env.BKASH_USERNAME!.trim(),
        password: process.env.BKASH_PASSWORD!.trim(),
      },
      body: JSON.stringify({
        app_key: process.env.BKASH_APP_KEY!.trim(),
        app_secret: process.env.BKASH_APP_SECRET!.trim(),
      }),
    });

    if (!grantRes.ok) {
      throw new Error(`BKASH_TOKEN_FAILED: HTTP ${grantRes.status}`);
    }

    const grantData = (await grantRes.json()) as { id_token?: string };
    if (!grantData.id_token) {
      throw new Error("BKASH_TOKEN_FAILED: Missing id_token");
    }

    const amountBdt = Math.round(input.amountBdt);
    const origin = getSiteOrigin();

    const createRes = await fetch(`${baseUrl}/tokenized/checkout/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: grantData.id_token,
        "X-App-Key": process.env.BKASH_APP_KEY!.trim(),
      },
      body: JSON.stringify({
        mode: "0011",
        payerReference: input.customerPhone || input.bookingCode,
        callbackURL: `${origin}/api/v1/webhooks/payments/bkash`,
        amount: String(amountBdt),
        currency: "BDT",
        intent: "sale",
        merchantInvoiceNumber: input.transactionRef,
      }),
    });

    if (!createRes.ok) {
      throw new Error(`BKASH_CREATE_FAILED: HTTP ${createRes.status}`);
    }

    const createData = (await createRes.json()) as {
      bkashURL?: string;
      statusMessage?: string;
    };

    if (!createData.bkashURL) {
      throw new Error(
        `BKASH_CREATE_FAILED: ${createData.statusMessage || "Missing bkashURL"}`
      );
    }

    return {
      paymentId: input.paymentId,
      transactionRef: input.transactionRef,
      provider: this.provider,
      amountBdt,
      checkoutUrl: createData.bkashURL,
      mode: "live",
    };
  }
}

class NagadGateway implements PaymentGateway {
  readonly provider: PaymentProvider = "NAGAD";
  readonly displayName = "Nagad";

  isLiveConfigured(): boolean {
    return Boolean(
      process.env.NAGAD_MERCHANT_ID?.trim() &&
        process.env.NAGAD_API_URL?.trim() &&
        process.env.NAGAD_API_TOKEN?.trim()
    );
  }

  async initiateCheckout(
    input: InitiateOnlinePaymentInput
  ): Promise<CheckoutSessionResult> {
    if (!this.isLiveConfigured()) {
      return buildSandboxSession(input);
    }

    const amountBdt = Math.round(input.amountBdt);
    const origin = getSiteOrigin();
    const endpoint = process.env.NAGAD_API_URL!.trim();

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NAGAD_API_TOKEN!.trim()}`,
      },
      body: JSON.stringify({
        merchantId: process.env.NAGAD_MERCHANT_ID!.trim(),
        orderId: input.transactionRef,
        amount: String(amountBdt),
        currency: "BDT",
        callbackUrl: `${origin}/api/v1/webhooks/payments/nagad`,
      }),
    });

    if (!response.ok) {
      throw new Error(`NAGAD_INIT_FAILED: HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      callBackUrl?: string;
      checkoutUrl?: string;
    };

    const checkoutUrl = data.checkoutUrl || data.callBackUrl;
    if (!checkoutUrl) {
      throw new Error("NAGAD_INIT_FAILED: Missing checkoutUrl");
    }

    return {
      paymentId: input.paymentId,
      transactionRef: input.transactionRef,
      provider: this.provider,
      amountBdt,
      checkoutUrl,
      mode: "live",
    };
  }
}

const GATEWAYS: Record<PaymentProvider, PaymentGateway> = {
  SSLCOMMERZ: new SslCommerzGateway(),
  BKASH: new BkashGateway(),
  NAGAD: new NagadGateway(),
};

export function getPaymentGateway(provider: PaymentProvider): PaymentGateway {
  return GATEWAYS[provider];
}

export async function initiateGatewayCheckout(
  input: InitiateOnlinePaymentInput
): Promise<CheckoutSessionResult> {
  const gateway = getPaymentGateway(input.provider);
  return gateway.initiateCheckout(input);
}

export interface SslCommerzIpnValidationResult {
  valid: boolean;
  gatewayRef: string | null;
  reason?: string;
}

export async function verifySslCommerzIpn(input: {
  tranId: string;
  valId: string;
  amountBdt: number;
}): Promise<SslCommerzIpnValidationResult> {
  const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
  const storePasswd = process.env.SSLCOMMERZ_STORE_PASSWD?.trim();
  if (!storeId || !storePasswd) {
    return {
      valid: false,
      gatewayRef: null,
      reason: "SSLCOMMERZ_NOT_CONFIGURED",
    };
  }

  const valId = input.valId.trim();
  if (!valId) {
    return { valid: false, gatewayRef: null, reason: "MISSING_VAL_ID" };
  }

  const useGatewaySandbox = process.env.SSLCOMMERZ_SANDBOX === "true";
  const endpoint = useGatewaySandbox
    ? "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php"
    : "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php";

  const params = new URLSearchParams({
    val_id: valId,
    store_id: storeId,
    store_passwd: storePasswd,
    format: "json",
  });

  let response: Response;
  try {
    response = await fetch(`${endpoint}?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
  } catch {
    return {
      valid: false,
      gatewayRef: null,
      reason: "VALIDATION_REQUEST_FAILED",
    };
  }

  if (!response.ok) {
    return {
      valid: false,
      gatewayRef: null,
      reason: `HTTP_${response.status}`,
    };
  }

  const data = (await response.json().catch(() => null)) as {
    status?: string;
    tran_id?: string;
    amount?: string | number;
    bank_tran_id?: string;
    val_id?: string;
  } | null;

  if (!data) {
    return {
      valid: false,
      gatewayRef: null,
      reason: "INVALID_VALIDATION_JSON",
    };
  }

  const status = (data.status ?? "").trim().toUpperCase();
  const validatedTranId = (data.tran_id ?? "").trim();
  const validatedAmount = Number(data.amount);

  const statusOk = status === "VALID" || status === "VALIDATED";
  const tranOk = validatedTranId === input.tranId.trim();
  const amountOk =
    Number.isFinite(validatedAmount) &&
    Math.round(validatedAmount) === Math.round(input.amountBdt);

  if (!statusOk || !tranOk || !amountOk) {
    return {
      valid: false,
      gatewayRef: null,
      reason: "VALIDATION_MISMATCH",
    };
  }

  return {
    valid: true,
    gatewayRef: (data.bank_tran_id ?? data.val_id ?? valId).trim() || null,
  };
}
