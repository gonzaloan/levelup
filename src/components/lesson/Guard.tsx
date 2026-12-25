"use client";
// Things to try in the lessons about keeping AI safe and fair: a building with counters, a house you try to break into, jars with no label,
// a waiter who learns from tips, an automatic door, one tool with four uses, an inspector, a child with a crayon and four signs. The data are
// toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { building, crayon, entrance, house, jars, seal } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), on = (x: unknown) => (x ? "" : undefined), brief = (x: string) => `${x.split(" ").slice(0, 6).join(" ")}…`, flip = (v: number[], k: number) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]);

/** Six visits to a building. At which counters do they check which flat you live in? */
export function Building({ doors, visits, locale }: { doors: string[]; visits: { label: string; door: number; own: boolean }[]; locale: Locale }) {
  const t = T[locale].building;
  const [checked, setChecked] = useState<number[]>([]);
  const r = building(visits, doors.map((_, k) => checked.includes(k))), leaks = r.filter((x) => x === "leak").length, most = visits.filter((x) => !x.own).length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{doors.map((x, k) => <button key={x} type="button" className={checked.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={checked.includes(k)} onClick={() => setChecked(flip(checked, k))}>{x}</button>)}</div></div>
      <ul className={s.errand} aria-label={t.visits}>{visits.map((v, k) => <li key={k} data-odd={on(!v.own)} data-got={r[k] === "stopped" ? "no" : "yes"}><span>{v.label}</span> <b>{doors[v.door]}</b> <em>{t[r[k]]}</em></li>)}</ul>
      <Bars rows={[{ label: t.leaks, value: String(leaks), size: (leaks / most) * 100, bad: leaks > 0 }]} />
      <p className={s.say} aria-live="polite">{!leaks ? <><strong>{t.safe}</strong> {t.all}</> : !checked.length ? t.start : t.left(leaks)}</p>
    </div>
  );
}

/** You try to get into your own house, mend what you find, paint it, and try again. */
export function House({ spots, locale }: { spots: { label: string; open: boolean; again?: boolean }[]; locale: Locale }) {
  const t = T[locale].house;
  const [tried, setTried] = useState<number[]>([]), [mended, setMended] = useState<number[]>([]), [stage, setStage] = useState<0 | 1 | 2>(0);
  const open = house(spots, mended, stage === 2), found = tried.filter((k) => open[k]), all = tried.length === spots.length, last = tried.at(-1), missed = stage === 1 ? spots.filter((x, k) => x.open && !mended.includes(k)).length : 0;
  const mend = () => { setMended([...mended, ...found]); setTried([]); setStage(1); }, paint = () => { setTried([]); setStage(2); }, clear = () => { setTried([]); setMended([]); setStage(0); };
  return (
    <div className={s.box}>
      <p className={s.name}>{stage === 1 ? t.fixed : t.q}</p>
      <div className={s.options}>{spots.map((x, k) => <button key={x.label} type="button" className="btn" data-hole={on(tried.includes(k) && open[k])} data-firm={on(tried.includes(k) && !open[k])} disabled={stage === 1 || tried.includes(k)} onClick={() => setTried([...tried, k])}>{x.label}{tried.includes(k) && <small> {open[k] ? t.in : t.shut}</small>}</button>)}</div>
      <Bars rows={[{ label: t.tried, value: t.of(tried.length, spots.length), size: (tried.length / spots.length) * 100 }, { label: t.holes, value: String(found.length), size: (found.length / spots.length) * 100, bad: found.length > 0 }]} />
      <p className={s.say} aria-live="polite">{stage === 1 ? (missed ? t.missed(missed) : t.good) : stage === 2 && found.some((k) => spots[k].again) ? <><strong>{t.back}</strong> {t.why}</> : all ? t.ready(found.length) : last === undefined ? (stage ? t.again : t.start) : open[last] ? t.way : t.no}</p>
      <div className={s.moves}>{stage === 0 && found.length > 0 && <button type="button" className="btn btn-solid" onClick={mend}>{t.mend}</button>}{stage === 1 && <button type="button" className="btn btn-solid" onClick={paint}>{t.paint}</button>}{(stage === 2 || stage === 1) && <button type="button" className="btn" onClick={clear}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** Eight dishes made with jars, and a call: one lot is bad. Which ones do you throw away? */
export function Jars({ dishes, bad, locale }: { dishes: { label: string; lot: string }[]; bad: string; locale: Locale }) {
  const t = T[locale].jars;
  const [notes, setNotes] = useState(0), [out, setOut] = useState<number[]>([]), [open, setOpen] = useState(false);
  const r = jars(dishes, bad, out);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={notes} set={(v) => { setNotes(v); setOut([]); setOpen(false); }} />
      <p className={s.quote}>{t.call(bad)}</p>
      <p className={s.name}>{t.throw}</p>
      <div className={s.options}>{dishes.map((d, k) => <button key={d.label} type="button" className={out.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={out.includes(k)} data-hole={on(open && d.lot === bad && !out.includes(k))} data-firm={on(open && d.lot === bad && out.includes(k))} disabled={open} onClick={() => setOut(flip(out, k))}>{d.label}<small> {notes || open ? t.lot(d.lot) : "?"}</small></button>)}</div>
      {open && <Bars rows={[{ label: t.ill, value: String(r.ill), size: (r.ill / dishes.length) * 100, bad: r.ill > 0 }, { label: t.wasted, value: String(r.wasted), size: (r.wasted / dishes.length) * 100, bad: r.wasted > 0 }]} />}
      <p className={s.say} aria-live="polite">{!open ? (notes ? t.know : t.guess) : <><strong>{r.ill ? t.sick(r.ill) : t.nobody}</strong> {r.ill ? t.why : r.wasted ? t.dear(r.wasted) : t.exact}</>}</p>
      <div className={s.moves}>{open ? <button type="button" className="btn" onClick={() => { setOut([]); setOpen(false); }}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setOpen(true)}>{t.open}</button>}</div>
    </div>
  );
}

/** A waiter learns from what you reward. Then a question comes that nobody has rewarded. */
export function Thumbs({ cases, fresh, locale }: { cases: { q: string; honest: string; nice: string }[]; fresh: { q: string; honest: string; nice: string }; locale: Locale }) {
  const t = T[locale].thumbs;
  const [who, setWho] = useState<"you" | "guests" | "rule">("you"), [picks, setPicks] = useState<boolean[]>([]);
  const got = who === "you" ? picks : cases.map(() => who === "rule"), n = got.length, end = n === cases.length, truth = got.filter(Boolean).length, honest = truth * 2 > cases.length, now = cases[n];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["you", "guests", "rule"] as const).map((x) => ({ value: x, label: t[x] }))} value={who} set={(v) => { setWho(v); setPicks([]); }} />
      {!end ? <><p className={s.quote}>{now.q}</p><p className={s.name}>{t.reward}</p><div className={s.options}>{(n % 2 ? [true, false] : [false, true]).map((x) => <button key={String(x)} type="button" className="btn" onClick={() => setPicks([...picks, x])}>{x ? now.honest : now.nice}</button>)}</div></>
        : <><Bars rows={[{ label: t.truth, value: t.of(truth, n), size: (truth / n) * 100 }, { label: t.please, value: t.of(n - truth, n), size: ((n - truth) / n) * 100, bad: !honest }]} /><blockquote className={s.quote}><b>{t.fresh}</b>{fresh.q}</blockquote><blockquote className={s.quote} data-plain=""><b>{t.waiter}</b>{honest ? fresh.honest : fresh.nice}</blockquote></>}
      <p className={s.say} aria-live="polite">{!end ? (n ? t.more(cases.length - n) : t.start) : honest ? (who === "rule" ? t.written : t.good) : who === "guests" ? t.tips : t.bad}</p>
      {end && who === "you" && <div className={s.moves}><button type="button" className="btn" onClick={() => setPicks([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** An automatic door: where do you put the sensor, and do you look at the total or at each group? */
export function Entrance({ groups, heights, cats, locale }: { groups: { label: string; people: number; seen: number[] }[]; heights: number[]; cats: number[]; locale: Locale }) {
  const t = T[locale].entrance;
  const [look, setLook] = useState<"all" | "each">("all"), [at, setAt] = useState(0);
  const r = entrance(groups, at), low = r.next.filter((x) => x < 0.8).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={heights.map((h, k) => ({ value: k, label: `${h} cm` }))} value={at} set={setAt} />
      <Choice q={t.look} options={[{ value: "all" as const, label: t.all }, { value: "each" as const, label: t.each }]} value={look} set={setLook} />
      <Bars rows={[...(look === "all" ? [{ label: t.everybody, value: `${Math.round(r.all * 100)}%`, size: r.all * 100 }] : groups.map((g, k) => ({ label: g.label, value: t.of(g.seen[at], g.people), size: r.each[k] * 100, bad: r.next[k] < 0.8 }))), { label: t.cats, value: String(cats[at]), size: (cats[at] / Math.max(...cats)) * 100, bad: cats[at] === Math.max(...cats) }]} />
      <p className={s.say} aria-live="polite">{look === "all" ? (at === 0 ? t.fine(Math.round(r.all * 100)) : at === 1 ? t.better(Math.round(r.all * 100)) : t.top) : low ? t.fails(groups.filter((_, k) => r.next[k] < 0.8).map((g) => g.label.toLowerCase())) : at === groups.length - 1 ? t.every : t.almost}</p>
    </div>
  );
}

/** The same tool for four different things: what does the law ask of you? */
export function Uses({ tools, uses, locale }: { tools: string[]; uses: { label: string; tier: number; duty: string }[]; locale: Locale }) {
  const t = T[locale].uses;
  const [tool, setTool] = useState(0), [use, setUse] = useState(0), [swapped, setSwapped] = useState(false);
  const u = uses[use];
  return (
    <div className={s.box}>
      <Choice q={t.tool} options={tools.map((x, k) => ({ value: k, label: x }))} value={tool} set={(v) => { setSwapped(v !== tool); setTool(v); }} />
      <Choice q={t.use} options={uses.map((x, k) => ({ value: k, label: x.label }))} value={use} set={(v) => { setSwapped(false); setUse(v); }} />
      <ol className={s.tiers} aria-label={t.steps}>{range(4).map((k) => <li key={k} data-on={on(k === u.tier)} data-bad={on(k === 3)}>{t.tiers[k]}</li>)}</ol>
      <p className={s.say} aria-live="polite">{swapped ? <strong>{t.same}</strong> : u.duty}</p>
    </div>
  );
}

/** An inspector asks five things. What can you show, depending on how you take notes? */
export function Inspector({ asks, habits, locale }: { asks: string[]; habits: { label: string; minutes: number; shows: string[] }[]; locale: Locale }) {
  const t = T[locale].inspector;
  const [how, setHow] = useState(0), [n, setN] = useState(0);
  const h = habits[how], proof = h.shows.slice(0, n).filter(Boolean).length, end = n === asks.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={habits.map((x, k) => ({ value: k, label: x.label }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <ul className={s.errand} aria-label={t.asks}>{asks.map((x, k) => <li key={x} data-got={k < n ? (h.shows[k] ? "yes" : "miss") : undefined}><span>{x}</span>{k < n && <em>{h.shows[k] || t.nothing}</em>}</li>)}</ul>
      <Bars rows={[{ label: t.proof, value: t.of(proof, n), size: n ? (proof / n) * 100 : 0 }, { label: t.minutes, value: `${h.minutes} min`, size: (h.minutes / Math.max(...habits.map((x) => x.minutes))) * 100 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : !end ? (h.shows[n - 1] ? t.good : t.bad) : <><strong>{t.end(proof, asks.length)}</strong> {[t.memory, t.notebook, t.alone][how]}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{n ? t.next : t.first}</button>}</div>
    </div>
  );
}

/** A child with a crayon in a flat seen from above. Where do you let them paint, and what's within reach? */
export function Crayon({ wide, tall, room, door, from, steps, things, locale }: { wide: number; tall: number; room: number[]; door: [number, number]; from: number; steps: number; things: { icon: string; label: string; at: number }[]; locale: Locale }) {
  const t = T[locale].crayon;
  const [how, setHow] = useState<"anywhere" | "open" | "closed">("anywhere"), [clear, setClear] = useState(0), [n, setN] = useState(0);
  const path = crayon(wide, tall, room, from, steps, how, door), done = new Set(path.slice(0, n + 1)), left = things.filter((x) => !(clear && room.includes(x.at))), lost = n ? left.filter((x) => done.has(x.at)) : [], outside = n ? [...done].filter((c) => !room.includes(c)).length : 0, end = n >= steps, reset = () => setN(0);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["anywhere", "open", "closed"] as const).map((x) => ({ value: x, label: t[x] }))} value={how} set={(v) => { setHow(v); reset(); }} />
      <Choice q={t.before} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={clear} set={(v) => { setClear(v); reset(); }} />
      <div className={s.flat} style={{ gridTemplateColumns: `repeat(${wide}, minmax(0, 1fr))` }} role="img" aria-label={t.drawn(done.size - (n ? 0 : 1), wide * tall)}>{range(wide * tall).map((c) => { const x = left.find((y) => y.at === c), inside = room.includes(c), wall = (d: number) => how !== "anywhere" && inside && !room.includes(c + d) && !(how === "open" && door.includes(c) && door.includes(c + d)); return <i key={c} data-in={on(inside)} data-paint={on(n && done.has(c))} data-right={on((c + 1) % wide && wall(1))} data-under={on(c + wide < wide * tall && wall(wide))}>{x?.icon}</i>; })}</div>
      <Bars rows={[{ label: t.outside, value: String(outside), size: (outside / (wide * tall - room.length)) * 100, bad: outside > 0 }, { label: t.lost, value: lost.length ? lost.map((x) => x.label).join(", ") : t.none, size: (lost.length / things.length) * 100, bad: lost.length > 0 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : !end ? t.going : how === "anywhere" ? t.all : how === "open" ? t.leak : lost.length ? t.inside : <><strong>{t.good}</strong> {t.why}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={reset}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(Math.min(steps, n + (n ? steps : 6)))}>{n ? t.jump : t.go}</button>}</div>
    </div>
  );
}

/** Four helpers with a sign each. You read them on Monday; on Thursday one has changed. */
export function Spot({ signs, locale }: { signs: { who: string; text: string; later?: string }[]; locale: Locale }) {
  const t = T[locale].spot;
  const [day, setDay] = useState(0), [marks, setMarks] = useState(0), [pick, setPick] = useState<number | null>(null);
  const odd = signs.findIndex((x) => x.later), now = (k: number) => (day && signs[k].later) || signs[k].text, right = pick === odd;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={marks} set={(v) => { setMarks(v); setPick(null); }} />
      <p className={s.name}>{day ? t.thursday : t.monday}</p>
      <ul className={s.boards}>{signs.map((x, k) => <li key={x.who} data-bad={on(pick !== null && k === odd)}><b>{x.who}</b><span>{pick !== null && k === odd ? now(k) : brief(now(k))}</span>{!!marks && <em data-off={on(day && seal(now(k)) !== seal(x.text))}>{day ? `${seal(x.text)} → ${seal(now(k))}` : seal(x.text)}</em>}{!!day && pick === null && <button type="button" className="btn" onClick={() => setPick(k)}>{t.this}</button>}</li>)}</ul>
      <p className={s.say} aria-live="polite">{!day ? (marks ? t.photo : t.read) : pick === null ? (marks ? t.look : t.which) : <><strong>{right ? t.right : t.wrong(signs[odd].who)}</strong> {marks ? t.seal : t.luck}</>}</p>
      <div className={s.moves}>{!day ? <button type="button" className="btn btn-solid" onClick={() => setDay(1)}>{t.pass}</button> : pick !== null && <button type="button" className="btn" onClick={() => { setDay(0); setPick(null); }}>{T[locale].again}</button>}</div>
    </div>
  );
}
