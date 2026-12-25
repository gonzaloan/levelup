"use client";
// Things to try in the lessons about choosing a model and making it yours: scrap paper, a photo that gets shrunk, a
// missing word, teaching by example, two strips that change a whole table, and a factory of questions.
// The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { brew, imitate, layout, outer, scribble, send, shrink, type Printed } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** Notes are text too: with no room it answers straight away, with too little it never gets to answer. */
export function Think({ tasks, room, each, locale }: { tasks: { label: string; q: string; quick: string; notes: string[]; end: string; right: string }[]; room: number[]; each: number; locale: Locale }) {
  const t = T[locale].think;
  const [k, setK] = useState(0), [cap, setCap] = useState(room[0]);
  const x = tasks[k], { lines, state } = scribble(x.notes.length, cap), text = state === "quick" ? x.quick : state === "cut" ? null : x.end, ok = text === x.right;
  return (
    <div className={s.box}>
      <Choice q={t.task} options={tasks.map((y, i) => ({ value: i, label: y.label }))} value={k} set={setK} />
      <p className={s.quote} data-plain="">{x.q}</p>
      <Choice q={t.room} options={room.map((n) => ({ value: n, label: n ? t.lines(n) : t.none }))} value={cap} set={setCap} />
      <div className={s.result} aria-live="polite">
        {lines > 0 && <blockquote className={s.quote} data-plain=""><b>{t.notes}</b>{x.notes.slice(0, lines).map((n, i) => <span key={i}>{n}</span>)}</blockquote>}
        <blockquote className={s.quote}><b>{t.answer}</b><span className={s.graded}><Mark ok={ok} />{text ?? t.empty}</span></blockquote>
        <ul className={s.bars}><li><span>{t.pay}</span><b>{t.tokens(lines * each)}</b><i aria-hidden><i data-bad={lines && !(ok && x.quick !== x.right) ? "" : undefined} style={{ width: `${(100 * lines) / Math.max(...room)}%` }} /></i></li></ul>
        <p className={s.say}>{t.say[state === "cut" ? "cut" : x.quick === x.right ? (lines ? "waste" : "enough") : ok ? "worth" : "wrong"]}</p>
      </div>
    </div>
  );
}

/** A receipt sent whole, shrunk, or shrunk with the small print cut out apart: what you pay, and what can still be read. */
export function Photo({ prints, locale }: { prints: Printed[]; locale: Locale }) {
  const t = T[locale].photo, img = layout(prints);
  const [how, setHow] = useState(0);
  const ways = [{ by: 1 }, { by: 2 }, { by: 4 }, { by: 4, crop: prints.length - 1 }], { by, crop } = ways[how], { squares, reads } = send(img, by, crop);
  const small = shrink(img, by), cut = crop === undefined ? null : img.at[crop], strip = cut && img.dots.slice(cut.y - 1, cut.y + cut.h + 1);
  const draw = (dots: number[][], size: number, label: string) => (
    <svg className={s.photo} viewBox={`0 0 ${img.w} ${dots.length * size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      {dots.flatMap((row, y) => row.map((v, x) => v > 0 && <rect key={`${x}-${y}`} x={x * size} y={y * size} width={size} height={size} fillOpacity={v} />))}
    </svg>
  );
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.ways.map((x, i) => ({ value: i, label: x }))} value={how} set={setHow} />
      {draw(small, by, t.whole)}{strip && draw(strip, 1, t.piece)}
      <div className={s.result} aria-live="polite">
        <ul className={s.bars}><li><span>{t.pay}</span><b>{t.squares(squares)}</b><i aria-hidden><i style={{ width: `${(100 * squares) / send(img, 1).squares}%` }} /></i></li></ul>
        <blockquote className={s.quote}><b>{t.reads}</b>{prints.map((p, k) => <span key={k} className={s.graded}><Mark ok={reads[k]} />{reads[k] ? p.text : t.lost}</span>)}</blockquote>
        <p className={s.say}>{t.say[how]}</p>
      </div>
    </div>
  );
}

/** Guess a word with only what comes before; then with both sides. */
export function Gap({ before, after, options, answer, why, locale }: { before: string; after: string; options: string[]; answer: number; why: string; locale: Locale }) {
  const t = T[locale].gap;
  const [first, setFirst] = useState<number | null>(null), [both, setBoth] = useState(false), [last, setLast] = useState<number | null>(null);
  const said = both ? last : first, done = both && last === answer;
  return (
    <div className={s.box}>
      <p className={s.tag}>{both ? t.both : t.one}</p>
      <p className={s.quote} data-plain="">{before} <mark>{said === null ? "＿＿＿" : options[said]}</mark> {both ? after : "…"}</p>
      <div className={s.options}>
        {options.map((x, k) => <button key={x} type="button" className="btn" data-tone={both && last === k ? (k === answer ? "good" : "bad") : undefined} disabled={done || (!both && first !== null)} onClick={() => (both ? setLast(k) : setFirst(k))}>{both && last === k && <Mark ok={k === answer} />}{x}</button>)}
      </div>
      <p className={s.say} aria-live="polite">{done ? why : both ? (last === null ? t.again : t.no) : first === null ? t.start : t.any}</p>
      {!both && first !== null && <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setBoth(true)}>{t.show}</button></div>}
      {done && <div className={s.moves}><button type="button" className="btn" onClick={() => { setFirst(null); setLast(null); setBoth(false); }}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Fill the folder it studies. It copies what most of the examples do, the good and the bad. */
export function Folder({ ask, before, habits, examples, locale }: { ask: string; before: string; habits: { line: string; bad?: boolean }[]; examples: { text: string; has: number[] }[]; locale: Locale }) {
  const t = T[locale].folder;
  const [on, setOn] = useState<number[]>([]);
  const got = imitate(on.map((k) => examples[k].has), habits.length), bad = got.some((h) => habits[h].bad), all = habits.every((h, k) => h.bad || got.includes(k));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <ul className={s.folder}>{examples.map((x, k) => <li key={k}><button type="button" className="btn" aria-pressed={on.includes(k)} data-on={on.includes(k) ? "" : undefined} onClick={() => setOn(on.includes(k) ? on.filter((y) => y !== k) : [...on, k])}>{x.text}</button></li>)}</ul>
      <div className={s.result} aria-live="polite">
        <blockquote className={s.quote} data-plain=""><b>{t.asks}</b>{ask}</blockquote>
        <blockquote className={s.quote}><b>{t.says(on.length)}</b>{got.length ? got.map((h) => <span key={h} data-tone={habits[h].bad ? "off" : undefined}>{habits[h].line}</span>) : before}</blockquote>
        <p className={s.say}>{!on.length ? t.start : bad ? t.bad : all ? t.good : got.length ? t.some : t.mixed}</p>
      </div>
    </div>
  );
}

/** Two strips of switches, and the whole table that comes out of them. */
export function Strips({ size, locale }: { size: number; locale: Locale }) {
  const t = T[locale].strips;
  const [top, setTop] = useState(() => Array(size).fill(0) as number[]), [side, setSide] = useState(() => Array(size).fill(0) as number[]);
  const cells = outer(side, top), lit = cells.flat().filter(Boolean).length, flip = (row: number[], k: number) => row.map((x, i) => (i === k ? 1 - x : x));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <div className={s.strips} style={{ gridTemplateColumns: `repeat(${size + 1}, minmax(0, 1fr))` }}>
        <span />
        {top.map((x, k) => <button key={`t${k}`} type="button" aria-pressed={!!x} aria-label={t.top(k + 1)} onClick={() => setTop(flip(top, k))} />)}
        {cells.map((row, r) => [<button key={`s${r}`} type="button" aria-pressed={!!side[r]} aria-label={t.side(r + 1)} onClick={() => setSide(flip(side, r))} />, ...row.map((x, c) => <i key={`${r}-${c}`} data-on={x ? "" : undefined} />)])}
      </div>
      <Bars rows={[{ label: t.train, value: String(2 * size), size: (200 * size) / size ** 2 }, { label: t.changed, value: t.of(lit, size ** 2), size: (100 * lit) / size ** 2 }]} />
      <p className={s.say} aria-live="polite">{lit === size ** 2 ? t.all(2 * size, size ** 2) : lit ? t.some : t.start}</p>
    </div>
  );
}

/** Ask a model for examples: the same recipe runs dry soon. Change who writes and how, and it doesn't. */
export function Factory({ ideas, who, how, batch, locale }: { ideas: string[]; who: string[]; how: string[]; batch: number; locale: Locale }) {
  const t = T[locale].factory;
  const [runs, setRuns] = useState(1), [mix, setMix] = useState([false, false]);
  const sizes = [ideas.length, mix[0] ? who.length : 1, mix[1] ? how.length : 1], { made, different } = brew(sizes, batch * runs);
  const toggle = (k: number) => { setMix(mix.map((x, i) => (i === k ? !x : x))); setRuns(1); };
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <div className={s.options}>{[t.who, t.how].map((x, k) => <button key={x} type="button" className={mix[k] ? "btn btn-solid" : "btn"} aria-pressed={mix[k]} onClick={() => toggle(k)}>{x}</button>)}</div>
      <div className={s.result} aria-live="polite">
        <blockquote className={s.quote} data-plain=""><b>{t.last}</b>{made.slice(-3).map(([i, w, h], k) => <span key={k}>{[mix[0] && who[w], mix[1] && how[h]].filter(Boolean).join(", ")}{(mix[0] || mix[1]) && ": "}{ideas[i]}</span>)}</blockquote>
        <Bars rows={[{ label: t.written, value: String(made.length), size: (100 * made.length) / (batch * 4) }, { label: t.different, value: String(different), size: (100 * different) / (batch * 4) }]} />
        <p className={s.say}>{t.say(made.length, different, sizes.reduce((a, b) => a * b))}</p>
      </div>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={runs >= 4} onClick={() => setRuns(runs + 1)}>{t.go(batch)}</button></div>
    </div>
  );
}
