import { z } from "zod";
import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import { reviewVendorApplication } from "@/server/repositories/admin-cms.repo";

const reviewVendorSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().trim().max(500).optional(),
});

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
      "Admin access is required to review vendor applications.",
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

  const parsed = reviewVendorSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const updated = await reviewVendorApplication(
    id,
    parsed.data.status,
    {
      id: session.id,
      email: session.email,
      role: session.role,
    },
    parsed.data.note
  );

  if (!updated) {
    return fail("NOT_FOUND", "Vendor application not found.", 404);
  }

  return ok(updated);
}
