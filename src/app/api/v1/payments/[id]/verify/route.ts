import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { verifyOfflinePayment } from "@/server/data/store";
import { fail, ok, validationFail } from "@/server/http/response";
import { verifyPaymentSchema } from "@/server/validators/schemas";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to verify offline payments.",
      403
    );
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const result = await verifyOfflinePayment(
    id,
    session.id,
    parsed.data.approve,
    parsed.data.note ?? undefined
  );

  if (!result) {
    return fail("NOT_FOUND", "Payment record not found.", 404);
  }

  if ("error" in result) {
    return fail(
      "INVALID_STATE_TRANSITION",
      "Only pending offline payments can be verified or rejected.",
      409
    );
  }

  return ok(result);
}
