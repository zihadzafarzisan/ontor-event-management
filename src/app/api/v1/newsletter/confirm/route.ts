import { confirmNewsletter } from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
} from "@/server/http/response";

export async function GET(req: Request) {
  const rl = checkRateLimit(
    `newsletter-confirm:${getClientIp(req)}`,
    20,
    60 * 60 * 1000
  );
  if (!rl.allowed) {
    return rateLimitFail(rl.retryAfterSec);
  }

  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token")?.trim();
  if (!token) {
    return fail("VALIDATION_ERROR", "Confirmation token is required.", 400, [
      { field: "token", message: "Missing token query parameter." },
    ]);
  }

  const subscriber = await confirmNewsletter(token);
  if (!subscriber) {
    return fail("NOT_FOUND", "Invalid or expired confirmation token.", 404);
  }

  return ok({
    confirmed: true,
    subscriber,
  });
}
