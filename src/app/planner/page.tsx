import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FEATURES } from "@/features/feature-flags";
import { PlannerPageShell } from "@/features/planner/PlannerPageShell";

export const metadata: Metadata = {
  title: "Event Planner",
  description:
    "Plan your event online across Dhaka, Cox's Bazar, and the Sundarbans. Pick your event type, guest count, and preferred venue to receive a free itemised BDT quotation.",
};

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ occasion?: string | string[]; area?: string | string[] }>;
}) {
  if (!FEATURES.eventPlanner) {
    notFound();
  }

  const sp = await searchParams;
  const occasionParam = Array.isArray(sp.occasion) ? sp.occasion[0] : sp.occasion;
  const areaParam = Array.isArray(sp.area) ? sp.area[0] : sp.area;

  return (
    <PlannerPageShell
      initialOccasionId={typeof occasionParam === "string" ? occasionParam : undefined}
      initialArea={typeof areaParam === "string" ? areaParam : undefined}
    />
  );
}
