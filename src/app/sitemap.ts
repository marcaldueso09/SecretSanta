import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/lib/seo-pages";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const paths = ["", "/new", "/pricing", "/terms", "/privacy", "/refunds", "/contact", ...SEO_PAGES.map((p) => `/${p.slug}`)];
  return paths.map((p) => ({ url: `${SITE.baseUrl}${p}`, lastModified: now, changeFrequency: p === "" ? "weekly" : "monthly", priority: p === "" ? 1 : p.startsWith("/secret-santa") ? 0.8 : 0.5 }));
}
