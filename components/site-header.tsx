"use client";

import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { content, type Locale } from "@/lib/content";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = content[locale];
  const other = locale === "ar" ? "en" : "ar";
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = Object.entries(t.nav);

  return (
    <header
      className="sticky top-0 z-10 border-b border-border bg-background"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex min-h-[calc(4rem-1px)] max-w-6xl flex-wrap items-center gap-x-1 px-5">
        <a href="#top" className="me-auto inline-flex min-h-11 items-center text-xl font-semibold">{t.name}</a>
        <Button ref={menuButton} variant="ghost" size="icon" className="md:hidden" aria-label={t.menu} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </Button>
        <nav id="site-nav" aria-label={t.navLabel} className={`${open ? "block" : "hidden"} w-full max-md:order-last max-md:pb-4 md:block md:w-auto`}>
          <ul className="md:flex">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md text-muted-foreground transition-colors hover:text-foreground md:px-3">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <Button asChild variant="ghost" className="px-3">
          <a href={other === "ar" ? "/" : "/en/"} lang={other} hrefLang={other}>{t.otherLang}</a>
        </Button>
        <ThemeToggle label={t.lightMode} />
      </div>
    </header>
  );
}
