import { CURATED_VENUES, type VenueRecord } from "./venues-catalog";
import type { VenueItem } from "./types";

export { CURATED_VENUES, type VenueRecord };
export const VENUES: VenueItem[] = CURATED_VENUES;

export type {
  Locale,
  LocalizedText,
  OccasionItem,
  ServiceItem,
  VenueItem,
  GalleryItem,
} from "./types";

export { SITE_BRAND, UI_COPY } from "./brand";
export { OCCASIONS } from "./occasions";
export { SERVICES } from "./services";
export { STEPS, BENEFITS } from "./steps-benefits";
export { AREAS } from "./areas";
export {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  ONTOR_EVENT_PHOTOS,
  SHOWCASE_CATEGORIES,
  SHOWCASE_PROJECTS,
  type ShowcaseCategoryKey,
  type ShowcaseProject,
} from "./gallery";
export { MAIN_FAQS } from "./faqs";
