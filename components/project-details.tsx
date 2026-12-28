"use client";

import { X } from "lucide-react";
import { useRef } from "react";

import { Rich } from "@/components/rich";
import { Button } from "@/components/ui/button";
import type { Content, Locale, Project } from "@/lib/content";

export function ProjectDetails({ project, locale, t }: { project: Project; locale: Locale; t: Content["project"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = `${project.id}-details`;
  return (
    <>
      <Button size="lg" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
        {t.details}<span className="sr-only">: {project.name[locale]}</span>
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        className="details"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div className="p-6 text-start sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <h3 id={title} className="font-display text-5xl leading-snug">{project.name[locale]}</h3>
            <Button variant="ghost" size="icon" aria-label={t.close} onClick={() => dialog.current?.close()}><X aria-hidden /></Button>
          </div>
          <p className="text-muted-foreground">{project.status[locale]}</p>
          <dl className="mt-8 grid gap-6">
            {(["problem", "solution", "decision"] as const).map((key) => (
              <div key={key}>
                <dt className="font-medium text-primary">{t[key]}</dt>
                <dd className="mt-1"><Rich>{project[key][locale]}</Rich></dd>
              </div>
            ))}
            <div>
              <dt className="font-medium text-primary">{t.stack}</dt>
              <dd className="mt-1" lang="en" dir="ltr"><bdi className="block rtl:text-right">{project.stack.join(", ")}</bdi></dd>
            </div>
          </dl>
          {project.site && (
            <Button asChild size="lg" className="mt-8"><a href={project.site}>{t.site}</a></Button>
          )}
          {project.code && (
            <Button asChild size="lg" className="mt-8"><a href={project.code}><span><Rich>{t.code}</Rich></span></a></Button>
          )}
        </div>
      </dialog>
    </>
  );
}
