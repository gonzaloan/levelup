// "Step by step": a concept told from zero, one small idea at a time, each with something to look at
// or try (docs/AUTHORING.md, "The lesson"). The text is static; only the widgets ship JavaScript.
import type { LessonStep, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { md } from "@/lib/markdown";
import { CodeBlock } from "../CodeBlock";
import { Markdown } from "../Markdown";
import { Frames, Spans } from "./Frames";
import { Ask, Growth, Hunt, Pair, Slide } from "./Games";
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
  switch (show.kind) {
    case "slide": return <Slide values={show.values} size={show.size} locale={locale} />;
    case "hunt": return <Hunt values={show.values} target={show.target} locale={locale} />;
    case "pair": return <Pair values={show.values} target={show.target} locale={locale} />;
    case "growth": return <Growth sizes={show.sizes} locale={locale} />;
    case "frames": return <Frames shape={show.shape} values={show.values} tray={show.tray && t(show.tray, locale)} frames={show.frames.map((f) => ({ ...f, note: t(f.note, locale) }))} locale={locale} />;
    case "spans": return <Spans max={show.max} frames={show.frames.map((f) => ({ ...f, note: t(f.note, locale) }))} locale={locale} />;
    case "code": return <CodeBlock code={show.source} lang={show.lang} title={t(show.title, locale)} copyLabel={locale === "es" ? "Copiar" : "Copy"} copiedLabel={locale === "es" ? "Copiado" : "Copied"} />;
  }
}
