import { CURATED_VENUES } from "@/data/venues-catalog";
import { prisma } from "@/server/db/prisma";
import { getMemory, tryDb } from "./memory-state";
import type { VenueRecord } from "./types";

export async function listVenues(filter?: {
  area?: string;
  q?: string;
  minCapacity?: number;
}): Promise<VenueRecord[]> {
  const area = filter?.area?.trim();
  const q = filter?.q?.trim().toLowerCase();
  const minCapacity =
    typeof filter?.minCapacity === "number" && !Number.isNaN(filter.minCapacity)
      ? filter.minCapacity
      : undefined;

  return tryDb(
    async () => {
      const rows = await prisma.venue.findMany({
        where: {
          isActive: true,
          ...(area && area.toLowerCase() !== "all"
            ? { area: { equals: area, mode: "insensitive" } }
            : {}),
          ...(minCapacity ? { capacityMax: { gte: minCapacity } } : {}),
          ...(q
            ? {
                OR: [
                  { name: { contains: q, mode: "insensitive" } },
                  { area: { contains: q, mode: "insensitive" } },
                  { venueType: { contains: q, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: [{ isPartner: "desc" }, { name: "asc" }],
      });

      if (rows.length === 0 && !area && !q && !minCapacity) {
        return [...CURATED_VENUES];
      }

      return rows.map((v) => ({
        id: v.id,
        slug: v.slug,
        name: v.name,
        area: v.area,
        type: v.venueType,
        capacityMin: v.capacityMin,
        capacityMax: v.capacityMax,
        capacity: v.capacityLabel,
        mapUrl: v.mapUrl,
        isPartner: v.isPartner,
        isActive: v.isActive,
      }));
    },
    () => {
      const mem = getMemory();
      return mem.venues.filter((v) => {
        if (!v.isActive) return false;
        if (
          area &&
          area.toLowerCase() !== "all" &&
          v.area.toLowerCase() !== area.toLowerCase()
        ) {
          return false;
        }
        if (minCapacity && v.capacityMax < minCapacity) {
          return false;
        }
        if (q) {
          const hay = `${v.name} ${v.area} ${v.type}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }
  );
}
