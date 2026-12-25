"use client";
// Things to try in the lessons that design a product: a cloakroom, news on paper, a group chat, a phone at eleven at night, finishing somebody's
// sentence, a film on a train, three taxis and a river, a tourist office and a sentence written by two people. The data are toys; the arithmetic
// is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bothWrote, carried, cloakroom, drive, finish, lists, onTrain, rings, rung, saidIn, type Note, type Texted } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), num = (x: number) => x.toLocaleString("en-US"), on = (x: unknown) => (x ? "" : undefined), flip = (v: number[], k: number) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]);

/** A cloakroom with two people at the counter. Where does each coat's number come from? */
export function Coats({ luck, seconds, locale }: { luck: number[]; seconds: [number, number, number]; locale: Locale }) {
  const t = T[locale].coats, ways = ["luck", "one", "books"] as const, max = luck.length;
  const [how, setHow] = useState<(typeof ways)[number]>("luck"), [n, setN] = useState(0);
  const { numbers, clash } = cloakroom(how, n, luck), twin = clash < 0 ? -1 : numbers.indexOf(numbers[clash]), wait = seconds[ways.indexOf(how)], end = n === max;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <ul className={s.deck} aria-label={t.rail(n)}>{range(max).map((k) => <li key={k} data-free={on(k >= n)} data-twin={on(clash >= 0 && (k === clash || k === twin))}><i aria-hidden>🧥</i>{k < n ? numbers[k] : "·"}</li>)}</ul>
      <Bars rows={[{ label: t.wait, value: t.secs(wait), size: (wait / Math.max(...seconds)) * 100, bad: wait > seconds[0] }, { label: t.twins, value: clash < 0 ? "0" : "2", size: clash < 0 ? 0 : 100, bad: clash >= 0 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : clash >= 0 ? <><strong>{t.clash(numbers[clash])}</strong> {t.party}</> : how === "luck" ? t.lucky : how === "one" ? t.queue : end ? <><strong>{t.good}</strong> {t.why}</> : t.blocks}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setN(max)}>{t.all}</button></>}</div>
    </div>
  );
}

/** News on paper: a copy for each follower, one on a board in the square, or a bit of each. */
export function Postcards({ friends, fans, follows, locale }: { friends: number; fans: number; follows: { friends: number; stars: number }; locale: Locale }) {
  const t = T[locale].postcards, ways = ["push", "pull", "mix"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("push"), [star, setStar] = useState(0);
  const r = carried(how, star ? fans : friends, !!star, follows), far = follows.friends + follows.stars;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <Choice q={t.who} options={[{ value: 0, label: t.friend(friends) }, { value: 1, label: t.star(num(fans)) }]} value={star} set={setStar} />
      <Bars rows={[{ label: t.copies, value: num(r.copies), size: r.copies === fans ? 100 : r.copies === friends ? 6 : 2, bad: r.copies === fans }, { label: t.stops, value: String(r.stops), size: (r.stops / far) * 100, bad: r.stops === far }]} />
      <p className={s.say} aria-live="polite">{how === "push" ? (star ? <><strong>{t.heavy}</strong> {t.late}</> : t.easy) : how === "pull" ? <><strong>{t.walk(far)}</strong> {t.often}</> : star ? <><strong>{t.good}</strong> {t.why}</> : t.small}</p>
    </div>
  );
}

/** A group chat on three phones. What order does each one see, and what does the answer seem to be about? */
export function Replies({ people, clocks, msgs, locale }: { people: string[]; clocks: number[]; msgs: (Texted & { text: string })[]; locale: Locale }) {
  const t = T[locale].replies, ways = ["clock", "arrival", "number"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("clock"), [me, setMe] = useState(0);
  const order = saidIn(msgs, clocks, how, me), right = order.every((k, i) => k === i), all = people.map((_, p) => saidIn(msgs, clocks, how, p).join()), same = all.every((x) => x === all[0]), yes = order.indexOf(msgs.length - 1), asked = order[yes - 1] === msgs.length - 2, odd = right ? -1 : asked ? order.at(-1)! : msgs.length - 1;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <Choice q={t.phone} options={people.map((label, value) => ({ value, label }))} value={me} set={setMe} />
      <ol className={s.talk} aria-label={t.seen(people[me])}>{order.map((k) => <li key={k} data-who={msgs[k].who === me ? "2" : "0"} data-odd={on(k === odd)}><b>{how === "number" ? `${k + 1} · ` : ""}{people[msgs[k].who]}</b>{msgs[k].text}</li>)}</ol>
      <Bars rows={[{ label: t.alike, value: same ? t.yes : t.no, size: same ? 100 : 34, bad: !same }]} />
      <p className={s.say} aria-live="polite">{how === "number" ? <><strong>{t.good}</strong> {t.why}</> : right ? t.fine : <><strong>{asked ? t.late(msgs[odd].text) : t.wrong(msgs[order[yes - 1]].text)}</strong> {how === "clock" ? t.slow : t.each}</>}</p>
    </div>
  );
}

/** Ten past eleven at night and everything arrives at once. Which ones ring, and which one is first? */
export function Doorbell({ notes, locale }: { notes: (Note & { icon: string; text: string })[]; locale: Locale }) {
  const t = T[locale].doorbell, names = ["first", "once", "quiet"] as const;
  const [rules, setRules] = useState<number[]>([]);
  const order = rings(notes, { first: rules.includes(0), once: rules.includes(1), quiet: rules.includes(2) }), code = order.findIndex((k) => notes[k].kind === "code") + 1, off = range(notes.length).filter((k) => !order.includes(k)), done = rules.length === names.length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{names.map((x, k) => <button key={x} type="button" className={rules.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={rules.includes(k)} onClick={() => setRules(flip(rules, k))}>{t[x]}</button>)}</div></div>
      <ol className={s.pings} aria-label={t.tonight}>{order.map((k, i) => <li key={k} data-hot={on(notes[k].kind === "code" || notes[k].kind === "alarm")}><b>{i + 1}</b><i aria-hidden>{notes[k].icon}</i><span>{notes[k].text}</span></li>)}{off.map((k) => <li key={k} data-off=""><b>·</b><i aria-hidden>{notes[k].icon}</i><span>{notes[k].twin ? t.dropped : t.morning}</span></li>)}</ol>
      <Bars rows={[{ label: t.count, value: String(order.length), size: (order.length / notes.length) * 100, bad: order.length === notes.length }, { label: t.code, value: t.place(code), size: (code / notes.length) * 100, bad: code > 1 }]} />
      <p className={s.say} aria-live="polite">{!rules.length ? t.start(code) : done ? <><strong>{t.good}</strong> {t.why}</> : code > 1 ? t.waits : !rules.includes(1) ? t.twice : t.sales}</p>
    </div>
  );
}

/** Somebody starts saying what they want, and you finish their sentence. Do you count the tickets each time, or is there a card ready? */
export function Begins({ orders, spell, locale }: { orders: { word: string; n: number }[]; spell: string; locale: Locale }) {
  const t = T[locale].begins;
  const [ready, setReady] = useState(0), [n, setN] = useState(0);
  const said = spell.slice(0, n), r = finish(orders, said, !!ready), most = finish(orders, spell[0], false).read, end = n === spell.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.count }, { value: 1, label: t.card }]} value={ready} set={setReady} />
      <blockquote className={s.quote}><b>{t.they}</b>{n ? t.say(said) : "…"}</blockquote>
      {n > 0 && <><p className={s.name}>{t.offer}</p><ol className={s.names}>{r.top.map((x) => <li key={x}>{x}</li>)}</ol></>}
      <Bars rows={[{ label: ready ? t.cards : t.tickets, value: num(r.read), size: ready ? (n ? 2 : 0) : (r.read / most) * 100, bad: !ready && n === 1 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : ready ? <><strong>{t.good}</strong> {t.why}</> : n === 1 ? t.worst(num(r.read)) : t.less}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.letter}</button>}</div>
    </div>
  );
}

/** A film on a train, in pieces. You choose how good each one looks, and you only know the signal you've already had. */
export function Film({ signal, sizes, secs, locale }: { signal: number[]; sizes: number[]; secs: number; locale: Locale }) {
  const t = T[locale].film;
  const [picks, setPicks] = useState<number[]>([]), [auto, setAuto] = useState(false);
  const run = onTrain(signal, picks, secs), n = picks.length, end = n === signal.length, stopped = Math.round(run.reduce((a, x) => a + x.stop, 0)), stops = run.filter((x) => x.stop > 0.05).length, last = run.at(-1), look = n ? Math.round((picks.reduce((a, b) => a + b, 0) / (n * sizes.at(-1)!)) * 100) : 0;
  const machine = () => { const v: number[] = []; for (const k of range(signal.length)) v.push(rung(sizes, k ? signal[k - 1] : signal[0], onTrain(signal, v, secs).at(-1)?.stored ?? 0, secs)); setPicks(v); setAuto(true); };
  return (
    <div className={s.box}>
      <ol className={s.reel} aria-label={t.pieces(n, signal.length)}>{signal.map((x, k) => <li key={k} data-stop={on(run[k]?.stop > 0.05)}><span style={{ height: k < n ? `${(picks[k] / sizes.at(-1)!) * 100}%` : 0 }} /><b>{run[k]?.stop > 0.05 ? "⏸" : ""}</b><em>{k < n ? x : "?"}</em></li>)}</ol>
      <p className={s.name}>{t.under}</p>
      <Bars rows={[{ label: t.stored, value: t.secs(Math.round(last?.stored ?? 0)), size: Math.min(100, ((last?.stored ?? 0) / (secs * 3)) * 100), bad: !!last && last.stored <= secs && last.stop > 0 }, { label: t.stopped, value: t.secs(stopped), size: Math.min(100, stopped * 2), bad: stopped > 0 }, { label: t.look, value: `${look}%`, size: look }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : end ? (auto ? <><strong>{t.good}</strong> {t.why}</> : stops ? <><strong>{t.froze(stops, stopped)}</strong> {t.over}</> : look < 40 ? t.blurry : <><strong>{t.well}</strong> {t.how}</>) : last!.stop > 0.05 ? t.wait : signal[n - 1] <= 2 ? t.tunnel : t.fine}</p>
      {!end && <p className={s.name}>{t.q(n + 1)}</p>}
      <div className={s.moves}>{end ? <><button type="button" className="btn" onClick={() => { setPicks([]); setAuto(false); }}>{T[locale].again}</button>{!auto && <button type="button" className="btn btn-solid" onClick={machine}>{t.auto}</button>}</> : <>{sizes.map((x, k) => <button key={x} type="button" className="btn" onClick={() => setPicks([...picks, x])}>{t.sizes[k]}</button>)}</>}</div>
      {!end && n === 0 && <div className={s.moves}><button type="button" className="btn" onClick={machine}>{t.auto}</button></div>}
    </div>
  );
}

/** Three taxis and a river with one bridge. The closest on the map isn't the one that gets there first. */
export function Taxis({ rows, you, cars, locale }: { rows: string[]; you: number; cars: { name: string; at: number }[]; locale: Locale }) {
  const t = T[locale].taxis, wide = rows[0].length, cells = rows.join("");
  const [k, setK] = useState<number | null>(null);
  const flat = (at: number) => Math.hypot((at % wide) - (you % wide), Math.floor(at / wide) - Math.floor(you / wide)), roads = cars.map((c) => drive(rows, c.at, you)), mins = roads.map((r) => r.length - 1), most = Math.max(...mins), path = k === null ? [] : roads[k], first = k !== null && mins[k] === Math.min(...mins), near = k !== null && flat(cars[k].at) === Math.min(...cars.map((c) => flat(c.at)));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={cars.map((c, value) => ({ value, label: c.name }))} value={k ?? -1} set={setK} />
      <div className={s.city} style={{ gridTemplateColumns: `repeat(${wide}, minmax(0, 44px))` }} role="img" aria-label={t.drawn}>{[...cells].map((c, i) => { const car = cars.findIndex((x) => x.at === i); return <i key={i} data-water={on(c === "~")} data-path={on(path.includes(i))} data-you={on(i === you)}>{c === "~" ? "🌊" : i === you ? "🙋" : car >= 0 ? <><span>🚕</span><b>{cars[car].name[0]}</b></> : ""}</i>; })}</div>
      {k !== null && <Bars rows={[{ label: t.line, value: t.blocks(Math.round(flat(cars[k].at) * 10) / 10), size: (flat(cars[k].at) / most) * 100 }, { label: t.road, value: t.mins(mins[k]), size: (mins[k] / most) * 100, bad: near && !first }]} />}
      <p className={s.say} aria-live="polite">{k === null ? t.start : first ? <><strong>{t.good(cars[k].name, mins[k])}</strong> {t.why}</> : near ? <><strong>{t.river(cars[k].name)}</strong> {t.round(mins[k])}</> : t.other(cars[k].name, mins[k])}</p>
    </div>
  );
}

/** Tourists ask what cafés there are nearby. One list for each exact spot, for each block, or for the whole city? */
export function Tourists({ people, wide, tall, block, cafes, locale }: { people: [number, number][]; wide: number; tall: number; block: number; cafes: [number, number, number]; locale: Locale }) {
  const t = T[locale].tourists, sides = [0, block, 100];
  const [how, setHow] = useState(0), [n, setN] = useState(0);
  const { made, keys } = lists(people.slice(0, n), sides[how]), wrote = made.filter(Boolean).length, end = n === people.length, u = 100 / wide, mine = new Set(keys);
  const lit = how === 1 ? range(wide / block).flatMap((x) => range(tall / block).map((y) => [x, y])).filter(([x, y]) => mine.has(`${x},${y}`)) : [];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={sides.map((_, value) => ({ value, label: t.ways[value] }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <svg className={s.town} viewBox={`0 0 100 ${tall * u}`} role="img" aria-label={t.drawn(n, wrote)}>
        {how === 2 && n > 0 && <rect width="100" height={tall * u} />}
        {lit.map(([x, y]) => <rect key={`${x},${y}`} x={x * block * u} y={y * block * u} width={block * u} height={block * u} />)}
        {range(wide / block + 1).map((k) => <path key={`v${k}`} d={`M${k * block * u} 0V${tall * u}`} />)}{range(tall / block + 1).map((k) => <path key={`h${k}`} d={`M0 ${k * block * u}H100`} />)}
        {people.slice(0, n).map(([x, y], k) => <circle key={k} cx={(x + 0.5) * u} cy={(y + 0.5) * u} r="2.4" data-found={on(made[k])} data-on={on(!made[k])} />)}
      </svg>
      <ul className={s.key} aria-hidden="true"><li><i data-now="" />{t.fresh}</li><li><i data-was="" data-full="" />{t.reused}</li></ul>
      <Bars rows={[{ label: t.wrote, value: t.of(wrote, n), size: (wrote / people.length) * 100, bad: how === 0 && n > 2 }, { label: t.look, value: num(cafes[how]), size: (cafes[how] / cafes[2]) * 100, bad: how === 2 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : !end ? (made[n - 1] ? t.new : t.ready) : how === 0 ? <><strong>{t.none}</strong> {t.steps}</> : how === 1 ? <><strong>{t.good(people.length, wrote)}</strong> {t.why}</> : t.long(num(cafes[2]))}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setN(people.length)}>{t.all}</button></>}</div>
    </div>
  );
}

/** One sentence, two phones: Leo erases a word while Ana adds another. What does each of them end up reading? */
export function Sheet({ text, gone, more, spot, locale }: { text: string; gone: string; more: string; spot: string; locale: Locale }) {
  const t = T[locale].sheet, ways = ["last", "asis", "shift"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("last"), [n, setN] = useState(0);
  const [ana, leo] = n === 0 ? [text, text] : n === 1 ? [text.replace(spot, more + spot), text.replace(gone, "")] : bothWrote(text, gone, more, spot, how), at = text.indexOf(spot);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <blockquote className={s.quote} data-plain={on(n < 2)}><b>{t.ana}</b>{ana}</blockquote>
      <blockquote className={s.quote} data-plain={on(n < 2)}><b>{t.leo}</b>{leo}</blockquote>
      <p className={s.say} aria-live="polite">{!n ? t.start : n === 1 ? t.both(more.trim(), at, gone.trim()) : how === "last" ? <><strong>{t.lost(more.trim())}</strong> {t.over}</> : how === "asis" ? <><strong>{t.broken}</strong> {t.moved(at, gone.length)}</> : <><strong>{t.good}</strong> {t.why(at, gone.length, at - gone.length)}</>}</p>
      <div className={s.moves}>{n === 2 ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{n ? t.send : t.write}</button>}</div>
    </div>
  );
}
