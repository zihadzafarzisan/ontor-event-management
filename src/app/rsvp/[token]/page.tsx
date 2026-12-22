import type { Metadata } from "next";
import { PublicRsvpCard } from "@/features/rsvp/PublicRsvpCard";

export const metadata: Metadata = {
  title: "Event RSVP",
  description:
    "Respond to your personal event invitation and share dietary preferences with Ontor Event Management.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PublicRsvpPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <section className="min-h-[75vh] bg-ivory py-10 px-4 sm:py-16 sm:px-6">
      <PublicRsvpCard token={token} />
    </section>
  );
}
