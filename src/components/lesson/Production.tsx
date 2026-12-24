"use client";
// Things to try in the lessons about running a model for real: feel the wait, see who an average hides, watch a
// long question freeze the others, cut a bill, find where two prices cross, open each step of an answer.
// The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bill, lasts, stall, typical, written, type Part, type Save } from "@/lib/lesson-sims";
import { useSweep } from "../labs/motion";
import { Mark } from "../labs/ui";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const usd = (x: number) => `$${Math.round(x).toLocaleString("en-US")}`, sec = (x: number) => `${Number(x.toFixed(x < 0.1 ? 2 : 1))} s`;

/** Ask, and wait for real: the same answer with another first wait or another pace. */
export function Live({ answer, options, locale }: { answer: string; options: { label: string; first: number; gap: number; whole?: boolean; note: string }[]; locale: Locale }) {
  const t = T[locale].live, words = answer.split(" ");
  const [i, setI] = useState(0);
  const o = options[i], end = lasts(words.length, o.first, o.gap);
  const { value, start, running } = useSweep(0, end, end * 1000, String(i));
  const on = value === null ? 0 : written(words.length, o.first, o.gap, value, o.whole), over = value !== null && !running;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={options.map((x, k) => ({ value: k, label: x.label }))} value={i} set={setI} />
      <blockquote className={`${s.quote} ${s.live}`}><b>{t.model}<i>{(value ?? 0).toFixed(1)} s</i></b><p>{words.map((w, k) => <span key={k} data-off={k < on ? undefined : ""}>{w} </span>)}</p></blockquote>
      <p className={s.say} aria-live="polite">{over ? <><strong>{t.say(sec(o.whole ? end : o.first), sec(end))}</strong> {o.note}</> : running ? (on ? t.writing : t.waiting) : t.start}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={running} onClick={start}>{over ? t.again : t.ask}</button></div>
    </div>
  );
}

/** Twenty people waiting, and the number you use to tell it: who does it leave out? */
export function Waits({ waits, locale }: { waits: number[]; locale: Locale }) {
  const t = T[locale].waits, max = Math.max(...waits);
  const [by, setBy] = useState<"mean" | "p50" | "p95">("mean");
  const cut = typical(waits, by), pct = (x: number) => `${(100 * x) / max}%`;
  const says = { mean: t.mean(sec(cut), waits.filter((w) => w > 2 * cut).length, sec(max)), p50: t.p50(sec(cut)), p95: t.p95(waits.filter((w) => w <= cut).length, waits.length, sec(cut)) };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["mean", "p50", "p95"] as const).map((x) => ({ value: x, label: t.by[x] }))} value={by} set={setBy} />
      <div className={s.waits} role="img" aria-label={t.chart(waits.length, sec(max))}>
        {waits.map((w, k) => <i key={k} data-over={w > cut ? "" : undefined} style={{ height: pct(w) }} />)}
        <u style={{ bottom: pct(cut) }}><b>{sec(cut)}</b></u>
      </div>
      <p className={s.say} aria-live="polite">{says[by]}</p>
    </div>
  );
}

/** Several answers being written, and one long question that has to be read: at once, or in pieces. */
export function Stall({ people, long, gap, read, pieces, locale }: { people: string[]; long: string; gap: number; read: number; pieces: number; locale: Locale }) {
  const t = T[locale].stall, total = read * 2;
  const [how, setHow] = useState<"whole" | "parts">("whole");
  const x = stall(gap, read, how === "whole" ? 1 : pieces, read * 0.2, total);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["whole", "parts"] as const).map((v) => ({ value: v, label: v === "whole" ? t.whole : t.parts(pieces) }))} value={how} set={setHow} />
      <ol className={s.stall}>
        {people.map((p) => <li key={p}><span>{p}</span><svg viewBox={`0 0 ${total} 10`} preserveAspectRatio="none" aria-hidden="true">{x.ticks.map((at) => <rect key={at} x={at - 5} width={10} height={10} />)}</svg></li>)}
        <li data-long=""><span>{long}</span><svg viewBox={`0 0 ${total} 10`} preserveAspectRatio="none" aria-hidden="true">{x.blocks.map(([a, b]) => <rect key={a} x={a} width={b - a} height={10} />)}</svg></li>
      </ol>
      <p className={s.fine}>{t.axis(sec(total / 1000))}</p>
      <p className={s.say} aria-live="polite"><strong>{t.pause(sec(x.longest / 1000))}</strong> {how === "whole" ? t.frozen : t.flowing(sec((x.first - x.lead) / 1000))}</p>
    </div>
  );
}

/** A monthly bill, part by part, and the savings you can switch on. */
export function Bill({ parts, price, times, saves, locale }: { parts: (Part & { label: string })[]; price: [number, number]; times: number; saves: (Save & { label: string; note: string })[]; locale: Locale }) {
  const t = T[locale].bill;
  const [on, setOn] = useState<number[]>([]);
  const sum = (x: number[]) => x.reduce((a, b) => a + b, 0), full = bill(parts, price, times, []), now = bill(parts, price, times, on.map((k) => saves[k])), max = Math.max(...full), less = Math.round(100 - (100 * sum(now)) / sum(full));
  return (
    <div className={s.box}>
      <p className={s.total}><b>{usd(sum(now))}</b> {t.month}</p>
      <ul className={s.bars}>{parts.map((p, k) => <li key={p.label}><span>{p.label}</span><b>{usd(now[k])}</b><i><i style={{ width: `${(100 * now[k]) / max}%` }} /></i></li>)}</ul>
      <div className={s.choice}>
        <p className={s.name}>{t.q}</p>
        <div className={s.options}>{saves.map((x, k) => <button key={x.label} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter((y) => y !== k) : [...on, k])}>{x.label}</button>)}</div>
      </div>
      <p className={s.say} aria-live="polite">{on.length ? <><strong>{t.less(less)}</strong> {on.length === saves.length ? t.all : saves[on.at(-1)!].note}</> : t.start}</p>
    </div>
  );
}

/** Two ways to pay for the same thing: which one is cheaper depends on how much you use it. */
export function Versus({ q, amounts, options, locale }: { q: string; amounts: string[]; options: { label: string; costs: number[] }[]; locale: Locale }) {
  const t = T[locale].versus;
  const [i, setI] = useState(0);
  const cost = options.map((o) => o.costs[i]), max = Math.max(...cost), win = cost.indexOf(Math.min(...cost));
  return (
    <div className={s.box}>
      <Choice q={q} options={amounts.map((x, k) => ({ value: k, label: x }))} value={i} set={setI} />
      <ul className={s.bars}>{options.map((o, k) => <li key={o.label}><span>{o.label}</span><b>{usd(cost[k])}</b><i><i data-plain={k === win ? undefined : ""} style={{ width: `${(100 * cost[k]) / max}%` }} /></i></li>)}</ul>
      <p className={s.say} aria-live="polite"><strong>{t.wins(options[win].label)}</strong> {t.by(usd(max - cost[win]))}</p>
    </div>
  );
}

/** Something came out wrong. Open each step, see what went in and out, and say which one it was. */
export function Trace({ q, spans, guilty, why, locale }: { q: string; spans: { label: string; takes?: number; saw: string }[]; guilty: number; why: string; locale: Locale }) {
  const t = T[locale].trace, total = spans.reduce((a, x) => a + (x.takes ?? 0), 0);
  const [open, setOpen] = useState<number | null>(null), [blamed, setBlamed] = useState<number[]>([]);
  const last = blamed.at(-1), found = blamed.includes(guilty);
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <ol className={s.trace}>
        {spans.map((x, k) => (
          <li key={x.label} data-tone={blamed.includes(k) ? (k === guilty ? "found" : "clear") : undefined}>
            <button type="button" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
              <span>{x.label}</span>{x.takes !== undefined && <em>{sec(x.takes)}</em>}
              {x.takes !== undefined && <i><i style={{ marginLeft: `${(100 * spans.slice(0, k).reduce((a, y) => a + (y.takes ?? 0), 0)) / total}%`, width: `${(100 * x.takes) / total}%` }} /></i>}
            </button>
            {open === k && <div><p>{x.saw}</p>{!found && !blamed.includes(k) && <button type="button" className="btn" onClick={() => setBlamed([...blamed, k])}>{t.blame}</button>}</div>}
          </li>
        ))}
      </ol>
      <p className={s.say} aria-live="polite">{found ? <><Mark ok /> <strong>{t.found(spans[guilty].label)}</strong> {why}</> : last !== undefined ? t.clear(spans[last].label) : t.start}</p>
    </div>
  );
}
