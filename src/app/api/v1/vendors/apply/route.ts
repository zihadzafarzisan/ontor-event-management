import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  createVendorApplication,
  listVendorApplications,
} from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { vendorApplySchema } from "@/server/validators/schemas";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to view vendor applications.",
      403
    );
  }

  const applications = await listVendorApplications();
  return ok(applications, 200, { total: applications.length });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `vendor-apply:${getClientIp(req)}`,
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

  const parsed = vendorApplySchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const application = await createVendorApplication({
    businessName: parsed.data.businessName,
    contactName: parsed.data.contactName,
    phone: parsed.data.phone,
    email: parsed.data.email,
    category: parsed.data.category,
    serviceAreas: parsed.data.serviceAreas,
    portfolioUrl: parsed.data.portfolioUrl,
    notes: parsed.data.notes ?? undefined,
  });

  return ok(application, 201);
}
