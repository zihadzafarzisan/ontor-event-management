import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  createQuotation,
  findEnquiryById,
  listQuotations,
} from "@/server/data/store";
import { fail, ok, validationFail } from "@/server/http/response";
import { calculateQuotation } from "@/server/pricing/quote-engine";
import { createQuotationSchema } from "@/server/validators/schemas";

export async function GET(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { searchParams } = new URL(req.url);
  const enquiryId = searchParams.get("enquiryId")?.trim() || undefined;
  const isStaff = hasMinRole(session.role, "COORDINATOR");

  const quotations = await listQuotations(
    isStaff ? { enquiryId } : { userId: session.id, enquiryId }
  );

  return ok(quotations, 200, { total: quotations.length });
}

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  if (!hasMinRole(session.role, "COORDINATOR")) {
    return fail(
      "FORBIDDEN",
      "Coordinator or higher access is required to create quotations.",
      403
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const normalized =
    rawBody && typeof rawBody === "object"
      ? (() => {
          const obj = rawBody as Record<string, unknown>;
          return {
            ...obj,
            discountType:
              obj.discountType === "PERCENTAGE" ? "PERCENT" : obj.discountType,
            serviceChargePercent:
              obj.serviceChargePercent ?? obj.serviceChargeRatePct,
            vatPercent: obj.vatPercent ?? obj.vatRatePct,
            advancePercent: obj.advancePercent ?? obj.advanceRequiredPct,
          };
        })()
      : rawBody;

  const parsed = createQuotationSchema.safeParse(normalized);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const enquiry = await findEnquiryById(parsed.data.enquiryId);
  if (!enquiry) {
    return fail("NOT_FOUND", "Enquiry not found.", 404);
  }

  const calc = calculateQuotation({
    guestCount: parsed.data.guestCount,
    items: parsed.data.items,
    discountType: parsed.data.discountType,
    discountValue: parsed.data.discountValue,
    serviceChargePercent: parsed.data.serviceChargePercent,
    vatPercent: parsed.data.vatPercent,
    advancePercent: parsed.data.advancePercent,
  });

  const defaultValidUntil = new Date(
    Date.now() + 14 * 24 * 60 * 60 * 1000
  ).toISOString();

  const quotation = await createQuotation({
    enquiryId: enquiry.id,
    createdById: session.id,
    guestCount: parsed.data.guestCount,
    items: calc.items,
    subtotalBdt: calc.subtotalBdt,
    discountBdt: calc.discountBdt,
    serviceChargeBdt: calc.serviceChargeBdt,
    vatBdt: calc.vatBdt,
    grandTotalBdt: calc.grandTotalBdt,
    advanceRequiredBdt: calc.advanceRequiredBdt,
    validUntil: parsed.data.validUntil || defaultValidUntil,
    termsNotes: parsed.data.termsNotes ?? null,
  });

  return ok(quotation, 201);
}
