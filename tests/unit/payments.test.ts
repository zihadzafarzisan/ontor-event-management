import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  computeWebhookSignature,
  initiateGatewayCheckout,
  verifyWebhookSignature,
} from "@/server/payments/gateways";
import {
  createPendingOnlinePayment,
  getSandboxPaymentByRef,
  OnlinePaymentError,
  settleOnlinePaymentWebhook,
} from "@/server/repositories/online-payments.repo";
import { getMemory } from "@/server/repositories/memory-state";

const ENV_KEYS = [
  "DATABASE_URL",
  "PAYMENT_WEBHOOK_SECRET",
  "SSLCOMMERZ_STORE_ID",
  "SSLCOMMERZ_STORE_PASSWD",
  "BKASH_APP_KEY",
  "BKASH_APP_SECRET",
  "BKASH_USERNAME",
  "BKASH_PASSWORD",
  "NAGAD_MERCHANT_ID",
  "NAGAD_API_URL",
  "NAGAD_API_TOKEN",
] as const;

type EnvSnapshot = Record<(typeof ENV_KEYS)[number], string | undefined>;

function resetInMemoryStores(): void {
  const g = globalThis as unknown as {
    __ontorMemoryStore?: unknown;
    __ontorOnlinePayments?: unknown;
    __ontorOnlinePaymentSeq?: unknown;
  };
  g.__ontorMemoryStore = undefined;
  g.__ontorOnlinePayments = undefined;
  g.__ontorOnlinePaymentSeq = undefined;
}

describe("Payment gateway signatures & sandbox checkout", () => {
  let savedEnv: EnvSnapshot;

  beforeEach(() => {
    savedEnv = Object.fromEntries(
      ENV_KEYS.map((key) => [key, process.env[key]])
    ) as EnvSnapshot;
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
    resetInMemoryStores();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
    resetInMemoryStores();
  });

  it("computes deterministic HMAC-SHA256 webhook signatures and rejects tampered payloads", () => {
    process.env.PAYMENT_WEBHOOK_SECRET = "unit-test-webhook-secret";

    const sig = computeWebhookSignature(
      "SSLCOMMERZ",
      "ONP-2026-0001",
      165000,
      "SUCCESS"
    );

    expect(sig).toMatch(/^[0-9a-f]{64}$/);
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165000,
        "SUCCESS",
        sig
      )
    ).toBe(true);

    // Tampered amount
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165001,
        "SUCCESS",
        sig
      )
    ).toBe(false);

    // Tampered provider
    expect(
      verifyWebhookSignature("BKASH", "ONP-2026-0001", 165000, "SUCCESS", sig)
    ).toBe(false);

    // Tampered status
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165000,
        "FAILED",
        sig
      )
    ).toBe(false);

    // Tampered or malformed signature strings
    const tamperedSig =
      (sig[0] === "a" ? "b" : "a") + sig.slice(1);
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165000,
        "SUCCESS",
        tamperedSig
      )
    ).toBe(false);
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165000,
        "SUCCESS",
        "not-valid-hex!"
      )
    ).toBe(false);
    expect(
      verifyWebhookSignature(
        "SSLCOMMERZ",
        "ONP-2026-0001",
        165000,
        "SUCCESS",
        ""
      )
    ).toBe(false);
  });

  it("initiates sandbox checkout for SSLCOMMERZ, BKASH, and NAGAD when live keys are absent", async () => {
    for (const provider of ["SSLCOMMERZ", "BKASH", "NAGAD"] as const) {
      const session = await initiateGatewayCheckout({
        paymentId: `pay_${provider.toLowerCase()}`,
        bookingId: "bk_seed_1",
        bookingCode: "BK-2026-0001",
        transactionRef: `ONP-2026-${provider}`,
        provider,
        amountBdt: 165000,
      });

      expect(session.mode).toBe("sandbox");
      expect(session.provider).toBe(provider);
      expect(session.amountBdt).toBe(165000);
      expect(session.checkoutUrl).toContain(
        `/pay/sandbox/${encodeURIComponent(session.transactionRef)}?`
      );

      const parsedUrl = new URL(session.checkoutUrl, "http://localhost:3000");
      expect(parsedUrl.searchParams.get("provider")).toBe(provider);
      expect(parsedUrl.searchParams.get("amount")).toBe("165000");
      expect(parsedUrl.searchParams.get("booking")).toBe("BK-2026-0001");

      const sig = parsedUrl.searchParams.get("sig") ?? "";
      expect(
        verifyWebhookSignature(
          provider,
          session.transactionRef,
          165000,
          "SUCCESS",
          sig
        )
      ).toBe(true);
    }
  });
});

describe("Online payments repository & webhook settlement", () => {
  let savedEnv: EnvSnapshot;

  beforeEach(() => {
    savedEnv = Object.fromEntries(
      ENV_KEYS.map((key) => [key, process.env[key]])
    ) as EnvSnapshot;
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
    resetInMemoryStores();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
    resetInMemoryStores();
  });

  it("creates a PENDING_ONLINE payment and validates amount and booking existence", async () => {
    const created = await createPendingOnlinePayment({
      bookingId: "bk_seed_1",
      provider: "BKASH",
      amountBdt: 80000,
      userId: "usr_client_demo",
    });

    expect(created.bookingId).toBe("bk_seed_1");
    expect(created.provider).toBe("BKASH");
    expect(created.method).toBe("BKASH");
    expect(created.amountBdt).toBe(80000);
    expect(created.status).toBe("PENDING_ONLINE");
    expect(created.transactionRef).toMatch(/^ONP-\d{4}-\d{4}$/);

    const sandboxSummary = await getSandboxPaymentByRef(created.transactionRef);
    expect(sandboxSummary).not.toBeNull();
    expect(sandboxSummary?.payment.transactionRef).toBe(created.transactionRef);
    expect(sandboxSummary?.booking.bookingCode).toBe("BK-2026-0001");

    await expect(
      createPendingOnlinePayment({
        bookingId: "bk_seed_1",
        provider: "BKASH",
        amountBdt: 0,
      })
    ).rejects.toMatchObject({ code: "INVALID_AMOUNT" });

    await expect(
      createPendingOnlinePayment({
        bookingId: "bk_nonexistent",
        provider: "NAGAD",
        amountBdt: 50000,
      })
    ).rejects.toMatchObject({ code: "BOOKING_NOT_FOUND" });
  });

  it("rejects amount-mismatch webhooks without altering payment or booking", async () => {
    const pending = await createPendingOnlinePayment({
      bookingId: "bk_seed_1",
      provider: "SSLCOMMERZ",
      amountBdt: 165000,
    });

    await expect(
      settleOnlinePaymentWebhook({
        provider: "SSLCOMMERZ",
        transactionRef: pending.transactionRef,
        amountBdt: 164999,
        status: "SUCCESS",
        gatewayRef: "GW-TAMPER-1",
      })
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof OnlinePaymentError && err.code === "AMOUNT_MISMATCH"
    );

    const booking = getMemory().bookings.find((b) => b.id === "bk_seed_1");
    expect(booking?.totalPaidBdt).toBe(0);
    expect(booking?.status).toBe("PENDING_ADVANCE");
  });

  it("handles webhook settlement idempotently and auto-transitions PENDING_ADVANCE to CONFIRMED", async () => {
    // Seed booking bk_seed_1 has advanceRequiredBdt = 165000 and status = PENDING_ADVANCE
    const partial = await createPendingOnlinePayment({
      bookingId: "bk_seed_1",
      provider: "BKASH",
      amountBdt: 65000,
    });

    const firstPartial = await settleOnlinePaymentWebhook({
      provider: "BKASH",
      transactionRef: partial.transactionRef,
      amountBdt: 65000,
      status: "SUCCESS",
      gatewayRef: "BK-GW-001",
    });

    expect(firstPartial.alreadySettled).toBe(false);
    expect(firstPartial.payment.status).toBe("PAID_ONLINE");
    expect(firstPartial.booking.totalPaidBdt).toBe(65000);
    expect(firstPartial.booking.status).toBe("PENDING_ADVANCE");

    // Replay the exact same webhook: must be idempotent and NOT double-count totalPaidBdt
    const replayPartial = await settleOnlinePaymentWebhook({
      provider: "BKASH",
      transactionRef: partial.transactionRef,
      amountBdt: 65000,
      status: "SUCCESS",
      gatewayRef: "BK-GW-001",
    });

    expect(replayPartial.alreadySettled).toBe(true);
    expect(replayPartial.booking.totalPaidBdt).toBe(65000);
    expect(replayPartial.booking.status).toBe("PENDING_ADVANCE");

    // Second payment crosses advanceRequiredBdt (65,000 + 100,000 = 165,000) -> CONFIRMED
    const second = await createPendingOnlinePayment({
      bookingId: "bk_seed_1",
      provider: "NAGAD",
      amountBdt: 100000,
    });

    const confirmed = await settleOnlinePaymentWebhook({
      provider: "NAGAD",
      transactionRef: second.transactionRef,
      amountBdt: 100000,
      status: "SUCCESS",
      gatewayRef: "NG-GW-002",
    });

    expect(confirmed.alreadySettled).toBe(false);
    expect(confirmed.payment.status).toBe("PAID_ONLINE");
    expect(confirmed.booking.totalPaidBdt).toBe(165000);
    expect(confirmed.booking.status).toBe("CONFIRMED");
    expect(confirmed.booking.confirmedAt).toBeTruthy();

    // Replaying the confirming webhook must also stay idempotent at 165,000 BDT
    const replayConfirmed = await settleOnlinePaymentWebhook({
      provider: "NAGAD",
      transactionRef: second.transactionRef,
      amountBdt: 100000,
      status: "SUCCESS",
      gatewayRef: "NG-GW-002",
    });

    expect(replayConfirmed.alreadySettled).toBe(true);
    expect(replayConfirmed.booking.totalPaidBdt).toBe(165000);
    expect(replayConfirmed.booking.status).toBe("CONFIRMED");
  });

  it("marks FAILED webhooks without crediting booking balance", async () => {
    const pending = await createPendingOnlinePayment({
      bookingId: "bk_seed_1",
      provider: "SSLCOMMERZ",
      amountBdt: 165000,
    });

    const failed = await settleOnlinePaymentWebhook({
      provider: "SSLCOMMERZ",
      transactionRef: pending.transactionRef,
      amountBdt: 165000,
      status: "FAILED",
      gatewayRef: "SSL-FAIL-9",
    });

    expect(failed.alreadySettled).toBe(false);
    expect(failed.payment.status).toBe("FAILED");
    expect(failed.booking.totalPaidBdt).toBe(0);
    expect(failed.booking.status).toBe("PENDING_ADVANCE");
  });
});
