"use client";
// Things to try in the lessons about getting work done: a parade float, a trip to the airport, three broken things, toys on the floor, a friend's CV
// and a singing contest. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { airport, faults, jury, parade, resume, toys, type Fault, type Remark } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** Four pieces for a parade float, and nobody's ever made one of them. Which goes first, and in what week do you look? */
export function Parade({ pieces, fresh, limit, locale }: { pieces: { what: string; weeks: number }[]; fresh: number; limit: number; locale: Locale }) {
  const t = T[locale].parade, weeks = pieces.map((p) => p.weeks), known = pieces.map((_, k) => k).filter((k) => k !== fresh), soon = known.reduce((a, k) => a + weeks[k], 0);
  const [way, setWay] = useState<"easy" | "new">("easy"), [end, setEnd] = useState(0);
  const order = way === "easy" ? [...known, fresh] : [fresh, ...known], r = parade(weeks, fresh, order), ready = order.filter((_, i) => end || r.ends[i] <= soon), late = r.total > limit;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "easy", label: t.easy }, { value: "new", label: t.fresh(pieces[fresh].what) }]} value={way} set={setWay} />
      <Choice q={t.when} options={[{ value: 0, label: t.week(soon) }, { value: 1, label: t.end }]} value={end} set={setEnd} />
      <ul className={s.boards} aria-label={t.rail}>{order.map((k) => <li key={k} data-in={on(ready.includes(k) && !(end && r.again && k !== fresh))} data-bad={on(end && r.again && k !== fresh)} data-gone={on(!ready.includes(k))}><b>{pieces[k].what}</b><span>{!ready.includes(k) ? t.wait : end && r.again && k !== fresh ? t.twice(weeks[k]) : t.done(weeks[k])}</span></li>)}</ul>
      <Bars rows={end ? [{ label: t.total, value: t.weeks(r.total), size: (r.total / (limit * 1.5)) * 100, bad: late }, { label: t.day, value: t.weeks(limit), size: 100 / 1.5 }] : [{ label: t.ready, value: t.of(ready.length, pieces.length), size: (ready.length / pieces.length) * 100 }]} />
      <p className={s.say} aria-live="polite">{!end ? way === "easy" ? <><strong>{t.proud(ready.length, pieces.length)}</strong> {t.look}</> : <><strong>{t.slow(ready.length, pieces.length)}</strong> {t.but}</> : late ? <><strong>{t.late(r.total - limit)}</strong> {t.wide(r.again)}</> : <><strong>{t.good(limit - r.total)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** What it took you to get to the airport, the last ten times. How long before do you leave? */
export function Airport({ days, leave, need, locale }: { days: number[]; leave: number[]; need: number; locale: Locale }) {
  const t = T[locale].airport;
  const [min, setMin] = useState(leave[0]), r = airport(days, min), top = airport(days, leave.at(-1)!).wait;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={leave.map((value) => ({ value, label: t.before(value) }))} value={min} set={setMin} />
      <p className={s.name}>{t.last}</p>
      <ul className={s.names} aria-label={t.last}>{days.map((d, k) => <li key={k} data-off={on(d > min)}>{d}<span className="sr-only"> {d > min ? t.miss : t.fly}</span></li>)}</ul>
      <Bars rows={[{ label: t.ok, value: t.of(r.ok, days.length), size: (r.ok / days.length) * 100, bad: r.ok < need }, { label: t.wait, value: t.min(Math.round(r.wait)), size: (r.wait / top) * 100 }]} />
      <p className={s.say} aria-live="polite">{r.ok < need ? <><strong>{t.half(r.ok, days.length)}</strong> {t.usual(min)}</> : r.ok < days.length ? <><strong>{t.good(r.ok, days.length)}</strong> {t.why}</> : <><strong>{t.all}</strong> {t.dear(Math.round(r.wait))}</>}</p>
    </div>
  );
}

/** Three things are broken at home, and each one costs you money every day. In what order do you repair them? */
export function Faults({ list, locale }: { list: ({ what: string } & Fault)[]; locale: Locale }) {
  const t = T[locale].faults, best = faults(list, list.map((_, k) => k).sort((a, b) => list[b].cost / list[b].days - list[a].cost / list[a].days)).total, dear = list.reduce((m, x, k) => (x.cost > list[m].cost ? k : m), 0);
  const [order, setOrder] = useState<number[]>([]), [low, setLow] = useState<number | null>(null);
  const r = faults(list, order), full = order.length === list.length, most = faults(list, list.map((_, k) => k).sort((a, b) => list[a].cost / list[a].days - list[b].cost / list[b].days)).total;
  const add = (k: number) => { const next = [...order, k]; setOrder(next); if (next.length === list.length) { const { total } = faults(list, next); setLow(low === null ? total : Math.min(low, total)); } };
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{list.map((x, k) => <button key={k} type="button" className={order.includes(k) ? "btn btn-solid" : "btn"} disabled={order.includes(k)} onClick={() => add(k)}>{t.item(x.what, x.cost, x.days)}</button>)}</div></div>
      {order.length > 0 && <ol className={s.boards} aria-label={t.rail}>{order.map((k, i) => <li key={k} data-in={on(full && r.total === best)}><b>{t.day(r.ends[i])}: {list[k].what}</b><span>{t.sum(list[k].cost, r.ends[i], list[k].cost * r.ends[i])}</span></li>)}</ol>}
      <Bars rows={[{ label: t.lost, value: `$${r.total}`, size: (r.total / most) * 100, bad: full && r.total !== best }, ...(low === null ? [] : [{ label: t.low, value: `$${low}`, size: (low / most) * 100 }])]} />
      <p className={s.say} aria-live="polite">{!order.length ? t.start : !full ? t.next : r.total === best ? <><strong>{t.good(r.total)}</strong> {t.why(list[order[0]].what)}</> : <><strong>{t.more(r.total)}</strong> {order[0] === dear ? t.dear(list[dear].days) : t.try}</>}</p>
      {full && <div className={s.moves}><button type="button" className="btn" onClick={() => setOrder([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Toys all over the floor. What do you pay your child for? */
export function Toys({ floor, speed, hour, coin, locale }: { floor: number; speed: number; hour: number; coin: number; locale: Locale }) {
  const t = T[locale].toys;
  const [by, setBy] = useState<"toys" | "minutes" | "room">("toys");
  const r = toys(floor, speed, hour, by), most = toys(floor, speed, hour, "toys").picked, long = toys(floor, speed, hour, "minutes").minutes, paid = by === "toys" ? r.picked * coin : by === "minutes" ? r.minutes * coin : 0;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "toys", label: t.toy(coin) }, { value: "minutes", label: t.minute(coin) }, { value: "room", label: t.room }]} value={by} set={setBy} />
      <Bars rows={[{ label: t.picked, value: String(r.picked), size: (r.picked / most) * 100 }, { label: t.took, value: t.min(r.minutes), size: (r.minutes / long) * 100 }, { label: t.left, value: String(r.left), size: (r.left / floor) * 100, bad: r.left > 0 }, { label: t.paid, value: `$${(paid / 100).toFixed(2)}`, size: (paid / (long * coin)) * 100 }]} />
      <p className={s.say} aria-live="polite">{by === "toys" ? <><strong>{t.record(r.picked)}</strong> {t.throws(floor)}</> : by === "minutes" ? <><strong>{t.hours(r.minutes / 60)}</strong> {t.slow}</> : <><strong>{t.good(r.minutes)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** A friend's CV has to go out in a while. You've noticed several things. Which do you say? */
export function Resume({ notes, time, locale }: { notes: ({ text: string } & Remark)[]; time: number; locale: Locale }) {
  const t = T[locale].resume, all = notes.map((_, k) => k);
  const [way, setWay] = useState<"nice" | "all" | "key">("nice");
  const order = way === "nice" ? [] : way === "all" ? all : [...all].sort((a, b) => Number(notes[b].key) - Number(notes[a].key)), done = resume(notes, order, time), keys = all.filter((k) => notes[k].key), fixed = keys.filter((k) => done.includes(k)).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "nice", label: t.nice }, { value: "all", label: t.all }, { value: "key", label: t.key }]} value={way} set={setWay} />
      <ul className={s.boards} aria-label={t.rail}>{(order.length ? order : all).map((k) => <li key={k} data-in={on(done.includes(k))} data-bad={on(notes[k].key && !done.includes(k))} data-gone={on(!notes[k].key && !done.includes(k))}><b>{way === "key" ? `${notes[k].key ? t.must : t.maybe} ${notes[k].text}` : notes[k].text}</b><span>{done.includes(k) ? t.done(notes[k].minutes) : way === "nice" ? t.silent : t.late}</span></li>)}</ul>
      <Bars rows={[{ label: t.count, value: t.of(fixed, keys.length), size: (fixed / keys.length) * 100, bad: fixed < keys.length }]} />
      <p className={s.say} aria-live="polite">{way === "nice" ? <><strong>{t.sent}</strong> {t.quiet}</> : fixed < keys.length ? <><strong>{t.pretty(done.length)}</strong> {t.phone}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Two people sing, and four judges give marks. Do they talk first, or write first? */
export function Jury({ singers, judges, pull, locale }: { singers: { who: string; marks: number[] }[]; judges: string[]; pull: number; locale: Locale }) {
  const t = T[locale].jury, last = judges.length - 1;
  const [first, setFirst] = useState<number | null>(0);
  const got = singers.map((x) => jury(x.marks, first, pull)), mean = got.map((m) => m.reduce((a, b) => a + b, 0) / m.length), win = mean[0] > mean[1] ? 0 : 1, show = (n: number) => (Math.round(n * 10) / 10).toString();
  const rows = first === last ? [last, ...judges.map((_, k) => k).slice(0, last)] : judges.map((_, k) => k);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.aloud(judges[0]) }, { value: last, label: t.aloud(judges[last]) }, { value: -1, label: t.write }]} value={first ?? -1} set={(v) => setFirst(v < 0 ? null : v)} />
      <table className={s.till}>
        <thead><tr><th scope="col">{t.judge}</th>{singers.map((x) => <th key={x.who} scope="col">{x.who}</th>)}</tr></thead>
        <tbody>{rows.map((k) => <tr key={k}><td>{judges[k]}</td>{got.map((m, j) => <td key={j} data-on={on(k === first)}>{show(m[k])}</td>)}</tr>)}</tbody>
      </table>
      <Bars rows={singers.map((x, j) => ({ label: x.who, value: show(mean[j]), size: mean[j] * 10, off: j !== win }))} />
      <p className={s.say} aria-live="polite">{first === null ? <><strong>{t.wins(singers[win].who)}</strong> {t.good}</> : first === 0 ? <><strong>{t.wins(singers[win].who)}</strong> {t.same(judges[0])}</> : <><strong>{t.wins(singers[win].who)}</strong> {t.luck(judges[last])}</>}</p>
    </div>
  );
}
