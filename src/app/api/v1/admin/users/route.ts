import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok } from "@/server/http/response";
import { listUsersAdmin } from "@/server/repositories/admin-cms.repo";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }
  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to view users.",
      403
    );
  }

  const users = await listUsersAdmin();
  return ok(users, 200, { total: users.length });
}
