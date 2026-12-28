import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { ar: `${siteUrl}/`, en: `${siteUrl}/en/` };
  return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
}
