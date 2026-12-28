import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OCCASIONS } from "@/data/site";
import { FEATURES } from "@/features/feature-flags";
import { EventDetailPage } from "@/features/events/EventDetailPage";

export function generateStaticParams() {
  return OCCASIONS.map((occasion) => ({ id: occasion.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const occasion = OCCASIONS.find((item) => item.id === id);
  if (!occasion) {
    return { title: "Event Not Found" };
  }

  return {
    title: occasion.title.en,
    description: occasion.hook.en,
  };
}

export default async function SingleEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!FEATURES.eventsPages) {
    notFound();
  }

  const { id } = await params;
  const occasion = OCCASIONS.find((item) => item.id === id);

  if (!occasion) {
    notFound();
  }

  return <EventDetailPage occasion={occasion} />;
}
