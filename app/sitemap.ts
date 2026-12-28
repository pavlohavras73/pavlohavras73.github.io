import type { MetadataRoute } from "next";
import { site, webProjects } from "@/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/fpv/", "/lobby/", "/jarvis/", "/web/", ...webProjects.map((p) => `/web/${p.slug}/`)];
  return pages.map((path) => ({ url: site.url + path }));
}
