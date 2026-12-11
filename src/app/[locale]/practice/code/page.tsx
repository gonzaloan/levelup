import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DIFF, KIND, t } from "@/lib/i18n";
import { PROBLEM_KINDS, getConcept, getProblems, type Problem } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { SolvedMark } from "@/components/practice/SolvedMark";
import { ResolveDue } from "@/components/practice/ResolveDue";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta(locale, "/practice/code/", locale === "es" ? "Coding en Python" : "Python coding", locale === "es" ? "Problemas de entrevista por patrón: escribe la función y córrela contra tests en tu navegador." : "Interview problems by pattern: write the function and run it against tests in your browser.");
}

export default async function CodeIndex({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  const all = getProblems();
  const problems = all.filter((p) => !p.kind);
  const byConcept = new Map<string, typeof problems>();
  for (const p of problems) byConcept.set(p.concept, [...(byConcept.get(p.concept) ?? []), p]);
  const formats = PROBLEM_KINDS.map((k) => ({ k, list: all.filter((p) => p.kind === k) })).filter((f) => f.list.length);
  const row = (p: Problem) => (
    <li key={p.id}>
      <Link href={`/${locale}/practice/code/${p.id}/`}>
        <span className="cl-title">{t(p.title, locale)}</span>
        {p.perf && <span className="perf-mark" role="img" aria-label={es ? "Con test de rendimiento" : "Has a performance test"} title={es ? "Con test de rendimiento" : "Has a performance test"}><Icon name="zap" size={14} /></span>}
        <span className={`diff diff-${p.difficulty}`}>{DIFF[p.difficulty][locale]}</span>
        <SolvedMark id={p.id} />
      </Link>
    </li>
  );
  return (
    <main className="page code-page">
      <header className="page-head plain">
        <div>
          <h1>{es ? "Coding en Python" : "Python coding"}</h1>
          <p className="page-sub">{es
            ? `${problems.length} problemas de entrevista ordenados por patrón. Escribe la función y córrela contra los tests aquí mismo: Python corre en tu navegador.`
            : `${problems.length} interview problems by pattern. Write the function and run it against the tests right here: Python runs in your browser.`}</p>
        </div>
      </header>
      <ResolveDue locale={locale} />
      <Link href={`/${locale}/practice/code/mock/`} className="lab-promo-card code-mock-promo">
        <span className="promo-icon" aria-hidden="true"><Icon name="clock" size={22} /></span>
        <span>
          <small>{es ? "Simulacro" : "Mock interview"}</small>
          <strong>{es ? "Dos problemas en 45 minutos, sin pistas" : "Two problems in 45 minutes, no hints"}</strong>
          <span>{es ? "Como una ronda real: un problema más fácil y uno más difícil, de patrones distintos." : "Like a real round: an easier and a harder problem, from different patterns."}</span>
        </span>
        <Icon name="right" size={18} />
      </Link>
      {formats.length > 0 && <>
        <h2 className="hub-label code-formats-label">{es ? "Formatos de entrevista" : "Interview formats"}</h2>
        {formats.map(({ k, list }) => (
          <section key={k} id={k} className="code-group code-format">
            <h2><Icon name={KIND[k].icon} size={20} /> {KIND[k][locale].t}</h2>
            <p className="code-format-sub">{KIND[k][locale].sub}</p>
            <ul className="code-list">{list.map(row)}</ul>
          </section>
        ))}
        <h2 className="hub-label code-formats-label">{es ? "Por patrón" : "By pattern"}</h2>
      </>}
      {[...byConcept.entries()].map(([cid, list]) => {
        const c = getConcept(cid);
        return (
          <section key={cid} className="code-group">
            <h2><Link href={`/${locale}/c/${cid}/`}>{t(c?.title, locale)}</Link></h2>
            <ul className="code-list">{list.map(row)}</ul>
          </section>
        );
      })}
    </main>
  );
}
