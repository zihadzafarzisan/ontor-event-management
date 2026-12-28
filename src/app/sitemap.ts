import type { MetadataRoute } from "next";
import { OCCASIONS, SERVICES } from "@/data/site";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ontorevents.com").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/events", changeFrequency: "weekly", priority: 0.9 },
    { path: "/planner", changeFrequency: "weekly", priority: 0.9 },
    { path: "/services", changeFrequency: "weekly", priority: 0.9 },
    { path: "/gallery", changeFrequency: "weekly", priority: 0.9 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.8 },
    { path: "/vendors/apply", changeFrequency: "monthly", priority: 0.7 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
    { path: "/cookie-policy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/cancellation-policy", changeFrequency: "yearly", priority: 0.4 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => {
    const url = `${SITE_URL}${route.path || "/"}`;
    return {
      url,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  const serviceEntries: MetadataRoute.Sitemap = SERVICES.map((service) => {
    const url = `${SITE_URL}/services/${service.slug}`;
    return {
      url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  const occasionEntries: MetadataRoute.Sitemap = OCCASIONS.map((occasion) => {
    const url = `${SITE_URL}/events/${occasion.id}`;
    return {
      url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          en: url,
          bn: `${url}?lang=bn`,
        },
      },
    };
  });

  return [...staticEntries, ...serviceEntries, ...occasionEntries];
}
