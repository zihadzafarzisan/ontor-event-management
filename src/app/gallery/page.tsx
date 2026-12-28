import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FEATURES } from "@/features/feature-flags";
import { GalleryShowcasePage } from "@/features/gallery/GalleryShowcasePage";

export const metadata: Metadata = {
  title: "Project Gallery",
  description:
    "Explore real weddings, Gaye Holud courtyards, birthdays, rooftop house parties, corporate summits, and Cox's Bazar & Sundarbans retreats produced by Ontor Event Management.",
};

export default function GalleryPage() {
  if (!FEATURES.galleryPage) {
    notFound();
  }

  return <GalleryShowcasePage />;
}
