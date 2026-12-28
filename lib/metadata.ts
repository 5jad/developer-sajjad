import type { Metadata } from "next";
import { copy, type Locale } from "@/lib/content";

/** Set NEXT_PUBLIC_SITE_URL at build time to emit canonical and hreflang links. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export function pageMetadata(locale: Locale): Metadata {
  const { title, description } = copy[locale];
  return {
    title,
    description,
    openGraph: { title, description, type: "profile", locale: locale === "ar" ? "ar_IQ" : "en_US" },
    ...(siteUrl && {
      metadataBase: new URL(siteUrl),
      alternates: {
        canonical: locale === "ar" ? "/" : "/en/",
        languages: { ar: "/", en: "/en/" },
      },
    }),
  };
}
