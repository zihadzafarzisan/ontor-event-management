import { subscribeNewsletter } from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { newsletterSchema } from "@/server/validators/schemas";

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `newsletter:${getClientIp(req)}`,
    5,
    60 * 60 * 1000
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

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const { subscriber, token } = await subscribeNewsletter(
    parsed.data.email,
    parsed.data.locale
  );

  return ok(
    {
      id: subscriber.id,
      email: subscriber.email,
      locale: subscriber.locale,
      status: subscriber.status,
      confirmUrl: `/api/v1/newsletter/confirm?token=${encodeURIComponent(token)}`,
    },
    201
  );
}
