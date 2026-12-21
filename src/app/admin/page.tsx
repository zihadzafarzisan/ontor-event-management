import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Operations Admin Console | Ontor Event Management",
  description:
    "Internal Ontor Event Management console for lead triage, itemised BDT quotations, offline payment verification, listed venues, and vendor onboarding.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
