"use client";

import { useEffect, useRef, useState } from "react";

import { Certificates } from "@/components/certificates";
import { ProjectDetails } from "@/components/project-details";
import { Rich } from "@/components/rich";
import { Button } from "@/components/ui/button";
import { certificates, content, profile, projects, skills, type Locale } from "@/lib/content";
import type { World } from "@/lib/world";

export function Portfolio({ locale }: { locale: Locale }) {
  const t = content[locale];
  const canvas = useRef<HTMLCanvasElement>(null);
  const hold = useRef<HTMLButtonElement>(null);
  const world = useRef<World | null>(null);
  /** "flat" is the plain page: no WebGL, or the scene is still loading. */
  const [mode, setMode] = useState<"flat" | "world">("flat");

  useEffect(() => {
    let gone = false;
    const words = [t.name, t.roots.title, ...projects.map((p) => p.name[locale]), t.nav.skills, t.nav.certificates, t.ahead.title];
    import("@/lib/world")
      .then(({ startWorld }) => startWorld({ canvas: canvas.current!, hold: hold.current!, words, dir: t.dir }))
      .then((started) => {
        if (gone) return started.stop();
        world.current = started;
        setMode("world");
      })
      .catch(() => {}); // The plain page stays: every chapter is readable without the scene.
    return () => {
      gone = true;
      world.current?.stop();
      world.current = null;
    };
  }, [locale, t]);

  // Chapters grow when the scene starts, so a link to one is followed again.
  useEffect(() => {
    if (mode === "world" && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [mode]);

  const other = locale === "ar" ? { href: "/en/", lang: "en" } : { href: "/", lang: "ar" };
  return (
    <div data-mode={mode} className="group">
      <a href={`#${projects[0].id}`} className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-20 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-3 focus:text-background">
        {t.skip}
      </a>
      <canvas ref={canvas} aria-hidden="true" className="world" />
      <header className="fixed inset-x-0 top-0 z-10 flex items-center px-2 py-2 max-sm:[&_[data-slot=button]]:px-2 sm:px-8">
        <nav aria-label={t.navLabel} className="flex">
          {[["roots", t.nav.roots], [projects[0].id, t.nav.work], ["skills", t.nav.skills], ["certificates", t.nav.certificates], ["ahead", t.nav.ahead], ["contact", t.nav.contact]].map(([id, label]) => (
            <Button key={id} asChild variant="ghost" className={id !== projects[0].id && id !== "contact" ? "max-md:hidden" : ""}><a href={`#${id}`}>{label}</a></Button>
          ))}
        </nav>
        <div className="ms-auto flex">
          <Button asChild variant="ghost"><a href={other.href} hrefLang={other.lang} lang={other.lang}>{t.otherLang}</a></Button>
        </div>
      </header>
      <main className="chapters">
        <section id="start">
          <div>
            <h1>{t.name}</h1>
            <p>{t.intro}</p>
            <button ref={hold} type="button" className="hold"><span>{t.hold}</span></button>
          </div>
        </section>
        <section id="roots"><div><h2>{t.roots.title}</h2><p>{t.roots.text}</p></div></section>
        {projects.map((project) => (
          <section key={project.id} id={project.id}>
            <div>
              <h2>{project.name[locale]}</h2>
              <p><Rich>{project.line[locale]}</Rich></p>
              <p className="mt-1! mb-5 text-base! text-muted-foreground">{project.status[locale]}</p>
              <ProjectDetails project={project} locale={locale} t={t.project} />
            </div>
          </section>
        ))}
        <section id="skills">
          <div>
            <h2>{t.nav.skills}</h2>
            <dl className="mt-2 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-3 text-[0.9375rem] leading-normal sm:gap-x-12 sm:gap-y-4 sm:text-lg">
              {skills.map((group) => (
                <div key={group.name.en}>
                  <dt className="font-medium text-primary">{group.name[locale]}</dt>
                  <dd lang="en" dir="ltr">{group.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section id="certificates">
          <div>
            <h2>{t.nav.certificates}</h2>
            <p className="mb-5">{certificates.map((c) => c.name[locale]).join(locale === "ar" ? "، " : ", ")}</p>
            <Certificates locale={locale} t={t} />
          </div>
        </section>
        <section id="ahead"><div><h2>{t.ahead.title}</h2><p>{t.ahead.text}</p></div></section>
        <section id="contact">
          <div>
            <h2>{t.contact.title}</h2>
            <p>{t.contact.text}</p>
            <div className="mt-6 flex flex-wrap gap-3 max-md:justify-center max-sm:gap-2 max-sm:[&_[data-slot=button]]:px-4">
              <Button asChild size="lg"><a href={`https://wa.me/${profile.whatsapp}`}>{t.contact.whatsapp}</a></Button>
              <Button asChild size="lg" variant="outline"><a href={`mailto:${profile.email}`}>{t.contact.email}</a></Button>
              <Button asChild size="lg" variant="outline"><a href={profile.github}>GitHub</a></Button>
            </div>
            {profile.social.length > 0 && (
              <ul className="mt-3 flex flex-wrap max-md:justify-center max-sm:[&_[data-slot=button]]:px-1.5 max-sm:[&_[data-slot=button]]:text-[0.9375rem] md:-ms-4">
                {profile.social.map((s) => <li key={s.href}><Button asChild variant="ghost"><a href={s.href}>{s.name[locale]}</a></Button></li>)}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
