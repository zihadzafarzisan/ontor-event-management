import { createSessionCookie, verifyPassword } from "@/server/auth/session";
import { findUserByEmail } from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { loginSchema } from "@/server/validators/schemas";

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `auth-login:${getClientIp(req)}`,
    20,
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const user = await findUserByEmail(parsed.data.email);
  if (!user || !user.passwordHash) {
    return fail("UNAUTHORIZED", "Invalid email or password.", 401);
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    return fail("UNAUTHORIZED", "Invalid email or password.", 401);
  }

  if (!user.isActive) {
    return fail(
      "ACCOUNT_DISABLED",
      "This account has been deactivated. Contact an administrator.",
      403
    );
  }

  await createSessionCookie({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });

  return ok({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone ?? null,
      role: user.role,
      preferredLocale: user.preferredLocale ?? "en",
    },
  });
}
