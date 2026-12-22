import type { Prisma, Role, VendorApplicationStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import type {
  StoredVendorApplication,
  UserRole,
  VenueRecord,
} from "./types";

export interface StoredAuditLog {
  id: string;
  actorId?: string | null;
  actorEmail: string;
  actorRole: UserRole | "SYSTEM";
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface AuditActor {
  id: string;
  email: string;
  role: UserRole;
}

export interface RecordAuditLogInput {
  actorId?: string | null;
  actorEmail: string;
  actorRole: UserRole | "SYSTEM";
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  before?: unknown;
  after?: unknown;
}

export interface AdminUserView {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  preferredLocale: "en" | "bn";
  isActive: boolean;
  createdAt: string;
}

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

const globalForAudit = globalThis as unknown as {
  __ontorAuditLogs?: StoredAuditLog[];
};

function createInitialAuditLogs(): StoredAuditLog[] {
  const now = Date.now();
  return [
    {
      id: "aud_seed_1",
      actorId: "usr_admin_demo",
      actorEmail: "admin@ontorevents.com",
      actorRole: "ADMIN",
      action: "VENUE_UPDATED",
      entityType: "VENUE",
      entityId: "sheraton",
      summary: "Confirmed partner status and capacity listing for Sheraton Dhaka (Banani).",
      createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
    },
    {
      id: "aud_seed_2",
      actorId: "usr_admin_demo",
      actorEmail: "admin@ontorevents.com",
      actorRole: "ADMIN",
      action: "VENDOR_REVIEW_STARTED",
      entityType: "VENDOR",
      entityId: "vnd_seed_1",
      summary: "Moved Dhaka Royal Florals & Stagecraft application into active review queue.",
      createdAt: new Date(now - 1000 * 60 * 95).toISOString(),
    },
    {
      id: "aud_seed_3",
      actorId: "usr_admin_demo",
      actorEmail: "admin@ontorevents.com",
      actorRole: "ADMIN",
      action: "PAYMENT_QUEUED",
      entityType: "PAYMENT",
      entityId: "pay_seed_1",
      summary: "Logged offline advance deposit verification check for booking BK-2026-0001.",
      createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
    },
  ];
}

function getAuditStore(): StoredAuditLog[] {
  if (!globalForAudit.__ontorAuditLogs) {
    globalForAudit.__ontorAuditLogs = createInitialAuditLogs();
  }
  return globalForAudit.__ontorAuditLogs;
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

function mapPrismaVendor(v: {
  id: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  serviceCategory: string;
  coverageAreas: string[];
  portfolioUrl: string | null;
  notes: string | null;
  status: string;
  createdAt: Date;
}): StoredVendorApplication {
  return {
    id: v.id,
    businessName: v.businessName,
    contactName: v.contactPerson,
    phone: v.phone,
    email: v.email,
    category: v.serviceCategory,
    serviceAreas: v.coverageAreas,
    portfolioUrl: v.portfolioUrl,
    notes: v.notes,
    status: v.status as StoredVendorApplication["status"],
    createdAt: v.createdAt.toISOString(),
  };
}

function mapPrismaAudit(row: {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  afterJson: Prisma.JsonValue | null;
  createdAt: Date;
  actor?: { email: string; role: Role } | null;
}): StoredAuditLog {
  const meta =
    row.afterJson &&
    typeof row.afterJson === "object" &&
    !Array.isArray(row.afterJson)
      ? (row.afterJson as Record<string, unknown>)
      : {};

  const actorEmail =
    row.actor?.email ||
    (typeof meta.actorEmail === "string" ? meta.actorEmail : "system@ontorevents.com");
  const actorRole =
    (row.actor?.role as UserRole | undefined) ||
    (typeof meta.actorRole === "string"
      ? (meta.actorRole as UserRole | "SYSTEM")
      : "SYSTEM");
  const summary =
    typeof meta.summary === "string" && meta.summary.trim()
      ? meta.summary
      : `${row.action} on ${row.entityType} (${row.entityId})`;

  return {
    id: row.id,
    actorId: row.actorId,
    actorEmail,
    actorRole,
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId,
    summary,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function recordAuditLog(
  input: RecordAuditLogInput
): Promise<StoredAuditLog> {
  const entityType = input.entityType.trim().toUpperCase();
  const action = input.action.trim().toUpperCase();
  const summary = input.summary.trim();

  const memFallback = (): StoredAuditLog => {
    const store = getAuditStore();
    const entry: StoredAuditLog = {
      id: makeId("aud"),
      actorId: input.actorId ?? null,
      actorEmail: input.actorEmail,
      actorRole: input.actorRole,
      action,
      entityType,
      entityId: input.entityId,
      summary,
      createdAt: new Date().toISOString(),
    };
    store.unshift(entry);
    return entry;
  };

  return tryDb(
    async () => {
      const afterPayload: Record<string, unknown> = {
        summary,
        actorEmail: input.actorEmail,
        actorRole: input.actorRole,
      };
      if (input.after !== undefined) {
        afterPayload.payload = input.after;
      }

      const created = await prisma.auditLog.create({
        data: {
          actorId: input.actorId ?? null,
          action,
          entityType,
          entityId: input.entityId,
          beforeJson:
            input.before !== undefined
              ? (input.before as Prisma.InputJsonValue)
              : undefined,
          afterJson: afterPayload as Prisma.InputJsonValue,
        },
        include: {
          actor: { select: { email: true, role: true } },
        },
      });
      return mapPrismaAudit(created);
    },
    memFallback
  );
}

export async function listAuditLogs(filter?: {
  entityType?: string;
  action?: string;
  limit?: number;
}): Promise<StoredAuditLog[]> {
  const entityType = filter?.entityType?.trim().toUpperCase();
  const action = filter?.action?.trim().toUpperCase();
  const limitRaw = filter?.limit ?? 50;
  const limit = Math.min(200, Math.max(1, Math.floor(limitRaw)));

  const normalizedEntity =
    entityType && entityType !== "ALL" ? entityType : undefined;

  return tryDb(
    async () => {
      const rows = await prisma.auditLog.findMany({
        where: {
          ...(normalizedEntity ? { entityType: normalizedEntity } : {}),
          ...(action
            ? { action: { contains: action, mode: "insensitive" } }
            : {}),
        },
        include: {
          actor: { select: { email: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      return rows.map(mapPrismaAudit);
    },
    () => {
      const store = getAuditStore();
      return store
        .filter((entry) => {
          if (
            normalizedEntity &&
            entry.entityType.toUpperCase() !== normalizedEntity
          ) {
            return false;
          }
          if (action && !entry.action.toUpperCase().includes(action)) {
            return false;
          }
          return true;
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, limit);
    }
  );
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

export async function reviewVendorApplication(
  id: string,
  status: "APPROVED" | "REJECTED",
  actor: AuditActor,
  note?: string
): Promise<StoredVendorApplication | null> {
  const cleanNote = note?.trim();

  const result = await tryDb<{
    previousStatus: string;
    updated: StoredVendorApplication;
  } | null>(
    async () => {
      const existing = await prisma.vendorApplication.findUnique({
        where: { id },
      });
      if (!existing) return null;

      const mergedNotes = cleanNote
        ? existing.notes
          ? `${existing.notes} | Review note: ${cleanNote}`
          : `Review note: ${cleanNote}`
        : existing.notes;

      const row = await prisma.vendorApplication.update({
        where: { id },
        data: {
          status: status as VendorApplicationStatus,
          reviewedById: actor.id,
          notes: mergedNotes,
        },
      });
      return {
        previousStatus: existing.status,
        updated: mapPrismaVendor(row),
      };
    },
    () => {
      const mem = getMemory();
      const target = mem.vendorApplications.find((v) => v.id === id);
      if (!target) return null;
      const previousStatus = target.status;

      target.status = status;
      if (cleanNote) {
        target.notes = target.notes
          ? `${target.notes} | Review note: ${cleanNote}`
          : `Review note: ${cleanNote}`;
      }
      return { previousStatus, updated: { ...target } };
    }
  );

  if (!result) return null;
  const { previousStatus, updated } = result;

  const action = status === "APPROVED" ? "VENDOR_APPROVED" : "VENDOR_REJECTED";
  const summary = cleanNote
    ? `${status === "APPROVED" ? "Approved" : "Rejected"} vendor "${updated.businessName}" (${updated.category}). Note: ${cleanNote}`
    : `${status === "APPROVED" ? "Approved" : "Rejected"} vendor "${updated.businessName}" (${updated.category}).`;

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType: "VENDOR",
    entityId: updated.id,
    summary,
    before: { status: previousStatus },
    after: { status: updated.status, note: cleanNote ?? null },
  });

  return updated;
}

export async function listUsersAdmin(): Promise<AdminUserView[]> {
  return tryDb(
    async () => {
      const rows = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          preferredLocale: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return rows.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        role: u.role as UserRole,
        preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
      }));
    },
    () => {
      const mem = getMemory();
      return mem.users.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        phone: u.phone ?? null,
        role: u.role,
        preferredLocale: u.preferredLocale,
        isActive: u.isActive,
        createdAt: u.createdAt,
      }));
    }
  );
}

export async function updateUserAdmin(
  id: string,
  patch: { role?: UserRole; isActive?: boolean },
  actor: AuditActor
): Promise<AdminUserView | null> {
  const result = await tryDb<{
    previous: { role: UserRole; isActive: boolean; email: string };
    updated: AdminUserView;
  } | null>(
    async () => {
      const existing = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });
      if (!existing) return null;
      const previous = {
        role: existing.role as UserRole,
        isActive: existing.isActive,
        email: existing.email,
      };

      const row = await prisma.user.update({
        where: { id },
        data: {
          ...(patch.role !== undefined ? { role: patch.role as Role } : {}),
          ...(patch.isActive !== undefined
            ? { isActive: patch.isActive }
            : {}),
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          preferredLocale: true,
          isActive: true,
          createdAt: true,
        },
      });
      const updated: AdminUserView = {
        id: row.id,
        email: row.email,
        fullName: row.fullName,
        phone: row.phone,
        role: row.role as UserRole,
        preferredLocale: row.preferredLocale === "bn" ? "bn" : "en",
        isActive: row.isActive,
        createdAt: row.createdAt.toISOString(),
      };
      return { previous, updated };
    },
    () => {
      const mem = getMemory();
      const target = mem.users.find((u) => u.id === id);
      if (!target) return null;
      const previous = {
        role: target.role,
        isActive: target.isActive,
        email: target.email,
      };

      if (patch.role !== undefined) target.role = patch.role;
      if (patch.isActive !== undefined) target.isActive = patch.isActive;

      const updated: AdminUserView = {
        id: target.id,
        email: target.email,
        fullName: target.fullName,
        phone: target.phone ?? null,
        role: target.role,
        preferredLocale: target.preferredLocale,
        isActive: target.isActive,
        createdAt: target.createdAt,
      };
      return { previous, updated };
    }
  );

  if (!result) return null;
  const { previous, updated } = result;

  const changes: string[] = [];
  if (patch.role !== undefined && patch.role !== previous.role) {
    changes.push(`role ${previous.role} -> ${patch.role}`);
  }
  if (patch.isActive !== undefined && patch.isActive !== previous.isActive) {
    changes.push(patch.isActive ? "status -> ACTIVE" : "status -> INACTIVE");
  }
  const changeDesc =
    changes.length > 0 ? changes.join(", ") : "account settings confirmed";

  const action =
    patch.isActive === false
      ? "USER_DEACTIVATED"
      : patch.role !== undefined
        ? "USER_ROLE_UPDATED"
        : "USER_UPDATED";

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType: "USER",
    entityId: updated.id,
    summary: `Updated user ${updated.email}: ${changeDesc}.`,
    before: previous,
    after: { role: updated.role, isActive: updated.isActive },
  });

  return updated;
}
