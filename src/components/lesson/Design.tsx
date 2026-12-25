"use client";
// Things to try in the lessons about the whole picture: rough math on a napkin, and choosing between good, fast and
// cheap. The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { beaten, choose, napkin, type Setup } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

interface Line { label: string; options: { n: number; text: string }[]; op?: "×" | "÷"; gives?: string }

/** 11.25 → "11", 0.0694 → "0.07", 10000000 → "10 million": as many figures as you'd say out loud. */
export function rough(x: number, locale: Locale): string {
  if (x >= 1e9 && locale === "en") return `${Number((x / 1e9).toFixed(1))} billion`; // Spanish counts on in millions
  if (x >= 1e6) { const m = x / 1e6; return `${Number(m.toFixed(m < 10 ? 1 : 0)).toLocaleString("en-US")} ${T[locale].napkin.million[m === 1 ? 0 : 1]}`; }
  return x >= 10 ? Math.round(x).toLocaleString("en-US") : String(Number(x.toFixed(x >= 1 ? 1 : 2)));
}

/** "${} a day" with 0.5 → "$0.50 a day": money keeps its cents while it's small. */
const fill = (gives: string, x: number, locale: Locale) => gives.replace("{}", gives.startsWith("$") && x < 10 && x % 1 ? x.toFixed(2) : rough(x, locale));

/** A sum you can follow line by line. Change one number and see where it ends. */
export function Napkin({ lines, up, says, locale }: { lines: Line[]; up?: boolean; says: { from: number; text: string }[]; locale: Locale }) {
  const t = T[locale].napkin;
  const [at, setAt] = useState(lines.map((x) => Math.min(1, x.options.length - 1)));
  const totals = napkin(lines.map((x, k) => ({ op: x.op, n: x.options[at[k]].n })), up), end = totals.at(-1)!;
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <ol className={s.napkin}>
        {lines.map((x, k) => (
          <li key={x.label}>
            <span>{x.op && <i>{x.op}</i>}{x.label}</span>
            {x.options.length > 1 ? <Choice name={x.label} options={x.options.map((o, i) => ({ value: i, label: o.text }))} value={at[k]} set={(i) => setAt(at.map((y, j) => (j === k ? i : y)))} /> : <b>{x.options[0].text}</b>}
            {x.gives && k < lines.length - 1 && <em>= {fill(x.gives, totals[k], locale)}</em>}
          </li>
        ))}
      </ol>
      <p className={s.total} aria-live="polite"><b>{fill(lines.at(-1)!.gives!, end, locale)}</b></p>
      <p className={s.say}>{says.filter((x) => end >= x.from).at(-1)!.text}</p>
    </div>
  );
}

/** Set the least you accept, and see which ones are left. The cheapest of those wins. */
export function Fit({ options, quality, wait, locale }: { options: (Setup & { label: string })[]; quality: number[]; wait: number[]; locale: Locale }) {
  const t = T[locale].fit;
  const [q, setQ] = useState(quality[0]), [w, setW] = useState(wait.at(-1)!);
  const { pass, best } = choose(options, q, w), worse = beaten(options);
  return (
    <div className={s.box}>
      <Choice q={t.quality} options={quality.map((x) => ({ value: x, label: `${x}%` }))} value={q} set={setQ} />
      <Choice q={t.wait} options={wait.map((x) => ({ value: x, label: `${x} s` }))} value={w} set={setW} />
      <ol className={s.fit}>
        {options.map((x, k) => {
          const ok = pass.includes(k);
          return (
            <li key={x.label} data-best={k === best ? "" : undefined} data-off={ok ? undefined : ""}>
              <b>{x.label}</b><span>{t.row(x.quality, x.wait, x.cost)}</span>
              <em><Mark ok={ok} />{k === best ? t.best : ok ? t.ok : [x.quality < q && t.low, x.wait > w && t.slow].filter(Boolean).join(" ")}</em>
              {worse[k] !== null && <em>{t.beaten(options[worse[k]!].label)}</em>}
            </li>
          );
        })}
      </ol>
      <p className={s.fine}>{t.key}</p>
      <p className={s.say} aria-live="polite"><strong>{t.pass(pass.length, options.length)}</strong> {best === null ? t.none : t.then(options[best].label)}</p>
    </div>
  );
}
