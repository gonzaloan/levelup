"use client";
// Things to try in the lessons about data that live in several places: two ticket offices without a phone, a message with three
// copies, a notebook that burns, drawers, a round table, a vote, a cloakroom, a notebook with tabs, a bank statement, a trip
// to undo, a phone book and a hotel door. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { balance, doorway, drawers, errand, heirs, looks, majority, offices, served, shown, tabs, type Drawer, type Look } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), num = (x: number) => x.toLocaleString("en-US");

/** Two offices sell the same seats, and the phone goes down for a while: call before selling, or trust your own list? */
export function Offices({ people, cut, locale }: { people: { at: 0 | 1; seat: number }[]; cut: [number, number]; locale: Locale }) {
  const t = T[locale].offices;
  const [how, setHow] = useState<"call" | "own" | "">("");
  const out = how ? offices(people, cut, how) : null, count = (x: string) => out?.filter((o) => o === x).length ?? 0;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "call" as const, label: t.call }, { value: "own" as const, label: t.own }]} value={how} set={setHow} />
      <ol className={s.visits}>{people.map((p, k) => { const down = k >= cut[0] && k < cut[1], o = out?.[k]; return <li key={k} data-down={down ? "" : undefined} data-bad={o === "twice" || o === "no" ? "" : undefined}><span>{t.asks(p.at + 1, p.seat)}{down && <em>{t.down}</em>}</span><b>{o ? t[o] : ""}</b></li>; })}</ol>
      <p className={s.say} aria-live="polite">{!how ? t.start : how === "call" ? <><strong>{t.none(count("no"))}</strong> {t.slow}</> : <><strong>{t.double(count("twice"))}</strong> {t.fast}</>}</p>
    </div>
  );
}

/** You write a message, and look six times: which copy do you read? */
export function Mirrors({ lags, times, locale }: { lags: number[]; times: number[]; locale: Locale }) {
  const t = T[locale].mirrors, all: Look[] = ["any", "same", "mine", "all"];
  const [how, setHow] = useState<Look>("any");
  return (
    <div className={s.box}>
      <Choice q={t.q} options={all.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={setHow} />
      <ol className={s.glances}>{looks(lags, times, how).map((x, k) => <li key={k} data-seen={x.seen ? "" : undefined}><span>{t.second(times[k])}</span><b>{x.seen ? t.seen : t.not}</b><em>{t.copy(x.copy + 1)}</em></li>)}</ol>
      <p className={s.say} aria-live="polite">{t.notes(Math.max(...lags))[all.indexOf(how)]}</p>
    </div>
  );
}

/** Orders in a notebook that two people copy; then it burns. How many did you wait for? */
export function Heirs({ names, behind, each, most, locale }: { names: string[]; behind: number[]; each: number[]; most: number; locale: Locale }) {
  const t = T[locale].heirs;
  const [wait, setWait] = useState(0), [n, setN] = useState(3), [burnt, setBurnt] = useState(false);
  const { copies, lost } = heirs(n, behind, wait), line = (have: number, gone = false) => <span className={s.slots}>{range(most).map((k) => <i key={k} data-on={k < have && !gone ? "" : undefined} data-gone={gone && k < have ? "" : undefined} data-lost={burnt && !gone && k >= have && k < n ? "" : undefined}>{k < n ? k + 1 : ""}</i>)}</span>;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.ways.map((label, value) => ({ value, label }))} value={wait} set={(v) => { setWait(v); setBurnt(false); setN(3); }} />
      <ul className={s.books}><li><b>{t.main}</b>{line(n, burnt)}</li>{names.map((x, k) => <li key={k}><b>{t.copy(x)}</b>{line(copies[k])}</li>)}</ul>
      <p className={s.say} aria-live="polite">{burnt ? <><strong>{t.lost(lost)}</strong> {t.after[wait]}</> : <><strong>{t.takes(each[wait])}</strong> {t.hint}</>}</p>
      <div className={s.moves}>{burnt ? <button type="button" className="btn" onClick={() => { setBurnt(false); setN(3); }}>{T[locale].again}</button> : <>
        <button type="button" className="btn btn-solid" disabled={n === most} onClick={() => setN(n + 1)}>{t.order}</button><button type="button" className="btn" onClick={() => setBurnt(true)}>{t.burn}</button></>}</div>
    </div>
  );
}

/** Sixteen orders and four drawers: by day, by customer or shuffled? Then the questions come. */
export function Drawers({ who, days, orders, locale }: { who: string[]; days: string[]; orders: { who: number; day: number }[]; locale: Locale }) {
  const t = T[locale].drawers, n = days.length, ways: Drawer[] = ["day", "who", "mix"];
  const [how, setHow] = useState<Drawer>("day"), [q, setQ] = useState(0);
  const at = drawers(orders, how, n), wants = orders.map((o) => (q === 0 ? o.who === 0 : q === 1 ? o.day === 0 : o.day === n - 1)), sees = (d: number) => (q === 0 ? how !== "who" || d === 0 : q === 1 ? how !== "day" || d === 0 : orders.some((_, k) => at[k] === d && wants[k]));
  const open = range(n).filter(sees).length, full = Math.max(...range(n).map((d) => at.filter((x) => x === d).length));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={setHow} />
      <Choice q={t.then} options={[t.of(who[0]), t.on(days[0]), t.today].map((label, value) => ({ value, label }))} value={q} set={setQ} />
      <ul className={s.drawers}>{range(n).map((d) => <li key={d} data-open={sees(d) ? "" : undefined}><b>{t.drawer(d + 1)}</b><span>{orders.map((o, k) => at[k] === d && <i key={k} data-hit={wants[k] ? "" : undefined}>{who[o.who][0]}·{days[o.day].slice(0, 3).toLowerCase()}</i>)}</span></li>)}</ul>
      <p className={s.say} aria-live="polite"><strong>{q === 2 ? t.go(open) : t.open(open, n)}</strong> {q === 2 ? (open === 1 ? t.hot : t.even) : how === "who" && q === 0 ? t.big(who[0], full, orders.length) : open === 1 ? t.one : t.all}</p>
    </div>
  );
}

/** Twelve guests round a table: a new waiter arrives, and some guests change hands. How many depends on the rule. */
export function Round({ guests, waiters, extra, locale }: { guests: number[]; waiters: number[]; extra: number; locale: Locale }) {
  const t = T[locale].round, R = 74, pos = (deg: number, r: number) => ({ x: 130 + r * Math.sin((deg * Math.PI) / 180), y: 116 - r * Math.cos((deg * Math.PI) / 180) });
  const [how, setHow] = useState<"count" | "round">("count"), [more, setMore] = useState(false);
  const crew = more ? [...waiters, extra] : waiters, before = served(guests, waiters, how), now = served(guests, crew, how), moved = now.filter((x, k) => x !== before[k]).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "count" as const, label: t.count }, { value: "round" as const, label: t.round }]} value={how} set={(v) => { setHow(v); setMore(false); }} />
      <svg className={s.diners} viewBox="0 0 260 232" role="img" aria-label={t.drawn(guests.length, crew.length, moved)}>
        <circle cx="130" cy="116" r="58" />
        {guests.map((g, k) => { const p = pos(g, R); return <g key={k} data-moved={now[k] !== before[k] ? "" : undefined}><circle cx={p.x} cy={p.y} r="13" /><text x={p.x} y={p.y + 5}>{now[k] + 1}</text></g>; })}
        {crew.map((w, k) => { const p = pos(w, R + 28); return <g key={`w${k}`} data-waiter={k === waiters.length ? "new" : ""}><rect x={p.x - 12} y={p.y - 12} width="24" height="24" rx="4" /><text x={p.x} y={p.y + 5}>{k + 1}</text></g>; })}
      </svg>
      <ul className={s.key}><li><i data-waiter="" />{t.waiter}</li><li><i data-guest="" />{t.guest}</li>{more && <li><i data-moved="" />{t.changed}</li>}</ul>
      <p className={s.say} aria-live="polite">{more ? <><strong>{t.moved(moved, guests.length)}</strong> {how === "count" ? t.chaos : t.calm}</> : t.start[how]}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={more} onClick={() => setMore(true)}>{t.add}</button></div>
    </div>
  );
}

/** A group that decides by majority, and a storm that splits it in two rooms. Who can still decide? */
export function Council({ names, sizes, locale }: { names: string[]; sizes: number[]; locale: Locale }) {
  const t = T[locale].council;
  const [n, setN] = useState(sizes[0]), [away, setAway] = useState<number[]>([]);
  const need = majority(n), here = n - away.length, room = (who: number[]) => <li data-ok={who.length >= need ? "" : undefined}><b>{who.map((k) => names[k]).join(", ") || t.nobody}</b><span>{who.length >= need ? t.can : t.cannot(who.length, need)}</span></li>;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={sizes.map((x) => ({ value: x, label: String(x) }))} value={n} set={(v) => { setN(v); setAway([]); }} />
      <div className={s.choice}><p className={s.name}>{t.who}</p><div className={s.options}>{range(n).map((k) => <button key={k} type="button" className={away.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={away.includes(k)} onClick={() => setAway(away.includes(k) ? away.filter((x) => x !== k) : [...away, k])}>{names[k]}</button>)}</div></div>
      <ul className={s.asked}>{room(range(n).filter((k) => !away.includes(k)))}{away.length > 0 && room([...away].sort((a, b) => a - b))}</ul>
      <p className={s.say} aria-live="polite">{!away.length ? t.start(need, n) : here >= need || away.length >= need ? <><strong>{t.one}</strong> {t.stands(n, n - need)}</> : <><strong>{t.tie}</strong> {t.stands(n, n - need)}</>}</p>
    </div>
  );
}

/** A cloakroom: coats kept by ticket number, or with a catalogue. Which questions can you answer without opening everything? */
export function Closet({ coats, asks, locale }: { coats: { no: number; is: string[]; tags: string[] }[]; asks: { text: string; no?: number; tags?: string[] }[]; locale: Locale }) {
  const t = T[locale].closet;
  const [way, setWay] = useState<"ticket" | "list">("ticket"), [q, setQ] = useState(0);
  const a = asks[q], hit = coats.map((c) => (a.no !== undefined ? c.no === a.no : a.tags!.every((x) => c.is.includes(x)))), seen = coats.map((_, k) => hit[k] || (way === "ticket" && a.no === undefined)), opened = seen.filter(Boolean).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "ticket" as const, label: t.ticket }, { value: "list" as const, label: t.list }]} value={way} set={setWay} />
      <Choice q={t.ask} options={asks.map((x, value) => ({ value, label: x.text }))} value={q} set={setQ} />
      <ul className={s.coats}>{coats.map((c, k) => <li key={k} data-seen={seen[k] ? "" : undefined} data-hit={hit[k] ? "" : undefined}><b>{c.no}</b><span>{hit[k] || seen[k] ? c.tags.join(", ") : "?"}</span></li>)}</ul>
      <Bars rows={[{ label: t.look, value: t.of(opened, coats.length), size: (100 * opened) / coats.length, bad: opened === coats.length }, { label: t.leave, value: way === "ticket" ? t.notes(1) : t.notes(1 + coats[0].tags.length), size: way === "ticket" ? 100 / 3 : 100 }]} />
      <p className={s.say} aria-live="polite">{a.no !== undefined ? t.direct : way === "ticket" ? t.everything : t.catalogue}</p>
    </div>
  );
}

/** A notebook with a thousand pages: which tabs pay for themselves? */
export function Tabs({ pages, rows, asks, locale }: { pages: number; rows: number; asks: { text: string; times: number }[]; locale: Locale }) {
  const t = T[locale].tabs, times = asks.map((a) => a.times), cost = (on: number[]) => { const c = tabs(pages, rows, times, on); return c.read + c.written; };
  const [on, setOn] = useState<number[]>([]), [last, setLast] = useState<number | null>(null);
  const c = tabs(pages, rows, times, on), base = cost([]), best = Math.min(...range(2 ** asks.length).map((b) => cost(range(asks.length).filter((k) => b & (1 << k))))), all = c.read + c.written;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{asks.map((a, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => { setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k]); setLast(k); }}>{a.text} ({t.times(a.times)})</button>)}</div></div>
      <Bars rows={[{ label: t.read, value: num(c.read), size: (100 * c.read) / base, bad: c.read > base / 2 }, { label: t.written, value: num(c.written), size: (100 * c.written) / base }]} />
      <p className={s.say} aria-live="polite">{all === best ? <><strong>{t.best}</strong> {t.why}</> : last === null ? t.start(num(rows)) : on.includes(last) ? (times[last] * (pages - 3) > rows ? t.good : t.waste(num(rows))) : t.off}</p>
    </div>
  );
}

/** Keep only the balance, or keep every movement: which questions can you still answer a week later? */
export function Statement({ moves, asks, locale }: { moves: { day: string; text: string; n: number }[]; asks: { text: string; upto?: number; marks?: number[]; says: string }[]; locale: Locale }) {
  const t = T[locale].statement;
  const [all, setAll] = useState(0), [q, setQ] = useState(0);
  const a = asks[q], list = moves.map((m) => m.n), known = all === 1 || (a.upto === undefined && !a.marks), sign = (n: number) => (n < 0 ? `−$${-n}` : `+$${n}`);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.only }, { value: 1, label: t.every }]} value={all} set={setAll} />
      <Choice q={t.ask} options={asks.map((x, value) => ({ value, label: x.text }))} value={q} set={setQ} />
      {all ? <table className={s.moved}><thead><tr><th scope="col">{t.day}</th><th scope="col">{t.move}</th><th scope="col">{t.left}</th></tr></thead><tbody>{moves.map((m, k) => <tr key={k} data-at={a.marks?.includes(k) || a.upto === k + 1 ? "" : undefined} data-later={k >= (a.upto ?? moves.length) ? "" : undefined}><th scope="row">{m.day}</th><td>{m.text} <b>{sign(m.n)}</b></td><td>${balance(list, k + 1)}</td></tr>)}</tbody></table>
        : <p className={s.sum}><span>{t.left}</span><b>${balance(list)}</b></p>}
      <p className={s.say} aria-live="polite">{known ? a.says : <><strong>{t.unknown}</strong> {t.gone}</>}</p>
    </div>
  );
}

/** A trip in three bookings, and the third one fails. Nobody turns back time: what do you do with the other two? */
export function Unwind({ steps, reason, fee, locale }: { steps: { label: string; undo: string; costs: number }[]; reason: string; fee: number; locale: Locale }) {
  const t = T[locale].unwind, last = steps.length - 1;
  const [n, setN] = useState(0), [undone, setUndone] = useState<number[]>([]), [busy, setBusy] = useState(false), [left, setLeft] = useState(false);
  const broke = n > last, held = range(Math.min(n, last)).filter((k) => !undone.includes(k)), money = held.reduce((a, k) => a + steps[k].costs, 0), end = broke && !held.length;
  const undo = (k: number) => { setLeft(false); if (k === 0 && !busy) setBusy(true); else { setUndone([...undone, k]); } };
  return (
    <div className={s.box}>
      <ol className={s.asked}>{steps.map((x, k) => { const state = k >= n ? "" : k === last ? t.failed(reason) : undone.includes(k) ? t.undone : t.booked(x.costs); return <li key={k} data-ok={k < n && k !== last && !undone.includes(k) ? "" : undefined} data-quiet={k >= n || undone.includes(k) ? "" : undefined}><b>{x.label}</b><span>{state || t.later}</span></li>; })}</ol>
      <p className={s.say} aria-live="polite">{end ? <><strong>{t.clean}</strong> {t.fee(fee)}</> : left ? <><strong>{t.stuck(money)}</strong> {t.nobody}</> : busy && !undone.includes(0) ? t.retry : broke ? t.broke(money) : t.start}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => { setN(0); setUndone([]); setBusy(false); setLeft(false); }}>{T[locale].again}</button> : !broke ? <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.book}</button> : <>
        {[...held].reverse().map((k) => <button key={k} type="button" className="btn btn-solid" onClick={() => undo(k)}>{steps[k].undo}</button>)}<button type="button" className="btn" disabled={left} onClick={() => setLeft(true)}>{t.leave}</button></>}</div>
    </div>
  );
}

/** Look numbers up one by one, or copy the whole phone book? It depends on how many you think there are. */
export function Errand({ each, whole, says, real, locale }: { each: number; whole: number; says: number; real: number; locale: Locale }) {
  const t = T[locale].errand;
  const [counted, setCounted] = useState(false), [got, setGot] = useState<"one" | "all" | null>(null);
  const plan = errand(counted ? real : says, each, whole), true_ = errand(real, each, whole), top = Math.max(plan.one, plan.all, got ? true_.one : 0), right = got !== null && true_[got] === Math.min(true_.one, true_.all);
  return (
    <div className={s.box}>
      <p className={s.tag}>{counted ? t.count(real) : t.think(says)}</p>
      <Bars rows={(["one", "all"] as const).map((k) => ({ label: t[k], value: got === k ? t.took(true_[k]) : t.about(plan[k]), size: (100 * (got === k ? true_[k] : plan[k])) / top, bad: got === k && !right }))} />
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{(["one", "all"] as const).map((k) => <button key={k} type="button" className={got === k ? "btn btn-solid" : "btn"} aria-pressed={got === k} onClick={() => setGot(k)}>{t[k]}</button>)}</div></div>
      <p className={s.say} aria-live="polite">{got === null ? t.start : right ? (counted ? <><strong>{t.good}</strong> {t.why}</> : t.lucky(real)) : <><strong>{t.were(real)}</strong> {counted ? t.silly : t.blind}</>}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={got === null || counted} onClick={() => { setCounted(true); setGot(null); }}>{t.first}</button></div>
    </div>
  );
}

/** Four screens that show the same table; one of them forgot the filter. Who takes care: each screen, or the table's door? */
export function Doors({ people, rows, screens, locale }: { people: string[]; rows: { who: number; text: string }[]; screens: { label: string; forgot?: boolean }[]; locale: Locale }) {
  const t = T[locale].doors;
  const [guard, setGuard] = useState<"screen" | "table">("screen"), [k, setK] = useState(0);
  const forgot = !!screens[k].forgot, see = shown(rows, 0, forgot, guard), others = see.filter((i) => rows[i].who !== 0).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "screen" as const, label: t.screen }, { value: "table" as const, label: t.table }]} value={guard} set={setGuard} />
      <Choice q={t.open(people[0])} options={screens.map((x, value) => ({ value, label: x.label }))} value={k} set={setK} />
      <ul className={s.asked}>{see.map((i) => <li key={i} data-ok={rows[i].who === 0 ? "" : undefined}><b>{rows[i].text}</b><span>{t.of(people[rows[i].who])}</span></li>)}</ul>
      <p className={s.say} aria-live="polite">{others ? <><strong>{t.leak(others)}</strong> {t.forgot}</> : forgot ? <><strong>{t.held}</strong> {t.anyway}</> : t.fine}</p>
    </div>
  );
}

/** A corridor with people going through, somebody slow with boxes, and a painter who needs it empty for a second. */
export function Doorway({ slow, from, work, limit, gap, end, locale }: { slow: number; from: number; work: number; limit: number; gap: number; end: number; locale: Locale }) {
  const t = T[locale].doorway;
  const [how, setHow] = useState<"wait" | "try" | "">("");
  const waits = how ? doorway({ slow, from, work, limit, gap, end }, how) : range(end).map(() => 0), stuck = waits.filter((x) => x > 0).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "wait" as const, label: t.wait }, { value: "try" as const, label: t.quit(limit) }]} value={how} set={setHow} />
      <div className={s.corridor} aria-hidden>{waits.map((x, k) => <i key={k} data-stuck={x > 0 ? "" : undefined} style={{ height: `${10 + (50 * x) / (slow - from + work)}px` }} />)}</div>
      <p className={s.ends}><span>{t.at(0)}</span><span>{t.at(end)}</span></p>
      <p className={s.say} aria-live="polite">{!how ? t.start(slow, from) : <><strong>{t.stuck(stuck, Math.max(...waits))}</strong> {how === "wait" ? t.line : t.small}</>}</p>
    </div>
  );
}
