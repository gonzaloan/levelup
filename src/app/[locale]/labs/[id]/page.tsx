import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LOCALES, t } from "@/lib/i18n";
import { getConcept, getLab, getLabs } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { Bullet } from "@/components/Station";
import { Back } from "@/components/Bits";
import { LabView } from "@/components/labs/registry";

type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getLabs().map((l) => ({ locale, id: l.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const l = getLab(id);
  return l ? pageMeta(locale, `/labs/${id}/`, t(l.title, locale), t(l.blurb, locale)) : {};
}

export default async function LabPage({ params }: P) {
  const { locale, id } = await params;
  const lab = getLab(id);
  if (!lab) notFound();
  const es = locale === "es";
  const concepts = lab.concepts.map(getConcept).filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <main className="page lab-page" data-line={concepts[0]?.domain}>
      <header className="sign sign-bleed lab-sign">
        <Back href={`/${locale}/labs/`}>Labs</Back>
        <h1><Icon name={lab.icon} size={44} /> {t(lab.title, locale)}</h1>
        <p className="page-sub">{t(lab.blurb, locale)}</p>
      </header>
      <section className="lab" aria-label={t(lab.title, locale)}>
        <LabView id={lab.id} locale={locale} />
      </section>
      <section className="lab-learn">
        <h2 className="section-label">{es ? "Conceptos detrás de este lab" : "Concepts behind this lab"}</h2>
        <div className="related-chips">
          {concepts.map((c) => <Link key={c.id} href={`/${locale}/c/${c.id}/`} className="related-chip" title={t(c.tldr, locale)} data-line={c.domain}><Bullet line={c.domain} />{t(c.title, locale)}</Link>)}
        </div>
      </section>
    </main>
  );
}
