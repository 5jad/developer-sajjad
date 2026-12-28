import { content, type Locale } from "@/lib/content";

// Runs before paint so a saved light theme does not flash dark.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch{}`;

export function Document({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={content[locale].dir} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- app router root layout */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
