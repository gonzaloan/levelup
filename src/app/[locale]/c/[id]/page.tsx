import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DIFF, LOCALES, m, t } from "@/lib/i18n";
import { designCases } from "@/components/practice/designCase";
import { allConcepts, checkItemsFor, conceptsOf, episodeCards, getConcept, getDomain, labsFor, neighbors, pathPosition, problemsFor, cellsFor, stationOf } from "@/lib/content";
import type { Concept } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { Lesson } from "@/components/lesson/Lesson";
import { Markdown } from "@/components/Markdown";
import { CodeBlock } from "@/components/CodeBlock";
import { Diagram } from "@/components/Diagram";
import { DomainChip } from "@/components/Bits";
import { Bullet, Station } from "@/components/Station";
import { Stamp } from "@/components/series/Art";
import { EpisodeNote } from "@/components/series/Note";
import { ModuleLine } from "@/components/ModuleLine";
import { ConceptEnd, MasteredDot } from "@/components/Mastered";
import { Toc } from "@/components/Toc";
import { KeyNav } from "@/components/KeyNav";
import { QuickCheck } from "@/components/practice/QuickCheck";
import { SolvedMark } from "@/components/practice/SolvedMark";
import { CodeRunner } from "@/components/practice/CodeRunner";
import { CodeSteps } from "@/components/practice/CodeSteps";
import { StackRow } from "@/components/Visual";

// Each lab gets a drawn icon that says what it shows (not one generic glyph for all).
const LAB_ICON: Record<string, string> = {
  capacity: "gauge", latency: "zap", loops: "cycle", "big-o": "chart", "sliding-window": "layers", "consistent-hashing": "network",
  "rate-limiter": "shield", quorum: "check", "gpu-memory": "cpu", sampling: "shuffle", "cache-sim": "server", queueing: "list", bloom: "search",
};
type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => allConcepts().map((c) => ({ locale, id: c.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const c = getConcept(id);
  return c ? pageMeta(locale, `/c/${id}/`, t(c.title, locale), t(c.tldr, locale), { article: true }) : {};
}

export default async function ConceptPage({ params }: P) {
  const { locale, id } = await params;
  const c = getConcept(id);
  if (!c) notFound();
  const L = (k: Parameters<typeof m>[0]) => m(k, locale);
  const d = getDomain(c.domain)!;
  const { prev, next } = neighbors(id);
  const pos = pathPosition(id);
  const episode = pos ? episodeCards(locale)[pos.module.id] : undefined;
  // The rail lists the path module you're in (the same order as Hoy, Ruta and the next button).
  const siblings = pos ? pos.module.concepts.map(getConcept).filter((x): x is Concept => !!x) : conceptsOf(d.id);
  const related = c.related.map(getConcept).filter((x): x is NonNullable<typeof x> => !!x);
  const checks = checkItemsFor(id, locale);
  const labs = labsFor(id);
  const problems = problemsFor(id);
  // "Code it" right on the page: the easiest pattern problem of this concept, editor and tests
  // included, so learning and doing happen in one place. The rest stay one tap away.
  const RANK = { easy: 0, medium: 1, hard: 2 } as const;
  // Where a concept has cells (content/cells), they lead to it a few lines at a time.
  const cells = cellsFor(id, locale);
  const codeIt = (cells && problems.find((p) => p.id === cells.problem)) ?? problems.filter((p) => !p.kind).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty])[0];
  const T2 = cells ? "h4" : "h3";
  const problem = codeIt && (
    <>
      <div className="code-it-head">
        <T2>{t(codeIt.title, locale)}</T2>
        <span className={`diff diff-${codeIt.difficulty}`}>{DIFF[codeIt.difficulty][locale]}</span>
      </div>
      <Markdown src={t(codeIt.prompt, locale)} locale={locale} />
      <ul className="examples">
        {codeIt.tests.filter((x) => x.visible).map((x, i) => <li key={i}><code>{codeIt.fn}({x.args.map((a) => JSON.stringify(a)).join(", ")})</code> → <code>{JSON.stringify(x.expected)}</code></li>)}
      </ul>
      <CodeRunner replay id={codeIt.id} fn={codeIt.fn} starter={codeIt.starter} tests={codeIt.tests} compare={codeIt.compare ?? "exact"} concept={codeIt.concept} locale={locale}
        perf={codeIt.perf && { gen: codeIt.perf.gen, sha: codeIt.perf.sha, limitMs: codeIt.perf.limitMs, size: t(codeIt.perf.size, locale) }} />
      <div className="problem-folds">
        {codeIt.hints.map((h, i) => (
          <details key={i} className="fold-mini"><summary>{locale === "es" ? "Pista" : "Hint"} {i + 1}</summary><Markdown src={t(h, locale)} locale={locale} /></details>
        ))}
        <details className="fold-mini">
          <summary>{locale === "es" ? "Solución y por qué funciona" : "Solution and why it works"}</summary>
          <CodeBlock code={codeIt.solution} lang="python" title={`${codeIt.complexity.time} · ${codeIt.complexity.space}`} copyLabel={L("copy")} copiedLabel={L("copied")} />
          <Markdown src={t(codeIt.explain, locale)} locale={locale} />
        </details>
      </div>
    </>
  );
  // Design cases lead with the building blocks they use (their related concepts), like a course.
  const isCase = designCases().some((x) => x.id === id); // the domain also holds the method itself, which has no round

  // Essentials first (one idea, the lesson, how it works, a picture, a check); the rest is folded.
  // A picture never comes before the words that explain it.
  // The table of contents names the page's sections, not every fold inside "Go deeper".
  const toc = [
    { id: "tldr", label: L("tldr") },
    { id: "lesson", label: L("lesson") },
    { id: "how", label: L("inShort") },
    c.diagram && { id: "diagram", label: L("picture") },
    checks.length && { id: "check", label: L("checkTitle") },
    codeIt && { id: "code-it", label: L("codeIt") },
    { id: "deeper", label: L("goDeeper") },
    { id: "related", label: L("related") },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <main className="concept-page" data-line={d.id}>
      {/* The station's sign: which line and module you are on, the name and the idea in one sentence. */}
      <header className="sign concept-sign">
        <div className="sign-in">
          {episode ? <Link className="cs-stamp" href={`/${locale}/story/${episode.id}/`} tabIndex={-1} aria-hidden="true"><Stamp id={episode.id} line={episode.line} state="here" big /></Link> : <Station {...stationOf(id)} />}
          <div className="cs-copy">
            <div className="crumbs">
              <DomainChip id={d.id} locale={locale} />
              {pos && <ModuleLine ids={pos.module.concepts} id={id} href={`/${locale}/path/`} label={`${locale === "es" ? "Módulo" : "Module"} ${pos.moduleNo} · ${pos.index}/${pos.size}`} />}
            </div>
            <h1>{t(c.title, locale)}</h1>
            <section id="tldr" className="tldr" aria-label={L("tldr")}><p className="tldr-text">{t(c.tldr, locale)}</p></section>
          </div>
        </div>
      </header>
      <div className="concept-layout">
      <aside className="rail rail-left" aria-label={pos ? (locale === "es" ? "En este módulo" : "In this module") : L("conceptsInDomain")}>
        {pos
          ? <Link href={`/${locale}/path/`} className="rail-title">{t(pos.module.title, locale)}</Link>
          : <Link href={`/${locale}/d/${d.id}/`} className="rail-title">{t(d.title, locale)}</Link>}
        <ol className="sibling-list ride">
          {siblings.map((s) => (
            <li key={s.id}>
              <Link href={`/${locale}/c/${s.id}/`} className={s.id === id ? "current" : ""} aria-current={s.id === id ? "page" : undefined}>
                <MasteredDot id={s.id} />{t(s.title, locale)}
              </Link>
            </li>
          ))}
        </ol>
      </aside>

      <article className="concept">
        {episode && pos?.index === 1 && <EpisodeNote ep={episode} locale={locale} />}

        {isCase && related.length > 0 && (
          <section className="fundamentals" aria-label={locale === "es" ? "Fundamentos que vas a usar" : "Fundamentals you'll use"}>
            <h2 className="section-label">{locale === "es" ? "Fundamentos que vas a usar" : "Fundamentals you'll use"}</h2>
            <div className="fund-list">
              {related.map((r) => (
                <Link key={r.id} href={`/${locale}/c/${r.id}/`} className="fund-item">
                  <Station {...stationOf(r.id)} size="sm" />
                  <span>{t(r.title, locale)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section id="lesson">
          <h2>{L("lesson")}</h2>
          <Lesson steps={c.lesson} locale={locale} />
        </section>

        <section id="how">
          <h2>{L("inShort")}</h2>
          {c.keyPoints?.length
            ? <ul className="keypoints">{c.keyPoints.map((p, i) => <li key={i}><Markdown inline src={t(p, locale)} locale={locale} /></li>)}</ul>
            : <Markdown src={t(c.explain, locale)} locale={locale} />}
        </section>

        {c.diagram && (
          <section id="diagram">
            <h2>{L("picture")}</h2>
            <Diagram id={c.id} caption={t(c.diagram.caption, locale)} zoomLabel={locale === "es" ? "Ampliar" : "Expand"} closeLabel={locale === "es" ? "Cerrar" : "Close"} walk={locale} lead />
          </section>
        )}

        {checks.length > 0 && (
          <section id="check" className="check">
            <h2>{L("checkTitle")}</h2>
            <p className="hint">{L("checkHint")}</p>
            <QuickCheck items={checks} conceptId={c.id} locale={locale} />
          </section>
        )}

        {codeIt && (
          <section id="code-it" className="code-it">
            <h2>{L("codeIt")}</h2>
            {cells ? <CodeSteps file={cells} locale={locale}>{problem}</CodeSteps> : problem}
          </section>
        )}

        <section id="deeper" className="deeper" aria-label={L("goDeeper")}>
          <h2>{L("goDeeper")}</h2>

          <div className="fold-group">
          {labs.map((l) => (
            <Link key={l.id} href={`/${locale}/labs/${l.id}/`} className="fold fold-link">
              <span className="fl-icon" aria-hidden="true"><Icon name={LAB_ICON[l.id] ?? "sliders"} size={18} /></span><span>{t(l.title, locale)} <small>{L("tryLab")}</small></span><Icon name="right" size={18} />
            </Link>
          ))}
          {(isCase || id === "behavioral-star") && (
            <Link href={isCase ? `/${locale}/practice/design/${id}/` : `/${locale}/interview/stories/`} className="fold fold-link">
              <span className="fl-icon" aria-hidden="true"><Icon name={isCase ? "server" : "mic"} size={18} /></span>
              <span>{isCase ? (locale === "es" ? "Haz esta ronda en 45 minutos" : "Do this round in 45 minutes") : (locale === "es" ? "Escribe y practica tus historias" : "Write and practice your stories")} <small>{isCase ? L("pDesign") : L("pStories")}</small></span>
              <Icon name="right" size={18} />
            </Link>
          )}
          {problems.length > 0 && (
            <details id="problems" className="fold">
              <summary>{L("solveIt")} <small>{problems.length}</small></summary>
              <ul className="code-list">
                {problems.map((p) => (
                  <li key={p.id}>
                    <Link href={`/${locale}/practice/code/${p.id}/`}>
                      <span className="cl-title">{t(p.title, locale)}</span>
                      <span className={`diff diff-${p.difficulty}`}>{DIFF[p.difficulty][locale]}</span>
                      <SolvedMark id={p.id} />
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {!!c.keyPoints?.length && (
            <details id="full" className="fold">
              <summary>{L("fullExplanation")}</summary>
              <Markdown src={t(c.explain, locale)} locale={locale} />
            </details>
          )}

          {c.code && (
            <details id="code" className="fold">
              <summary>{L("code")} <small>{t(c.code.title, locale)}</small></summary>
              <CodeBlock code={c.code.source} lang={c.code.lang} title={t(c.code.title, locale)} copyLabel={L("copy")} copiedLabel={L("copied")} />
            </details>
          )}

          <details id="example" className="fold">
            <summary>{L("example")}</summary>
            <div className="example-box"><Markdown src={t(c.example, locale)} locale={locale} /></div>
          </details>

          <details id="tradeoffs" className="fold">
            <summary>{L("tradeoffs")} <small>+{c.pros.length} · −{c.cons.length}</small></summary>
            <div className="two-col">
              <div className="tcard pro">
                <h3><span className="tc-mark">+</span> {L("pros")}</h3>
                <ul>{c.pros.map((x, i) => <li key={i}><Markdown inline src={t(x, locale)} locale={locale} /></li>)}</ul>
              </div>
              <div className="tcard con">
                <h3><span className="tc-mark">−</span> {L("cons")}</h3>
                <ul>{c.cons.map((x, i) => <li key={i}><Markdown inline src={t(x, locale)} locale={locale} /></li>)}</ul>
              </div>
            </div>
            <div className="two-col when">
              <div className="tcard"><h3>{L("whenToUse")}</h3><p><Markdown inline src={t(c.whenToUse, locale)} locale={locale} /></p></div>
              <div className="tcard"><h3>{L("whenNotToUse")}</h3><p><Markdown inline src={t(c.whenNotToUse, locale)} locale={locale} /></p></div>
            </div>
          </details>

          {c.numbers && c.numbers.length > 0 && (
            <details id="numbers" className="fold">
              <summary>{L("numbers")} <small>{c.numbers.length}</small></summary>
              <ul className="numbers">{c.numbers.map((x, i) => <li key={i}><Markdown inline src={t(x, locale)} locale={locale} /></li>)}</ul>
            </details>
          )}

          <details id="pitfalls" className="fold">
            <summary>{L("pitfalls")} <small>{c.pitfalls.length}</small></summary>
            <ul className="pitfalls">{c.pitfalls.map((x, i) => <li key={i}><Markdown inline src={t(x, locale)} locale={locale} /></li>)}</ul>
          </details>

          <details id="interview" className="fold">
            <summary>{L("interview")} <small>{c.interview.length}</small></summary>
            <p className="hint">{L("interviewHint")}</p>
            <div className="qa-list">
              {c.interview.map((x, i) => (
                <details key={i} className="qa">
                  <summary><span className="qa-q">{t(x.q, locale)}</span><span className="qa-reveal">{L("showAnswer")}</span></summary>
                  <Markdown src={t(x.a, locale)} locale={locale} className="qa-a" />
                </details>
              ))}
            </div>
          </details>

          {c.deepDive && c.deepDive.length > 0 && (
            <details id="deep" className="fold">
              <summary>{L("deepDive")} <small>{c.deepDive.length}</small></summary>
              <div className="deep-grid">
                {c.deepDive.map((x, i) => (
                  <div key={i} className="deep-item">
                    <h3>{t(x.title, locale)}</h3>
                    <Markdown src={t(x.body, locale)} locale={locale} />
                  </div>
                ))}
              </div>
            </details>
          )}
          </div>
        </section>

        <section id="related">
          <h2>{L("related")}</h2>
          <div className="related-chips">
            {related.map((r) => (
              <Link key={r.id} href={`/${locale}/c/${r.id}/`} className="related-chip" title={t(r.tldr, locale)} data-line={r.domain}>
                <Bullet line={r.domain} />{t(r.title, locale)}
              </Link>
            ))}
          </div>
          <StackRow concept={c} locale={locale} />
          <h3 className="sources-title">{L("sources")}</h3>
          <ul className="sources">
            {c.sources.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} <Icon name="external" size={13} /></a></li>
            ))}
          </ul>
        </section>

        <ConceptEnd id={c.id} locale={locale} next={next ? { id: next.id, title: t(next.title, locale) } : null} episode={episode} module={pos?.module.concepts ?? []} />
      </article>

      <KeyNav self={`/${locale}/c/${id}/`} prev={prev ? `/${locale}/c/${prev.id}/` : undefined} next={next ? `/${locale}/c/${next.id}/` : undefined} />
      <aside className="rail rail-right">
        <Toc items={toc} title={L("onThisPage")} />
      </aside>
      </div>
    </main>
  );
}
