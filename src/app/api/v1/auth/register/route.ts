import { createSessionCookie, hashPassword } from "@/server/auth/session";
import { createUser, findUserByEmail } from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { registerSchema } from "@/server/validators/schemas";

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `auth-register:${getClientIp(req)}`,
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

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const existing = await findUserByEmail(parsed.data.email);
  if (existing) {
    return fail(
      "CONFLICT",
      "An account with this email already exists.",
      409,
      [{ field: "email", message: "Email is already registered." }]
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await createUser({
    email: parsed.data.email,
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    passwordHash,
    role: "CLIENT",
    preferredLocale: parsed.data.preferredLocale,
  });

  await createSessionCookie({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });

  return ok(
    {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone ?? null,
        role: user.role,
        preferredLocale: user.preferredLocale ?? "en",
      },
    },
    201
  );
}
