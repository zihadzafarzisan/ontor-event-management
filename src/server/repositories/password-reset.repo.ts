import crypto from "node:crypto";
import { prisma } from "@/server/db/prisma";
import { getMemory, tryDb } from "./memory-state";
import type { StoredUser } from "./types";
import { findUserByEmail } from "./users.repo";

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface PasswordResetRecord {
  tokenHash: string;
  userId: string;
  email: string;
  expiresAtMs: number;
  used: boolean;
  createdAt: string;
}

const globalForResetTokens = globalThis as unknown as {
  __ontorResetTokens?: Map<string, PasswordResetRecord>;
};

function getTokenStore(): Map<string, PasswordResetRecord> {
  if (!globalForResetTokens.__ontorResetTokens) {
    globalForResetTokens.__ontorResetTokens = new Map<
      string,
      PasswordResetRecord
    >();
  }
  return globalForResetTokens.__ontorResetTokens;
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function pruneExpiredTokens(store: Map<string, PasswordResetRecord>): void {
  const now = Date.now();
  for (const [key, record] of store.entries()) {
    if (record.used || record.expiresAtMs <= now) {
      store.delete(key);
    }
  }
}

export interface CreatedPasswordResetToken {
  token: string;
  expiresAt: string;
  user: StoredUser;
}

export async function createPasswordResetToken(
  email: string
): Promise<CreatedPasswordResetToken | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const user = await findUserByEmail(normalized);
  if (!user || !user.isActive) {
    return null;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAtMs = Date.now() + RESET_TOKEN_TTL_MS;
  const expiresAtDate = new Date(expiresAtMs);
  const expiresAt = expiresAtDate.toISOString();
  const userEmail = user.email.toLowerCase();

  await tryDb(
    async () => {
      await prisma.$transaction(async (tx) => {
        await tx.passwordResetToken.deleteMany({
          where: {
            userId: user.id,
            usedAt: null,
          },
        });

        await tx.passwordResetToken.create({
          data: {
            tokenHash,
            userId: user.id,
            email: userEmail,
            expiresAt: expiresAtDate,
          },
        });
      });
    },
    () => {
      const store = getTokenStore();
      pruneExpiredTokens(store);

      // Invalidate any older pending reset tokens for this user
      for (const [key, existing] of store.entries()) {
        if (existing.userId === user.id || existing.email === userEmail) {
          store.delete(key);
        }
      }

      store.set(tokenHash, {
        tokenHash,
        userId: user.id,
        email: userEmail,
        expiresAtMs,
        used: false,
        createdAt: new Date().toISOString(),
      });
    }
  );

  return {
    token: rawToken,
    expiresAt,
    user,
  };
}

export type ConsumePasswordResetResult =
  | { ok: true; email: string }
  | {
      ok: false;
      reason:
        | "INVALID_TOKEN"
        | "TOKEN_EXPIRED"
        | "TOKEN_ALREADY_USED"
        | "USER_NOT_FOUND";
    };

export async function consumePasswordResetToken(
  token: string,
  newPasswordHash: string
): Promise<ConsumePasswordResetResult> {
  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false, reason: "INVALID_TOKEN" };
  }

  const tokenHash = hashToken(trimmed);

  return tryDb<ConsumePasswordResetResult>(
    async () => {
      const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
      });

      if (!record) {
        return { ok: false, reason: "INVALID_TOKEN" };
      }

      if (record.usedAt) {
        return { ok: false, reason: "TOKEN_ALREADY_USED" };
      }

      const now = new Date();
      if (record.expiresAt.getTime() < now.getTime()) {
        await prisma.passwordResetToken.deleteMany({
          where: { id: record.id },
        });
        return { ok: false, reason: "TOKEN_EXPIRED" };
      }

      return prisma.$transaction(async (tx) => {
        const claimed = await tx.passwordResetToken.updateMany({
          where: {
            id: record.id,
            usedAt: null,
            expiresAt: { gte: now },
          },
          data: { usedAt: now },
        });

        if (claimed.count !== 1) {
          return { ok: false, reason: "TOKEN_ALREADY_USED" } as const;
        }

        const updatedUsers = await tx.user.updateMany({
          where: { id: record.userId },
          data: { passwordHash: newPasswordHash },
        });

        if (updatedUsers.count === 0) {
          return { ok: false, reason: "USER_NOT_FOUND" } as const;
        }

        return { ok: true, email: record.email } as const;
      });
    },
    () => {
      const store = getTokenStore();
      const record = store.get(tokenHash);

      if (!record) {
        return { ok: false, reason: "INVALID_TOKEN" };
      }

      if (record.used) {
        store.delete(tokenHash);
        return { ok: false, reason: "TOKEN_ALREADY_USED" };
      }

      if (Date.now() > record.expiresAtMs) {
        store.delete(tokenHash);
        return { ok: false, reason: "TOKEN_EXPIRED" };
      }

      const mem = getMemory();
      const user = mem.users.find(
        (u) =>
          u.id === record.userId ||
          u.email.toLowerCase() === record.email.toLowerCase()
      );
      if (!user) {
        return { ok: false, reason: "USER_NOT_FOUND" };
      }

      user.passwordHash = newPasswordHash;
      record.used = true;
      store.delete(tokenHash);

      return { ok: true, email: record.email };
    }
  );
}
