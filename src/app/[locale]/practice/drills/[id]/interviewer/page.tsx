import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DRILL_KIND, LOCALES, t } from "@/lib/i18n";
import { getDrill, getDrills } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { DrillRunner } from "@/components/practice/DrillRunner";
import { drillProps } from "@/components/practice/drillView";

// The other chair of a drill (peer mock): the brief, the push-back and the reference open, a
// rubric that ends in written feedback for the candidate.
type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getDrills().map((d) => ({ locale, id: d.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const d = getDrill(id);
  const es = locale === "es";
  return d ? pageMeta(locale, `/practice/drills/${id}/interviewer/`, `${es ? "Entrevista a un amigo" : "Interview a friend"}: ${t(d.title, locale)}`,
    es ? "Hoja de entrevistador: el enunciado, las preguntas para presionar, una referencia y una rúbrica." : "Interviewer sheet: the brief, the push-back questions, a reference and a rubric.") : {};
}

export default async function DrillInterviewerPage({ params }: P) {
  const { locale, id } = await params;
  const d = getDrill(id);
  if (!d) notFound();
  const es = locale === "es";
  const k = DRILL_KIND[d.kind];
  return (
    <main className="page round-page drill-page">
      <p className="crumbs-line"><Link href={`/${locale}/practice/drills/${d.id}/`}><Icon name="left" size={14} /> {t(d.title, locale)}</Link></p>
      <header className="drill-head">
        <p className="eyebrow">{es ? "Hoja del entrevistador" : "Interviewer sheet"} · {k[locale].t}</p>
        <h1>{t(d.title, locale)}</h1>
        <p className="page-sub">{es ? "Tú haces de entrevistador. No le muestres esta página al candidato." : "You play the interviewer. Don't show this page to the candidate."}</p>
      </header>
      <DrillRunner {...drillProps(d, locale)} role="interviewer" />
    </main>
  );
}
