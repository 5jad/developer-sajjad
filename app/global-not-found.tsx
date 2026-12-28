import "./globals.css";
import Link from "next/link";

import { Document } from "@/components/document";
import { Button } from "@/components/ui/button";
import { content } from "@/lib/content";
import { basePath } from "@/lib/site";

export const metadata = { title: "404", robots: { index: false } };

export default function NotFound() {
  return (
    <Document locale="ar">
      <main className="mx-auto grid min-h-dvh max-w-6xl content-center gap-12 px-5">
        <div>
          <h1 className="mb-5 text-4xl">{content.ar.notFound.title}</h1>
          <Button asChild><Link href="/">{content.ar.notFound.back}</Link></Button>
        </div>
        <div lang="en" dir="ltr">
          <h2 className="mb-5 text-2xl">{content.en.notFound.title}</h2>
          <Button asChild variant="outline"><a href={`${basePath}/en/`}>{content.en.notFound.back}</a></Button>
        </div>
      </main>
    </Document>
  );
}
