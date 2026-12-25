"use client";
// Things to try in the lessons about services that keep working: a bakery's counter, a kitchen rail, a payment without an answer,
// a busy phone, an arcade card, a full restaurant, checkouts, a data plan, a fire, a late delivery, a water tank, a cake to order,
// a kitchen inspection and three stalls. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { arrived, door, guests, hold, minutesIn, rail, redial, refill, rewind, shortest, tray, water, type Redial } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), num = (x: number) => x.toLocaleString("en-US"), on = (x: unknown) => (x ? "" : undefined);

/** Three pastries fit on the counter; the rest are in the back. Choose them yourself, or keep the last ones asked for. */
export function Tray({ items, orders, room, near, far, locale }: { items: string[]; orders: number[]; room: number; near: number; far: number; locale: Locale }) {
  const t = T[locale].tray;
  const [how, setHow] = useState<"mine" | "last">("mine"), [mine, setMine] = useState<number[]>([]), [open, setOpen] = useState(false);
  const last = how === "last", ready = last || mine.length === room, r = open ? tray(orders, room, last ? null : mine) : null, hits = r?.hits.filter(Boolean).length ?? 0;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "mine" as const, label: t.mine }, { value: "last" as const, label: t.last }]} value={how} set={(v) => { setHow(v); setOpen(false); }} />
      {!last && <div className={s.choice}><p className={s.name}>{t.choose(room)}</p><div className={s.options} role="group" aria-label={t.choose(room)}>{items.map((x, k) => { const has = mine.includes(k); return <button key={k} type="button" className="btn" aria-pressed={has} disabled={open || (!has && mine.length === room)} onClick={() => setMine(has ? mine.filter((y) => y !== k) : [...mine, k])}>{x}</button>; })}</div></div>}
      {r && <ol className={s.tickets} aria-label={t.orders}>{orders.map((x, k) => <li key={k} data-hit={on(r.hits[k])}><b>{items[x]}</b><span>{r.hits[k] ? t.near : t.far}</span></li>)}</ol>}
      <p className={s.say} aria-live="polite">{r ? <><strong>{t.done(hits, orders.length, num(hits * near + (orders.length - hits) * far))}</strong> {last ? t.lru : t.none(num(orders.length * far))}</> : last ? t.rule : t.start}</p>
      <div className={s.moves}>{open ? <button type="button" className="btn" onClick={() => setOpen(false)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" disabled={!ready} onClick={() => setOpen(true)}>{t.open}</button>}</div>
    </div>
  );
}

/** Five orders and three people who need them: on a rail each ticket is for one; in a book, everybody reads them all. */
export function Rail({ orders, people, locale }: { orders: string[]; people: string[]; locale: Locale }) {
  const t = T[locale].rail;
  const [how, setHow] = useState<"rail" | "book">("rail"), [taps, setTaps] = useState<number[]>([]);
  const got = rail(orders.length, people.length, taps, how), next = (p: number) => (how === "rail" ? sum(got.map((g) => g.length)) : got[p].length), gone = how === "rail" ? next(0) : 0, over = people.every((_, p) => next(p) >= orders.length);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "rail" as const, label: t.rail }, { value: "book" as const, label: t.book }]} value={how} set={(v) => { setHow(v); setTaps([]); }} />
      <ol className={s.tickets} data-row="" aria-label={t.orders}>{orders.map((x, k) => <li key={k} data-gone={on(k < gone)}><b>{k + 1}</b><span>{x}</span></li>)}</ol>
      <ul className={s.readers}>{people.map((x, p) => <li key={p}><b>{x}</b><span>{got[p].length ? got[p].map((k) => <i key={k}>{k + 1}</i>) : t.nothing}</span><button type="button" className="btn" disabled={next(p) >= orders.length} onClick={() => setTaps([...taps, p])}>{t.next}<span className="sr-only"> ({x})</span></button></li>)}</ul>
      <p className={s.say} aria-live="polite">{!taps.length ? t.start : how === "rail" ? (over ? t.empty : t.taken) : over ? t.all : t.kept}</p>
      <div className={s.moves}><button type="button" className="btn" disabled={!taps.length} onClick={() => setTaps([])}>{T[locale].again}</button></div>
    </div>
  );
}

/** You send money and the answer never comes. Send it again? It depends on what the message says. */
export function Presses({ who, amount, lost, locale }: { who: string; amount: number; lost: number; locale: Locale }) {
  const t = T[locale].presses, ways = ["none", "new", "same"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("none"), [n, setN] = useState(0);
  const got = arrived(n, how), done = n > lost;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <ul className={s.sides}>
        <li><b>{t.phone}</b>{n ? range(n).map((k) => <span key={k} data-bad={on(k < lost)}>{t.sent(amount, how === "none" ? "" : how === "same" ? "812" : String(812 + k))}<em>{k < lost ? t.lost : t.ok}</em></span>) : <span>{t.idle}</span>}</li>
        <li><b>{t.gets(who)}</b><strong data-bad={on(got > 1)}>${got * amount}</strong></li>
      </ul>
      <p className={s.say} aria-live="polite">{!n ? t.start(who, amount) : !done ? t.unsure : <><strong>{t.paid(who, got * amount)}</strong> {t.notes[ways.indexOf(how)]}</>}</p>
      <div className={s.moves}>{done ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{n ? t.resend : t.send}</button>}</div>
    </div>
  );
}

/** Forty people call a place that can answer eight a minute. When do they call back? */
export function Redials({ people, can, minutes, locale }: { people: number; can: number; minutes: number; locale: Locale }) {
  const t = T[locale].redial, ways: Redial[] = ["now", "double", "random"];
  const [how, setHow] = useState<Redial>("now");
  const { calls, served } = redial(people, can, minutes, how), w = 100 / minutes, y = (v: number) => 60 - (v / people) * 56;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={setHow} />
      <div className={s.calls}>
        <svg viewBox="0 0 100 62" preserveAspectRatio="none" role="img" aria-label={t.drawn(num(sum(calls)), minutes)}>{calls.map((v, k) => <rect key={k} x={k * w + 0.4} width={w - 0.8} y={y(v)} height={60 - y(v)} data-bad={on(v > can)} />)}<line x1="0" x2="100" y1={y(can)} y2={y(can)} /></svg>
        <span>{t.minute(1)}</span><span>{t.can(can)}</span><span>{t.minute(minutes)}</span>
      </div>
      <Bars rows={[{ label: t.reached, value: t.of(sum(served), people), size: (sum(served) / people) * 100 }, { label: t.calls, value: num(sum(calls)), size: Math.min(100, sum(calls) / 6), bad: sum(calls) > people * 4 }]} />
      <p className={s.say} aria-live="polite">{t.notes[ways.indexOf(how)]}</p>
    </div>
  );
}

/** An arcade card: you can spend it all at once, and it fills up again little by little. */
export function Refill({ room, per, games, locale }: { room: number; per: number; games: { label: string; costs: number }[]; locale: Locale }) {
  const t = T[locale].refill;
  const [moves, setMoves] = useState<number[]>([]);
  const { left, played } = refill(room, per, moves), last = moves.at(-1), ok = played.at(-1), wait = last ? Math.ceil((last - left) / per) : 0;
  return (
    <div className={s.box}>
      <div className={s.credits}><b>{t.left(left, room)}</b><span className={s.slots}>{range(room).map((k) => <i key={k} data-on={on(k < left)} />)}</span></div>
      <p className={s.say} aria-live="polite">{last === undefined ? t.start(per) : last === 0 ? (left === room ? t.full : t.filled(per)) : ok ? (left ? t.played : t.broke) : <><strong>{t.no}</strong> {t.back(wait)}</>}</p>
      <div className={s.moves}>{games.map((g) => <button key={g.label} type="button" className="btn" onClick={() => setMoves([...moves, g.costs])}>{t.play(g.label, g.costs)}</button>)}<button type="button" className="btn btn-solid" onClick={() => setMoves([...moves, 0])}>{t.wait}</button></div>
    </div>
  );
}

/** A restaurant gets twice the people it can serve. Let everyone in, or say "we're full"? */
export function Door({ can, come, patience, room, turns, each, locale }: { can: number; come: number; patience: number; room: number; turns: number; each: number; locale: Locale }) {
  const t = T[locale].door;
  const [how, setHow] = useState<"all" | "limit">("all"), [n, setN] = useState(0);
  const all = door({ can, come, patience, room, turns }, how), seen = all.slice(0, n), now = seen.at(-1), total = (k: "eaten" | "wasted" | "no") => sum(seen.map((x) => x[k])), end = n === turns, most = can * turns;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "all" as const, label: t.all }, { value: "limit" as const, label: t.limit(room) }]} value={how} set={(v) => { setHow(v); setN(0); }} />
      <div className={s.credits}><b>{n ? t.after(n * each) : t.before}</b><span className={s.people} role="img" aria-label={t.line(now?.line ?? 0)}>{range(now?.line ?? 0).map((k) => <i key={k} />)}</span><span>{t.line(now?.line ?? 0)}</span></div>
      <Bars rows={[{ label: t.eaten, value: String(total("eaten")), size: (total("eaten") / most) * 100 }, { label: t.wasted, value: String(total("wasted")), size: (total("wasted") / most) * 100, bad: true }, { label: t.no, value: String(total("no")), size: (total("no") / most) * 100 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start(come, can, each) : now?.wasted ? <><strong>{t.late}</strong> {end ? t.lost : t.busy}</> : how === "all" ? t.grows : end ? t.steady : t.calm}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next(each)}</button>}</div>
    </div>
  );
}

/** Nine carts and three checkouts: send each one to a lane, and then see how "in turns" would have done. */
export function Lanes({ carts, lanes, best, locale }: { carts: number[]; lanes: number; best: number; locale: Locale }) {
  const t = T[locale].lanes;
  const [placed, setPlaced] = useState<number[]>([]);
  const mine = minutesIn(carts, placed, lanes), turns = minutesIn(carts, carts.map((_, k) => k % lanes), lanes), look = minutesIn(carts, shortest(carts, lanes), lanes), end = placed.length === carts.length, top = Math.max(...turns), row = (label: string, v: number[]) => ({ label, value: t.min(Math.max(...v)), size: (Math.max(...v) / top) * 100, bad: Math.max(...v) === top });
  return (
    <div className={s.box}>
      <p className={s.name}>{end ? t.done : t.q(placed.length + 1, carts.length)}</p>
      {!end && <p className={s.cart}><b>{carts[placed.length]}</b> {t.cart(carts[placed.length])}</p>}
      <ul className={s.lanes}>{mine.map((m, l) => <li key={l}><b>{t.lane(l + 1)}</b><span>{placed.map((at, k) => at === l && <i key={k} data-big={on(carts[k] > 3)}>{carts[k]}</i>)}</span><em>{t.min(m)}</em>{!end && <button type="button" className="btn" onClick={() => setPlaced([...placed, l])}>{t.here}<span className="sr-only"> ({t.lane(l + 1)})</span></button>}</li>)}</ul>
      {end && <Bars rows={[row(t.mine, mine), row(t.turns, turns), row(t.short, look)]} />}
      <p className={s.say} aria-live="polite">{end ? <>{Math.max(...mine) <= best && <strong>{t.best} </strong>}{t.why}</> : t.start}</p>
      {end && <div className={s.moves}><button type="button" className="btn" onClick={() => setPlaced([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Minutes of failure you may spend in a month: each week, launch the new thing (it may break) or wait. */
export function Allowance({ minutes, quiet, weeks, locale }: { minutes: number; quiet: number; weeks: { label: string; costs: number }[]; locale: Locale }) {
  const t = T[locale].allowance;
  const [did, setDid] = useState<boolean[]>([]);
  const spent = sum(did.map((x, k) => (x ? weeks[k].costs : quiet))), end = did.length === weeks.length, over = spent > minutes, shipped = did.filter(Boolean).length, w = weeks[did.length];
  const best = Math.max(...range(2 ** weeks.length).map((b) => { const v = weeks.map((_, k) => Boolean(b & (1 << k))); return sum(v.map((x, k) => (x ? weeks[k].costs : quiet))) <= minutes ? v.filter(Boolean).length : 0; }));
  return (
    <div className={s.box}>
      <Bars rows={[{ label: t.spent, value: t.of(spent, minutes), size: Math.min(100, (spent / minutes) * 100), bad: over }]} />
      {did.length > 0 && <ol className={s.visits}>{did.map((x, k) => <li key={k}><span>{t.week(k + 1)}: {x ? weeks[k].label : t.nothing}</span><b>{t.min(x ? weeks[k].costs : quiet)}</b></li>)}</ol>}
      <p className={s.say} aria-live="polite">{over ? <><strong>{t.over}</strong> {t.broke}</> : end ? <><strong>{t.done(shipped, minutes - spent)}</strong> {shipped === best ? t.best : t.more}</> : <><strong>{t.week(did.length + 1)}: {w.label}.</strong> {t.may(w.costs)}</>}</p>
      <div className={s.moves}>{end || over ? <button type="button" className="btn" onClick={() => setDid([])}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setDid([...did, true])}>{t.launch}</button><button type="button" className="btn" onClick={() => setDid([...did, false])}>{t.wait}</button></>}</div>
    </div>
  );
}

/** A shop burns down at some hour: how much work is lost, how long is it shut, and what does being ready cost? */
export function Rewind({ ways, hours, locale }: { ways: { label: string; every: number; shut: number; costs: number; note: string }[]; hours: number[]; locale: Locale }) {
  const t = T[locale].rewind, max = Math.max(...ways.map((w) => w.costs));
  const [k, setK] = useState(0), [at, setAt] = useState(hours[0]);
  const w = ways[k], lost = rewind(w.every, at), total = 24 + ways[0].shut, part = (h: number) => `${(h / total) * 100}%`;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x, value) => ({ value, label: x.label }))} value={k} set={setK} />
      <Choice q={t.when} options={hours.map((h) => ({ value: h, label: `${h}:00` }))} value={at} set={setAt} />
      <div className={s.timeline} role="img" aria-label={t.drawn(lost, w.shut)}><i style={{ width: part(at - lost) }} /><i data-lost="" style={{ width: part(lost) }} /><i data-shut="" style={{ width: part(w.shut) }} /></div>
      <ul className={s.key} aria-hidden="true"><li><i data-kept="" />{t.kept}</li><li><i data-lost="" />{t.lost}</li><li><i data-shut="" />{t.shut}</li></ul>
      <Bars rows={[{ label: t.lost, value: t.h(lost), size: (lost / 24) * 100, bad: lost > 1 }, { label: t.shut, value: t.h(w.shut), size: (w.shut / 24) * 100, bad: w.shut > 1 }, { label: t.cost, value: t.a(w.costs), size: (w.costs / max) * 100 }]} />
      <p className={s.say} aria-live="polite">{w.note}</p>
    </div>
  );
}

/** Two questions at once: the same situation, with one way of doing things or the other. */
export function Cross({ q, a, b, cells, locale }: { q: [string, string]; a: string[]; b: string[]; cells: { rows: { label: string; value: string; size: number; bad?: boolean }[]; note: string }[][]; locale: Locale }) {
  const [x, setX] = useState(0), [y, setY] = useState(0), [seen, setSeen] = useState<string[]>(["0-0"]);
  const c = cells[x][y], go = (i: number, j: number) => { setX(i); setY(j); setSeen((v) => (v.includes(`${i}-${j}`) ? v : [...v, `${i}-${j}`])); }, n = a.length * b.length;
  return (
    <div className={s.box}>
      <Choice q={q[0]} options={a.map((label, value) => ({ value, label }))} value={x} set={(v) => go(v, y)} />
      <Choice q={q[1]} options={b.map((label, value) => ({ value, label }))} value={y} set={(v) => go(x, v)} />
      <Bars rows={c.rows} />
      <p className={s.say} aria-live="polite">{c.note}</p>
      <p className={s.note}>{T[locale].cross.seen(seen.length, n)}</p>
    </div>
  );
}

/** Deliveries got slower: a clock on the wall, the path of one delivery, and what the courier wrote down. */
export function Panels({ hours, parts, notes, says, why, locale }: { hours: { at: string; min: number }[]; parts: { label: string; was: number; now: number }[]; notes: { at: string; text: string }[]; says: string[]; why: string; locale: Locale }) {
  const t = T[locale].panels, max = Math.max(...hours.map((h) => h.min)), most = Math.max(...parts.map((p) => p.now)), bad = Math.min(...hours.map((h) => h.min)) * 1.5;
  const [k, setK] = useState(0), [seen, setSeen] = useState([0]);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.views.map((label, value) => ({ value, label }))} value={k} set={(v) => { setK(v); setSeen((x) => (x.includes(v) ? x : [...x, v])); }} />
      {k === 0 && <Bars rows={hours.map((h) => ({ label: h.at, value: t.min(h.min), size: (h.min / max) * 100, bad: h.min > bad }))} />}
      {k === 1 && <Bars rows={parts.map((p) => ({ label: p.label, value: t.usual(p.now, p.was), size: (p.now / most) * 100, bad: p.now > p.was * 1.5 }))} />}
      {k === 2 && <ol className={s.visits}>{notes.map((x, i) => <li key={i}><span><em>{x.at}</em> {x.text}</span></li>)}</ol>}
      <p className={s.say} aria-live="polite"><strong>{says[k]}</strong> {seen.length === 3 ? why : t.not[k]}</p>
    </div>
  );
}

/** Four flats and the water of a building: what happens when one neighbour fills a pool? */
export function Tank({ flats, room, big, costs, locale }: { flats: { label: string; wants: number }[]; room: number; big: { flat: number; wants: number; label: string }; costs: number[]; locale: Locale }) {
  const t = T[locale].tank, ways = ["shared", "limit", "own"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("shared"), [pool, setPool] = useState(false);
  const wants = flats.map((f, k) => (pool && k === big.flat ? big.wants : f.wants)), got = water(wants, room, how), dry = flats.filter((_, k) => k !== big.flat && got[k] < wants[k]).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={setHow} />
      <Choice q={t.day} options={[{ value: 0, label: t.normal }, { value: 1, label: big.label }]} value={pool ? 1 : 0} set={(v) => setPool(v === 1)} />
      <Bars rows={flats.map((f, k) => ({ label: f.label, value: t.of(got[k], wants[k]), size: Math.min(100, (got[k] / wants[k]) * 100), bad: got[k] < wants[k] }))} />
      <p className={s.say} aria-live="polite"><strong>{t.costs(costs[ways.indexOf(how)])}</strong> {!pool ? t.quiet : dry ? t.dry(dry) : how === "limit" ? t.fair : t.alone}</p>
    </div>
  );
}

/** A cake takes a while: wait on the phone, call back now and then, or leave your number? */
export function Hold({ cut, every, orders, locale }: { cut: number; every: number; orders: { label: string; takes: number }[]; locale: Locale }) {
  const t = T[locale].hold, ways = ["stay", "ask", "call"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("stay"), [k, setK] = useState(0);
  const { open, asks, knows } = hold(orders[k].takes, cut, every, how), quick = orders[k].takes < cut;
  return (
    <div className={s.box}>
      <Choice q={t.what} options={orders.map((x, value) => ({ value, label: x.label }))} value={k} set={setK} />
      <Choice q={t.q} options={ways.map((value, i) => ({ value, label: t.ways[i] }))} value={how} set={setHow} />
      <Bars rows={[{ label: t.open, value: t.s(open), size: (open / cut) * 100, bad: knows === null }, { label: t.asks, value: String(asks), size: Math.min(100, asks * 8) }, { label: t.knows, value: knows === null ? t.never : t.s(knows), size: knows === null ? 0 : Math.min(100, (knows / orders.at(-1)!.takes) * 100) }]} />
      <p className={s.say} aria-live="polite">{knows === null ? <><strong>{t.cut(cut)}</strong> {t.again}</> : how === "stay" ? t.fine : how === "ask" ? (quick ? t.silly : t.asked) : quick ? t.much : t.called}</p>
    </div>
  );
}

/** A slow kitchen: at each station ask the same three questions, and only then say which one it is. */
export function Checkup({ stations, guilty, why, locale }: { stations: { label: string; busy: number; line: number; broken: number }[]; guilty: number; why: string; locale: Locale }) {
  const t = T[locale].checkup;
  const [seen, setSeen] = useState<string[]>([]), [blame, setBlame] = useState<number | null>(null);
  const cell = (x: (typeof stations)[number], c: number) => (c === 0 ? `${x.busy}%` : String(c === 1 ? x.line : x.broken)), right = blame === guilty, look = (key: string) => setSeen((v) => (v.includes(key) ? v : [...v, key]));
  return (
    <div className={s.box}>
      <table className={s.checkup}><thead><tr><th scope="col"><span className="sr-only">{t.station}</span></th>{t.asks.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
        <tbody>{stations.map((x, k) => <tr key={k} data-at={on(blame === k)}><th scope="row">{x.label}</th>{range(3).map((c) => { const key = `${k}-${c}`, open = right || seen.includes(key); return <td key={c}><button type="button" data-open={on(open)} data-bad={on(open && c > 0 && Number(cell(x, c)) > 2)} aria-label={`${x.label}, ${t.asks[c]} ${open ? cell(x, c) : t.look}`} onClick={() => look(key)}>{open ? cell(x, c) : "?"}</button></td>; })}</tr>)}</tbody></table>
      <p className={s.say} aria-live="polite">{blame === null ? t.start : right ? <><strong>{t.yes(stations[blame].label, seen.length)}</strong> {why}</> : <><strong>{t.no(stations[blame].label)}</strong> {t.hint}</>}</p>
      {right ? <div className={s.moves}><button type="button" className="btn" onClick={() => { setSeen([]); setBlame(null); }}>{T[locale].again}</button></div> : <Choice q={t.q} options={stations.map((x, value) => ({ value, label: x.label }))} value={blame ?? -1} set={setBlame} />}
    </div>
  );
}

/** A sign sends people to the open stalls that say CAKES. Change what they say and the lights: who gets customers? */
export function Kiosk({ stalls, people, locale }: { stalls: { name: string; flag: boolean; open: boolean }[]; people: number; locale: Locale }) {
  const t = T[locale].kiosk;
  const [now, setNow] = useState(stalls);
  const got = guests(now, people), n = got.filter(Boolean).length, flip = (k: number, what: "flag" | "open") => setNow(now.map((x, i) => (i === k ? { ...x, [what]: !x[what] } : x)));
  return (
    <div className={s.box}>
      <p className={s.sign}>{t.sign}</p>
      <ul className={s.kiosks}>{now.map((x, k) => <li key={k} data-on={on(got[k])}><b>{x.name}</b><strong>{t.gets(Math.round(got[k]))}</strong>
        <button type="button" className="btn" aria-label={`${x.name}: ${x.flag ? t.right : t.wrong}`} onClick={() => flip(k, "flag")}>{x.flag ? t.right : t.wrong}</button>
        <button type="button" className="btn" aria-label={`${x.name}: ${x.open ? t.open : t.shut}`} onClick={() => flip(k, "open")}><i data-light={on(x.open)} />{x.open ? t.open : t.shut}</button></li>)}</ul>
      <p className={s.say} aria-live="polite"><strong>{n ? t.some(n) : t.nobody}</strong> {n === stalls.length ? t.all : n ? t.miss : t.quiet}</p>
    </div>
  );
}
