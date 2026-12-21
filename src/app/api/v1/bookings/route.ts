import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { listBookings } from "@/server/data/store";
import { fail, ok } from "@/server/http/response";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const isStaff = hasMinRole(session.role, "COORDINATOR");
  const bookings = await listBookings(
    isStaff ? undefined : { userId: session.id }
  );

  return ok(bookings, 200, { total: bookings.length });
}
