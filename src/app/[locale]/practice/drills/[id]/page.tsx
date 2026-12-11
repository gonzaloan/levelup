import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DRILL_KIND, LOCALES, t } from "@/lib/i18n";
import { getConcept, getDrill, getDrills } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { DrillRunner } from "@/components/practice/DrillRunner";
import { drillProps } from "@/components/practice/drillView";

type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getDrills().map((d) => ({ locale, id: d.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const d = getDrill(id);
  return d ? pageMeta(locale, `/practice/drills/${id}/`, t(d.title, locale), DRILL_KIND[d.kind][locale].sub) : {};
}

export default async function DrillPage({ params }: P) {
  const { locale, id } = await params;
  const d = getDrill(id);
  if (!d) notFound();
  const es = locale === "es";
  const k = DRILL_KIND[d.kind];
  return (
    <main className="page round-page drill-page">
      <p className="crumbs-line"><Link href={`/${locale}/practice/drills/#${d.kind}`}><Icon name="left" size={14} /> {es ? "Hablar y escribir" : "Talk and write"}</Link></p>
      <header className="drill-head">
        <p className="eyebrow"><Icon name={k.icon} size={14} /> {k[locale].t} · {d.minutes} min</p>
        <h1>{t(d.title, locale)}</h1>
      </header>
      <DrillRunner {...drillProps(d, locale)} />
      <footer className="drill-foot">
        <p className="section-label">{es ? "Para prepararte" : "To prepare"}</p>
        <p className="drill-concepts">{d.concepts.map((c) => getConcept(c)).filter((c) => !!c).map((c) => <Link key={c!.id} className="chip" href={`/${locale}/c/${c!.id}/`}>{t(c!.title, locale)}</Link>)}</p>
        {d.sources?.length ? (
          <details className="fold-mini"><summary>{es ? "En qué se basa este formato" : "What this format is based on"}</summary>
            <ul className="drill-sources">{d.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.title} <Icon name="external" size={12} /></a></li>)}</ul>
          </details>
        ) : null}
      </footer>
    </main>
  );
}
