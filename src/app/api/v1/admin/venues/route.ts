import { z } from "zod";
import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import {
  createVenueAdmin,
  listVenuesAdmin,
} from "@/server/repositories/admin-cms.repo";

const optionalMapUrlSchema = z.preprocess(
  (val) => {
    if (val === null || val === undefined) return undefined;
    if (typeof val === "string" && val.trim() === "") return undefined;
    return val;
  },
  z
    .string()
    .trim()
    .url("Map URL must be a valid URL starting with http:// or https://.")
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "Map URL must start with http:// or https://."
    )
    .optional()
);

const createVenueSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Venue name must be at least 2 characters.")
      .max(160, "Venue name is too long."),
    area: z
      .string()
      .trim()
      .min(2, "Area must be at least 2 characters.")
      .max(100, "Area name is too long."),
    type: z
      .string()
      .trim()
      .min(2, "Venue type must be at least 2 characters.")
      .max(80, "Venue type is too long."),
    capacityMin: z.coerce
      .number()
      .int("Minimum capacity must be a whole number.")
      .min(10, "Minimum capacity must be at least 10.")
      .max(50_000, "Minimum capacity is too large."),
    capacityMax: z.coerce
      .number()
      .int("Maximum capacity must be a whole number.")
      .min(10, "Maximum capacity must be at least 10.")
      .max(100_000, "Maximum capacity is too large."),
    capacity: z.string().trim().max(40).optional(),
    mapUrl: optionalMapUrlSchema,
    isPartner: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
  })
  .refine((data) => data.capacityMax >= data.capacityMin, {
    message: "Maximum capacity must be greater than or equal to minimum capacity.",
    path: ["capacityMax"],
  });

export async function GET(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }
  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to manage venues.",
      403
    );
  }

  const { searchParams } = new URL(req.url);
  const area = searchParams.get("area")?.trim() || undefined;
  const q = searchParams.get("q")?.trim() || undefined;
  const includeInactiveParam = searchParams.get("includeInactive");
  const includeInactive = includeInactiveParam !== "false";

  const venues = await listVenuesAdmin({ area, q, includeInactive });
  return ok(venues, 200, { total: venues.length });
}

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }
  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to create venues.",
      403
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = createVenueSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const created = await createVenueAdmin(parsed.data, {
    id: session.id,
    email: session.email,
    role: session.role,
  });

  return ok(created, 201);
}
