import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";

import { Rich } from "@/components/rich";
import { ServiceArt } from "@/components/service-art";
import { SiteHeader } from "@/components/site-header";
import { SystemStage } from "@/components/system-stage";
import { Button } from "@/components/ui/button";
import { content, profile, projects, type Content, type Locale, type Project } from "@/lib/content";
import { siteUrl } from "@/lib/site";

const section = "border-t border-border py-20 md:py-28";
const heading = "text-4xl leading-snug md:text-6xl md:leading-tight";
const step = "mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-end px-5 pb-14 md:justify-center md:pb-0";

export function Portfolio({ locale }: { locale: Locale }) {
  const t = content[locale];
  const whatsapp = profile.whatsapp && `https://wa.me/${profile.whatsapp}`;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: t.name,
    url: siteUrl,
    jobTitle: locale === "ar" ? "مهندس باك إند" : "Backend engineer",
    address: { "@type": "PostalAddress", addressLocality: "Najaf", addressCountry: "IQ" },
    sameAs: [profile.github],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <a href="#main" className="sr-only z-20 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-2">{t.skip}</a>
      <div id="top" />
      <SiteHeader locale={locale} />

      <main id="main" tabIndex={-1} className="outline-none">
        <div data-stage className="cinema relative">
          <SystemStage rtl={t.dir === "rtl"} />
          <div className="relative -mt-[calc(100svh-4rem)]">
            <div data-step className={step}>
              <p className="mb-4 text-muted-foreground">{t.hero.role}</p>
              <h1 className="max-w-xl text-4xl leading-[1.3] md:text-5xl md:leading-[1.25] xl:text-[4rem] xl:leading-[1.25]">{t.hero.headline}</h1>
              <p className="mt-5 max-w-lg text-muted-foreground md:text-xl md:leading-relaxed">{t.hero.lead}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg"><a href={whatsapp || "#contact"}><MessageCircle aria-hidden />{t.hero.cta}</a></Button>
                <Button asChild size="lg" variant="outline"><a href="#work">{t.hero.secondary}</a></Button>
              </div>
            </div>
            {t.layers.map((layer) => (
              <div key={layer.name} data-step className={step}>
                <h2 className="text-5xl leading-tight md:text-8xl">{layer.name}</h2>
                <p className="mt-3 text-xl font-medium text-brass"><bdi lang="en">{layer.tech}</bdi></p>
                <p className="mt-4 max-w-md text-lg md:text-xl md:leading-relaxed">{layer.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5">
        <section id="work" aria-labelledby="work-title" className="py-20 md:py-28">
          <h2 id="work-title" className={heading}>{t.work.title}</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">{t.work.lead}</p>
          <div className="mt-12 grid gap-6">
            {projects.length > 0
              ? projects.map((project) => <ProjectRow key={project.name} project={project} locale={locale} t={t.work} />)
              : <EmptyProject t={t.work} />}
          </div>
        </section>

        <section id="services" aria-labelledby="services-title" className={section}>
          <h2 id="services-title" className={heading}>{t.services.title}</h2>
          <ul className="mt-12 grid gap-5 md:grid-cols-5">
            {t.services.items.map((item, i) => (
              <li key={item.name} className={`rise flex flex-col overflow-hidden rounded-xl bg-card ${i % 3 === 0 ? "md:col-span-3" : "md:col-span-2"}`}>
                <ServiceArt index={i} />
                <div className="relative grow border-t border-border bg-card p-7">
                  <h3 className="text-2xl"><Rich>{item.name}</Rich></h3>
                  <p className="mt-2 text-muted-foreground"><Rich>{item.text}</Rich></p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="process" aria-labelledby="process-title" className={section}>
          <h2 id="process-title" className={heading}>{t.process.title}</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {t.process.items.map((item, i) => (
              <li key={item.name}>
                <span aria-hidden className="text-7xl leading-none font-semibold md:text-8xl">{i + 1}</span>
                <h3 className="mt-5 border-t-2 border-brass pt-5 text-2xl">{item.name}</h3>
                <p className="mt-2 text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="stack" aria-labelledby="stack-title" className={section}>
          <h2 id="stack-title" className={heading}>{t.stack.title}</h2>
          <dl className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-[10rem_1fr]">
            {t.stack.groups.map((group) => (
              <div key={group.name} className="grid gap-1 md:col-span-2 md:grid-cols-subgrid">
                <dt className="text-muted-foreground md:pt-2">{group.name}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-x-8 gap-y-1 text-2xl font-medium md:text-4xl md:leading-snug">
                    {group.items.map((item) => <li key={item}><bdi lang="en">{item}</bdi></li>)}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        </div>

        <section id="contact" aria-labelledby="contact-title" className="cinema bg-[#132649]!">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:py-32 lg:grid-cols-2">
          <div>
            <h2 id="contact-title" className={heading}>{t.contact.title}</h2>
            <p className="mt-5 text-lg">{t.contact.hint}</p>
            <p className="mt-5 text-muted-foreground">{t.contact.about}</p>
          </div>
          <ul className="grid content-start gap-3">
            <ContactRow icon={<MessageCircle aria-hidden />} label={t.contact.whatsapp} value={profile.whatsapp && `+${profile.whatsapp}`} href={whatsapp} missing={t.contact.missing} />
            <ContactRow icon={<Mail aria-hidden />} label={t.contact.email} value={profile.email} href={`mailto:${profile.email}`} missing={t.contact.missing} />
            <ContactRow icon={<ArrowUpRight aria-hidden className="rtl:-scale-x-100" />} label="GitHub" value={profile.github.replace("https://", "")} href={profile.github} missing={t.contact.missing} />
          </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-8 text-muted-foreground">© {new Date().getFullYear()} {t.name}</p>
      </footer>
    </>
  );
}

function ProjectRow({ project, locale, t }: { project: Project; locale: Locale; t: Content["work"] }) {
  const facts = ["problem", "solution", "decision", "result"] as const;
  return (
    <article className="rounded-lg bg-card p-6 md:p-10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 className="text-2xl md:text-3xl"><bdi>{project.name}</bdi></h3>
        {project.demo && <span className="rounded-md border border-input px-3">{t.demo}</span>}
      </div>
      <dl className="mt-7 grid gap-7 md:grid-cols-2 md:gap-x-12">
        {facts.map((fact) => (
          <div key={fact}>
            <dt className="font-medium text-primary">{t[fact]}</dt>
            <dd className="mt-1"><Rich>{project[fact][locale]}</Rich></dd>
          </div>
        ))}
      </dl>
      <ul className="mt-7 flex flex-wrap gap-x-5 text-muted-foreground">
        {project.stack.map((item) => <li key={item}><bdi lang="en">{item}</bdi></li>)}
      </ul>
      {project.url && (
        <Button asChild variant="outline" className="mt-7">
          <a href={project.url} aria-label={`${t.visit}: ${project.name}`}>{t.visit}<ArrowUpRight aria-hidden className="rtl:-scale-x-100" /></a>
        </Button>
      )}
    </article>
  );
}

function EmptyProject({ t }: { t: Content["work"] }) {
  return (
    <div className="rounded-lg border border-dashed border-input p-6 md:p-10">
      <h3 className="text-2xl">{t.empty}</h3>
      <p className="mt-2 text-muted-foreground"><Rich>{t.emptyText}</Rich></p>
      <p className="mt-6 text-muted-foreground">{[t.problem, t.solution, t.decision, t.result].join(" · ")}</p>
    </div>
  );
}

function ContactRow({ icon, label, value, href, missing }: { icon: React.ReactNode; label: string; value: string; href: string; missing: string }) {
  const row = "flex min-h-16 flex-wrap items-center gap-x-4 rounded-lg px-5 py-3 [&_svg]:size-5";
  if (!value) {
    return (
      <li className={`${row} border border-dashed border-input text-muted-foreground`}>
        {icon}<span className="me-auto">{label}</span><span>{missing}</span>
      </li>
    );
  }
  return (
    <li>
      <a href={href} className={`${row} bg-background transition-colors hover:bg-primary hover:text-primary-foreground`}>
        {icon}<span className="me-auto font-medium">{label}</span><bdi dir="ltr" className="break-all">{value}</bdi>
      </a>
    </li>
  );
}
