import type {
  ApiErrorPayload,
  PortalApiResult,
  PortalBooking,
  PortalEnquiry,
  PortalGuest,
  PortalLocale,
  PortalQuotation,
  PortalUser,
  UserRole,
} from "./types";

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount || 0).toLocaleString("en-BD")}`;
}

export function formatDate(
  dateStr?: string | null,
  locale: PortalLocale = "en"
): string {
  if (!dateStr) return locale === "en" ? "TBD" : "নির্ধারিত হয়নি";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(locale === "en" ? "en-GB" : "bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function extractUser(data: unknown): PortalUser | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  const candidate =
    obj.user && typeof obj.user === "object"
      ? (obj.user as Record<string, unknown>)
      : obj;
  if (typeof candidate.id === "string" && typeof candidate.email === "string") {
    return {
      id: candidate.id,
      email: candidate.email,
      fullName:
        typeof candidate.fullName === "string"
          ? candidate.fullName
          : candidate.email.split("@")[0],
      phone: typeof candidate.phone === "string" ? candidate.phone : null,
      role: (candidate.role as UserRole) || "CLIENT",
      preferredLocale: candidate.preferredLocale === "bn" ? "bn" : "en",
    };
  }
  return null;
}

export function extractArray<T>(data: unknown, nestedKey?: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && nestedKey) {
    const val = (data as Record<string, unknown>)[nestedKey];
    if (Array.isArray(val)) return val as T[];
  }
  return [];
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "NEW":
    case "DRAFT":
    case "INVITED":
    case "PENDING":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "UNDER_REVIEW":
    case "PENDING_ADVANCE":
    case "PENDING_VERIFICATION":
    case "MAYBE":
    case "REVISION_REQUESTED":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "QUOTED":
    case "SENT":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "APPROVED":
    case "CONFIRMED":
    case "CONVERTED":
    case "VERIFIED_OFFLINE":
    case "CAPTURED":
    case "ATTENDING":
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "REJECTED":
    case "CANCELLED":
    case "DECLINED":
    case "EXPIRED":
    case "CLOSED_LOST":
    case "SPAM":
      return "bg-rose-50 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function portalFetchJson<T = unknown>(
  url: string,
  init?: RequestInit
): Promise<PortalApiResult<T>> {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
  });

  let payload: ({ data?: T } & ApiErrorPayload) | null = null;
  try {
    payload = (await res.json()) as { data?: T } & ApiErrorPayload;
  } catch {
    payload = null;
  }

  return {
    ok: res.ok,
    status: res.status,
    data: payload?.data,
    error: payload?.error,
  };
}

export async function fetchCurrentPortalUser(): Promise<PortalUser | null> {
  const res = await portalFetchJson("/api/v1/me");
  return res.ok ? extractUser(res.data) : null;
}

export async function fetchPortalWorkspaceData(): Promise<{
  enquiries?: PortalEnquiry[];
  quotations?: PortalQuotation[];
  bookings?: PortalBooking[];
}> {
  const [enqRes, quoRes, bkgRes] = await Promise.all([
    portalFetchJson("/api/v1/enquiries"),
    portalFetchJson("/api/v1/quotations"),
    portalFetchJson("/api/v1/bookings"),
  ]);

  return {
    enquiries: enqRes.ok
      ? extractArray<PortalEnquiry>(enqRes.data, "enquiries")
      : undefined,
    quotations: quoRes.ok
      ? extractArray<PortalQuotation>(quoRes.data, "quotations")
      : undefined,
    bookings: bkgRes.ok
      ? extractArray<PortalBooking>(bkgRes.data, "bookings")
      : undefined,
  };
}

export async function fetchBookingGuests(
  bookingId: string
): Promise<PortalGuest[]> {
  if (!bookingId) return [];
  const res = await portalFetchJson(`/api/v1/bookings/${bookingId}/guests`);
  return res.ok ? extractArray<PortalGuest>(res.data, "guests") : [];
}

export async function logoutPortalSession(): Promise<void> {
  await fetch("/api/v1/auth/logout", { method: "POST" });
}
