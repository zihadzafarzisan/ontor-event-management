import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (
      name: string,
      value: string,
      options?: { maxAge?: number }
    ) => {
      if (options?.maxAge === 0 || value === "") {
        cookieJar.delete(name);
      } else {
        cookieJar.set(name, value);
      }
    },
  }),
}));

import { POST as loginPost } from "@/app/api/v1/auth/login/route";
import { PATCH as adminUserPatch } from "@/app/api/v1/admin/users/[id]/route";
import { PATCH as verifyPaymentPatch } from "@/app/api/v1/payments/[id]/verify/route";
import { POST as approveQuotationPost } from "@/app/api/v1/quotations/[id]/approve/route";
import {
  getSessionFromCookies,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/server/auth/session";
import { getClientIp } from "@/server/http/response";
import {
  computeWebhookSignature,
  initiateGatewayCheckout,
} from "@/server/payments/gateways";
import { getMemory } from "@/server/repositories/memory-state";
import {
  submitOfflinePayment,
  verifyOfflinePayment,
} from "@/server/repositories/bookings-payments.repo";

const ENV_KEYS = [
  "DATABASE_URL",
  "NODE_ENV",
  "AUTH_SECRET",
  "PAYMENT_WEBHOOK_SECRET",
  "ALLOW_PAYMENT_SANDBOX",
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

type EnvKey = (typeof ENV_KEYS)[number];
const mutableEnv = process.env as Record<string, string | undefined>;

function resetGlobalStores(): void {
  const g = globalThis as unknown as {
    __ontorMemoryStore?: unknown;
    __ontorOnlinePayments?: unknown;
    __ontorOnlinePaymentSeq?: unknown;
    __ontorRateLimitStore?: unknown;
    __ontorAuditLogs?: unknown;
    __ontorResetTokens?: unknown;
    __ontorBookingMessages?: unknown;
  };
  g.__ontorMemoryStore = undefined;
  g.__ontorOnlinePayments = undefined;
  g.__ontorOnlinePaymentSeq = undefined;
  g.__ontorRateLimitStore = undefined;
  g.__ontorAuditLogs = undefined;
  g.__ontorResetTokens = undefined;
  g.__ontorBookingMessages = undefined;
}

function makeJsonRequest(
  url: string,
  method: string,
  body: unknown,
  headers: Record<string, string> = {}
): Request {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("Security & route-handler invariants", () => {
  let savedEnv: Record<EnvKey, string | undefined>;

  beforeEach(() => {
    savedEnv = Object.fromEntries(
      ENV_KEYS.map((key) => [key, mutableEnv[key]])
    ) as Record<EnvKey, string | undefined>;

    for (const key of ENV_KEYS) {
      if (key !== "NODE_ENV") {
        delete mutableEnv[key];
      }
    }
    mutableEnv.NODE_ENV = "test";

    cookieJar.clear();
    resetGlobalStores();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete mutableEnv[key];
      } else {
        mutableEnv[key] = savedEnv[key];
      }
    }
    cookieJar.clear();
    resetGlobalStores();
  });

  it("rejects login for deactivated accounts with HTTP 403 ACCOUNT_DISABLED and sets no session cookie", async () => {
    const mem = getMemory();
    const client = mem.users.find((u) => u.id === "usr_client_demo");
    expect(client).toBeDefined();
    client!.isActive = false;

    const res = await loginPost(
      makeJsonRequest("http://localhost:3000/api/v1/auth/login", "POST", {
        email: "client@ontorevents.com",
        password: "OntorClient123!",
      })
    );

    const payload = (await res.json()) as {
      error?: { code?: string; message?: string };
    };

    expect(res.status).toBe(403);
    expect(payload.error?.code).toBe("ACCOUNT_DISABLED");
    expect(cookieJar.get(SESSION_COOKIE_NAME)).toBeUndefined();
  });

  it("invalidates active JWT cookies immediately in getSessionFromCookies() when a user is deactivated", async () => {
    const mem = getMemory();
    const client = mem.users.find((u) => u.id === "usr_client_demo")!;

    const token = await signSessionToken({
      id: client.id,
      email: client.email,
      fullName: client.fullName,
      role: client.role,
    });
    cookieJar.set(SESSION_COOKIE_NAME, token);

    const activeSession = await getSessionFromCookies();
    expect(activeSession?.id).toBe(client.id);
    expect(activeSession?.role).toBe("CLIENT");

    // Role changes take effect immediately from live user record
    client.role = "COORDINATOR";
    const updatedSession = await getSessionFromCookies();
    expect(updatedSession?.role).toBe("COORDINATOR");

    // Deactivation locks out the existing valid JWT cookie immediately
    client.isActive = false;
    const revokedSession = await getSessionFromCookies();
    expect(revokedSession).toBeNull();
  });

  it("enforces SUPER_ADMIN hierarchy and self-role-change guards in PATCH /api/v1/admin/users/[id]", async () => {
    const mem = getMemory();
    const admin = mem.users.find((u) => u.id === "usr_admin_demo")!;
    const client = mem.users.find((u) => u.id === "usr_client_demo")!;

    // Seed a SUPER_ADMIN account to verify regular ADMIN cannot modify it
    mem.users.push({
      id: "usr_super_demo",
      email: "super@ontorevents.com",
      fullName: "Ontor Super Admin",
      phone: "+8801700000099",
      passwordHash: admin.passwordHash,
      role: "SUPER_ADMIN",
      preferredLocale: "en",
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    const adminToken = await signSessionToken({
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
    });
    cookieJar.set(SESSION_COOKIE_NAME, adminToken);

    // 1. Regular ADMIN trying to change their own role -> 400 SELF_ROLE_CHANGE_FORBIDDEN
    const selfChangeRes = await adminUserPatch(
      makeJsonRequest(
        `http://localhost:3000/api/v1/admin/users/${admin.id}`,
        "PATCH",
        { role: "SUPER_ADMIN" }
      ),
      { params: Promise.resolve({ id: admin.id }) }
    );
    const selfChangeBody = (await selfChangeRes.json()) as {
      error?: { code?: string };
    };
    expect(selfChangeRes.status).toBe(400);
    expect(selfChangeBody.error?.code).toBe("SELF_ROLE_CHANGE_FORBIDDEN");
    expect(admin.role).toBe("ADMIN");

    // 2. Regular ADMIN trying to promote another user to SUPER_ADMIN -> 403 SUPER_ADMIN_REQUIRED
    const escalateOtherRes = await adminUserPatch(
      makeJsonRequest(
        `http://localhost:3000/api/v1/admin/users/${client.id}`,
        "PATCH",
        { role: "SUPER_ADMIN" }
      ),
      { params: Promise.resolve({ id: client.id }) }
    );
    const escalateOtherBody = (await escalateOtherRes.json()) as {
      error?: { code?: string };
    };
    expect(escalateOtherRes.status).toBe(403);
    expect(escalateOtherBody.error?.code).toBe("SUPER_ADMIN_REQUIRED");
    expect(client.role).toBe("CLIENT");

    // 3. Regular ADMIN trying to deactivate an existing SUPER_ADMIN -> 403 SUPER_ADMIN_REQUIRED
    const modifySuperRes = await adminUserPatch(
      makeJsonRequest(
        "http://localhost:3000/api/v1/admin/users/usr_super_demo",
        "PATCH",
        { isActive: false }
      ),
      { params: Promise.resolve({ id: "usr_super_demo" }) }
    );
    const modifySuperBody = (await modifySuperRes.json()) as {
      error?: { code?: string };
    };
    expect(modifySuperRes.status).toBe(403);
    expect(modifySuperBody.error?.code).toBe("SUPER_ADMIN_REQUIRED");
  });

  it("rejects verifying already-CAPTURED or VERIFIED_OFFLINE payments with HTTP 409 INVALID_STATE_TRANSITION", async () => {
    const mem = getMemory();
    const admin = mem.users.find((u) => u.id === "usr_admin_demo")!;

    const adminToken = await signSessionToken({
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
      role: admin.role,
    });
    cookieJar.set(SESSION_COOKIE_NAME, adminToken);

    const offlinePayment = await submitOfflinePayment({
      bookingId: "bk_seed_1",
      amountBdt: 50000,
      method: "BANK_TRANSFER",
      referenceNote: "CITYBANK-REF-1001",
      submittedById: "usr_client_demo",
    });

    // First verification succeeds (PENDING_VERIFICATION -> VERIFIED_OFFLINE)
    const firstRes = await verifyPaymentPatch(
      makeJsonRequest(
        `http://localhost:3000/api/v1/payments/${offlinePayment.id}/verify`,
        "PATCH",
        { approve: true, note: "Slip confirmed" }
      ),
      { params: Promise.resolve({ id: offlinePayment.id }) }
    );
    expect(firstRes.status).toBe(200);

    // Second attempt to reject an already VERIFIED_OFFLINE payment fails with 409
    const secondRes = await verifyPaymentPatch(
      makeJsonRequest(
        `http://localhost:3000/api/v1/payments/${offlinePayment.id}/verify`,
        "PATCH",
        { approve: false, note: "Attempted overwrite" }
      ),
      { params: Promise.resolve({ id: offlinePayment.id }) }
    );
    const secondBody = (await secondRes.json()) as {
      error?: { code?: string };
    };
    expect(secondRes.status).toBe(409);
    expect(secondBody.error?.code).toBe("INVALID_STATE_TRANSITION");

    // Already CAPTURED payment is also rejected directly by verifyOfflinePayment() and the route
    mem.payments.push({
      id: "pay_captured_1",
      bookingId: "bk_seed_1",
      submittedById: "usr_client_demo",
      verifiedById: null,
      amountBdt: 100000,
      paymentType: "ADVANCE",
      method: "BKASH",
      status: "CAPTURED",
      referenceNote: "ONP-2026-9999",
      adminNote: null,
      verifiedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    const repoGuard = await verifyOfflinePayment(
      "pay_captured_1",
      admin.id,
      false
    );
    expect(repoGuard).toEqual({
      error: "INVALID_PAYMENT_STATE",
      currentStatus: "CAPTURED",
    });

    const capturedRes = await verifyPaymentPatch(
      makeJsonRequest(
        "http://localhost:3000/api/v1/payments/pay_captured_1/verify",
        "PATCH",
        { approve: false }
      ),
      { params: Promise.resolve({ id: "pay_captured_1" }) }
    );
    const capturedBody = (await capturedRes.json()) as {
      error?: { code?: string };
    };
    expect(capturedRes.status).toBe(409);
    expect(capturedBody.error?.code).toBe("INVALID_STATE_TRANSITION");
  });

  it("rejects approving an already-approved quotation with HTTP 409 INVALID_STATE_TRANSITION", async () => {
    const mem = getMemory();
    const client = mem.users.find((u) => u.id === "usr_client_demo")!;

    const clientToken = await signSessionToken({
      id: client.id,
      email: client.email,
      fullName: client.fullName,
      role: client.role,
    });
    cookieJar.set(SESSION_COOKIE_NAME, clientToken);

    const sentQuote = mem.quotations.find((q) => q.status === "SENT");
    expect(sentQuote).toBeDefined();

    // First approval creates a booking (HTTP 201)
    const firstRes = await approveQuotationPost(
      new Request(
        `http://localhost:3000/api/v1/quotations/${sentQuote!.id}/approve`,
        { method: "POST" }
      ),
      { params: Promise.resolve({ id: sentQuote!.id }) }
    );
    expect(firstRes.status).toBe(201);

    // Second approval must fail with HTTP 409 INVALID_STATE_TRANSITION
    const secondRes = await approveQuotationPost(
      new Request(
        `http://localhost:3000/api/v1/quotations/${sentQuote!.id}/approve`,
        { method: "POST" }
      ),
      { params: Promise.resolve({ id: sentQuote!.id }) }
    );
    const secondBody = (await secondRes.json()) as {
      error?: { code?: string };
    };
    expect(secondRes.status).toBe(409);
    expect(secondBody.error?.code).toBe("INVALID_STATE_TRANSITION");
  });

  it("enforces production secret and sandbox guards when NODE_ENV is production", async () => {
    const prevNodeEnv = mutableEnv.NODE_ENV;
    const prevAuthSecret = mutableEnv.AUTH_SECRET;
    const prevWebhookSecret = mutableEnv.PAYMENT_WEBHOOK_SECRET;
    const prevAllowSandbox = mutableEnv.ALLOW_PAYMENT_SANDBOX;

    try {
      mutableEnv.NODE_ENV = "production";
      delete mutableEnv.AUTH_SECRET;
      delete mutableEnv.PAYMENT_WEBHOOK_SECRET;
      delete mutableEnv.ALLOW_PAYMENT_SANDBOX;

      await expect(
        signSessionToken({
          id: "usr_1",
          email: "test@ontorevents.com",
          fullName: "Test User",
          role: "CLIENT",
        })
      ).rejects.toThrow(/AUTH_SECRET/);

      mutableEnv.AUTH_SECRET = "too-short-secret";
      await expect(
        signSessionToken({
          id: "usr_1",
          email: "test@ontorevents.com",
          fullName: "Test User",
          role: "CLIENT",
        })
      ).rejects.toThrow(/AUTH_SECRET/);

      mutableEnv.AUTH_SECRET = "a-valid-production-auth-secret-over-32-chars!";
      const signed = await signSessionToken({
        id: "usr_1",
        email: "test@ontorevents.com",
        fullName: "Test User",
        role: "CLIENT",
      });
      expect(signed.split(".")).toHaveLength(3);

      expect(() =>
        computeWebhookSignature("SSLCOMMERZ", "ONP-2026-0001", 50000, "SUCCESS")
      ).toThrow(/PAYMENT_WEBHOOK_SECRET/);

      mutableEnv.PAYMENT_WEBHOOK_SECRET = "short";
      expect(() =>
        computeWebhookSignature("SSLCOMMERZ", "ONP-2026-0001", 50000, "SUCCESS")
      ).toThrow(/PAYMENT_WEBHOOK_SECRET/);

      mutableEnv.PAYMENT_WEBHOOK_SECRET = "prod-webhook-secret-at-least-16-chars";
      expect(
        computeWebhookSignature("SSLCOMMERZ", "ONP-2026-0001", 50000, "SUCCESS")
      ).toMatch(/^[0-9a-f]{64}$/);

      await expect(
        initiateGatewayCheckout({
          paymentId: "pay_prod_1",
          bookingId: "bk_seed_1",
          bookingCode: "BK-2026-0001",
          transactionRef: "ONP-2026-0001",
          provider: "SSLCOMMERZ",
          amountBdt: 50000,
        })
      ).rejects.toThrow(/SANDBOX_DISABLED/);
    } finally {
      mutableEnv.NODE_ENV = prevNodeEnv;
      if (prevAuthSecret === undefined) delete mutableEnv.AUTH_SECRET;
      else mutableEnv.AUTH_SECRET = prevAuthSecret;
      if (prevWebhookSecret === undefined) delete mutableEnv.PAYMENT_WEBHOOK_SECRET;
      else mutableEnv.PAYMENT_WEBHOOK_SECRET = prevWebhookSecret;
      if (prevAllowSandbox === undefined) delete mutableEnv.ALLOW_PAYMENT_SANDBOX;
      else mutableEnv.ALLOW_PAYMENT_SANDBOX = prevAllowSandbox;
    }
  });

  it("extracts client IP from trusted platform headers before falling back to rightmost x-forwarded-for", () => {
    const cfReq = new Request("http://localhost:3000/api/v1/health", {
      headers: {
        "x-forwarded-for": "1.1.1.1, 2.2.2.2",
        "cf-connecting-ip": "203.0.113.10",
      },
    });
    expect(getClientIp(cfReq)).toBe("203.0.113.10");

    const xffReq = new Request("http://localhost:3000/api/v1/health", {
      headers: {
        "x-forwarded-for": "198.51.100.99, 203.0.113.42",
      },
    });
    expect(getClientIp(xffReq)).toBe("203.0.113.42");
  });
});
