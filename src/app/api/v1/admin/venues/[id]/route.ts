import { z } from "zod";
import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import { updateVenueAdmin } from "@/server/repositories/admin-cms.repo";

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

const updateVenueSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    area: z.string().trim().min(2).max(100).optional(),
    type: z.string().trim().min(2).max(80).optional(),
    capacityMin: z.coerce.number().int().min(10).max(50_000).optional(),
    capacityMax: z.coerce.number().int().min(10).max(100_000).optional(),
    capacity: z.string().trim().max(40).optional(),
    mapUrl: optionalMapUrlSchema,
    isPartner: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => Object.values(data).some((v) => v !== undefined),
    { message: "Provide at least one venue field to update." }
  )
  .refine(
    (data) =>
      data.capacityMin === undefined ||
      data.capacityMax === undefined ||
      data.capacityMax >= data.capacityMin,
    {
      message:
        "Maximum capacity must be greater than or equal to minimum capacity.",
      path: ["capacityMax"],
    }
  );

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
      "Admin access is required to update venues.",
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

  const parsed = updateVenueSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const updated = await updateVenueAdmin(id, parsed.data, {
    id: session.id,
    email: session.email,
    role: session.role,
  });

  if (!updated) {
    return fail("NOT_FOUND", "Venue not found.", 404);
  }

  return ok(updated);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }
  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to deactivate venues.",
      403
    );
  }

  const { id } = await context.params;

  const updated = await updateVenueAdmin(
    id,
    { isActive: false },
    {
      id: session.id,
      email: session.email,
      role: session.role,
    }
  );

  if (!updated) {
    return fail("NOT_FOUND", "Venue not found.", 404);
  }

  return ok(updated);
}
