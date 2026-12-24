// "Step by step": a concept told from zero, one small idea at a time, each with something to look at
// or try (docs/AUTHORING.md, "The lesson"). The text is static; only the widgets ship JavaScript.
import type { Cell, LessonStep, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { md } from "@/lib/markdown";
import { CodeBlock } from "../CodeBlock";
import { Markdown } from "../Markdown";
import { Frames, Spans } from "./Frames";
import { Ask, Growth, Hunt, Pair, Slide } from "./Games";
import { Chances, Desk, Look, MeaningMap, Merge, Order, Parts, Pick, Recall } from "./Models";
import { Cut, Filter, Page, Rerank, Search, Verify } from "./Rag";
import s from "./lesson.module.css";

export function Lesson({ steps, locale }: { steps: LessonStep[]; locale: Locale }) {
  return (
    <ol className={s.steps}>
      {steps.map((x, i) => (
        <li key={i}>
          <h3>{t(x.title, locale)}</h3>
          <Markdown src={t(x.body, locale)} locale={locale} className={s.body} />
          {x.show && <Show show={x.show} locale={locale} />}
          {x.ask && <Ask q={md(t(x.ask.q, locale), locale, true)} options={x.ask.options.map((o) => t(o, locale))} answer={x.ask.answer} why={md(t(x.ask.why, locale), locale, true)} locale={locale} />}
        </li>
      ))}
    </ol>
  );
}

function Show({ show, locale }: { show: NonNullable<LessonStep["show"]>; locale: Locale }) {
  const say = <X extends { note: { en: string; es: string } }>(x: X) => ({ ...x, note: t(x.note, locale) });
  const named = <X extends { label: { en: string; es: string } }>(x: X) => ({ ...x, label: t(x.label, locale) });
  const cell = <C extends Cell>(x: C) => (typeof x === "object" && x !== null ? t(x, locale) : x) as Exclude<C, object> | string;
  switch (show.kind) {
    case "slide": return <Slide values={show.values} size={show.size} locale={locale} />;
    case "hunt": return <Hunt values={show.values} target={show.target} locale={locale} />;
    case "pair": return <Pair values={show.values} target={show.target} locale={locale} />;
    case "growth": return <Growth sizes={show.sizes} locale={locale} />;
    case "frames": return <Frames shape={show.shape} values={show.values.map(cell)} tray={show.tray && t(show.tray, locale)} frames={show.frames.map((f) => ({ ...say(f), values: f.values?.map(cell), items: f.items?.map(cell) }))} locale={locale} />;
    case "spans": return <Spans max={show.max} frames={show.frames.map(say)} locale={locale} />;
    case "merge": return <Merge words={show.words} locale={locale} />;
    case "map": return <MeaningMap points={show.points.map(named)} near={show.near} locale={locale} />;
    case "look": return <Look words={show.words.map((w) => t(w, locale))} rows={show.rows.map(say)} locale={locale} />;
    case "desk": return <Desk size={show.size} fixed={show.fixed.map(named)} turn={named(show.turn)} summary={show.summary} locale={locale} />;
    case "chances": return <Chances text={t(show.text, locale)} words={show.words.map((w) => t(w, locale))} scores={show.scores} by={show.by} options={show.options} locale={locale} />;
    case "parts": return <Parts start={t(show.start, locale)} parts={show.parts.map((p) => ({ ...named(p), adds: t(p.adds, locale) }))} out={show.out.map((o) => ({ part: o.part, off: t(o.off, locale), on: o.on && t(o.on, locale) }))} done={t(show.done, locale)} locale={locale} />;
    case "order": return <Order blocks={show.blocks.map(named)} locale={locale} />;
    case "recall": return <Recall words={show.words.map((w) => t(w, locale))} decoys={show.decoys.map((w) => t(w, locale))} locale={locale} />;
    case "search": return <Search docs={show.docs.map((d) => t(d, locale))} queries={show.queries.map((q) => ({ ...q, text: t(q.text, locale) }))} by={show.by} locale={locale} />;
    case "rerank": return <Rerank q={t(show.q, locale)} docs={show.docs.map((d) => ({ ...d, text: t(d.text, locale) }))} want={show.want} keep={show.keep} pools={show.pools} locale={locale} />;
    case "cut": return <Cut topics={show.topics.map((x) => t(x, locale))} lines={show.lines.map((l) => ({ ...l, text: t(l.text, locale) }))} locale={locale} />;
    case "page": return <Page head={t(show.head, locale)} left={show.left.map((x) => t(x, locale))} right={show.right.map((x) => t(x, locale))} foot={t(show.foot, locale)} locale={locale} />;
    case "filter": return <Filter people={show.people.map(named)} docs={show.docs.map((d) => t(d, locale))} keep={show.keep} locale={locale} />;
    case "verify": return <Verify sources={show.sources.map((x) => ({ ...x, text: t(x.text, locale) }))} claims={show.claims.map((c) => ({ ...c, text: t(c.text, locale), quote: t(c.quote, locale) }))} locale={locale} />;
    case "pick": return <Pick q={t(show.q, locale)} out={show.out && t(show.out, locale)} options={show.options.map((o) => ({ ...named(say(o)), text: o.text && t(o.text, locale), rows: o.rows?.map((r) => ({ ...named(r), value: cell(r.value) })) }))} locale={locale} />;
    case "code": return <CodeBlock code={show.source} lang={show.lang} title={t(show.title, locale)} copyLabel={locale === "es" ? "Copiar" : "Copy"} copiedLabel={locale === "es" ? "Copiado" : "Copied"} />;
  }
}
