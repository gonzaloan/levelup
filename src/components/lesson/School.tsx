"use client";
// Things to try in the lessons about teaching a model: a trivia team, a repair shop, a cook and a critic, letters in pairs, eight tries at an
// exercise, a box of cards, ten days at the piano, a trip abroad, flashcards for a shop and a puzzle too big for a table. The data are toys; the
// arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { abroad, attempts, drafted, piano, repairs, salty, tables, tidied, trivia, type Card } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), num = (x: number) => x.toLocaleString("en-US"), on = (x: unknown) => (x ? "" : undefined), flip = (v: number[], k: number) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]);

/** The same money for books: many friends who read little, or few who read a lot. And then every friend has dinner every night you play. */
export function Trivia({ friends, readings, nights, dinner, locale }: { friends: number[]; readings: number; nights: number[]; dinner: number; locale: Locale }) {
  const t = T[locale].trivia;
  const [f, setF] = useState(friends[0]), [n, setN] = useState(nights[0]);
  const r = trivia(f, readings, n, dinner), all = friends.map((x) => trivia(x, readings, n, dinner)), most = Math.max(...all.map((x) => x.total)), best = Math.min(...all.map((x) => x.misses)), cheap = r.total === Math.min(...all.map((x) => x.total)), last = n === nights.at(-1);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={friends.map((x) => ({ value: x, label: t.team(x, trivia(x, readings, 1, dinner).books) }))} value={f} set={setF} />
      <Choice q={t.nights} options={nights.map((x) => ({ value: x, label: String(x) }))} value={n} set={setN} />
      <Bars rows={[{ label: t.misses, value: String(r.misses), size: r.misses, bad: r.misses > best + 1 }, { label: t.books, value: `$${num(readings)}`, size: (readings / most) * 100 }, { label: t.dinners, value: `$${num(r.dinners)}`, size: (r.dinners / most) * 100, bad: r.dinners === Math.max(...all.map((x) => x.dinners)) && last }]} />
      <p className={s.say} aria-live="polite">{last ? (cheap ? <><strong>{t.few}</strong> {t.why}</> : t.dear(r.total)) : r.misses === best ? <><strong>{t.best}</strong> {t.more}</> : f === friends[0] ? t.many : t.little}</p>
    </div>
  );
}

/** A repair shop with eight experts. Each thing goes to two of them; the rent is for all eight. */
export function Repairs({ experts, things, minutes, locale }: { experts: string[]; things: number[]; minutes: number; locale: Locale }) {
  const t = T[locale].repairs;
  const [n, setN] = useState(things[0]), [shared, setShared] = useState(0);
  const load = repairs(n, experts.length, !!shared), top = Math.max(...load), busy = load.filter(Boolean).length, use = Math.round((load.reduce((a, b) => a + b, 0) / (experts.length * top)) * 100), full = n === things.at(-1);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={things.map((x) => ({ value: x, label: String(x) }))} value={n} set={setN} />
      <Choice q={t.who} options={[{ value: 0, label: t.same }, { value: 1, label: t.share }]} value={shared} set={setShared} />
      <ul className={s.benches} aria-label={t.desks}>{experts.map((x, k) => <li key={x} data-idle={on(!load[k])}><b>{x}</b><span>{load[k] ? t.load(load[k]) : t.idle}</span></li>)}</ul>
      <Bars rows={[{ label: t.time, value: `${num(top * minutes)} min`, size: (top / things.at(-1)!) * 100, bad: full && !shared }, { label: t.rent, value: t.of(experts.length, experts.length), size: 100 }, { label: t.used, value: `${use}%`, size: use }]} />
      <p className={s.say} aria-live="polite">{full ? (shared ? <><strong>{t.great}</strong> {t.why}</> : t.queue(experts.length - busy)) : n === things[0] ? t.one(experts.length - busy) : shared ? t.better : t.queue(experts.length - busy)}</p>
    </div>
  );
}

/** A cook who only wants the critic's mark. The critic learned what people like… more or less. */
export function Salt({ critic, diners, leash, locale }: { critic: number[]; diners: number[]; leash: number; locale: Locale }) {
  const t = T[locale].salt;
  const [held, setHeld] = useState(0), [n, setN] = useState(0);
  const max = critic.length - 1, at = salty(n, !!held, leash), end = n === max, top = Math.max(...diners);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.free }, { value: 1, label: t.near }]} value={held} set={(v) => { setHeld(v); setN(0); }} />
      <p className={s.pinches} role="img" aria-label={t.pinches(at)}>{range(max).map((k) => <i key={k} data-in={on(k < at)}>🧂</i>)}</p>
      <Bars rows={[{ label: t.critic, value: `${critic[at]}/10`, size: critic[at] * 10 }, { label: t.diners, value: `${diners[at]}/10`, size: diners[at] * 10, bad: diners[at] < diners[0] }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : end ? (held ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.ruined}</strong> {t.fooled}</>) : held && n > leash ? t.stop : diners[at] === top ? t.peak : diners[at] < diners[at - 1] ? t.worse : t.better}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.cook}</button>}</div>
    </div>
  );
}

/** You show pairs of letters: this one yes, this one no. The writer learns whatever the good ones had more of, meant or not. */
export function Drafts({ start, pairs, letters, locale }: { start: { warm: number; long: number }; pairs: { yes: string; no: string; warm: number; long: number }[]; letters: string[]; locale: Locale }) {
  const t = T[locale].drafts;
  const [shown, setShown] = useState<number[]>([]);
  const r = drafted(start, pairs, shown), warm = r.warm >= 2, long = r.long >= 2, now = letters[(warm ? 2 : 0) + (long ? 1 : 0)], pct = (x: number) => Math.min(100, Math.max(4, x * 20));
  return (
    <div className={s.box}>
      <p className={s.name}>{t.q}</p>
      <ul className={s.boards}>{pairs.map((p, k) => <li key={k} data-in={on(shown.includes(k))}><span><b>{t.yes}</b> {p.yes}</span><span><b>{t.no}</b> {p.no}</span><button type="button" className={shown.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={shown.includes(k)} onClick={() => setShown(flip(shown, k))}>{shown.includes(k) ? t.shown : t.show}</button></li>)}</ul>
      <blockquote className={s.quote}><b>{t.next}</b>{now}</blockquote>
      <Bars rows={[{ label: t.warm, value: warm ? t.a : t.little, size: pct(r.warm) }, { label: t.long, value: long ? t.a : t.little, size: pct(r.long), bad: long }]} />
      <p className={s.say} aria-live="polite">{!shown.length ? t.start : warm && !long ? <><strong>{t.good}</strong> {t.why}</> : warm ? t.wordy : long ? t.cold : t.brief}</p>
    </div>
  );
}

/** Eight tries at an exercise, checked against the answer key. Only an exercise that sometimes comes out teaches anything. */
export function Attempts({ levels, locale }: { levels: { label: string; comes: number[] }[]; locale: Locale }) {
  const t = T[locale].attempts;
  const [skill, setSkill] = useState(0), [rounds, setRounds] = useState(0), [last, setLast] = useState<{ level: number; right: number; learned: boolean } | null>(null);
  const top = levels[0].comes.length - 1, end = skill === top, go = (k: number) => { const r = attempts(levels[k].comes, skill); setLast({ level: k, right: r.right, learned: r.next > skill }); setSkill(r.next); setRounds(rounds + 1); }, clear = () => { setSkill(0); setRounds(0); setLast(null); };
  return (
    <div className={s.box}>
      <p className={s.name}>{end ? t.done : t.q}</p>
      <div className={s.options}>{levels.map((x, k) => <button key={x.label} type="button" className="btn" disabled={end} onClick={() => go(k)}>{x.label}</button>)}</div>
      {last && <p className={s.ticks} role="img" aria-label={t.came(last.right)}>{range(8).map((k) => <i key={k} data-in={on((k * 5) % 8 < last.right)}>{(k * 5) % 8 < last.right ? "✓" : "✕"}</i>)}</p>}
      <Bars rows={[{ label: t.skill, value: t.of(skill, top), size: (skill / top) * 100 }, { label: t.rounds, value: String(rounds), size: Math.min(100, rounds * 8) }]} />
      <p className={s.say} aria-live="polite">{!last ? t.start : end ? <><strong>{t.end(rounds)}</strong> {t.why}</> : last.learned ? t.learned : last.right === 8 ? t.easy : t.hard}</p>
      {last && <div className={s.moves}><button type="button" className="btn" onClick={clear}>{T[locale].again}</button></div>}
    </div>
  );
}

/** A box of cards to teach a child the animals: what do you take out before starting? */
export function Album({ cards, locale }: { cards: (Card & { icon: string; label: string })[]; locale: Locale }) {
  const t = T[locale].album, kinds = ["copy", "near", "bad", "exam"] as const;
  const [out, setOut] = useState<number[]>([]);
  const gone = out.map((k) => kinds[k]), r = tidied(cards, gone), lies = r.mark !== r.knows, all = out.length === kinds.length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{kinds.map((x, k) => <button key={x} type="button" className={out.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={out.includes(k)} onClick={() => setOut(flip(out, k))}>{t[x]}</button>)}</div></div>
      <ul className={s.deck} aria-label={t.cards(r.left.filter(Boolean).length)}>{cards.map((c, k) => <li key={k} data-off={on(!r.left[k])} data-blur={on(!c.icon)}><i aria-hidden>{c.icon || "▒"}</i>{c.label}</li>)}</ul>
      <Bars rows={[{ label: t.time, value: `${r.minutes} min`, size: (r.minutes / (cards.length * 2)) * 100 }, { label: t.mark, value: `${r.mark}/100`, size: r.mark, bad: lies }, { label: t.knows, value: `${r.knows}/100`, size: r.knows }]} />
      <p className={s.say} aria-live="polite">{!out.length ? t.start : all ? <><strong>{t.done}</strong> {t.why}</> : lies ? t.lies : gone.includes("bad") ? t.twice : t.harm}</p>
    </div>
  );
}

/** Ten days with a new piece at the piano. What happens to the ones you already knew? */
export function Piano({ days, locale }: { days: number; locale: Locale }) {
  const t = T[locale].piano;
  const [keep, setKeep] = useState(0), [gentle, setGentle] = useState(0), [look, setLook] = useState<"new" | "all">("new"), [n, setN] = useState(0);
  const r = piano(n, !!keep, !!gentle), end = n === days, clear = () => setN(0);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.only }, { value: 1, label: t.keep }]} value={keep} set={(v) => { setKeep(v); clear(); }} />
      <Choice q={t.pace} options={[{ value: 0, label: t.hard }, { value: 1, label: t.gentle }]} value={gentle} set={(v) => { setGentle(v); clear(); }} />
      <Choice q={t.look} options={[{ value: "new" as const, label: t.new }, { value: "all" as const, label: t.all }]} value={look} set={setLook} />
      <Bars rows={[{ label: t.fresh, value: r.fresh.toFixed(1), size: r.fresh * 10 }, ...(look === "all" ? [{ label: t.old, value: r.old.toFixed(1), size: r.old * 10, bad: r.old < 7 }] : [])]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : !end ? t.day(n, days) : look === "new" ? t.great : keep ? <><strong>{t.both}</strong> {gentle ? t.slow : t.price}</> : <><strong>{t.lost(r.old)}</strong> {gentle ? t.less : t.why}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={clear}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setN(days)}>{t.jump}</button></>}</div>
    </div>
  );
}

/** You're moving to another country for work. What do you take: a guide, a course in manners, a year living there? */
export function Abroad({ takes, tasks, locale }: { takes: { label: string; weeks: number }[]; tasks: { label: string; by: number[] }[]; locale: Locale }) {
  const t = T[locale].abroad;
  const [taken, setTaken] = useState<number[]>([]);
  const ok = abroad(tasks, taken), n = ok.filter(Boolean).length, weeks = taken.reduce((a, k) => a + takes[k].weeks, 0), most = takes.reduce((a, x) => a + x.weeks, 0), long = takes.findIndex((x) => x.weeks === Math.max(...takes.map((y) => y.weeks))), year = taken.includes(long);
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{takes.map((x, k) => <button key={x.label} type="button" className={taken.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={taken.includes(k)} onClick={() => setTaken(flip(taken, k))}>{x.label}</button>)}</div></div>
      <ul className={s.errand} aria-label={t.tasks}>{tasks.map((x, k) => <li key={x.label} data-got={taken.length ? (ok[k] ? "yes" : "miss") : undefined}><span>{x.label}</span>{taken.length > 0 && <em>{ok[k] ? t.can : t.cannot}</em>}</li>)}</ul>
      <Bars rows={[{ label: t.done, value: t.of(n, tasks.length), size: (n / tasks.length) * 100 }, { label: t.time, value: t.weeks(weeks), size: (weeks / most) * 100, bad: year }]} />
      <p className={s.say} aria-live="polite">{!taken.length ? t.start : year ? (taken.length === 1 ? t.year : n === tasks.length ? <><strong>{t.every}</strong> {t.move}</> : t.some) : taken.length === 2 ? <><strong>{t.cheap}</strong> {t.why}</> : t.some}</p>
    </div>
  );
}

/** Teaching somebody new which shelf each request goes to. On each card: this shelf yes, that shelf no. Which "no" do you choose? */
export function Flashcards({ shelves, asks, ways, locale }: { shelves: string[]; asks: { label: string; right: number; goes: number[] }[]; ways: string[]; locale: Locale }) {
  const t = T[locale].flashcards;
  const [way, setWay] = useState(0);
  const good = (w: number) => asks.filter((a) => a.goes[w] === a.right).length, n = good(way), best = n === Math.max(...ways.map((_, k) => good(k)));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x, k) => ({ value: k, label: x }))} value={way} set={setWay} />
      <ul className={s.errand} aria-label={t.asks}>{asks.map((a) => <li key={a.label} data-got={a.goes[way] === a.right ? "yes" : "miss"}><span>{a.label}</span><em>{a.goes[way] === a.right ? shelves[a.right] : t.wrong(shelves[a.goes[way]], shelves[a.right])}</em></li>)}</ul>
      <Bars rows={[{ label: t.right, value: t.of(n, asks.length), size: (n / asks.length) * 100, bad: way > 0 && n < good(0) }]} />
      <p className={s.say} aria-live="polite">{way === 0 ? t.start : best ? <><strong>{t.good}</strong> {t.why}</> : n < good(0) ? t.worse : t.same}</p>
    </div>
  );
}

/** A puzzle that doesn't fit on one table. More tables, each with a copy, or the pieces shared out? */
export function Tables({ need, room, counts, locale }: { need: number; room: number; counts: number[]; locale: Locale }) {
  const t = T[locale].tables;
  const [how, setHow] = useState<"copy" | "share">("copy"), [n, setN] = useState(counts[0]);
  const r = tables(need, room, n, how);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={counts.map((x) => ({ value: x, label: String(x) }))} value={n} set={setN} />
      {n > 1 && <Choice q={t.how} options={[{ value: "copy" as const, label: t.copy }, { value: "share" as const, label: t.share }]} value={how} set={setHow} />}
      <ul className={s.boardings} style={{ gridTemplateColumns: `repeat(${Math.min(4, n)}, minmax(0, 1fr))` }} aria-label={t.drawn(n, Math.round(r.each))}>{range(n).map((k) => <li key={k} data-over={on(!r.fits)}><i style={{ height: `${Math.min(100, (r.each / room) * 100)}%` }} aria-hidden /><b>{Math.round(r.each)}</b></li>)}</ul>
      <Bars rows={[{ label: t.each, value: t.of(Math.round(r.each), room), size: (r.each / room) * 100, bad: !r.fits }]} />
      <p className={s.say} aria-live="polite">{n === 1 ? t.one(need, room) : how === "copy" ? t.copies : r.free < room / 2 ? t.tight(Math.round(r.free)) : <><strong>{t.good(Math.round(r.free))}</strong> {t.why}</>}</p>
    </div>
  );
}
