import type { Metadata, Viewport } from "next";

import { content, missingContent, type Locale } from "@/lib/content";

/** The public address. Without it, pages leave out canonical links and the sitemap is empty. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export function pageMetadata(locale: Locale): Metadata {
  const t = content[locale];
  const path = locale === "ar" ? "/" : "/en/";
  const ready = missingContent().length === 0;
  return {
    ...(siteUrl && {
      metadataBase: new URL(siteUrl),
      alternates: { canonical: path, languages: { ar: "/", en: "/en/", "x-default": "/" } },
    }),
    title: t.title,
    description: t.description,
    openGraph: { type: "website", title: t.title, description: t.description, ...(siteUrl && { url: path }), locale: locale === "ar" ? "ar_IQ" : "en_US" },
    robots: { index: ready, follow: ready },
  };
}

export const viewport: Viewport = { themeColor: "#040b1c", colorScheme: "dark" };
