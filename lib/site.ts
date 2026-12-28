import type { Metadata, Viewport } from "next";

import { content, missingContent, type Locale } from "@/lib/content";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Set when the site lives under a path, as on GitHub Pages; plain links need it. */
export const basePath = new URL(siteUrl).pathname.replace(/\/$/, "");

export function pageMetadata(locale: Locale): Metadata {
  const t = content[locale];
  const [arabic, english] = [`${siteUrl}/`, `${siteUrl}/en/`];
  const url = locale === "ar" ? arabic : english;
  const ready = missingContent().length === 0;
  return {
    metadataBase: new URL(siteUrl),
    title: t.title,
    description: t.description,
    alternates: { canonical: url, languages: { ar: arabic, en: english, "x-default": arabic } },
    openGraph: { type: "website", title: t.title, description: t.description, url, locale: locale === "ar" ? "ar_IQ" : "en_US" },
    robots: { index: ready, follow: ready },
  };
}

export const viewport: Viewport = { themeColor: "#040b1c", colorScheme: "dark" };
