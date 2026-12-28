import { Details } from "@/components/details";
import { Rich } from "@/components/rich";
import { certificates, type Content, type Locale } from "@/lib/content";

export function Certificates({ locale, t }: { locale: Locale; t: Content }) {
  return (
    <Details id="certificates-details" title={t.nav.certificates} open={t.project.certificates} close={t.project.close}>
      <ul className="mt-8 grid gap-10">
        {certificates.map((c) => (
          <li key={c.id}>
            <h4 className="font-medium text-primary">{c.name[locale]}</h4>
            <p className="mt-1 mb-3"><Rich>{c.by[locale]}</Rich></p>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={`/certificates/${c.id}.webp`} alt="" width={c.width} height={c.height} loading="lazy" className="h-auto w-full rounded-md" />
          </li>
        ))}
      </ul>
    </Details>
  );
}
