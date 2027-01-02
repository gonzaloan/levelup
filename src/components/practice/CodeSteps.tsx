// "Code it", from a few lines to the blank page (content/cells): the numbered stops of a lesson, each
// one code to run, a gap to fill or a run to watch; the last one is the problem itself (`children`).
import type { ReactNode } from "react";
import type { cellsFor } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { Markdown } from "../Markdown";
import l from "../lesson/lesson.module.css";
import { GapCell, RunCell } from "./Cells";
import { Connect } from "./Connect";
import { Trace } from "./Trace";

export function CodeSteps({ file, locale, children }: { file: NonNullable<ReturnType<typeof cellsFor>>; locale: Locale; children: ReactNode }) {
  // A cell uses what the ones above left. With a model, each stands alone: running them again would be paid again.
  const whole = file.llm ? [] : file.cells.map((x) => (x.gap ? x.gap.options[x.gap.answer].code : x.code));
  return (
    <>
      {file.llm && <Connect locale={locale} />}
      <ol className={l.steps}>
        {file.cells.map((x, i) => (
          <li key={i}>
            <h3>{x.title}</h3>
            <Markdown src={x.body} locale={locale} className={l.body} />
            {x.watch ? <Trace code={x.code} out={{ steps: x.watch.steps }} notes={x.watch.notes} of={x.watch.of} locale={locale} />
              : x.gap ? <GapCell code={x.code} options={x.gap.options} answer={x.gap.answer} llm={file.llm} locale={locale} />
              : <RunCell first={x.run!} swaps={x.run!.swaps} before={whole.slice(0, i)} llm={file.llm} locale={locale} />}
          </li>
        ))}
        <li>
          <h3>{file.yours.title}</h3>
          <Markdown src={file.yours.body} locale={locale} className={l.body} />
          <div>{children}</div>
        </li>
      </ol>
    </>
  );
}
