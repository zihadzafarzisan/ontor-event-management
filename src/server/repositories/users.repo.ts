import type { Role } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import type { StoredUser, UserRole } from "./types";

function mapUserRow(u: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  passwordHash: string | null;
  role: Role;
  preferredLocale: string;
  isActive: boolean;
  createdAt: Date;
}): StoredUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    passwordHash: u.passwordHash ?? "",
    role: u.role as UserRole,
    preferredLocale: u.preferredLocale === "bn" ? "bn" : "en",
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
  };
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  return tryDb(
    async () => {
      const u = await prisma.user.findUnique({ where: { email: normalized } });
      if (!u) return null;
      return mapUserRow(u);
    },
    () => {
      const mem = getMemory();
      return mem.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
    }
  );
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  return tryDb(
    async () => {
      const u = await prisma.user.findUnique({ where: { id } });
      if (!u) return null;
      return mapUserRow(u);
    },
    () => {
      const mem = getMemory();
      return mem.users.find((u) => u.id === id) ?? null;
    }
  );
}

export async function createUser(input: {
  email: string;
  fullName: string;
  phone?: string;
  passwordHash: string;
  role?: UserRole;
  preferredLocale?: "en" | "bn";
}): Promise<StoredUser> {
  const normalized = input.email.trim().toLowerCase();
  const role: UserRole = input.role ?? "CLIENT";
  const preferredLocale = input.preferredLocale ?? "en";

  return tryDb(
    async () => {
      const u = await prisma.user.create({
        data: {
          email: normalized,
          fullName: input.fullName.trim(),
          phone: input.phone?.trim() || null,
          passwordHash: input.passwordHash,
          role: role as Role,
          preferredLocale,
        },
      });
      return mapUserRow(u);
    },
    () => {
      const mem = getMemory();
      if (mem.users.some((u) => u.email.toLowerCase() === normalized)) {
        throw new Error("EMAIL_ALREADY_EXISTS");
      }
      const user: StoredUser = {
        id: makeId("usr"),
        email: normalized,
        fullName: input.fullName.trim(),
        phone: input.phone?.trim() || null,
        passwordHash: input.passwordHash,
        role,
        preferredLocale,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      mem.users.push(user);
      return user;
    }
  );
}
