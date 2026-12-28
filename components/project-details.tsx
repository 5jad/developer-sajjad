import { Details } from "@/components/details";
import { Rich } from "@/components/rich";
import { Button } from "@/components/ui/button";
import type { Content, Locale, Project } from "@/lib/content";

export function ProjectDetails({ project, locale, t }: { project: Project; locale: Locale; t: Content["project"] }) {
  return (
    <Details
      id={`${project.id}-details`}
      title={project.name[locale]}
      open={<>{t.details}<span className="sr-only">: {project.name[locale]}</span></>}
      close={t.close}
    >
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
    </Details>
  );
}
