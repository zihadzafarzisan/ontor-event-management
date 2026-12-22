import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail } from "@/server/http/response";
import { generateQuotationPdf } from "@/server/pdf/quotation-pdf";
import { findEnquiryById } from "@/server/repositories/enquiries.repo";
import { findQuotationById } from "@/server/repositories/quotations.repo";

export async function GET(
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

  let ownerId = quotation.userId ?? null;
  if (!ownerId && quotation.enquiryId) {
    const enquiry = await findEnquiryById(quotation.enquiryId);
    ownerId = enquiry?.userId ?? null;
  }

  if (!canAccessResource(session, ownerId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to download this quotation PDF.",
      403
    );
  }

  const pdfBytes = generateQuotationPdf(quotation);
  const safeQuoteNumber = quotation.quoteNumber.replace(/[^A-Za-z0-9._-]/g, "_");
  const filename = `${safeQuoteNumber}-v${quotation.version}.pdf`;

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
