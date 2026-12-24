"use client";
// Things to try in the lessons about agents: be the agent, follow who does what, sort requests, watch
// errors pile up, wait for the slowest, count votes, count cables. The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { arrive, connectors, explore, fewest, flagged, schedule } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** You are the agent: pick an action, read what really came back, pick the next. */
export function Quest({ goal, actions, end, done, locale }: { goal: string; actions: { label: string; needs: number[]; got: string; early?: string }[]; end: number; done: string; locale: Locale }) {
  const t = T[locale].quest;
  const [log, setLog] = useState<number[]>([]);
  const needs = actions.map((a) => a.needs), found = explore(needs, log), over = log.some((a, k) => a === end && found[k] === "got");
  return (
    <div className={s.box}>
      <p className={s.tag}>{goal}</p>
      <div className={s.options}>{actions.map((a, k) => <button key={k} type="button" className="btn" disabled={over} onClick={() => setLog([...log, k])}>{a.label}</button>)}</div>
      {log.length > 0 && <ol className={s.hits} aria-live="polite">{log.map((a, k) => <li key={k} data-tone={found[k] === "got" ? "in" : undefined}><span>{actions[a].label}</span><i data-got={found[k] === "got" ? "" : undefined}>{found[k] === "got" ? actions[a].got : found[k] === "again" ? t.again : actions[a].early}</i></li>)}</ol>}
      <p className={s.say} aria-live="polite">{over ? `${t.over(log.length, fewest(needs, end))} ${done}` : log.length ? t.next : t.start}</p>
      {over && <div className={s.moves}><button type="button" className="btn" onClick={() => setLog([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** A conversation, one line at a time: who says it, who does it. */
export function Talk({ people, runs, locale }: { people: string[]; runs: { label?: string; lines: { who: number; text: string }[]; note: string }[]; locale: Locale }) {
  const t = T[locale];
  const [run, setRun] = useState(0), [n, setN] = useState(1);
  const { lines, note } = runs[run], end = n >= lines.length;
  return (
    <div className={s.box}>
      {runs.length > 1 && <Choice options={runs.map((r, k) => ({ value: k, label: r.label! }))} value={run} set={(k) => { setRun(k); setN(1); }} />}
      <ol className={s.talk} aria-live="polite">{lines.slice(0, n).map((l, k) => <li key={k} data-who={l.who}><b>{people[l.who]}</b>{l.text}</li>)}</ol>
      {end && <p className={s.say}>{note}</p>}
      <div className={s.moves}>
        <button type="button" className={end ? "btn" : "btn btn-solid"} onClick={() => setN(end ? 1 : n + 1)}>{end ? t.again : t.next}</button>
        <span>{t.of(n, lines.length)}</span>
      </div>
    </div>
  );
}

/** One request at a time: where does it go? With `count`, the end shows how many went to each place. */
export function Sort({ q, bins, items, count, locale }: { q: string; bins: string[]; items: { text: string; bin: number; why: string }[]; count?: boolean; locale: Locale }) {
  const t = T[locale];
  const [at, setAt] = useState(0), [mine, setMine] = useState<number | null>(null), [good, setGood] = useState(0);
  const over = at >= items.length, x = items[Math.min(at, items.length - 1)];
  const say = (k: number) => { setMine(k); if (k === x.bin) setGood(good + 1); };
  const totals = bins.map((label, k) => ({ label, n: items.filter((i) => i.bin === k).length })).sort((a, b) => b.n - a.n);
  if (over) return (
    <div className={s.box}>
      <p className={s.tag}>{t.sort.over(good, items.length)}</p>
      {count && <>
        <ul className={s.bars}>{totals.map((b) => <li key={b.label}><span>{b.label}</span><b>{b.n}</b><i><i style={{ width: `${(100 * b.n) / items.length}%` }} /></i></li>)}</ul>
        <p className={s.say}>{t.sort.most(totals[0].label, totals[0].n, items.length)}</p>
      </>}
      <div className={s.moves}><button type="button" className="btn" onClick={() => { setAt(0); setGood(0); }}>{t.again}</button></div>
    </div>
  );
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <blockquote className={s.quote} data-plain="">{x.text}</blockquote>
      <div className={s.options}>{bins.map((b, k) => <button key={k} type="button" className="btn" disabled={mine !== null && k !== mine && k !== x.bin} data-tone={mine === null ? undefined : k === x.bin ? "good" : k === mine ? "bad" : undefined} onClick={() => mine === null && say(k)}>{mine !== null && (k === x.bin || k === mine) && <Mark ok={k === x.bin} />}{b}</button>)}</div>
      <div aria-live="polite">{mine !== null && <p className={s.say}><strong>{mine === x.bin ? t.right : t.sort.look(bins[x.bin])}</strong> {x.why}</p>}</div>
      <div className={s.moves}>
        {mine !== null && <button type="button" className="btn btn-solid" onClick={() => { setAt(at + 1); setMine(null); }}>{t.next}</button>}
        <span>{t.of(at + 1, items.length)}</span>
      </div>
    </div>
  );
}

/** A hundred runs: how many arrive when every step can fail. */
export function Odds({ rates, steps, again, locale }: { rates: number[]; steps: number[]; again?: boolean; locale: Locale }) {
  const t = T[locale].odds;
  const [rate, setRate] = useState(rates[0]), [n, setN] = useState(steps[0]), [check, setCheck] = useState(0);
  const ok = Math.round(100 * arrive(rate, n, check === 1));
  return (
    <div className={s.box}>
      <Choice q={t.rate} options={rates.map((r) => ({ value: r, label: `${r}%` }))} value={rate} set={setRate} />
      <Choice q={t.steps} options={steps.map((r) => ({ value: r, label: String(r) }))} value={n} set={setN} />
      {again && <Choice q={t.check} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={check} set={setCheck} />}
      <div className={s.dots} role="img" aria-label={t.say(ok)}>{Array.from({ length: 100 }, (_, k) => <i key={k} data-ok={k < ok ? "" : undefined} />)}</div>
      <p className={s.say} aria-live="polite"><strong>{t.say(ok)}</strong></p>
    </div>
  );
}

/** The same tasks one after another, all at once, or at once with a time limit. */
export function Clock({ tasks, unit, limit, locale }: { tasks: { label: string; time: number }[]; unit: string; limit?: number; locale: Locale }) {
  const t = T[locale].clock;
  const [how, setHow] = useState<"line" | "once" | "limit">("line");
  const all = tasks.map((x) => x.time), max = all.reduce((a, b) => a + b, 0), now = schedule(all, how !== "line", how === "limit" ? limit : undefined), total = Math.max(...now.map((x) => x.end));
  const cut = tasks.filter((_, k) => now[k].cut).map((x) => x.label);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(limit ? (["line", "once", "limit"] as const) : (["line", "once"] as const)).map((x) => ({ value: x, label: x === "limit" ? t.limit(limit!, unit) : t[x] }))} value={how} set={setHow} />
      <ol className={s.clock}>{tasks.map((x, k) => <li key={k} data-off={now[k].cut ? "" : undefined}><span>{x.label}</span><b>{now[k].cut ? t.cut : `${x.time} ${unit}`}</b><i><i style={{ marginLeft: `${(100 * now[k].start) / max}%`, width: `${(100 * (now[k].end - now[k].start)) / max}%` }} /></i></li>)}</ol>
      <p className={s.say} aria-live="polite"><strong>{t.total(total, unit)}</strong> {how === "line" ? t.sum : cut.length ? t.missing(cut.join(", ")) : t.slowest(tasks[all.indexOf(Math.max(...all))].label)}</p>
    </div>
  );
}

/** Three reviewers, some of them wrong: how many have to raise a hand? */
export function Vote({ voters, cases, locale }: { voters: string[]; cases: { text: string; bad: boolean; votes: boolean[] }[]; locale: Locale }) {
  const t = T[locale].vote;
  const [rule, setRule] = useState<"any" | "most" | "all">("any");
  const stop = cases.map((c) => flagged(c.votes, rule)), bad = cases.filter((c) => c.bad).length, got = cases.filter((c, k) => c.bad && stop[k]).length, fuss = cases.filter((c, k) => !c.bad && stop[k]).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["any", "most", "all"] as const).map((x) => ({ value: x, label: t[x] }))} value={rule} set={setRule} />
      <ol className={s.votes}>
        {cases.map((c, k) => (
          <li key={k} data-tone={stop[k] === c.bad ? "good" : "bad"}>
            <span>{c.text}</span>
            <i>{c.votes.some(Boolean) ? t.warn(voters.filter((_, j) => c.votes[j])) : t.quiet}</i>
            <b><Mark ok={stop[k] === c.bad} />{stop[k] ? (c.bad ? t.caught : t.fuss) : c.bad ? t.missed : t.fine}</b>
          </li>
        ))}
      </ol>
      <p className={s.say} aria-live="polite">{t.say(got, bad, fuss)}</p>
    </div>
  );
}

/** Apps on one side, systems on the other: a cable per pair, or one shared plug. */
export function Plugs({ apps, systems, sizes, locale }: { apps: string[]; systems: string[]; sizes: [number, number][]; locale: Locale }) {
  const t = T[locale].plugs;
  const [size, setSize] = useState(0), [how, setHow] = useState<"pairs" | "shared">("pairs");
  const [a, b] = sizes[size], shared = how === "shared", y = (k: number, n: number) => (100 * (k + 0.5)) / n;
  const lines = shared ? [...Array.from({ length: a }, (_, i) => [0, y(i, a), 50, 50]), ...Array.from({ length: b }, (_, j) => [50, 50, 100, y(j, b)])] : Array.from({ length: a * b }, (_, k) => [0, y(Math.floor(k / b), a), 100, y(k % b, b)]);
  return (
    <div className={s.box}>
      <Choice q={t.size} options={sizes.map(([i, j], k) => ({ value: k, label: t.of(i, j) }))} value={size} set={setSize} />
      <Choice q={t.how} options={(["pairs", "shared"] as const).map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <div className={s.plugs} role="img" aria-label={t.say(connectors(a, b, shared))}>
        <ul>{apps.slice(0, a).map((x) => <li key={x}>{x}</li>)}</ul>
        <div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{lines.map(([x1, y1, x2, y2], k) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} />)}</svg>{shared && <b>MCP</b>}</div>
        <ul>{systems.slice(0, b).map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <p className={s.say} aria-live="polite"><strong>{t.say(connectors(a, b, shared))}</strong> {shared ? t.sum(a, b) : t.times(a, b)}</p>
    </div>
  );
}
