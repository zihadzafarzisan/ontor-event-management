import type { Metadata } from "next";
import { ClientPortalDashboard } from "@/components/portal/ClientPortalDashboard";

export const metadata: Metadata = {
  title: "My Events Portal | Ontor Event Management",
  description:
    "Access your Ontor Event Management enquiries, itemised BDT quotations, confirmed bookings, offline advance payment proofs, and guest RSVP lists.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ClientPortalPage() {
  return <ClientPortalDashboard />;
}
