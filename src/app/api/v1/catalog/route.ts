import {
  AREAS,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  MAIN_FAQS,
  OCCASIONS,
  SERVICES,
} from "@/data/site";
import { listVenues } from "@/server/data/store";
import { ok } from "@/server/http/response";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawLocale = searchParams.get("locale");
  const locale = rawLocale === "bn" ? "bn" : "en";

  const venues = await listVenues();

  return ok({
    locale,
    occasions: OCCASIONS,
    services: SERVICES,
    areas: AREAS,
    venues,
    galleryCategories: GALLERY_CATEGORIES,
    gallery: GALLERY_ITEMS,
    faqs: MAIN_FAQS,
  });
}
