import { z } from "zod";
import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import { updateUserAdmin } from "@/server/repositories/admin-cms.repo";
import { findUserById } from "@/server/repositories/users.repo";

const updateUserSchema = z
  .object({
    role: z.enum(["CLIENT", "COORDINATOR", "ADMIN", "SUPER_ADMIN"]).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => data.role !== undefined || data.isActive !== undefined,
    { message: "Provide role or isActive to update." }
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
      "Admin access is required to manage user roles and status.",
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

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const target = await findUserById(id);
  if (!target) {
    return fail("NOT_FOUND", "User not found.", 404);
  }

  if (id === session.id && parsed.data.isActive === false) {
    return fail(
      "SELF_DEACTIVATION_FORBIDDEN",
      "You cannot deactivate your own admin account.",
      400
    );
  }

  if (
    id === session.id &&
    parsed.data.role !== undefined &&
    parsed.data.role !== session.role
  ) {
    return fail(
      "SELF_ROLE_CHANGE_FORBIDDEN",
      "You cannot change your own role.",
      400
    );
  }

  if (
    (parsed.data.role === "SUPER_ADMIN" || target.role === "SUPER_ADMIN") &&
    session.role !== "SUPER_ADMIN"
  ) {
    return fail(
      "SUPER_ADMIN_REQUIRED",
      "Only a Super Admin can assign the Super Admin role or modify a Super Admin account.",
      403
    );
  }

  const updated = await updateUserAdmin(id, parsed.data, {
    id: session.id,
    email: session.email,
    role: session.role,
  });

  if (!updated) {
    return fail("NOT_FOUND", "User not found.", 404);
  }

  return ok(updated);
}
