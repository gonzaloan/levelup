"use client";
// Things to try in the lessons about measuring quality: compare two versions by group, choose what a check
// looks at, move the cut of a filter, measure with luck, repeat a task. The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { atCut, inARow, sample, share } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** Two versions of the same thing: one number for everything, or one for each group. */
export function Slices({ versions, groups, locale }: { versions: string[]; groups: { label: string; n: number; pass: number[] }[]; locale: Locale }) {
  const t = T[locale].slices;
  const [how, setHow] = useState<"all" | "group">("all");
  const all = { label: t.total, n: groups.reduce((a, g) => a + g.n, 0), pass: [0, 1].map((v) => groups.reduce((a, g) => a + g.pass[v], 0)) };
  const rows = (how === "all" ? [all] : groups).map((g) => ({ ...g, now: g.pass.map((p) => share(p, g.n)) })), down = rows.filter((g) => g.now[1] < g.now[0]);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["all", "group"] as const).map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <ol className={s.slices}>
        {rows.map((g) => (
          <li key={g.label}>
            <b>{g.label}<span>{t.cases(g.n)}</span></b>
            {versions.map((v, k) => <div key={v} data-now={k === 1 ? "" : undefined} data-bad={k === 1 && g.now[1] < g.now[0] ? "" : undefined}><span>{v}</span><i><i style={{ width: `${g.now[k]}%` }} /></i><b>{g.now[k]}%</b></div>)}
          </li>
        ))}
      </ol>
      <p className={s.say} aria-live="polite">{how === "all" ? t.up(rows[0].now[1] - rows[0].now[0]) : t.down(down.map((g) => g.label))}</p>
    </div>
  );
}

/** The same answers under different checks: what each one stops, and what gets past it. */
export function Checks({ q, cases, checks, locale }: { q: string; cases: { text: string; bad: boolean }[]; checks: { label: string; stops: number[]; note: string }[]; locale: Locale }) {
  const t = T[locale].vote;
  const [at, setAt] = useState(0);
  const { stops, note } = checks[at], count = (bad: boolean) => cases.filter((c, k) => c.bad === bad && stops.includes(k)).length;
  return (
    <div className={s.box}>
      <Choice q={q} options={checks.map((c, k) => ({ value: k, label: c.label }))} value={at} set={setAt} />
      <ol className={s.votes}>
        {cases.map((c, k) => {
          const stop = stops.includes(k);
          return <li key={k} data-tone={stop === c.bad ? "good" : "bad"}><span>{c.text}</span><b><Mark ok={stop === c.bad} />{stop ? (c.bad ? t.caught : t.fuss) : c.bad ? t.missed : t.fine}</b></li>;
        })}
      </ol>
      <p className={s.say} aria-live="polite"><strong>{t.say(count(true), cases.filter((c) => c.bad).length, count(false))}</strong> {note}</p>
    </div>
  );
}

/** A filter gives points; you choose from how many it acts. Two mistakes that pull in opposite ways. */
export function Cutoff({ what, items, cuts, names, locale }: { what: string; items: { text: string; score: number; bad: boolean }[]; cuts: number[]; names?: boolean; locale: Locale }) {
  const t = T[locale].cutoff;
  const [cut, setCut] = useState(cuts[0]);
  const { hits, flagged, real } = atCut(items, cut);
  const row = (label: string, n: number, of: number) => <li><span>{label}</span><b>{t.of(n, of)}</b><i><i style={{ width: `${of ? share(n, of) : 0}%` }} /></i></li>;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={cuts.map((c) => ({ value: c, label: String(c) }))} value={cut} set={setCut} />
      <ol className={s.cutoff}>
        {[...items].sort((a, b) => b.score - a.score).map((x) => {
          const on = x.score >= cut, ok = on === x.bad;
          return <li key={x.text} data-on={on ? "" : undefined}><b>{x.score}</b><span>{x.text}<em data-bad={ok ? undefined : ""}><Mark ok={ok} />{on ? (x.bad ? t.caught : t.fuss) : x.bad ? t.missed : t.fine}</em></span></li>;
        })}
      </ol>
      <ul className={s.bars} aria-live="polite">
        {row(names ? t.precision : t.right(what), hits, flagged)}
        {row(names ? t.recall : t.got(what), hits, real)}
      </ul>
    </div>
  );
}

/** The same assistant measured again and again: how far the score jumps, by how many questions you ask. */
export function Luck({ rate, sizes, locale }: { rate: number; sizes: number[]; locale: Locale }) {
  const t = T[locale].luck;
  const [n, setN] = useState(sizes[0]), [runs, setRuns] = useState(1);
  const got = Array.from({ length: runs }, (_, k) => share(sample(rate, n, k + 1), n)), low = Math.min(...got), high = Math.max(...got), last = got.at(-1)!;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={sizes.map((x) => ({ value: x, label: x.toLocaleString("en-US") }))} value={n} set={(x) => { setN(x); setRuns(1); }} />
      <div className={s.luck} role="img" aria-label={t.range(runs, low, high)}>
        <i data-band="" style={{ left: `${low}%`, width: `${high - low}%` }} />
        {got.map((g, k) => <i key={k} data-last={k === runs - 1 ? "" : undefined} style={{ left: `${g}%` }} />)}
        <b style={{ left: `${last}%` }}>{last}%</b>
      </div>
      <p className={s.say} aria-live="polite">{runs === 1 ? t.first(last) : <><strong>{t.range(runs, low, high)}</strong> {runs >= 5 ? t.truth(rate) : t.more}</>}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={runs >= 12} onClick={() => setRuns(runs + 1)}>{t.go}</button></div>
    </div>
  );
}

/** The same task tried several times: enough if one works, or only if all of them do. */
export function Tries({ rates, tries, locale }: { rates: number[]; tries: number[]; locale: Locale }) {
  const t = T[locale].tries;
  const [rate, setRate] = useState(rates[0]), [k, setK] = useState(tries[0]), [need, setNeed] = useState<"one" | "all">("one");
  const p = inARow(rate, k, need === "all"), ok = p < 1 ? Math.min(99, Math.round(100 * p)) : 100;
  return (
    <div className={s.box}>
      <Choice q={t.rate} options={rates.map((r) => ({ value: r, label: t.of(r / 10) }))} value={rate} set={setRate} />
      <Choice q={t.tries} options={tries.map((r) => ({ value: r, label: String(r) }))} value={k} set={setK} />
      <Choice q={t.need} options={(["one", "all"] as const).map((x) => ({ value: x, label: t[x] }))} value={need} set={setNeed} />
      <div className={s.dots} role="img" aria-label={t.say(ok)}>{Array.from({ length: 100 }, (_, i) => <i key={i} data-ok={i < ok ? "" : undefined} />)}</div>
      <p className={s.say} aria-live="polite"><strong>{t.say(ok)}</strong></p>
    </div>
  );
}
