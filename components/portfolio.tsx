import { ExternalLink, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { CopyEmail } from "@/components/copy-email";
import { KuficName } from "@/components/kufic-name";
import { RequestRoute } from "@/components/request-route";
import { Button } from "@/components/ui/button";
import { copy, profile, projects, route, skills, type Locale } from "@/lib/content";

const shell = "mx-auto w-full max-w-6xl px-6 sm:px-10";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={`${shell} scroll-mt-8 py-16 sm:py-24`}>
      <h2 className="text-title text-lapis">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export function Portfolio({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "ar" ? { lang: "en", href: "/en/" } : { lang: "ar", href: "/" };
  const nav = [
    { href: "#about", label: t.nav.about },
    { href: "#route", label: t.nav.route },
    ...(projects.length ? [{ href: "#work", label: t.nav.work }] : []),
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <>
      <a href="#about" className="sr-only z-10 bg-gold px-4 py-2 text-lapis-deep focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t.skip}
      </a>

      <div className="on-lapis flex min-h-svh flex-col bg-lapis text-quartz">
        <header className={`${shell} flex items-center justify-between py-6`}>
          <nav className="flex gap-5 sm:gap-8">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="py-2 text-lapis-mist transition-colors hover:text-gold">
                {item.label}
              </a>
            ))}
          </nav>
          <a href={other.href} lang={other.lang} hrefLang={other.lang} className="py-2 text-lapis-mist transition-colors hover:text-gold">
            {t.switchTo}
          </a>
        </header>

        <div className={`${shell} flex grow flex-col justify-center gap-12 pt-6 pb-16`}>
          {/* From lg up, the text sits in the space the lettering leaves above س and ج. */}
          <div className="@container relative mx-auto w-full lg:max-w-[min(100%,calc((100svh-17rem)*17/9))]">
            <KuficName className="w-full text-gold" />
            <div className="mt-12 lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:w-[60%]">
              <h1 className="text-hero lg:text-[3.6cqw]">
                <span className="sr-only">{profile.name[locale]}. </span>
                {t.headline}
              </h1>
              <p className="mt-3 text-lead text-lapis-mist lg:text-[1.8cqw]">{t.intro}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild variant="gold">
              <a href={`mailto:${profile.email}`}><Mail aria-hidden />{t.write}</a>
            </Button>
            <Button asChild variant="outline">
              <a href={profile.github}>{t.github}</a>
            </Button>
          </div>
        </div>
      </div>

      <main>
        <Section id="about" title={t.aboutTitle}>
          <div className={profile.portrait ? "grid items-start gap-12 md:grid-cols-[1fr_20rem]" : ""}>
            <div className="max-w-[62ch] space-y-6 text-lead">
              {t.about.map((p) => <p key={p}>{p}</p>)}
            </div>
            {profile.portrait && (
              <img src={profile.portrait} alt={t.portraitAlt} width={640} height={800}
                className="aspect-4/5 w-full max-w-80 object-cover" />
            )}
          </div>
        </Section>

        {projects.length > 0 && (
          <Section id="work" title={t.workTitle}>
            <ul className="divide-y divide-border border-y border-border">
              {projects.map((p) => (
                <li key={p.title.en} className="grid gap-x-10 gap-y-3 py-8 md:grid-cols-[18rem_1fr]">
                  <h3 className="text-2xl">{p.title[locale]}</h3>
                  <div className="max-w-[62ch]">
                    <p>{p.summary[locale]}</p>
                    <p className="mt-2 text-muted-foreground"><bdi dir="ltr">{p.tech.join(", ")}</bdi></p>
                    {p.url && (
                      <a href={p.url} className="mt-3 inline-flex items-center gap-2 text-lapis underline underline-offset-8">
                        {t.visit}<ExternalLink aria-hidden className="size-4" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="route" title={t.routeTitle}>
          <p className="mb-8 max-w-[62ch] text-lead">{t.routeIntro}</p>
          <RequestRoute
            stops={route.map((s) => ({ name: s.name, role: s.role[locale] }))}
            labels={{ send: t.send, sending: t.sending, delivered: t.delivered }}
          />
        </Section>

        <Section id="tools" title={t.skillsTitle}>
          <dl className="grid gap-x-10 gap-y-2 md:grid-cols-[15rem_1fr] md:gap-y-6">
            {skills.map((s) => (
              <div key={s.area.en} className="contents">
                <dt className="text-lg font-medium leading-8">{s.area[locale]}</dt>
                <dd className="mb-6 text-start text-muted-foreground md:mb-0"><bdi dir="ltr">{s.items}</bdi></dd>
              </div>
            ))}
          </dl>
        </Section>
      </main>

      <footer id="contact" className="on-lapis bg-lapis text-quartz">
        <div className={`${shell} py-20 sm:py-28`}>
          <h2 className="text-hero">{t.contactTitle}</h2>
          <p className="mt-4 max-w-[58ch] text-lead text-lapis-mist">{t.contact}</p>
          <p className="mt-10">
            <a href={`mailto:${profile.email}`} dir="ltr" className="text-lead break-all text-gold underline decoration-1 underline-offset-8">
              {profile.email}
            </a>
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <CopyEmail email={profile.email} label={t.copy} done={t.copied} />
            <Button asChild variant="outline"><a href={profile.github}>{t.github}</a></Button>
          </div>
          <p className="mt-20 text-lapis-mist">{profile.name[locale]}{locale === "ar" ? "، " : ", "}{t.place}</p>
        </div>
      </footer>
    </>
  );
}
