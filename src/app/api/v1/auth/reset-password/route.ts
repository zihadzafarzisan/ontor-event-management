import { z } from "zod";
import { hashPassword } from "@/server/auth/session";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { consumePasswordResetToken } from "@/server/repositories/password-reset.repo";

const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, "Reset token is required.").max(256),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128, "New password is too long."),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `auth-reset:${getClientIp(req)}`,
    15,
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

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const newPasswordHash = await hashPassword(parsed.data.newPassword);
  const result = await consumePasswordResetToken(
    parsed.data.token,
    newPasswordHash
  );

  if (!result.ok) {
    return fail(
      "INVALID_OR_EXPIRED_TOKEN",
      "This password reset link is invalid or has expired. Please request a new reset link.",
      400
    );
  }

  return ok(
    {
      message:
        "Your password has been reset successfully. You can now sign in with your new password.",
      email: result.email,
    },
    200
  );
}
