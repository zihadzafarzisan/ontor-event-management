import { hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  findUserById,
  listBookings,
  listEnquiries,
  listQuotations,
} from "@/server/data/store";
import { fail, ok } from "@/server/http/response";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const user = await findUserById(session.id);
  if (!user) {
    return fail("UNAUTHORIZED", "Session is no longer valid.", 401);
  }

  const isStaff = hasMinRole(user.role, "COORDINATOR");
  const scope = isStaff ? undefined : { userId: user.id };

  const [enquiries, quotations, bookings] = await Promise.all([
    listEnquiries(scope),
    listQuotations(scope),
    listBookings(scope),
  ]);

  return ok({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone ?? null,
      role: user.role,
      preferredLocale: user.preferredLocale ?? "en",
    },
    counts: {
      enquiries: enquiries.length,
      quotations: quotations.length,
      bookings: bookings.length,
    },
  });
}
