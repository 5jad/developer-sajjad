import type { Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/readex-pro/wght.css";
import "@/app/globals.css";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("ar");
export const viewport: Viewport = { themeColor: "#17286f" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
