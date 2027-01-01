import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DIFF, KIND, LOCALES, t } from "@/lib/i18n";
import { getConcept, getProblem, getProblems, labsFor } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { Markdown } from "@/components/Markdown";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeRunner } from "@/components/practice/CodeRunner";
import { LevelSteps } from "@/components/practice/LevelSteps";

type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getProblems().map((p) => ({ locale, id: p.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const p = getProblem(id);
  return p ? pageMeta(locale, `/practice/code/${id}/`, t(p.title, locale), t(p.prompt, locale).replace(/[`*]/g, "").split("\n")[0].slice(0, 160)) : {};
}

export default async function ProblemPage({ params }: P) {
  const { locale, id } = await params;
  const p = getProblem(id);
  if (!p) notFound();
  const es = locale === "es";
  const c = getConcept(p.concept)!;
  // "Next" stays within the same format: pattern problems, or the same interview format.
  const all = getProblems().filter((x) => x.kind === p.kind);
  const next = all[all.findIndex((x) => x.id === p.id) + 1];
  const examples = p.tests.filter((x) => x.visible);
  const lab = labsFor(p.concept)[0];
  const kind = p.kind ? KIND[p.kind] : null;
  const call = (x: (typeof p.tests)[number]) => <><code>{p.fn}({x.args.map((a) => JSON.stringify(a)).join(", ")})</code> → <code>{JSON.stringify(x.expected)}</code></>;
  return (
    <main className="page problem-page">
      <p className="crumbs-line"><Link href={`/${locale}/practice/code/${p.kind ? `#${p.kind}` : ""}`}><Icon name="left" size={14} /> {kind ? kind[locale].t : es ? "Coding en Python" : "Python coding"}</Link></p>
      <div className="problem-grid">
        <article className="problem-text">
          <header>
            <div className="crumbs">
              {kind && <span className="chip kind-chip"><Icon name={kind.icon} size={14} /> {kind[locale].t}</span>}
              <Link className="chip" href={`/${locale}/c/${c.id}/`}>{t(c.title, locale)}</Link>
              <span className={`diff diff-${p.difficulty}`}>{DIFF[p.difficulty][locale]}</span>
            </div>
            <h1>{t(p.title, locale)}</h1>
          </header>
          <Markdown src={t(p.prompt, locale)} locale={locale} />
          {p.perf && <p className="problem-perf"><Icon name="zap" size={15} /> {es
            ? <>Además de los tests, una entrada grande ({t(p.perf.size, locale)}) con límite de ~{p.perf.limitMs} ms (se ajusta a la velocidad de tu equipo): la fuerza bruta no pasa.</>
            : <>Besides the tests, one large input ({t(p.perf.size, locale)}) with a ~{p.perf.limitMs} ms limit (scaled to your device&apos;s speed): brute force won&apos;t pass.</>}</p>}
          {p.kind === "debug" && <p className="kind-note"><Icon name="search" size={15} /> {es
            ? "El código del editor es el servicio con bugs. Corre los tests para reproducir, sigue el rastro y corrige solo lo que está mal."
            : "The code in the editor is the buggy service. Run the tests to reproduce, trace it and fix only what is wrong."}</p>}
          {p.kind === "ai-review" && <p className="kind-note"><Icon name="bot" size={15} /> {es
            ? "El editor trae lo que devolvió el asistente. No lo rediseñes: verifícalo contra el pedido, encuentra los casos que falla y corrígelos."
            : "The editor holds what the assistant returned. Don't redesign it: check it against the ask, find the cases it fails and fix them."}</p>}
          {p.levels ? (
            <LevelSteps id={p.id} locale={locale} steps={p.levels.map((l, i) => ({
              title: t(l.title, locale),
              body: <>
                <Markdown src={t(l.prompt, locale)} locale={locale} />
                <ul className="examples">{p.tests.filter((x) => x.visible && x.level === i + 1).map((x, j) => <li key={j}>{call(x)}</li>)}</ul>
              </>,
            }))} />
          ) : <>
            <h2 className="section-label">{es ? "Ejemplos" : "Examples"}</h2>
            <ul className="examples">
              {examples.map((x, i) => <li key={i}>{call(x)}</li>)}
            </ul>
          </>}
        </article>
        <section className="problem-code" aria-label={es ? "Tu solución" : "Your solution"}>
          <CodeRunner replay id={p.id} fn={p.fn} starter={p.starter} tests={p.tests} compare={p.compare ?? "exact"} concept={p.concept} nextId={next?.id} locale={locale}
            levels={p.levels?.length} practice={p.kind ?? "code"} review={!p.kind}
            perf={p.perf && { gen: p.perf.gen, sha: p.perf.sha, limitMs: p.perf.limitMs, size: t(p.perf.size, locale) }} />
        </section>
        <div className="problem-extra">
          <div className="problem-folds">
            {p.hints.map((h, i) => (
              <details key={i} className="fold-mini"><summary>{es ? "Pista" : "Hint"} {i + 1}</summary><Markdown src={t(h, locale)} locale={locale} /></details>
            ))}
            <details className="fold-mini">
              <summary>{es ? "Solución y por qué funciona" : "Solution and why it works"}</summary>
              <CodeBlock code={p.solution} lang="python" title={`${p.complexity.time} · ${p.complexity.space}`} copyLabel={es ? "Copiar" : "Copy"} copiedLabel={es ? "Copiado" : "Copied"} />
              <Markdown src={t(p.explain, locale)} locale={locale} />
            </details>
          </div>
          {lab && <p className="problem-lab"><Link href={`/${locale}/labs/${lab.id}/`}>{es ? "Lab relacionado" : "Related lab"}: {t(lab.title, locale)} <Icon name="right" size={14} /></Link></p>}
        </div>
      </div>
    </main>
  );
}
