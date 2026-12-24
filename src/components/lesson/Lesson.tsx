// "Step by step": a concept told from zero, one small idea at a time, each with something to look at
// or try (docs/AUTHORING.md, "The lesson"). The text is static; only the widgets ship JavaScript.
import type { LessonStep, Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { md } from "@/lib/markdown";
import { CodeBlock } from "../CodeBlock";
import { Markdown } from "../Markdown";
import { Ask, Frames, Slide } from "./Widgets";
import s from "./lesson.module.css";

export function Lesson({ steps, locale }: { steps: LessonStep[]; locale: Locale }) {
  return (
    <ol className={s.steps}>
      {steps.map((x, i) => (
        <li key={i}>
          <h3>{t(x.title, locale)}</h3>
          <Markdown src={t(x.body, locale)} locale={locale} className={s.body} />
          {x.show?.kind === "slide" && <Slide values={x.show.values} size={x.show.size} locale={locale} />}
          {x.show?.kind === "frames" && <Frames values={x.show.values} frames={x.show.frames.map((f) => ({ ...f, note: t(f.note, locale) }))} locale={locale} />}
          {x.show?.kind === "code" && <CodeBlock code={x.show.source} lang={x.show.lang} title={t(x.show.title, locale)} copyLabel={locale === "es" ? "Copiar" : "Copy"} copiedLabel={locale === "es" ? "Copiado" : "Copied"} />}
          {x.ask && <Ask q={md(t(x.ask.q, locale), locale, true)} options={x.ask.options.map((o) => t(o, locale))} answer={x.ask.answer} why={md(t(x.ask.why, locale), locale, true)} locale={locale} />}
        </li>
      ))}
    </ol>
  );
}
