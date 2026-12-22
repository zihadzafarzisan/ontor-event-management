export type Locale = "en" | "bn";

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface OccasionItem {
  id: string;
  category: "social" | "corporate" | "cultural" | "special";
  title: LocalizedText;
  hook: LocalizedText;
  gradient: string;
  serviceSlug?: string;
}

export interface ServiceItem {
  slug: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  tagline: LocalizedText;
  hook: LocalizedText;
  description: LocalizedText;
  gradient: string;
  deliverables: LocalizedText[];
  faqs: { q: LocalizedText; a: LocalizedText }[];
}

export interface VenueItem {
  id: string;
  slug?: string;
  name: string;
  area: string;
  type: string;
  capacityMin?: number;
  capacityMax?: number;
  capacity: string;
  mapUrl: string;
  isPartner?: boolean;
  isActive?: boolean;
}

export interface GalleryItem {
  id: string;
  title: LocalizedText;
  category: string;
  subtitle: LocalizedText;
  gradient: string;
}
