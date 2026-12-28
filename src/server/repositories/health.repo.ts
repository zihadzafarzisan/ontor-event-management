import { isDatabaseConfigured, prisma } from "@/server/db/prisma";
import { isMemoryFallbackAllowed, markDbUnreachable } from "./memory-state";

export async function getDatabaseHealth(): Promise<{
  mode: "postgresql" | "memory";
  ok: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { mode: "memory", ok: true };
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { mode: "postgresql", ok: true };
  } catch {
    if (isMemoryFallbackAllowed()) {
      markDbUnreachable();
      return { mode: "memory", ok: true };
    }
    return { mode: "postgresql", ok: false };
  }
}
