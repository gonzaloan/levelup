"use client";
// Things to try in the lessons about language models. The numbers are toys and the lesson says so;
// the maths behind them is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { chances, mergePair, nearest, pairCounts, picks, topP } from "@/lib/lesson-sims";
import { T } from "./text";
import s from "./lesson.module.css";

const pct = (x: number) => (x > 0 && x < 0.005 ? "<1%" : `${Math.round(100 * x)}%`);
const num = (x: number) => x.toLocaleString("en-US");

/** Be the tokenizer: glue the pair of pieces that appears most often, again and again. */
export function Merge({ words, locale }: { words: string[]; locale: Locale }) {
  const t = T[locale].merge, start = words.map((w) => [...w]);
  const [{ now, learned, say }, set] = useState<{ now: string[][]; learned: string[]; say: string }>({ now: start, learned: [], say: t.start });
  const pairs = pairCounts(now), most = pairs[0]?.[2] ?? 0, done = most < 2;
  const pick = ([a, b, n]: [string, string, number]) => {
    if (n < most) return set({ now, learned, say: t.less(a + b, n) });
    const next = now.map((w) => mergePair(w, a, b)), more = (pairCounts(next)[0]?.[2] ?? 0) > 1;
    set({ now: next, learned: [...learned, a + b], say: `${t.glued(a + b, n)} ${more ? t.again : t.done(words.map((w, k) => t.count(w, next[k].length)).join(" "))}` });
  };
  // shown in the order they appear in the words, so the right one isn't always first
  const shown = pairs.slice(0, 5).sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1));
  return (
    <div className={s.box}>
      <p className={s.tag}>{done ? T[locale].right : t.q}</p>
      {now.map((w, k) => <div key={k} className={s.chips} role="img" aria-label={w.join(" ")}>{w.map((x, j) => <span key={j} data-in={x.length > 1 ? "" : undefined}>{x}</span>)}</div>)}
      {!done && <div className={s.options}>{shown.map((p) => <button key={p[0] + "+" + p[1]} type="button" className="btn" onClick={() => pick(p)}>{p[0]} + {p[1]}</button>)}</div>}
      <p className={s.say} aria-live="polite">{say}</p>
      {learned.length > 0 && <div className={s.tray}><span>{t.learned}</span><ul>{learned.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      {done && <div className={s.moves}><button type="button" className="btn" onClick={() => set({ now: start, learned: [], say: t.start })}>{T[locale].again}</button></div>}
    </div>
  );
}

/** A map of meanings: tap a word to see what lands next to it. */
export function MeaningMap({ points, near, locale }: { points: { label: string; x: number; y: number }[]; near: number; locale: Locale }) {
  const t = T[locale].map;
  const [i, setI] = useState<number | null>(null);
  const close = i === null ? [] : nearest(points, i, near), at = (p: { x: number; y: number }) => ({ left: `${p.x * 10}%`, top: `${100 - p.y * 10}%` });
  return (
    <div className={s.box}>
      <div className={s.map}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{i !== null && close.map((k) => <line key={k} x1={points[i].x * 10} y1={100 - points[i].y * 10} x2={points[k].x * 10} y2={100 - points[k].y * 10} />)}</svg>
        {points.map((p, k) => <button key={k} type="button" style={at(p)} aria-pressed={k === i} data-in={close.includes(k) ? "" : undefined} onClick={() => setI(k)}>{p.label}</button>)}
      </div>
      <p className={s.say} aria-live="polite">{i === null ? t.start : <><strong>{points[i].label}</strong> = ({points[i].x}, {points[i].y}). {t.near(close.map((k) => points[k].label))}</>}</p>
    </div>
  );
}

/** Tap a word to see how much it looks at each earlier one. */
export function Look({ words, rows, locale }: { words: string[]; rows: { weights: number[]; note: string }[]; locale: Locale }) {
  const t = T[locale].look;
  const [i, setI] = useState<number | null>(null);
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.start}</p>
      <div className={s.look}>
        {words.map((w, k) => {
          const x = i !== null && k <= i ? rows[i].weights[k] : null;
          return <button key={k} type="button" aria-pressed={k === i} data-later={i !== null && k > i ? "" : undefined} style={x === null || k === i ? undefined : { ["--w" as string]: `${Math.round(x * 0.45)}%` }} onClick={() => setI(k)}><b>{w}</b><span>{x === null ? (i === null ? "" : "–") : `${x}%`}</span></button>;
        })}
      </div>
      {i !== null && <p className={s.say} aria-live="polite">{rows[i].note}{i < words.length - 1 && ` ${t.later}`}</p>}
    </div>
  );
}

/** The context window as a desk: add messages until it's full, then make room. */
export function Desk({ size, fixed, turn, summary, locale }: { size: number; fixed: { label: string; tokens: number }[]; turn: { label: string; tokens: number }; summary: number; locale: Locale }) {
  const t = T[locale].desk;
  const [{ n, sum, say, bad }, set] = useState({ n: 1, sum: false, say: t.start, bad: false });
  const parts = [...fixed, ...(sum ? [{ label: t.summary, tokens: summary }] : []), { label: `${turn.label} × ${n}`, tokens: n * turn.tokens }].filter((p) => p.tokens > 0);
  const used = parts.reduce((a, p) => a + p.tokens, 0), left = size - used;
  const add = () => (left < turn.tokens ? set({ n, sum, say: t.full(num(left), num(turn.tokens)), bad: true }) : set({ n: n + 1, sum, say: t.added(num(left - turn.tokens)), bad: false }));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.used(num(used), num(size))}</p>
      <div className={s.desk} aria-hidden data-bad={bad ? "" : undefined}>{parts.map((p, k) => <span key={k} data-k={k} style={{ width: `${(100 * p.tokens) / size}%` }} />)}</div>
      <ul className={s.legend}>{parts.map((p, k) => <li key={k}><i data-k={k} aria-hidden />{p.label}<b>{num(p.tokens)}</b></li>)}</ul>
      <p className={s.say} aria-live="polite">{say}</p>
      <div className={s.options}>
        <button type="button" className="btn btn-solid" onClick={add}>{t.add}</button>
        <button type="button" className="btn" disabled={n < 2} onClick={() => set({ n: n - 1, sum, say: t.cut, bad: false })}>{t.drop}</button>
        <button type="button" className="btn" disabled={n < 3 || sum} onClick={() => set({ n: 1, sum: true, say: t.summed(n - 1, num((n - 1) * turn.tokens), num(summary)), bad: false })}>{t.sum}</button>
      </div>
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; value: string; size: number; bad?: boolean; off?: boolean }[] }) {
  return <ul className={s.bars}>{rows.map((r, k) => <li key={k} data-off={r.off ? "" : undefined}><span>{r.label}</span><b>{r.value}</b><i aria-hidden><i data-bad={r.bad ? "" : undefined} style={{ width: `${Math.min(100, Math.max(0, r.size))}%` }} /></i></li>)}</ul>;
}

/** The next word, by chance: move the temperature (or top-p) and draw ten times. */
export function Chances({ text, words, scores, by, options, locale }: { text: string; words: string[]; scores: number[]; by: "temperature" | "top-p"; options: number[]; locale: Locale }) {
  const t = T[locale].chances;
  const [v, setV] = useState(by === "top-p" ? options[0] : 1);
  const [draws, setDraws] = useState(0); // how many times the button was pressed with this setting
  const p = by === "temperature" ? chances(scores, v) : topP(chances(scores), v);
  const got = draws ? picks(p, 10, 7 * draws + Math.round(100 * v)) : [];
  return (
    <div className={s.box}>
      <p className={s.tag}>{text} …</p>
      <div className={s.options} role="group" aria-label={t[by]}>
        <span className={s.name}>{t[by]}</span>
        {options.map((x) => <button key={x} type="button" className={x === v ? "btn btn-solid" : "btn"} aria-pressed={x === v} onClick={() => { setV(x); setDraws(0); }}>{x}</button>)}
      </div>
      <Bars rows={words.map((w, k) => ({ label: w, value: p[k] ? pct(p[k]) : t.out, size: 100 * p[k], off: !p[k] }))} />
      <div className={s.moves}><button type="button" className="btn" onClick={() => setDraws(draws + 1)}>{draws ? t.redraw : t.draw}</button></div>
      <div aria-live="polite">{draws > 0 && <div className={s.chips} data-small="">{got.map((k, j) => <span key={j} data-in={k === 0 ? "" : undefined}>{words[k]}</span>)}</div>}</div>
    </div>
  );
}

/** Pick an option and see what it leads to: bars to compare, or what a model would answer. */
export function Pick({ q, options, locale }: { q: string; options: { label: string; rows?: { label: string; value: string; size: number; bad?: boolean }[]; text?: string; note: string }[]; locale: Locale }) {
  const [i, setI] = useState(0);
  const o = options[i];
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <div className={s.options} role="group" aria-label={q}>{options.map((x, k) => <button key={k} type="button" className={k === i ? "btn btn-solid" : "btn"} aria-pressed={k === i} onClick={() => setI(k)}>{x.label}</button>)}</div>
      <div aria-live="polite" className={s.result}>
        {o.rows && <Bars rows={o.rows} />}
        {o.text && <blockquote className={s.quote}><b>{T[locale].model}</b>{o.text}</blockquote>}
        <p className={s.say}>{o.note}</p>
      </div>
    </div>
  );
}
