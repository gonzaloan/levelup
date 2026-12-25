"use client";
// Things to try in the lessons about puzzles that need a method: a maze, getting dressed, teams that join, a cheap trip, a staircase,
// giving change, four cats that don't get on, a phone's contacts and a small shelf. The data are toys; the arithmetic is real
// (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { captains, chain, change, cheapest, climbs, maze, quarrels, seatings, shelfOf, starts, waiting, type Pile } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), on = (x: unknown) => (x ? "" : undefined);

/** A maze: a group that splits up at every fork, or one person who walks each corridor to the end. */
export function Maze({ rows, locale }: { rows: string[]; locale: Locale }) {
  const t = T[locale].maze;
  const [how, setHow] = useState<"alone" | "group">("alone"), [min, setMin] = useState(0);
  const r = maze(rows, how), last = r.at.length - 1, now = Math.min(min, last), here = r.at[now], seen = new Set(r.at.slice(0, now + 1).flat()), end = now === last, cells = rows.join(""), short = maze(rows, "group").path.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "alone" as const, label: t.alone }, { value: "group" as const, label: t.group }]} value={how} set={(v) => { setHow(v); setMin(0); }} />
      <div className={s.maze} style={{ gridTemplateColumns: `repeat(${rows[0].length}, minmax(0, 44px))` }} role="img" aria-label={t.drawn(seen.size, end ? r.path.length - 1 : 0)}>
        {[...cells].map((c, k) => <i key={k} data-wall={on(c === "#")} data-seen={on(seen.has(k))} data-path={on(end && r.path.includes(k))} data-here={on(here.includes(k))}>{c === "S" ? "A" : c === "E" ? "B" : ""}</i>)}
      </div>
      <Bars rows={[{ label: t.minutes, value: String(now), size: (now / 30) * 100 }, { label: t.long, value: end ? t.steps(r.path.length - 1) : "?", size: end ? (r.path.length / 30) * 100 : 0, bad: end && r.path.length > short }]} />
      <p className={s.say} aria-live="polite">{!now ? t.start[how] : !end ? (how === "alone" ? (r.at.slice(0, now).flat().includes(here[0]) ? t.back : t.deep) : t.wave(now)) : <><strong>{t.found(r.path.length - 1)}</strong> {how === "alone" ? t.longer(short - 1) : t.shortest}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setMin(0)}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setMin(now + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setMin(last)}>{t.jump}</button></>}</div>
    </div>
  );
}

/** Getting dressed: each thing says what it's waiting for. With one more rule, three of them wait for each other. */
export function Dress({ things, twist, locale }: { things: { label: string; needs: number[] }[]; twist: { label: string; at: number; needs: number }; locale: Locale }) {
  const t = T[locale].dress;
  const [odd, setOdd] = useState(0), [done, setDone] = useState<number[]>([]), [no, setNo] = useState<number | null>(null);
  const needs = things.map((x, k) => (odd && k === twist.at ? [...x.needs, twist.needs] : x.needs)), left = waiting(needs, done), rest = range(things.length).filter((k) => !done.includes(k)), end = !rest.length, stuck = !end && rest.every((k) => left[k] > 0);
  const names = (list: number[]) => list.map((k) => things[k].label.toLowerCase()).join(", "), clear = () => { setDone([]); setNo(null); };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.usual }, { value: 1, label: twist.label }]} value={odd} set={(v) => { setOdd(v); clear(); }} />
      {done.length > 0 && <ol className={s.worn} aria-label={t.order}>{done.map((k) => <li key={k}>{things[k].label}</li>)}</ol>}
      <div className={s.things} role="group" aria-label={t.left}>{rest.map((k) => <button key={k} type="button" className="btn" data-ready={on(!left[k])} onClick={() => { if (left[k]) setNo(k); else { setDone([...done, k]); setNo(null); } }}><b>{things[k].label}</b><span>{left[k] ? t.waits(left[k]) : t.ready}</span></button>)}</div>
      <p className={s.say} aria-live="polite">{end ? <><strong>{t.end}</strong> {t.other}</> : stuck ? <><strong>{t.stuck}</strong> {t.loop(names(rest))}</> : no !== null ? <><strong>{t.no(things[no].label)}</strong> {t.first(names(needs[no].filter((k) => !done.includes(k))))}</> : done.length ? t.less(things[done.at(-1)!].label) : t.start}</p>
      {done.length > 0 && <div className={s.moves}><button type="button" className="btn" onClick={clear}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Teams that keep joining. Everyone follows somebody; to know the team you ask your way up to the captain. */
export function Captains({ people, joins, locale }: { people: string[]; joins: [number, number][]; locale: Locale }) {
  const t = T[locale].captains;
  const [small, setSmall] = useState(0), [n, setN] = useState(0), [asked, setAsked] = useState<{ who: number; steps: number }[]>([]);
  const boss = captains(people.length, joins.slice(0, n), small === 1, asked.map((x) => x.who)), deep = people.map((_, k) => chain(boss, k).length - 1), most = Math.max(...deep), last = asked.at(-1), done = n === joins.length;
  const far = captains(people.length, joins, small === 1).map((_, k, b) => chain(b, k).length - 1), ask = far.indexOf(Math.max(...far));
  const clear = () => { setN(0); setAsked([]); };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.any }, { value: 1, label: t.small }]} value={small} set={(v) => { setSmall(v); clear(); }} />
      <ol className={s.follow} aria-label={t.drawn}>{range(most + 1).map((d) => <li key={d}>{people.map((name, k) => deep[k] === d && <span key={k} data-boss={on(!d)}><b>{name}</b>{d ? t.follows(people[boss[k]]) : t.captain}</span>)}</li>)}</ol>
      <Bars rows={[{ label: t.teams, value: String(deep.filter((d) => !d).length), size: (deep.filter((d) => !d).length / people.length) * 100 }, { label: t.far, value: t.steps(most), size: (most / (people.length - 1)) * 100, bad: most > 3 }]} />
      <p className={s.say} aria-live="polite">{last ? <><strong>{t.took(people[last.who], last.steps)}</strong> {asked.length > 1 ? t.now : t.learnt}</> : !n ? t.start : !done ? t.joined(people[joins[n - 1][0]], people[joins[n - 1][1]]) : small ? t.flat : t.chain}</p>
      <div className={s.moves}>{!done ? <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.join(people[joins[n][0]], people[joins[n][1]])}</button> : <button type="button" className="btn btn-solid" onClick={() => setAsked([...asked, { who: ask, steps: chain(boss, ask).length - 1 }])}>{t.ask(people[ask])}</button>}{n > 0 && <button type="button" className="btn" onClick={clear}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A map with the price of each stretch: build a trip by hand, and compare it with the cheapest one. */
export function Journey({ places, roads, from, to, locale }: { places: { label: string; x: number; y: number }[]; roads: { a: number; b: number; cost: number }[]; from: number; to: number; locale: Locale }) {
  const t = T[locale].journey;
  const [way, setWay] = useState([from]), [show, setShow] = useState(false);
  const best = cheapest(places.length, roads, from), good = best.path(to), here = way.at(-1)!, price = (p: number[]) => p.slice(1).reduce((a, k, i) => a + roads.find((r) => (r.a === k && r.b === p[i]) || (r.b === k && r.a === p[i]))!.cost, 0);
  const paid = price(way), end = here === to, right = end && paid === best.cost[to], line = end && (show || right) ? good : way, on2 = (r: { a: number; b: number }) => line.some((k, i) => i > 0 && ((r.a === k && r.b === line[i - 1]) || (r.b === k && r.a === line[i - 1])));
  const next = roads.flatMap((r) => (r.a === here ? [{ k: r.b, cost: r.cost }] : r.b === here ? [{ k: r.a, cost: r.cost }] : [])).filter((x) => !way.includes(x.k)), clear = () => { setWay([from]); setShow(false); };
  return (
    <div className={s.box}>
      <svg className={s.trip} viewBox="0 0 100 88" role="img" aria-label={t.drawn(line.map((k) => places[k].label).join(", "))}>
        {roads.map((r, k) => <line key={k} x1={places[r.a].x} y1={places[r.a].y} x2={places[r.b].x} y2={places[r.b].y} data-on={on(on2(r))} />)}
        {roads.map((r, k) => <g key={k} transform={`translate(${(places[r.a].x + places[r.b].x) / 2} ${(places[r.a].y + places[r.b].y) / 2})`}><rect x="-5" y="-3.6" width="10" height="7.2" rx="1" /><text y="1.7">${r.cost}</text></g>)}
        {places.map((p, k) => <g key={k} transform={`translate(${p.x} ${p.y})`} data-stop="" data-on={on(line.includes(k))}><circle r="2.6" /><text y={p.y > 48 ? 8 : -4.4}>{p.label}</text></g>)}
      </svg>
      <p className={s.total}>{t.paid} <b data-bad={on(end && !right)}>${paid}</b></p>
      <p className={s.say} aria-live="polite">{way.length === 1 ? t.start(places[from].label, places[to].label) : right ? <><strong>{t.right}</strong> {t.how}</> : end ? <><strong>{t.there(best.cost[to])}</strong> {show ? t.seen(good.map((k) => places[k].label).join(" → ")) : t.tempt}</> : !next.length ? t.nowhere : t.at(places[here].label)}</p>
      <div className={s.moves}>{!end && next.map((x) => <button key={x.k} type="button" className="btn btn-solid" onClick={() => setWay([...way, x.k])}>{t.go(places[x.k].label, x.cost)}</button>)}{end && !right && !show && <button type="button" className="btn btn-solid" onClick={() => setShow(true)}>{t.show}</button>}{way.length > 1 && <button type="button" className="btn" onClick={clear}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A few steps, one or two at a time: find every way to climb them. */
export function Stairs({ steps, locale }: { steps: number; locale: Locale }) {
  const t = T[locale].stairs;
  const [way, setWay] = useState<number[]>([]), [found, setFound] = useState<string[]>([]), [twice, setTwice] = useState(false);
  const all = climbs(steps), at = way.reduce((a, x) => a + x, 0), top = at === steps, end = found.length === all.length;
  const jump = (x: number) => { const from = top ? [] : way, next = [...from, x], key = next.join(" + "); setWay(next); setTwice(false); if (next.reduce((a, y) => a + y, 0) === steps) { if (found.includes(key)) setTwice(true); else setFound([...found, key]); } };
  return (
    <div className={s.box}>
      <div className={s.stairs} role="img" aria-label={t.drawn(at, steps)}>{range(steps + 1).map((k) => <i key={k} style={{ height: `${((k + 1) / (steps + 1)) * 100}%` }} data-on={on(k === at)}>{k === at ? "●" : ""}</i>)}</div>
      <p className={s.total}>{t.ways} <b>{found.length}</b></p>
      {found.length > 0 && <ol className={s.worn} data-plain="" aria-label={t.ways}>{found.map((x) => <li key={x}>{x}</li>)}</ol>}
      <p className={s.say} aria-live="polite">{end ? <><strong>{t.all(all.length)}</strong> {t.more}</> : twice ? t.twice : top ? t.one(all.length - found.length) : way.length ? t.at(steps - at) : t.start(steps)}</p>
      <div className={s.moves}>{!end && [1, 2].map((x) => <button key={x} type="button" className="btn btn-solid" disabled={!top && at + x > steps} onClick={() => jump(x)}>{t.jump(x)}</button>)}<button type="button" className="btn" disabled={!found.length && !way.length} onClick={() => { setWay([]); setFound([]); setTwice(false); }}>{T[locale].again}</button></div>
    </div>
  );
}

/** Giving change with as few coins as you can, and what "always the biggest one" does in each country. */
export function Coins({ sets, amount, locale }: { sets: { label: string; coins: number[] }[]; amount: number; locale: Locale }) {
  const t = T[locale].coins;
  const [at, setAt] = useState(0), [mine, setMine] = useState<number[]>([]);
  const { big, best } = change(sets[at].coins, amount), left = amount - mine.reduce((a, x) => a + x, 0), end = !left, ok = mine.length === best.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={sets.map((x, value) => ({ value, label: x.label }))} value={at} set={(v) => { setAt(v); setMine([]); }} />
      <p className={s.total}>{t.left} <b>{left}¢</b></p>
      {mine.length > 0 && <ol className={s.money} aria-label={t.given}>{mine.map((c, k) => <li key={k}>{c}</li>)}</ol>}
      {end && <Bars rows={[{ label: t.you, value: t.n(mine.length), size: (mine.length / 8) * 100, bad: !ok }, { label: t.big(big.join(" + ")), value: t.n(big.length), size: (big.length / 8) * 100, bad: big.length > best.length }, { label: t.best, value: t.n(best.length), size: (best.length / 8) * 100 }]} />}
      <p className={s.say} aria-live="polite">{!mine.length ? t.start(amount) : !end ? t.go : <><strong>{ok ? t.great : t.fewer(best.length)}</strong> {big.length === best.length ? t.works : t.fails}</>}</p>
      <div className={s.moves}>{!end && sets[at].coins.map((c) => <button key={c} type="button" className="btn btn-solid" disabled={c > left || mine.length >= 12} onClick={() => setMine([...mine, c])}>{t.coin(c)}</button>)}{mine.length > 0 && <button type="button" className="btn" onClick={() => setMine([])}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** Four cats that don't get on: put them where none sees another. */
export function Cats({ size, locale }: { size: number; locale: Locale }) {
  const t = T[locale].cats;
  const [cats, setCats] = useState<number[]>([]), [moves, setMoves] = useState(0);
  const bad = quarrels(size, cats), cross = new Set(bad.flat()), full = cats.length === size, won = full && !bad.length, ways = seatings(size).ways.length;
  const tap = (k: number) => { if (cats.includes(k)) setCats(cats.filter((c) => c !== k)); else if (!full) setCats([...cats, k]); else return; setMoves(moves + 1); };
  return (
    <div className={s.box}>
      <div className={s.floor} style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 64px))` }} role="group" aria-label={t.floor}>{range(size * size).map((k) => { const has = cats.includes(k); return <button key={k} type="button" aria-pressed={has} aria-label={t.cell(Math.floor(k / size) + 1, (k % size) + 1, has)} data-dark={on((Math.floor(k / size) + k) % 2)} data-bad={on(cross.has(k))} disabled={won} onClick={() => tap(k)}>{has ? "🐱" : ""}</button>; })}</div>
      <Bars rows={[{ label: t.seated, value: t.of(cats.length, size), size: (cats.length / size) * 100 }, { label: t.moves, value: String(moves), size: Math.min(100, moves * 5) }]} />
      <p className={s.say} aria-live="polite">{won ? <><strong>{t.won}</strong> {t.ways(ways)}</> : bad.length ? <><strong>{t.see(bad.length)}</strong> {t.undo}</> : cats.length ? t.fine(size - cats.length) : t.start(size)}</p>
      {moves > 0 && <div className={s.moves}><button type="button" className="btn" onClick={() => { setCats([]); setMoves(0); }}>{T[locale].again}</button></div>}
    </div>
  );
}

/** A phone's contacts: read the whole list with each letter, or open one drawer. */
export function Contacts({ names, locale }: { names: string[]; locale: Locale }) {
  const t = T[locale].contacts;
  const [how, setHow] = useState<"list" | "drawers">("list"), [typed, setTyped] = useState("");
  const { found, next } = starts(names, typed), n = typed.length, looks = how === "list" ? n * names.length : n;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "list" as const, label: t.list }, { value: "drawers" as const, label: t.drawers }]} value={how} set={(v) => { setHow(v); setTyped(""); }} />
      <p className={s.total}>{t.typed} <b>{typed || "…"}</b></p>
      <ul className={s.names} aria-label={t.names}>{names.map((x) => { const yes = found.includes(x); return <li key={x} data-off={on(!yes)}>{yes && n ? <><b>{x.slice(0, n)}</b>{x.slice(n)}</> : x}</li>; })}</ul>
      <Bars rows={[{ label: how === "list" ? t.read : t.opened, value: String(looks), size: (looks / (names.length * 4)) * 100, bad: looks > names.length }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : found.length === 1 ? <><strong>{t.one(found[0])}</strong> {how === "list" ? t.slow(names.length) : t.fast}</> : how === "list" ? t.again(names.length) : t.inside(typed)}</p>
      <div className={s.moves}>{found.length > 1 && next.map((c) => <button key={c} type="button" className="btn btn-solid" onClick={() => setTyped(typed + c)}>{c}</button>)}{n > 0 && <button type="button" className="btn" onClick={() => setTyped("")}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A shelf with room for a few books: find one, and know which one leaves. With an order, with a list, or with both. */
export function Shelfful({ books, room, most, locale }: { books: string[]; room: number; most: number; locale: Locale }) {
  const t = T[locale].shelfful, ways: Pile[] = ["pile", "list", "both"];
  const [how, setHow] = useState<Pile>("pile"), [asks, setAsks] = useState<number[]>([]);
  const r = shelfOf(asks, room, how), last = r.looks.at(-1) ?? 0, sum = r.looks.reduce((a, x) => a + x, 0), full = asks.length >= most;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((value, k) => ({ value, label: t.ways[k] }))} value={how} set={(v) => { setHow(v); setAsks([]); }} />
      <ol className={s.spines} aria-label={t.shelf}>{range(room).map((k) => <li key={k} data-empty={on(r.books[k] === undefined)} data-new={on(!k && asks.length)}>{r.books[k] === undefined ? "·" : books[r.books[k]]}</li>)}</ol>
      <Bars rows={[{ label: t.now, value: String(last), size: (last / (room + 1)) * 100, bad: last > 2 }, { label: t.sum(asks.length), value: String(sum), size: (sum / (most * room)) * 100, bad: sum > asks.length * 2 }]} />
      <p className={s.say} aria-live="polite">{!asks.length ? t.start(room) : <>{r.out === null ? null : <strong>{t.out(books[r.out])}</strong>} {how === "pile" ? t.pile : how === "list" ? (r.out === null ? t.known : t.oldest) : t.both}</>}</p>
      <div className={s.moves}>{books.map((b, k) => <button key={k} type="button" className="btn" disabled={full} onClick={() => setAsks([...asks, k])}>{t.take(b)}</button>)}{asks.length > 0 && <button type="button" className={full ? "btn btn-solid" : "btn"} onClick={() => setAsks([])}>{T[locale].again}</button>}</div>
    </div>
  );
}
