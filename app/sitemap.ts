import type { MetadataRoute } from "next";
import { allAnimations } from "@/lib/animations";
import { SITE_URL, animationPath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/library`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/playground`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const animations: MetadataRoute.Sitemap = allAnimations.map((item) => ({
    url: `${SITE_URL}${animationPath(item)}`,
    lastModified: new Date(item.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...pages, ...animations];
}
