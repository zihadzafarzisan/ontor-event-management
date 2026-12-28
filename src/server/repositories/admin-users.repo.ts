import type { Role } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, tryDb } from "./memory-state";
import { recordAuditLog, type AuditActor } from "./audit-logs.repo";
import type { UserRole } from "./types";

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

const USER_ADMIN_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  preferredLocale: true,
  isActive: true,
  createdAt: true,
} as const;

function mapPrismaUser(u: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
  preferredLocale: string;
  isActive: boolean;
  createdAt: Date;
}): AdminUserView {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    role: u.role as UserRole,
    preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
  };
}

export async function listUsersAdmin(): Promise<AdminUserView[]> {
  return tryDb(
    async () => {
      const rows = await prisma.user.findMany({
        select: USER_ADMIN_SELECT,
        orderBy: { createdAt: "desc" },
      });
      return rows.map(mapPrismaUser);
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
  if (patch.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    throw new Error("SUPER_ADMIN_REQUIRED");
  }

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
        select: USER_ADMIN_SELECT,
      });
      return { previous, updated: mapPrismaUser(row) };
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
