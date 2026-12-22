import { isDatabaseConfigured, prisma } from "@/server/db/prisma";
import { markDbUnreachable } from "./memory-state";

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
    markDbUnreachable();
    return { mode: "memory", ok: true };
  }
}
