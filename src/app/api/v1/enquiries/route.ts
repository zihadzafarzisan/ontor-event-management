import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  createEnquiry,
  listEnquiries,
  subscribeNewsletter,
} from "@/server/data/store";
import {
  checkRateLimit,
  fail,
  getClientIp,
  ok,
  rateLimitFail,
  validationFail,
} from "@/server/http/response";
import { createEnquirySchema } from "@/server/validators/schemas";

export async function GET(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { searchParams } = new URL(req.url);
  const rawStatus = searchParams.get("status")?.trim();
  const status = rawStatus && rawStatus !== "ALL" ? rawStatus : undefined;

  const isStaff = hasMinRole(session.role, "COORDINATOR");
  const enquiries = await listEnquiries(
    isStaff ? { status } : { userId: session.id, status }
  );

  return ok(enquiries, 200, { total: enquiries.length });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `enquiries:${getClientIp(req)}`,
    10,
    15 * 60 * 1000
  );
  if (!rl.allowed) {
    return rateLimitFail(rl.retryAfterSec);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const normalized =
    rawBody && typeof rawBody === "object"
      ? {
          ...(rawBody as Record<string, unknown>),
          occasionSlug:
            (rawBody as Record<string, unknown>).occasionSlug ??
            (rawBody as Record<string, unknown>).eventType,
          expectedGuests:
            (rawBody as Record<string, unknown>).expectedGuests ??
            (rawBody as Record<string, unknown>).guests,
        }
      : rawBody;

  const parsed = createEnquirySchema.safeParse(normalized);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const session = await getSessionFromCookies();

  const enquiry = await createEnquiry({
    userId: session?.id ?? null,
    contactName: parsed.data.contactName,
    contactPhone: parsed.data.contactPhone,
    contactEmail: parsed.data.contactEmail ?? null,
    occasionSlug: parsed.data.occasionSlug,
    eventDate: parsed.data.eventDate ?? null,
    expectedGuests: parsed.data.expectedGuests,
    budgetBdt: parsed.data.budgetBdt ?? null,
    venueMode: parsed.data.venueMode,
    preferredArea: parsed.data.preferredArea ?? null,
    preferredVenueId: parsed.data.preferredVenueId ?? null,
    preferredVenueName: parsed.data.preferredVenueName ?? null,
    customVenueNote: parsed.data.customVenueNote ?? null,
    needsTransport: parsed.data.needsTransport,
    needsAccommodation: parsed.data.needsAccommodation,
    message: parsed.data.message ?? null,
    locale: parsed.data.locale,
  });

  if (parsed.data.newsletterOptIn && parsed.data.contactEmail) {
    await subscribeNewsletter(
      parsed.data.contactEmail,
      parsed.data.locale
    ).catch(() => {});
  }

  return ok(enquiry, 201);
}
