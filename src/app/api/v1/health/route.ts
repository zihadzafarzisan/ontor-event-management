import { getDatabaseHealth } from "@/server/data/store";
import { ok } from "@/server/http/response";

export async function GET() {
  const database = await getDatabaseHealth();
  return ok(
    {
      status: database.ok ? "ok" : "degraded",
      service: "ontor-event-management",
      version: "1.0.0",
      database,
      uptimeSec: Math.round(process.uptime()),
    },
    database.ok ? 200 : 503
  );
}
