"use client";
// Things to try in the lessons about language models. The numbers are toys and the lesson says so;
// the maths behind them is real (src/lib/lesson-sims.ts).
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/types";
import { chances, mergePair, nearest, pairCounts, picks, remembered, reused, topP } from "@/lib/lesson-sims";
import { shuffle } from "@/lib/practice/rng";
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

export function Bars({ rows }: { rows: { label: string; value: string; size: number; bad?: boolean; off?: boolean }[] }) {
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
export function Pick({ q, out, options, locale }: { q: string; out?: string; options: { label: string; rows?: { label: string; value: string; size: number; bad?: boolean }[]; text?: string; note: string }[]; locale: Locale }) {
  const [i, setI] = useState(0);
  const o = options[i];
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <div className={s.options} role="group" aria-label={q}>{options.map((x, k) => <button key={k} type="button" className={k === i ? "btn btn-solid" : "btn"} aria-pressed={k === i} onClick={() => setI(k)}>{x.label}</button>)}</div>
      <div aria-live="polite" className={s.result}>
        {o.rows && <Bars rows={o.rows} />}
        {o.text && <blockquote className={s.quote}><b>{out ?? T[locale].model}</b>{o.text}</blockquote>}
        <p className={s.say}>{o.note}</p>
      </div>
    </div>
  );
}

/** Write a prompt piece by piece: each part you add fixes one line of what you get back. */
export function Parts({ names, start, parts, out, done, locale }: { names?: string[]; start: string; parts: { label: string; adds: string }[]; out: { part: number; off: string; on?: string }[]; done: string; locale: Locale }) {
  const t = T[locale].parts;
  const [on, setOn] = useState<number[]>([]);
  const lines = out.map((o) => ({ ok: on.includes(o.part), text: on.includes(o.part) ? o.on : o.off })).filter((l) => l.text);
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <div className={s.options}>{parts.map((p, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])}>{p.label}</button>)}</div>
      <blockquote className={s.quote} data-plain=""><b>{names?.[0] ?? t.yours}</b>{[start, ...parts.filter((_, k) => on.includes(k)).map((p) => p.adds)].map((x, k) => <span key={k}>{x}</span>)}</blockquote>
      <blockquote className={s.quote} aria-live="polite"><b>{names?.[1] ?? t.back}</b>{lines.map((l, k) => <span key={k} data-tone={l.ok ? undefined : "off"}>{l.text}</span>)}</blockquote>
      <p className={s.say}>{on.length === parts.length ? done : t.left(parts.length - on.length)}</p>
    </div>
  );
}

/** Order the blocks of a prompt: only an identical start can be reused in the next call. */
export function Order({ blocks, locale }: { blocks: { label: string; tokens: number; changes?: boolean }[]; locale: Locale }) {
  const t = T[locale].order;
  const [order, setOrder] = useState(blocks.map((_, k) => k));
  const now = order.map((k) => blocks[k]), total = now.reduce((a, b) => a + b.tokens, 0), got = reused(now);
  const best = blocks.reduce((a, b) => a + (b.changes ? 0 : b.tokens), 0), cut = now.findIndex((b) => b.changes);
  const move = (i: number, by: number) => { const o = [...order]; [o[i], o[i + by]] = [o[i + by], o[i]]; setOrder(o); };
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <ol className={s.stack}>
        {now.map((b, i) => (
          <li key={order[i]} data-in={i < cut ? "" : undefined}>
            <span><b>{b.label}</b>{num(b.tokens)} tokens · {b.changes ? t.changes : t.same}</span>
            <button type="button" className="btn" disabled={i === 0} aria-label={t.up(b.label)} onClick={() => move(i, -1)}>↑</button>
            <button type="button" className="btn" disabled={i === now.length - 1} aria-label={t.down(b.label)} onClick={() => move(i, 1)}>↓</button>
          </li>
        ))}
      </ol>
      <Bars rows={[{ label: t.reused, value: num(got), size: (100 * got) / total }, { label: t.again, value: num(total - got), size: (100 * (total - got)) / total, bad: got < best }]} />
      <p className={s.say} aria-live="polite">{got === best ? t.best : got === 0 ? t.none(now[0].label) : t.cut(now[cut].label)}</p>
    </div>
  );
}

/** A memory test on the reader: words go by, and you say which ones you saw. */
export function Recall({ words, decoys, locale }: { words: string[]; decoys: string[]; locale: Locale }) {
  const t = T[locale].recall, n = words.length;
  const [at, setAt] = useState(-1); // -1 not started, 0…n-1 showing that word, n choosing, n+1 result
  const [picked, setPicked] = useState<number[]>([]);
  const all = useMemo(() => [...words, ...decoys], [words, decoys]);
  const grid = useMemo(() => shuffle(all.map((_, k) => k), all.join()), [all]);
  useEffect(() => { if (at < 0 || at >= n) return; const id = setTimeout(() => setAt(at + 1), 1000); return () => clearTimeout(id); }, [at, n]);
  const got = remembered(n, picked), third = n / 3;
  if (at < 0) return <div className={s.box}><p className={s.tag}>{t.intro(n)}</p><div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setAt(0)}>{t.start}</button></div></div>;
  if (at < n) return <div className={s.box}><p className={s.tag}>{at + 1} / {n}</p><p className={s.flash} aria-live="assertive">{words[at]}</p></div>;
  return (
    <div className={s.box}>
      <p className={s.tag}>{at === n ? t.which : t.result}</p>
      {at === n ? (
        <>
          <div className={s.options}>{grid.map((k) => <button key={k} type="button" className={picked.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={picked.includes(k)} onClick={() => setPicked(picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k])}>{all[k]}</button>)}</div>
          <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setAt(n + 1)}>{t.done}</button></div>
        </>
      ) : (
        <>
          <Bars rows={got.map((g, k) => ({ label: t.where[k], value: t.of(g, third), size: (100 * g) / third }))} />
          <p className={s.say}>{got[1] < got[0] || got[1] < got[2] ? t.dip : t.flat}</p>
          <div className={s.moves}><button type="button" className="btn" onClick={() => { setPicked([]); setAt(-1); }}>{T[locale].again}</button></div>
        </>
      )}
    </div>
  );
}
