import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DIFF, KIND, t } from "@/lib/i18n";
import { PROBLEM_KINDS, getConcept, getProblems, type Problem } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { SolvedCount, SolvedMark } from "@/components/practice/SolvedMark";
import { ResolveDue } from "@/components/practice/ResolveDue";
import { Back } from "@/components/Bits";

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
      <Back href={`/${locale}/interview/`}>{locale === "es" ? "Entrevista" : "Interview"}</Back>
      <header className="page-head plain">
        <div>
          <h1>{es ? "Coding en Python" : "Python coding"}</h1>
          <p className="page-sub">{es
            ? `${problems.length} problemas por patrón. Escribe, corre los tests: Python funciona en tu navegador.`
            : `${problems.length} problems by pattern. Write, run the tests: Python works in your browser.`}</p>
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
      <div className="module-group code-patterns">
        {[...byConcept.entries()].map(([cid, list]) => {
          const title = t(getConcept(cid)?.title, locale);
          return (
            <details key={cid} className="module-row code-pattern">
              <summary>
                <span className="mr-t">{title}</span>
                <SolvedCount ids={list.map((p) => p.id)} />
                <Icon name="right" size={16} className="mr-chev" />
              </summary>
              <ul className="code-list">{list.map(row)}</ul>
              <Link className="code-pattern-concept" href={`/${locale}/c/${cid}/`}><Icon name="book" size={16} /> {es ? "Repasar el patrón" : "Review the pattern"}</Link>
            </details>
          );
        })}
      </div>
    </main>
  );
}
