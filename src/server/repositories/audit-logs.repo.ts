import type { Prisma, Role } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { makeId, tryDb } from "./memory-state";
import type { UserRole } from "./types";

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
