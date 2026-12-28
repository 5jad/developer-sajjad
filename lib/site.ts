import type { Metadata, Viewport } from "next";

import { content, missingContent, type Locale } from "@/lib/content";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function pageMetadata(locale: Locale): Metadata {
  const t = content[locale];
  const path = locale === "ar" ? "/" : "/en/";
  const ready = missingContent().length === 0;
  return {
    metadataBase: new URL(siteUrl),
    title: t.title,
    description: t.description,
    alternates: { canonical: path, languages: { ar: "/", en: "/en/", "x-default": "/" } },
    openGraph: { type: "website", title: t.title, description: t.description, url: path, locale: locale === "ar" ? "ar_IQ" : "en_US" },
    robots: { index: ready, follow: ready },
  };
}

export const viewport: Viewport = { themeColor: "#0a1730", colorScheme: "dark light" };
