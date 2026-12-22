import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import { recordAuditLog, type AuditActor } from "./audit-logs.repo";
import type { VenueRecord } from "./types";

export interface CreateVenueAdminInput {
  name: string;
  area: string;
  type: string;
  capacityMin: number;
  capacityMax: number;
  capacity?: string;
  mapUrl?: string;
  isPartner?: boolean;
  isActive?: boolean;
}

export interface UpdateVenueAdminPatch {
  name?: string;
  area?: string;
  type?: string;
  capacityMin?: number;
  capacityMax?: number;
  capacity?: string;
  mapUrl?: string;
  isPartner?: boolean;
  isActive?: boolean;
}

function slugifyVenueName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "venue";
}

function formatCapacityLabel(
  minCap: number,
  maxCap: number,
  provided?: string
): string {
  const trimmed = provided?.trim();
  if (trimmed) return trimmed;
  if (maxCap >= 100) {
    const rounded = Math.max(minCap, Math.floor(maxCap / 50) * 50);
    return `${rounded.toLocaleString("en-US")}+`;
  }
  return `${minCap}-${maxCap}`;
}

function buildDefaultMapUrl(name: string, area: string): string {
  const q = encodeURIComponent(`${name.trim()} ${area.trim()} Bangladesh`);
  return `https://maps.google.com/?q=${q}`;
}

function mapPrismaVenue(v: {
  id: string;
  slug: string;
  name: string;
  area: string;
  venueType: string;
  capacityMin: number;
  capacityMax: number;
  capacityLabel: string;
  mapUrl: string;
  isPartner: boolean;
  isActive: boolean;
}): VenueRecord {
  return {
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
  };
}

export async function listVenuesAdmin(filter?: {
  area?: string;
  q?: string;
  includeInactive?: boolean;
}): Promise<VenueRecord[]> {
  const area = filter?.area?.trim();
  const q = filter?.q?.trim().toLowerCase();
  const includeInactive = filter?.includeInactive ?? true;

  return tryDb(
    async () => {
      const rows = await prisma.venue.findMany({
        where: {
          ...(includeInactive ? {} : { isActive: true }),
          ...(area && area.toLowerCase() !== "all"
            ? { area: { equals: area, mode: "insensitive" } }
            : {}),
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
        orderBy: [{ isActive: "desc" }, { isPartner: "desc" }, { name: "asc" }],
      });
      return rows.map(mapPrismaVenue);
    },
    () => {
      const mem = getMemory();
      return mem.venues.filter((v) => {
        if (!includeInactive && !v.isActive) return false;
        if (
          area &&
          area.toLowerCase() !== "all" &&
          v.area.toLowerCase() !== area.toLowerCase()
        ) {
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

export async function createVenueAdmin(
  input: CreateVenueAdminInput,
  actor: AuditActor
): Promise<VenueRecord> {
  const name = input.name.trim();
  const area = input.area.trim();
  const type = input.type.trim();
  const capacityMin = Math.max(10, Math.round(input.capacityMin));
  const capacityMax = Math.max(capacityMin, Math.round(input.capacityMax));
  const capacity = formatCapacityLabel(capacityMin, capacityMax, input.capacity);
  const mapUrl = input.mapUrl?.trim() || buildDefaultMapUrl(name, area);
  const isPartner = Boolean(input.isPartner);
  const isActive = input.isActive ?? true;

  const baseSlug = slugifyVenueName(name);

  const created = await tryDb(
    async () => {
      const existing = await prisma.venue.findUnique({
        where: { slug: baseSlug },
      });
      const slug = existing
        ? `${baseSlug}-${makeId("v").slice(-4)}`
        : baseSlug;

      const row = await prisma.venue.create({
        data: {
          slug,
          name,
          area,
          venueType: type,
          capacityMin,
          capacityMax,
          capacityLabel: capacity,
          mapUrl,
          isPartner,
          isActive,
        },
      });
      return mapPrismaVenue(row);
    },
    () => {
      const mem = getMemory();
      const slugExists = mem.venues.some(
        (v) => v.slug === baseSlug || v.id === baseSlug
      );
      const slug = slugExists
        ? `${baseSlug}-${makeId("v").slice(-4)}`
        : baseSlug;

      const venue: VenueRecord = {
        id: slug,
        slug,
        name,
        area,
        type,
        capacityMin,
        capacityMax,
        capacity,
        mapUrl,
        isPartner,
        isActive,
      };
      mem.venues.unshift(venue);
      return venue;
    }
  );

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "VENUE_CREATED",
    entityType: "VENUE",
    entityId: created.id,
    summary: `Added venue "${created.name}" in ${created.area} (${created.type}, capacity ${created.capacity}).`,
    after: created,
  });

  return created;
}

export async function updateVenueAdmin(
  id: string,
  patch: UpdateVenueAdminPatch,
  actor: AuditActor
): Promise<VenueRecord | null> {
  const result = await tryDb<{
    previous: VenueRecord;
    updated: VenueRecord;
  } | null>(
    async () => {
      const existing = await prisma.venue.findFirst({
        where: { OR: [{ id }, { slug: id }] },
      });
      if (!existing) return null;
      const previous = mapPrismaVenue(existing);

      const nextMin =
        patch.capacityMin !== undefined
          ? Math.max(10, Math.round(patch.capacityMin))
          : existing.capacityMin;
      const nextMax =
        patch.capacityMax !== undefined
          ? Math.max(nextMin, Math.round(patch.capacityMax))
          : Math.max(nextMin, existing.capacityMax);
      const nextCapacityLabel =
        patch.capacity !== undefined
          ? patch.capacity.trim() || formatCapacityLabel(nextMin, nextMax)
          : patch.capacityMin !== undefined || patch.capacityMax !== undefined
            ? formatCapacityLabel(nextMin, nextMax)
            : existing.capacityLabel;

      const row = await prisma.venue.update({
        where: { id: existing.id },
        data: {
          ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
          ...(patch.area !== undefined ? { area: patch.area.trim() } : {}),
          ...(patch.type !== undefined ? { venueType: patch.type.trim() } : {}),
          capacityMin: nextMin,
          capacityMax: nextMax,
          capacityLabel: nextCapacityLabel,
          ...(patch.mapUrl !== undefined
            ? { mapUrl: patch.mapUrl.trim() || existing.mapUrl }
            : {}),
          ...(patch.isPartner !== undefined
            ? { isPartner: patch.isPartner }
            : {}),
          ...(patch.isActive !== undefined
            ? {
                isActive: patch.isActive,
                deletedAt: patch.isActive ? null : new Date(),
              }
            : {}),
        },
      });
      return { previous, updated: mapPrismaVenue(row) };
    },
    () => {
      const mem = getMemory();
      const target = mem.venues.find((v) => v.id === id || v.slug === id);
      if (!target) return null;
      const previous: VenueRecord = { ...target };

      if (patch.name !== undefined) target.name = patch.name.trim();
      if (patch.area !== undefined) target.area = patch.area.trim();
      if (patch.type !== undefined) target.type = patch.type.trim();
      if (patch.capacityMin !== undefined) {
        target.capacityMin = Math.max(10, Math.round(patch.capacityMin));
      }
      if (patch.capacityMax !== undefined) {
        target.capacityMax = Math.max(
          target.capacityMin,
          Math.round(patch.capacityMax)
        );
      }
      if (patch.capacity !== undefined) {
        target.capacity =
          patch.capacity.trim() ||
          formatCapacityLabel(target.capacityMin, target.capacityMax);
      } else if (
        patch.capacityMin !== undefined ||
        patch.capacityMax !== undefined
      ) {
        target.capacity = formatCapacityLabel(
          target.capacityMin,
          target.capacityMax
        );
      }
      if (patch.mapUrl !== undefined && patch.mapUrl.trim()) {
        target.mapUrl = patch.mapUrl.trim();
      }
      if (patch.isPartner !== undefined) {
        target.isPartner = patch.isPartner;
      }
      if (patch.isActive !== undefined) {
        target.isActive = patch.isActive;
      }

      return { previous, updated: { ...target } };
    }
  );

  if (!result) return null;
  const { previous, updated } = result;

  let action = "VENUE_UPDATED";
  let summary = `Updated venue details for "${updated.name}" (${updated.area}).`;
  if (patch.isActive === false) {
    action = "VENUE_DEACTIVATED";
    summary = `Deactivated venue "${updated.name}" (${updated.area}) from active listings.`;
  } else if (patch.isActive === true && !previous.isActive) {
    action = "VENUE_ACTIVATED";
    summary = `Re-activated venue "${updated.name}" (${updated.area}) in active listings.`;
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType: "VENUE",
    entityId: updated.id,
    summary,
    before: previous,
    after: updated,
  });

  return updated;
}
