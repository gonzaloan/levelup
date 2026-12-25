"use client";
// Things to try in the lessons about looking after a model that people already use: a year with a green light, the score at
// minute 30, two columns that should match, who walks into the shop, boxes in a freezer, a cake that doesn't come out twice,
// which dials to put in, a bakery, a page of videos and some pipes. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { asOf, muddy, nextFeed, noticed, psi, twins, upkeep } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

/** Twelve months with a model at work: the light is always green, and only you can look whether it's still right. */
export function Upkeep({ top, falls, locale }: { top: number; falls: number[]; locale: Locale }) {
  const t = T[locale].upkeep, all = falls.length;
  const [m, setM] = useState(0), [taught, setTaught] = useState<number[]>([]), [looked, setLooked] = useState<number[]>([]);
  const mark = (k: number) => upkeep(top, falls, Math.max(0, ...taught.filter((x) => x <= k)), k), end = m === all, year = range(all).map(mark), mean = Math.round(sum(year) / all), seen = looked.includes(m);
  return (
    <div className={s.box}>
      <p className={s.lamp}><i aria-hidden />{t.lamp}</p>
      <ol className={s.months} aria-label={t.year}>{year.map((v, k) => { const open = end || (k <= m && looked.includes(k)); return <li key={k} data-now={k === m ? "" : undefined} aria-label={t.month(k + 1, open ? v : null)}>{open ? <i data-bad={v < 75 ? "" : undefined} style={{ height: `${Math.max(8, ((v - 40) / 60) * 100)}%` }}>{v}</i> : <b>{k <= m ? "?" : ""}</b>}</li>; })}</ol>
      <p className={s.say} aria-live="polite">{end ? <><strong>{mean >= 85 ? t.kept(mean, taught.length) : t.left(mean, year[all - 1])}</strong> {mean >= 85 ? t.how : t.why}</> : taught.at(-1) === m ? t.taught : seen ? (mark(m) < 85 ? t.worse(mark(m)) : t.fine(mark(m))) : m === 0 ? t.start : t.quiet}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn btn-solid" onClick={() => { setM(0); setTaught([]); setLooked([]); }}>{T[locale].again}</button> : <>
        <button type="button" className="btn btn-solid" onClick={() => setM(m + 1)}>{t.next}</button>
        <button type="button" className="btn" disabled={seen} onClick={() => setLooked([...looked, m])}>{t.look}</button>
        <button type="button" className="btn" disabled={m === 0 || taught.at(-1) === m} onClick={() => { setTaught([...taught, m]); if (!seen) setLooked([...looked, m]); }}>{t.teach}</button></>}
        <span>{t.at(Math.min(m + 1, all), all)}</span></div>
    </div>
  );
}

/** A match with four scores: which one was on the board at a given minute? */
export function AsOf({ writes, asks, end, locale }: { writes: { at: number; text: string }[]; asks: number[]; end: number; locale: Locale }) {
  const t = T[locale].asof, W = 300, times = writes.map((w) => w.at);
  const [n, setN] = useState(0), [got, setGot] = useState<number | null>(null), [good, setGood] = useState(0);
  const over = n === asks.length, now = over ? end : asks[n], right = asOf(times, now), x = (v: number) => 20 + ((W - 40) * v) / end;
  return (
    <div className={s.box}>
      <p className={s.tag}>{over ? t.over : t.q(now)}</p>
      <svg className={s.match} viewBox={`0 0 ${W} 76`} role="img" aria-label={t.drawn(writes.map((w) => `${w.text} (${w.at})`).join(", "), now)}>
        {!over && <rect x={x(now)} y="0" width={W - x(now)} height="76" />}
        <line x1={x(0)} x2={x(end)} y1="44" y2="44" />
        {writes.map((w, k) => <g key={k} data-later={!over && w.at > now ? "" : undefined}><circle cx={x(w.at)} cy="44" r="5" /><text x={x(w.at)} y="28">{w.text}</text><text x={x(w.at)} y="66" data-time="">{w.at}′</text></g>)}
        {!over && <line x1={x(now)} x2={x(now)} y1="0" y2="76" data-now="" />}
      </svg>
      {!over && <div className={s.options}>{writes.map((w, k) => <button key={k} type="button" className="btn" data-tone={got === null ? undefined : k === right ? "good" : k === got ? "bad" : undefined} disabled={got !== null && k !== right && k !== got} aria-pressed={got === k} onClick={() => { if (got === null) { setGot(k); if (k === right) setGood(good + 1); } }}>{w.text}</button>)}</div>}
      <p className={s.say} aria-live="polite">{over ? <><strong>{t.done(good, asks.length)}</strong> {t.why}</> : got === null ? t.start : got === right ? t.right(writes[got].at) : got > right ? <><strong>{t.future}</strong> {t.later(writes[got].at, now)}</> : t.past(writes[right].at)}</p>
      <div className={s.moves}>{over ? <button type="button" className="btn" onClick={() => { setN(0); setGood(0); }}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" disabled={got === null} onClick={() => { setN(n + 1); setGot(null); }}>{T[locale].next}</button>}<span>{t.n(Math.min(n + 1, asks.length), asks.length)}</span></div>
    </div>
  );
}

/** What the model studied next to what it gets now: the averages agree, and the rows may not. */
export function Twins({ rows, clues, why, locale }: { rows: string[]; clues: { label: string; study: number[]; live: number[] }[]; why: string; locale: Locale }) {
  const t = T[locale].twins;
  const [k, setK] = useState(0), [how, setHow] = useState<"mean" | "rows">("mean"), [blame, setBlame] = useState<number | null>(null);
  const c = clues[k], r = twins(c.study, c.live), show = (v: number) => String(Math.round(v * 10) / 10);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={clues.map((x, i) => ({ value: i, label: x.label }))} value={k} set={(v) => { setK(v); setBlame(null); }} />
      <Choice q={t.how} options={[{ value: "mean" as const, label: t.mean }, { value: "rows" as const, label: t.rows }]} value={how} set={setHow} />
      <table className={s.twins}><thead><tr><th scope="col">{how === "mean" ? "" : t.order}</th><th scope="col">{t.study}</th><th scope="col">{t.live}</th></tr></thead>
        <tbody>{how === "mean" ? <tr><th scope="row">{t.average}</th>{r.means.map((v, i) => <td key={i}>{show(v)}</td>)}</tr> : rows.map((x, i) => <tr key={i} data-off={c.study[i] !== c.live[i] ? "" : undefined}><th scope="row">{x}</th><td>{show(c.study[i])}</td><td>{show(c.live[i])}</td></tr>)}</tbody></table>
      <p className={s.say} aria-live="polite">{blame === k ? (r.differ ? <><strong>{t.found(c.label)}</strong> {why}</> : t.no) : how === "mean" ? t.alike : r.differ ? t.differ(r.differ, rows.length) : t.same}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={blame === k} onClick={() => setBlame(k)}>{t.blame}</button></div>
    </div>
  );
}

/** Who walks in each week, next to last year: is it still the same public? The number is the real PSI. */
export function Shift({ groups, before, weeks, locale }: { groups: string[]; before: number[]; weeks: number[][]; locale: Locale }) {
  const t = T[locale].shift, max = Math.max(...before, ...weeks.flat());
  const [w, setW] = useState(0), [got, setGot] = useState<number | null>(null);
  const now = weeks[w], v = psi(before, now), level = v < 0.1 ? 0 : v <= 0.25 ? 1 : 2, last = w === weeks.length - 1;
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.week(w + 1)}</p>
      <ul className={s.mix}>{groups.map((g, k) => <li key={k}><span>{g}</span><i aria-hidden><i data-was="" style={{ width: `${(100 * before[k]) / max}%` }} /><i style={{ width: `${(100 * now[k]) / max}%` }} /></i><b>{t.of(before[k], now[k])}</b></li>)}</ul>
      <ul className={s.key}><li><i data-was="" />{t.was}</li><li><i data-now="" />{t.now}</li></ul>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{t.levels.map((x, k) => <button key={k} type="button" className="btn" data-tone={got === null ? undefined : k === level ? "good" : k === got ? "bad" : undefined} aria-pressed={got === k} disabled={got !== null && k !== level && k !== got} onClick={() => { if (got === null) setGot(k); }}>{x}</button>)}</div></div>
      <p className={s.say} aria-live="polite">{got === null ? t.start : <><strong>{t.is(v.toFixed(2))}</strong> {t.notes[level]}</>}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={got === null} onClick={() => { setW(last ? 0 : w + 1); setGot(null); }}>{last ? T[locale].again : t.next}</button><span>{t.n(w + 1, weeks.length)}</span></div>
    </div>
  );
}

/** Boxes in a freezer: there's room for a few things on the label, and a month later come the questions. */
export function Labels({ labels, room, asks, locale }: { labels: string[]; room: number; asks: { text: string; needs: number; yes: string; no: string }[]; locale: Locale }) {
  const t = T[locale].labels;
  const [on, setOn] = useState<number[]>([]), [shut, setShut] = useState(false);
  const known = asks.filter((a) => on.includes(a.needs)).length;
  return (
    <div className={s.box}>
      <div className={s.choice} data-shut={shut || undefined}><p className={s.name}>{t.q(room)}</p><div className={s.options}>{labels.map((x, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} disabled={shut || (!on.includes(k) && on.length === room)} onClick={() => setOn(on.includes(k) ? on.filter((v) => v !== k) : [...on, k])}>{x}</button>)}</div></div>
      {shut && <ul className={s.asked}>{asks.map((a, k) => { const ok = on.includes(a.needs); return <li key={k} data-ok={ok ? "" : undefined}><b>{a.text}</b><span>{ok ? a.yes : a.no}</span></li>; })}</ul>}
      <p className={s.say} aria-live="polite">{shut ? <><strong>{t.done(known, asks.length)}</strong> {known === asks.length ? t.all : t.some}</> : t.start}</p>
      <div className={s.moves}>{shut ? <button type="button" className="btn" onClick={() => setShut(false)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" disabled={!on.length} onClick={() => setShut(true)}>{t.shut}</button>}<span>{t.n(on.length, room)}</span></div>
    </div>
  );
}

/** A few cakes, and then the best one again: the same recipe, and it comes out different. */
export function Bake({ sugar, time, marks, other, tries, locale }: { sugar: string[]; time: string[]; marks: number[][]; other: number[][]; tries: number; locale: Locale }) {
  const t = T[locale].bake;
  const [a, setA] = useState(0), [b, setB] = useState(0), [log, setLog] = useState<[number, number][]>([]), [re, setRe] = useState(false);
  const full = log.length === tries, best = log.reduce((p, x) => (marks[x[0]][x[1]] > marks[p[0]][p[1]] ? x : p), log[0] ?? [0, 0]), top = marks[best[0]][best[1]], now = other[best[0]][best[1]];
  const rows = [...log.map((x) => ({ x, mark: marks[x[0]][x[1]], bag: t.bags[0] })), ...(re ? [{ x: best, mark: now, bag: t.bags[1] }] : [])];
  return (
    <div className={s.box}>
      {!full && <><Choice q={t.sugar} options={sugar.map((label, value) => ({ value, label }))} value={a} set={setA} /><Choice q={t.time} options={time.map((label, value) => ({ value, label }))} value={b} set={setB} /></>}
      {rows.length > 0 && <table className={s.twins}><thead><tr><th scope="col">{t.cake}</th><th scope="col">{t.recipe}</th>{re && <th scope="col">{t.flour}</th>}<th scope="col">{t.mark}</th></tr></thead>
        <tbody>{rows.map((r, k) => <tr key={k} data-off={re && k === rows.length - 1 ? "" : undefined}><th scope="row">{k + 1}</th><td>{sugar[r.x[0]]}, {time[r.x[1]]}</td>{re && <td>{r.bag}</td>}<td>{r.mark}</td></tr>)}</tbody></table>}
      <p className={s.say} aria-live="polite">{re ? <><strong>{t.odd(top, now)}</strong> {t.why}</> : full ? t.repeat(top) : log.length ? t.got(marks[log.at(-1)![0]][log.at(-1)![1]]) : t.start(tries)}</p>
      <div className={s.moves}>{re ? <button type="button" className="btn" onClick={() => { setLog([]); setRe(false); }}>{T[locale].again}</button> : full ? <button type="button" className="btn btn-solid" onClick={() => setRe(true)}>{t.twice}</button> : <button type="button" className="btn btn-solid" onClick={() => setLog([...log, [a, b]])}>{t.bake}</button>}<span>{t.n(Math.min(log.length, tries), tries)}</span></div>
    </div>
  );
}

/** Five dials and room for three: in how many days do you find out what broke? */
export function Dials({ dials, room, cases, end, locale }: { dials: string[]; room: number; cases: { text: string; days: (number | null)[] }[]; end: number; locale: Locale }) {
  const t = T[locale].dials, blind = (d: number[]) => sum(cases.map((c) => noticed(c.days, d, end)));
  const [on, setOn] = useState<number[]>([]), [run, setRun] = useState(false);
  const all = range(2 ** dials.length).map((b) => range(dials.length).filter((k) => b & (1 << k))).filter((d) => d.length === room), best = Math.min(...all.map(blind)), days = blind(on);
  return (
    <div className={s.box}>
      <div className={s.choice} data-shut={run || undefined}><p className={s.name}>{t.q(room)}</p><div className={s.options}>{dials.map((x, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} disabled={run || (!on.includes(k) && on.length === room)} onClick={() => setOn(on.includes(k) ? on.filter((v) => v !== k) : [...on, k])}>{x}</button>)}</div></div>
      {run && <ul className={s.found}>{cases.map((c, k) => { const d = noticed(c.days, on, end), by = on.find((i) => c.days[i] === d); return <li key={k}><b>{c.text}</b><span>{by === undefined ? t.never(end) : t.day(d, dials[by])}</span><i aria-hidden><i data-bad={d > 10 ? "" : undefined} style={{ width: `${(100 * d) / end}%` }} /></i></li>; })}</ul>}
      <p className={s.say} aria-live="polite">{run ? <><strong>{t.blind(days)}</strong> {days === best ? t.best : t.more}</> : t.start}</p>
      <div className={s.moves}>{run ? <button type="button" className="btn" onClick={() => setRun(false)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" disabled={on.length !== room} onClick={() => setRun(true)}>{t.run}</button>}<span>{t.n(on.length, room)}</span></div>
    </div>
  );
}

/** A bakery: what do you make before opening, what when they ask, and what do you leave half done? */
export function Counter({ items, locale }: { items: { label: string; people: number; ways: { happy: number; thrown: number; note: string }[] }[]; locale: Locale }) {
  const t = T[locale].counter;
  const [how, setHow] = useState(items.map(() => 0)), [last, setLast] = useState<number | null>(null);
  const at = (k: number) => items[k].ways[how[k]], people = sum(items.map((x) => x.people)), happy = sum(items.map((_, k) => at(k).happy)), thrown = sum(items.map((_, k) => at(k).thrown));
  const best = items.every((x, k) => at(k).happy === Math.max(...x.ways.map((w) => w.happy)));
  return (
    <div className={s.box}>
      {items.map((x, k) => <Choice key={k} q={t.item(x.label, x.people)} options={t.ways.map((label, value) => ({ value, label }))} value={how[k]} set={(v) => { setHow(how.map((y, i) => (i === k ? v : y))); setLast(k); }} />)}
      <Bars rows={[{ label: t.happy, value: t.of(happy, people), size: (100 * happy) / people }, { label: t.thrown, value: String(thrown), size: thrown, bad: thrown > 20 }]} />
      <p className={s.say} aria-live="polite">{best ? <><strong>{t.best}</strong> {t.why}</> : last === null ? t.start : at(last).note}</p>
    </div>
  );
}

/** Four videos: choose the one you like, and the next page looks more like you. Too much like you. */
export function Feed({ topics, rounds, locale }: { topics: { face: string; label: string }[]; rounds: number; locale: Locale }) {
  const t = T[locale].feed;
  const [fresh, setFresh] = useState(false), [likes, setLikes] = useState<number[]>([]);
  const pages = likes.reduce<number[][]>((a, _, k) => [...a, nextFeed(a[k], likes.slice(0, k + 1), topics.length, fresh, k)], [[0, 1, 2, 3]]), cards = pages[likes.length], over = likes.length === rounds;
  const seen = new Set(pages.flat()), never = topics.filter((_, k) => !seen.has(k)), left = new Set(cards).size;
  const start = (f: boolean) => { setFresh(f); setLikes([]); };
  return (
    <div className={s.box}>
      <p className={s.tag}>{over ? t.end : t.q}</p>
      <div className={s.videos}>{cards.map((c, k) => <button key={k} type="button" className="btn" disabled={over} onClick={() => setLikes([...likes, c])} data-new={fresh && likes.length && k === 3 ? "" : undefined}><span aria-hidden>{topics[c].face}</span>{topics[c].label}</button>)}</div>
      <p className={s.say} aria-live="polite">{!likes.length ? (fresh ? t.again : t.start) : !over ? t.going : <><strong>{t.left(left, topics.length)}</strong> {never.length ? t.never(never.map((x) => x.label.toLowerCase()).join(", ")) : t.opened}</>}</p>
      <div className={s.moves}>{over && <button type="button" className={fresh ? "btn" : "btn btn-solid"} onClick={() => start(!fresh)}>{fresh ? t.without : t.with}</button>}<span>{t.n(likes.length, rounds)}</span></div>
    </div>
  );
}

/** Mud comes in through one river. Where do you put the only filter, and which houses get dirty water? */
export function Pipes({ nodes, mud, filters, locale }: { nodes: { label: string; from: number[] }[]; mud: number; filters: { at: number; label: string; note: string }[]; locale: Locale }) {
  const t = T[locale].pipes, level: number[] = [];
  nodes.forEach((n) => level.push(n.from.length ? Math.max(...n.from.map((f) => level[f])) + 1 : 0));
  const [f, setF] = useState(-1), [rain, setRain] = useState(false);
  const deep = Math.max(...level), dirty = muddy(nodes, mud, f < 0 ? -1 : filters[f].at), houses = nodes.flatMap((_, k) => (level[k] === deep ? [k] : [])), hit = houses.filter((k) => dirty[k]);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: -1, label: t.none }, ...filters.map((x, i) => ({ value: i, label: x.label }))]} value={f} set={(v) => { setF(v); setRain(false); }} />
      <ol className={s.pipes}>{range(deep + 1).map((l) => <li key={l}>{nodes.map((n, k) => level[k] === l && <span key={k} data-dirty={rain && dirty[k] ? "" : undefined} data-filter={f >= 0 && filters[f].at === k ? "" : undefined}>{n.label}<em>{f >= 0 && filters[f].at === k ? t.filter : rain ? (dirty[k] ? t.dirty : t.clean) : ""}</em></span>)}</li>)}</ol>
      <p className={s.say} aria-live="polite">{!rain ? t.start : <><strong>{t.hit(hit.length, houses.length)}</strong> {f < 0 ? t.alone : filters[f].note}</>}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={rain} onClick={() => setRain(true)}>{t.rain}</button></div>
    </div>
  );
}
