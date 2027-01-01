// "Code it", from a few lines to the blank page (content/cells): the numbered stops of a lesson, each
// one code to run, a gap to fill or a run to watch; the last one is the problem itself (`children`).
import type { ReactNode } from "react";
import type { CellRecord, CellFile } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { Markdown } from "../Markdown";
import l from "../lesson/lesson.module.css";
import { GapCell, RunCell } from "./Cells";
import { Trace, type Notes } from "./Trace";

export function CodeSteps({ file, locale, children }: { file: CellFile & { recorded: CellRecord[] }; locale: Locale; children: ReactNode }) {
  const whole = file.cells.map((x) => (x.gap ? x.code.replace("____", x.gap.options[x.gap.answer].code) : x.code));
  return (
    <ol className={l.steps}>
      {file.cells.map((x, i) => {
        const r = file.recorded[i];
        const notes: Notes = Object.fromEntries(Object.entries(x.watch?.lines ?? {}).map(([n, v]) => [n, { say: t(v.say, locale), end: v.end && t(v.end, locale) }]));
        return (
          <li key={i}>
            <h3>{t(x.title, locale)}</h3>
            <Markdown src={t(x.body, locale)} locale={locale} className={l.body} />
            {x.watch ? <Trace code={x.code} out={{ steps: r.steps! }} notes={notes} of={x.watch.of} locale={locale} />
              : x.gap ? <GapCell code={x.code} options={x.gap.options.map((o, k) => ({ code: o.code, say: t(o.say, locale), recorded: r.options![k] }))} answer={x.gap.answer} locale={locale} />
              : <RunCell code={x.code} say={t(x.say!, locale)} recorded={r.out!} swaps={(x.swaps ?? []).map((w, k) => ({ from: w.from, to: w.to, say: t(w.say, locale), recorded: r.swaps![k] }))} before={whole.slice(0, i)} locale={locale} />}
          </li>
        );
      })}
      <li>
        <h3>{t(file.yours.title, locale)}</h3>
        <Markdown src={t(file.yours.body, locale)} locale={locale} className={l.body} />
        <div>{children}</div>
      </li>
    </ol>
  );
}
