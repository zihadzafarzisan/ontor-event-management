import { listVenues } from "@/server/data/store";
import { ok } from "@/server/http/response";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const area = searchParams.get("area")?.trim() || undefined;
  const q = searchParams.get("q")?.trim() || undefined;
  const minCapacityRaw = searchParams.get("minCapacity");
  const minCapacityNum = minCapacityRaw ? Number(minCapacityRaw) : undefined;
  const minCapacity =
    typeof minCapacityNum === "number" &&
    Number.isFinite(minCapacityNum) &&
    minCapacityNum > 0
      ? Math.floor(minCapacityNum)
      : undefined;

  const venues = await listVenues({
    area: area && area !== "ALL" ? area : undefined,
    q,
    minCapacity,
  });

  return ok(venues, 200, { total: venues.length });
}
