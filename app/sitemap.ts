import type { MetadataRoute } from "next";
import { industrySlugs } from "@/lib/industries-data";
import { getPosts } from "@/lib/posts";
import { localizePath, regionCodes } from "@/lib/regions";
import { serviceSlugs } from "@/lib/services-data";
import { features, site } from "@/lib/site";

/**
 * Sitemap.
 *
 * Emits unprefixed routes plus `/us/...` and `/ca/...` localized variants with
 * `hreflang` alternates so search engines discover both country practices.
 */
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/about", priority: 0.8, freq: "monthly" },
    { path: "/team", priority: 0.7, freq: "monthly" },
    { path: "/services", priority: 0.9, freq: "monthly" },
    { path: "/accounting-roles", priority: 0.9, freq: "monthly" },
    { path: "/industries", priority: 0.6, freq: "monthly" },
    { path: "/technology-and-security", priority: 0.7, freq: "monthly" },
    { path: "/faqs", priority: 0.6, freq: "monthly" },
    { path: "/contact", priority: 0.9, freq: "monthly" },
    { path: "/privacy-policy", priority: 0.2, freq: "yearly" },
  ];

  const entries: {
    path: string;
    lastModified: Date;
    changeFrequency: "weekly" | "monthly" | "yearly";
    priority: number;
  }[] = staticRoutes.map((route) => ({
    path: route.path || "/",
    lastModified: now,
    changeFrequency: route.freq,
    priority: route.priority,
  }));

  for (const slug of serviceSlugs) {
    entries.push({
      path: `/services/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  for (const slug of industrySlugs) {
    entries.push({
      path: `/industries/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  if (features.insights) {
    entries.push({
      path: "/blog",
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    });

    const posts = await getPosts();
    for (const post of posts) {
      entries.push({
        path: `/blog/${post.slug}`,
        lastModified: new Date(post.updated_at),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  const routes: MetadataRoute.Sitemap = [];
  for (const entry of entries) {
    const languages = {
      "en-US": `${site.url}${localizePath(entry.path, "us")}`,
      "en-CA": `${site.url}${localizePath(entry.path, "ca")}`,
    };

    routes.push({
      url: `${site.url}${entry.path === "/" ? "" : entry.path}`,
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: { languages },
    });

    for (const code of regionCodes) {
      routes.push({
        url: `${site.url}${localizePath(entry.path, code)}`,
        lastModified: entry.lastModified,
        changeFrequency: entry.changeFrequency,
        priority: entry.priority,
        alternates: { languages },
      });
    }
  }

  return routes;
}
