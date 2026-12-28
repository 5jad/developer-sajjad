import { content, type Locale } from "@/lib/content";

export function Document({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={content[locale].dir}>
      <body>{children}</body>
    </html>
  );
}
