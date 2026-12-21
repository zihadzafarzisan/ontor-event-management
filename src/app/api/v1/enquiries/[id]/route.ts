import { canAccessResource, hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  findEnquiryById,
  listQuotations,
  updateEnquiry,
} from "@/server/data/store";
import { fail, ok, validationFail } from "@/server/http/response";
import { updateEnquirySchema } from "@/server/validators/schemas";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { id } = await context.params;
  const enquiry = await findEnquiryById(id);
  if (!enquiry) {
    return fail("NOT_FOUND", "Enquiry not found.", 404);
  }

  if (!canAccessResource(session, enquiry.userId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to view this enquiry.",
      403
    );
  }

  const quotations = await listQuotations({ enquiryId: enquiry.id });
  return ok({
    ...enquiry,
    quotations,
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  if (!hasMinRole(session.role, "COORDINATOR")) {
    return fail(
      "FORBIDDEN",
      "Coordinator or higher access is required to update enquiries.",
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

  const parsed = updateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  if (
    parsed.data.assignedToId !== undefined &&
    !hasMinRole(session.role, "ADMIN")
  ) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to reassign enquiries.",
      403
    );
  }

  const updated = await updateEnquiry(id, {
    status: parsed.data.status,
    internalNotes: parsed.data.internalNotes ?? undefined,
    assignedToId: parsed.data.assignedToId ?? undefined,
  });

  if (!updated) {
    return fail("NOT_FOUND", "Enquiry not found.", 404);
  }

  return ok(updated);
}
