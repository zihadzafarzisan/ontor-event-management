import { z } from "zod";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { sendPasswordResetEmail } from "@/server/notifications/email";
import { createPasswordResetToken } from "@/server/repositories/password-reset.repo";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  locale: z.enum(["en", "bn"]).optional(),
});

function resolveBaseUrl(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (process.env.NODE_ENV === "production" && envUrl) {
    return envUrl.replace(/\/+$/, "");
  }
  try {
    const origin = new URL(req.url).origin;
    if (origin && origin !== "null") {
      return origin.replace(/\/+$/, "");
    }
  } catch {
    // Fallback to configured site URL
  }
  return (envUrl || "http://localhost:3000").replace(/\/+$/, "");
}

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `auth-forgot:${getClientIp(req)}`,
    10,
    15 * 60 * 1000
  );
  if (!rl.allowed) {
    return rateLimitFail(rl.retryAfterSec);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const created = await createPasswordResetToken(parsed.data.email);
  let resetUrl: string | undefined;

  if (created) {
    const baseUrl = resolveBaseUrl(req);
    resetUrl = `${baseUrl}/my/reset-password?token=${encodeURIComponent(
      created.token
    )}`;

    await sendPasswordResetEmail({
      to: created.user.email,
      fullName: created.user.fullName,
      resetUrl,
      expiresInMinutes: 30,
      locale: parsed.data.locale ?? created.user.preferredLocale ?? "en",
    });
  }

  const responseData: { message: string; devResetUrl?: string } = {
    message:
      "If an account exists for that email address, a password reset link has been sent.",
  };

  if (
    resetUrl &&
    process.env.NODE_ENV !== "production" &&
    !process.env.RESEND_API_KEY
  ) {
    responseData.devResetUrl = resetUrl;
  }

  return ok(responseData, 200);
}
