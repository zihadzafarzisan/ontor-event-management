import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FEATURES } from "@/features/feature-flags";
import { EventsCatalogPage } from "@/features/events/EventsCatalogPage";

export const metadata: Metadata = {
  title: "Events We Plan",
  description:
    "Explore all 18 event types planned by Ontor Event Management across Dhaka, Cox's Bazar, and the Sundarbans: weddings, Holud, birthdays, corporate summits, and retreats.",
};

export default function EventsPage() {
  if (!FEATURES.eventsPages) {
    notFound();
  }

  return <EventsCatalogPage />;
}
