"use client";
// Things to try in the lessons about the pieces a system is made of: a book far from its readers, a video on a bus, a filing cabinet,
// a guest list made of lamps, a watch that runs fast, a rumour, a borrowed pen, a train in a tunnel, a doorbell, a map with squares,
// hotel cards, secret writing and a new recipe. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { around, cipher, complaints, filing, lamps, lets, mailbox, mayBe, pen, rumor, stock, tunnel, upload, watches, type Badge, type Stock } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), num = (x: number) => x.toLocaleString("en-US"), on = (x: unknown) => (x ? "" : undefined);

/** One book, printed in a single city. Orders come from many: from the printer, from a shop in each city, or with a depot in between. */
export function Stocked({ cities, days, most, locale }: { cities: string[]; days: number[]; most: number; locale: Locale }) {
  const t = T[locale].stock, ways: Stock[] = ["printer", "shops", "depot"];
  const [how, setHow] = useState<Stock>("printer"), [orders, setOrders] = useState<number[]>([]);
  const from = stock(orders, how), last = from.at(-1), far = from.filter((x) => x === 2).length, wait = orders.length ? from.reduce((a, x) => a + days[x], 0) / orders.length : 0, full = orders.length >= most;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={(v) => { setHow(v); setOrders([]); }} />
      {orders.length > 0 && <ol className={s.tickets} aria-label={t.orders}>{orders.map((c, k) => <li key={k} data-hit={on(from[k] < 2)}><b>{cities[c]}</b><span>{t.from[from[k]]}</span></li>)}</ol>}
      <Bars rows={[{ label: t.trips, value: t.of(far, orders.length), size: orders.length ? (far / orders.length) * 100 : 0, bad: orders.length > 3 && far === orders.length }, { label: t.wait, value: t.days(Math.round(wait * 10) / 10), size: (wait / days[2]) * 100 }]} />
      <p className={s.say} aria-live="polite">{last === undefined ? t.start : how === "printer" ? t.all : last === 2 ? t.first : last === 1 ? t.depot : t.shelf}</p>
      <div className={s.moves}>{cities.map((c, k) => <button key={k} type="button" className="btn" disabled={full} onClick={() => setOrders([...orders, k])}>{t.order(c)}</button>)}{full && <button type="button" className="btn btn-solid" onClick={() => setOrders([])}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A big video goes up from a bus with a bad network: in one go, or in parts. */
export function Upload({ size, part, mb, locale }: { size: number; part: number; mb: number; locale: Locale }) {
  const t = T[locale].upload;
  const [whole, setWhole] = useState(true), [min, setMin] = useState<boolean[]>([]);
  const each = whole ? size : part, { done, sent } = upload(min, size, each), before = upload(min.slice(0, -1), size, each).done, fell = min.at(-1) === false, end = done >= size, over = min.length >= 60;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 1, label: t.whole }, { value: 0, label: t.parts(size / part) }]} value={whole ? 1 : 0} set={(v) => { setWhole(v === 1); setMin([]); }} />
      <div className={s.blocks} role="img" aria-label={t.of(num(done * mb), num(size * mb))}>{range(size / each).map((p) => <span key={p}>{range(each).map((k) => <i key={k} data-on={on(p * each + k < done)} />)}</span>)}</div>
      <Bars rows={[{ label: t.there, value: t.of(num(done * mb), num(size * mb)), size: (done / size) * 100 }, { label: t.sent, value: t.mb(num(sent * mb)), size: Math.min(100, (sent / size) * 50), bad: sent > size * 1.5 }]} />
      <p className={s.say} aria-live="polite">{!min.length ? t.start(num(size * mb), mb) : end ? <><strong>{t.end}</strong> {t.cost(num(sent * mb), num(size * mb))}</> : !fell ? t.going : before === done ? t.lucky : whole ? <><strong>{t.zero}</strong> {t.one}</> : <><strong>{t.lost(num((before - done) * mb))}</strong> {t.rest}</>}</p>
      <div className={s.moves}>{end || over ? <button type="button" className="btn" onClick={() => setMin([])}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setMin([...min, true])}>{t.minute}</button><button type="button" className="btn" disabled={!done || fell} onClick={() => setMin([...min, false])}>{t.drop}</button></>}</div>
    </div>
  );
}

/** Papers arrive in any order: put each one in its place, or leave them in a tray and file them by packs. */
export function Filing({ papers, tray, locale }: { papers: number[]; tray: number; locale: Locale }) {
  const t = T[locale].filing;
  const [how, setHow] = useState<"place" | "tray">("place"), [n, setN] = useState(0), [joined, setJoined] = useState(false);
  const r = filing(papers.slice(0, n), how === "tray" ? tray : 0, joined), end = n === papers.length, first = how === "place";
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "place" as const, label: t.place }, { value: "tray" as const, label: t.first }]} value={how} set={(v) => { setHow(v); setN(0); setJoined(false); }} />
      <ul className={s.packs}>
        {!first && <li data-tray=""><b>{t.tray}</b><span>{r.tray.length ? r.tray.map((x) => <i key={x}>{x}</i>) : t.empty}</span></li>}
        {r.packs.map((p, k) => <li key={k}><b>{first || joined ? t.cabinet : t.pack(k + 1)}</b><span>{p.map((x) => <i key={x}>{x}</i>)}</span></li>)}
      </ul>
      <Bars rows={[{ label: t.trips, value: String(r.trips), size: (r.trips / papers.length) * 100, bad: r.trips > papers.length / 2 }, { label: t.places, value: String(r.places), size: (r.places / (papers.length / tray + 1)) * 100, bad: r.places > 2 }, { label: t.again, value: String(r.again), size: (r.again / papers.length) * 100 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start(papers.length) : first ? t.each : joined ? t.merged(papers.length) : end ? t.many(r.trips, r.places) : t.pile(tray)}</p>
      <div className={s.moves}>{!end && <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next(papers[n])}</button>}{end && !first && !joined && <button type="button" className="btn btn-solid" onClick={() => setJoined(true)}>{t.join}</button>}<button type="button" className="btn" disabled={!n} onClick={() => { setN(0); setJoined(false); }}>{T[locale].again}</button></div>
    </div>
  );
}

/** A guest list without names: each guest turns on two lamps. It can say "maybe" wrongly, and it never says "no" wrongly. */
export function Lamps({ size, people, guests, locale }: { size: number; people: { name: string; at: number[] }[]; guests: number; locale: Locale }) {
  const t = T[locale].lamps;
  const [list, setList] = useState<number[]>([]), [who, setWho] = useState<number | null>(null);
  const lit = lamps(list.map((k) => people[k].at)), p = who === null ? null : people[who], maybe = p !== null && mayBe(lit, p.at), really = who !== null && list.includes(who);
  return (
    <div className={s.box}>
      <div className={s.bulbs} role="img" aria-label={t.drawn(lit.size, size)}>{range(size).map((k) => <i key={k} data-on={on(lit.has(k))} data-ask={on(p?.at.includes(k))}>{k + 1}</i>)}</div>
      <div className={s.choice}><p className={s.name}>{t.write}</p><div className={s.options} role="group" aria-label={t.write}>{people.slice(0, guests).map((x, k) => { const has = list.includes(k); return <button key={k} type="button" className={has ? "btn btn-solid" : "btn"} aria-pressed={has} disabled={has} onClick={() => { setList([...list, k]); setWho(null); }}>{t.add(x.name)}</button>; })}</div></div>
      <div className={s.choice}><p className={s.name}>{t.ask}</p><div className={s.options} role="group" aria-label={t.ask}>{people.map((x, k) => <button key={k} type="button" className="btn" aria-pressed={who === k} onClick={() => setWho(k)}>{t.is(x.name)}</button>)}</div></div>
      <p className={s.say} aria-live="polite">{!p ? (list.length ? t.names(list.length) : t.start) : !maybe ? <><strong>{t.no(p.name)}</strong> {list.length ? t.off : t.none}</> : <><strong>{t.maybe(p.name)}</strong> {really ? t.right : t.wrong}</>}</p>
      <div className={s.moves}><button type="button" className="btn" disabled={!list.length && who === null} onClick={() => { setList([]); setWho(null); }}>{T[locale].again}</button></div>
    </div>
  );
}

/** A chat between two people when one of the watches runs fast: sort it by the time on each message, or by a number. */
export function Watches({ people, messages, fast, hour, locale }: { people: string[]; messages: { who: number; at: number; after: number | null; text: string }[]; fast: number; hour: number; locale: Locale }) {
  const t = T[locale].watches;
  const [off, setOff] = useState(0), [by, setBy] = useState<"time" | "count">("time");
  const r = watches(messages, [off, 0]), order = by === "time" ? r.byTime : r.byCount, wrong = messages.some((m, k) => m.after !== null && order.indexOf(k) < order.indexOf(m.after));
  return (
    <div className={s.box}>
      <Choice q={t.watch(people[0])} options={[{ value: 0, label: t.right }, { value: fast, label: t.fast(fast) }]} value={off} set={setOff} />
      <Choice q={t.q} options={[{ value: "time" as const, label: t.time }, { value: "count" as const, label: t.count }]} value={by} set={setBy} />
      <ol className={s.visits}>{order.map((k) => <li key={k}><span><em>{by === "time" ? `${hour}:${String(r.time[k]).padStart(2, "0")}` : t.nth(r.count[k])}</em> <b>{people[messages[k].who]}:</b> {messages[k].text}</span></li>)}</ol>
      <p className={s.say} aria-live="polite">{wrong ? <><strong>{t.wrong}</strong> {t.why(people[0])}</> : by === "count" ? t.number : off ? "" : t.fine}</p>
    </div>
  );
}

/** News in a big company: one person calls everybody, or everybody tells a few. */
export function Rumor({ sizes, tells, locale }: { sizes: number[]; tells: number; locale: Locale }) {
  const t = T[locale].rumor;
  const [n, setN] = useState(sizes[0]), [how, setHow] = useState<"calls" | "tells">("calls"), [min, setMin] = useState(0);
  const when = how === "calls" ? range(n) : rumor(n, tells), last = Math.max(...when), know = when.filter((w) => w <= min).length, end = min >= last;
  return (
    <div className={s.box}>
      <Choice q={t.size} options={sizes.map((value) => ({ value, label: num(value) }))} value={n} set={(v) => { setN(v); setMin(0); }} />
      <Choice q={t.q} options={[{ value: "calls" as const, label: t.calls }, { value: "tells" as const, label: t.tells(tells) }]} value={how} set={(v) => { setHow(v); setMin(0); }} />
      <div className={s.crowd} role="img" aria-label={t.of(know, n)}>{when.map((w, k) => <i key={k} data-on={on(w <= min)} />)}</div>
      <Bars rows={[{ label: t.know, value: t.of(know, n), size: (know / n) * 100 }, { label: t.minutes, value: String(min), size: Math.min(100, (min / sizes[0]) * 100), bad: min > 10 }]} />
      <p className={s.say} aria-live="polite">{!min ? t.start : !end ? (how === "calls" ? t.slow(last) : t.spreads) : <><strong>{t.end(last)}</strong> {how === "calls" ? t.ill : t.nobody}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setMin(0)}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setMin(min + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setMin(last)}>{t.jump}</button></>}</div>
    </div>
  );
}

/** One pen, lent for a while, and somebody who falls asleep holding it. */
export function Pen({ people, lent, naps, first, writes, locale }: { people: [string, string]; lent: number; naps: number[]; first: number; writes: [number, number]; locale: Locale }) {
  const t = T[locale].pen, [a, b] = people;
  const [nap, setNap] = useState(naps[0]), [checks, setChecks] = useState(0);
  const { taken, refused, lost } = pen(lent, nap, checks === 1), story: [number, string, boolean?][] = [[0, t.takes(a, lent, first)], [1, t.sleeps(a)], ...(taken ? ([[lent, t.next(b, first + 1)], [lent + 5, t.puts(b, writes[1])], [nap, t.wakes(a, writes[0]), lost], ...(refused ? [[nap, t.no(first, first + 1)] as [number, string]] : [])] as [number, string, boolean?][]) : ([[nap, t.back(a, writes[0])], [nap + 5, t.reads(b, first + 1, writes[0], writes[1])]] as [number, string][]))];
  return (
    <div className={s.box}>
      <Choice q={t.nap(a)} options={naps.map((value) => ({ value, label: t.min(value) }))} value={nap} set={setNap} />
      <Choice q={t.q} options={[{ value: 0, label: t.any }, { value: 1, label: t.looks }]} value={checks} set={setChecks} />
      <ol className={s.visits}>{story.map(([at, text, bad], k) => <li key={k} data-bad={on(bad)}><span><em>{t.at(at)}</em> {text}</span></li>)}</ol>
      <p className={s.total}>{t.says} <b data-bad={on(lost)}>${lost ? writes[0] : writes[1]}</b></p>
      <p className={s.say} aria-live="polite">{lost ? <><strong>{t.gone(b)}</strong> {t.why(a)}</> : refused ? t.stays : t.fine(a)}</p>
    </div>
  );
}

/** Taxi requests counted minute by minute, and a train whose phones send everything when it comes out of the tunnel. */
export function Tunnel({ real, late, waits, hour, locale }: { real: number[]; late: { at: number; arrives: number; n: number }[]; waits: number[]; hour: number; locale: Locale }) {
  const t = T[locale].tunnel;
  const [by, setBy] = useState<"arrived" | "happened">("arrived"), [wait, setWait] = useState(waits[0]);
  const { counted, missed } = tunnel(real, late, by, wait), top = Math.max(...tunnel(real, late, "arrived", 0).counted), out = late[0].arrives;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "arrived" as const, label: t.arrives }, { value: "happened" as const, label: t.happened }]} value={by} set={setBy} />
      {by === "happened" && <Choice q={t.wait} options={waits.map((value) => ({ value, label: t.min(value) }))} value={wait} set={setWait} />}
      <Bars rows={counted.map((c, m) => ({ label: `${hour}:0${m}`, value: t.of(c, real[m]), size: (c / top) * 100, bad: c !== real[m] }))} />
      <p className={s.say} aria-live="polite">{by === "arrived" ? <><strong>{t.crowd(`${hour}:0${out}`)}</strong> {t.train}</> : missed ? <><strong>{t.missed(missed)}</strong> {t.closed}</> : <><strong>{t.all}</strong> {t.price(wait)}</>}</p>
    </div>
  );
}

/** Three parcels in an hour. Go down to look every so often, or wait for the bell. */
export function Mailbox({ parcels, every, minutes, locale }: { parcels: number[]; every: number[]; minutes: number; locale: Locale }) {
  const t = T[locale].mailbox;
  const [k, setK] = useState(0);
  const gap = [...every, 0][k], { trips, empty, longest } = mailbox(parcels, gap, minutes), x = (m: number) => (m / minutes) * 100, most = Math.floor(minutes / Math.min(...every));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[...every.map((n, value) => ({ value, label: t.every(n) })), { value: every.length, label: t.bell }]} value={k} set={setK} />
      <div className={s.calls}>
        <svg className={s.hour} viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={t.drawn(parcels.length, trips.length)}>{trips.map((m, i) => <line key={i} x1={x(m)} x2={x(m)} y1="18" y2="40" />)}{parcels.map((m, i) => <rect key={i} x={x(m) - 1.6} width="3.2" y="2" height="13" />)}</svg>
        <span>{t.at(0)}</span><span /><span>{t.at(minutes)}</span>
      </div>
      <ul className={s.key} aria-hidden="true"><li><i data-now="" />{t.parcel}</li><li><i data-trip="" />{t.trip}</li></ul>
      <Bars rows={[{ label: t.trips, value: String(trips.length), size: (trips.length / most) * 100 }, { label: t.empty, value: String(empty), size: (empty / most) * 100, bad: true }, { label: t.longest, value: t.min(longest), size: (longest / Math.max(...every)) * 100, bad: longest > 10 }]} />
      <p className={s.say} aria-live="polite">{!gap ? t.rings : empty > parcels.length ? t.often : t.seldom}</p>
    </div>
  );
}

/** Pizzerias on a map with squares: which ones do you have to measure to find the closest? */
export function Nearby({ places, spots, size, cell, metres, locale }: { places: [number, number][]; spots: { label: string; at: [number, number] }[]; size: number; cell: number; metres: number; locale: Locale }) {
  const t = T[locale].nearby;
  const [spot, setSpot] = useState(0), [how, setHow] = useState(0);
  const me = spots[spot].at, reach = [-1, 0, 1][how], { looked, nearest } = around(me, places, cell, reach), best = around(me, places, cell, -1).nearest, far = (k: number) => Math.round((Math.hypot(places[k][0] - me[0], places[k][1] - me[1]) * metres) / 10) * 10, u = 100 / size, sq = (v: number) => Math.floor(v / cell), lines = range(size / cell - 1).map((k) => (k + 1) * cell * u), from = (v: number) => Math.max(0, (sq(v) - reach) * cell), to = (v: number) => Math.min(size, (sq(v) + reach + 1) * cell), missed = nearest !== best;
  return (
    <div className={s.box}>
      <Choice q={t.where} options={spots.map((x, value) => ({ value, label: x.label }))} value={spot} set={setSpot} />
      <Choice q={t.q} options={t.ways.map((label, value) => ({ value, label }))} value={how} set={setHow} />
      <svg className={s.town} viewBox="0 0 100 100" role="img" aria-label={t.drawn(looked.length, places.length)}>
        {reach >= 0 ? <rect x={from(me[0]) * u} y={from(me[1]) * u} width={(to(me[0]) - from(me[0])) * u} height={(to(me[1]) - from(me[1])) * u} data-looked="" /> : <rect width="100" height="100" data-looked="" />}
        {lines.map((v) => <path key={v} d={`M${v} 0V100M0 ${v}H100`} />)}
        {places.map((p, k) => <circle key={k} cx={p[0] * u} cy={p[1] * u} r={k === nearest || (missed && k === best) ? 2.6 : 1.6} data-on={on(looked.includes(k))} data-found={on(k === nearest)} data-missed={on(missed && k === best)} />)}
        <path className={s.me} d={`M${me[0] * u} ${me[1] * u - 3.4}l3.4 3.4l-3.4 3.4l-3.4 -3.4z`} />
      </svg>
      <ul className={s.key} aria-hidden="true"><li><i data-me="" />{t.me}</li><li><i data-now="" />{t.found}</li>{missed && <li><i data-moved="" />{t.closer}</li>}</ul>
      <Bars rows={[{ label: t.measured, value: t.of(looked.length, places.length), size: (looked.length / places.length) * 100, bad: looked.length === places.length }, { label: t.nearest, value: nearest < 0 ? t.none : t.m(far(nearest)), size: nearest < 0 ? 0 : Math.min(100, (far(nearest) / (cell * metres)) * 100), bad: missed }]} />
      <p className={s.say} aria-live="polite">{reach < 0 ? t.all : missed ? <><strong>{t.across(far(best))}</strong> {t.line}</> : reach ? t.around : t.lucky}</p>
    </div>
  );
}

/** Hotel cards: who gets through each door depends on what the door looks at. */
export function Badges({ people, doors, locale }: { people: (Badge & { label: string })[]; doors: string[]; locale: Locale }) {
  const t = T[locale].badges;
  const [check, setCheck] = useState(0);
  const gets = people.map((p) => doors.map((_, d) => lets(p, d, check))), should = people.map((p) => doors.map((_, d) => lets(p, d, 2))), wrong = gets.flat().filter((x, k) => x && !should.flat()[k]).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.ways.map((label, value) => ({ value, label }))} value={check} set={setCheck} />
      <table className={s.badges}><thead><tr><th scope="col"><span className="sr-only">{t.who}</span></th>{doors.map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead>
        <tbody>{people.map((p, i) => <tr key={i}><th scope="row">{p.label}</th>{doors.map((d, j) => <td key={d}><span data-in={on(gets[i][j])} data-bad={on(gets[i][j] && !should[i][j])}>{gets[i][j] ? t.in : t.out}</span></td>)}</tr>)}</tbody></table>
      <p className={s.say} aria-live="polite"><strong>{t.wrong(wrong)}</strong> {t.notes[check]}</p>
    </div>
  );
}

/** Move every letter a few places along the alphabet. Then somebody finds the paper and tries every key. */
export function Cipher({ text, most, locale }: { text: string; most: number; locale: Locale }) {
  const t = T[locale].cipher;
  const [key, setKey] = useState(3), [tries, setTries] = useState(0);
  const sent = cipher(text, key), found = tries === key;
  return (
    <div className={s.box}>
      <div className={s.moves}><button type="button" className="btn" aria-label={t.less} disabled={key <= 1} onClick={() => { setKey(key - 1); setTries(0); }}>−</button><b aria-live="polite">{t.key(key)}</b><button type="button" className="btn" aria-label={t.more} disabled={key >= most} onClick={() => { setKey(key + 1); setTries(0); }}>+</button></div>
      <ul className={s.letters}><li><b>{t.write}</b><span>{text}</span></li><li><b>{t.travels}</b><span>{sent}</span></li>{tries > 0 && <li data-bad={on(found)}><b>{t.with(tries)}</b><span>{cipher(sent, -tries)}</span></li>}</ul>
      <p className={s.say} aria-live="polite">{!tries ? t.start : found ? <><strong>{t.found(tries)}</strong> {t.why}</> : t.no}</p>
      <div className={s.moves}>{found ? <button type="button" className="btn" onClick={() => setTries(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setTries(tries + 1)}>{tries ? t.next : t.steal}</button>}</div>
    </div>
  );
}

/** A new recipe for a thousand people. Give it to everyone, or to a few first and look at the complaints? */
export function Rollout({ people, steps, usual, recipes, locale }: { people: number; steps: number[]; usual: number; recipes: { label: string; complain: number }[]; locale: Locale }) {
  const t = T[locale].rollout;
  const [r, setR] = useState(0), [few, setFew] = useState(0), [k, setK] = useState(-1), [back, setBack] = useState(false);
  const path = few ? steps : [100], pct = k < 0 ? 0 : path[k], ate = (people * pct) / 100, now = complaints(ate, recipes[r].complain), always = complaints(ate, usual), bad = recipes[r].complain > usual, all = pct === 100, end = all || back, dots = Math.round((now / people) * 100), clear = () => { setK(-1); setBack(false); };
  return (
    <div className={s.box}>
      <Choice q={t.which} options={recipes.map((x, value) => ({ value, label: x.label }))} value={r} set={(v) => { setR(v); clear(); }} />
      <Choice q={t.q} options={[{ value: 0, label: t.everyone }, { value: 1, label: t.few(steps[0]) }]} value={few} set={(v) => { setFew(v); clear(); }} />
      <div className={s.dots} role="img" aria-label={t.drawn(num(ate), num(people), now)}>{range(100).map((i) => <i key={i} data-part={i < dots ? "alarm" : i < pct ? "caught" : undefined} />)}</div>
      <p className={s.each}>{t.dot(people / 100)}</p>
      <Bars rows={[{ label: t.now, value: String(now), size: ate ? (now / ate) * 400 : 0, bad }, { label: t.always, value: String(always), size: ate ? (always / ate) * 400 : 0 }]} />
      <p className={s.say} aria-live="polite">{k < 0 ? t.start(num(people)) : back ? <><strong>{bad ? t.stopped : t.nothing}</strong> {bad ? t.only(num(now), num(people)) : t.same}</> : all ? <><strong>{bad ? t.sick(num(now)) : t.out}</strong> {bad ? t.late : t.happy}</> : bad ? t.many(now, always) : t.go}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={clear}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setK(k + 1)}>{t.serve(path[k + 1])}</button>{k >= 0 && <button type="button" className="btn" onClick={() => setBack(true)}>{t.back}</button>}</>}</div>
    </div>
  );
}
