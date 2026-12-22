import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok } from "@/server/http/response";
import { listAuditLogs } from "@/server/repositories/admin-cms.repo";

export async function GET(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }
  if (!hasMinRole(session.role, "ADMIN")) {
    return fail(
      "FORBIDDEN",
      "Admin access is required to view audit logs.",
      403
    );
  }

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get("entityType")?.trim() || undefined;
  const action = searchParams.get("action")?.trim() || undefined;
  const limitRaw = searchParams.get("limit");
  const parsedLimit = limitRaw ? Number(limitRaw) : undefined;
  const limit =
    typeof parsedLimit === "number" &&
    Number.isFinite(parsedLimit) &&
    parsedLimit > 0
      ? Math.min(200, Math.floor(parsedLimit))
      : 50;

  const logs = await listAuditLogs({
    entityType: entityType && entityType !== "ALL" ? entityType : undefined,
    action,
    limit,
  });

  return ok(logs, 200, { total: logs.length });
}
