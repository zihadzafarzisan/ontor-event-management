import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  approveQuotationAndCreateBooking,
  findEnquiryById,
  findQuotationById,
} from "@/server/data/store";
import { fail, ok } from "@/server/http/response";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { id } = await context.params;
  const quotation = await findQuotationById(id);
  if (!quotation) {
    return fail("NOT_FOUND", "Quotation not found.", 404);
  }

  const enquiry = await findEnquiryById(quotation.enquiryId);
  const ownerId = quotation.userId ?? enquiry?.userId ?? null;

  if (!canAccessResource(session, ownerId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to approve this quotation.",
      403
    );
  }

  if (quotation.status === "APPROVED") {
    return fail(
      "INVALID_STATE_TRANSITION",
      "This quotation has already been approved.",
      409
    );
  }

  if (quotation.status === "EXPIRED" || quotation.status === "REJECTED") {
    return fail(
      "QUOTATION_EXPIRED",
      "This quotation is no longer valid for approval.",
      409
    );
  }

  if (quotation.validUntil) {
    const expiry = new Date(quotation.validUntil).getTime();
    if (Number.isFinite(expiry) && expiry < Date.now()) {
      return fail(
        "QUOTATION_EXPIRED",
        "This quotation has expired. Please request an updated quotation.",
        409
      );
    }
  }

  try {
    const result = await approveQuotationAndCreateBooking(
      quotation.id,
      ownerId ?? session.id
    );
    return ok(result, 201);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to approve quotation.";
    return fail("INVALID_STATE_TRANSITION", message, 409);
  }
}
