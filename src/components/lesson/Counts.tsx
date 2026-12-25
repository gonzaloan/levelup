"use client";
// Things to try in the lessons that design something that counts: letters in several lines, a fridge with vaccines, a pizzeria's flyers, a vote in three
// classes and a line of players. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { ballots, clerks, flyers, fridge, lineup, type Mail } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), on = (x: unknown) => (x ? "" : undefined);

/** Two letters for each person, four lines, and as many clerks as you like. Does everybody get theirs in order, and how soon? */
export function Clerks({ people, mail, lines, workers, locale }: { people: string[]; mail: Mail[]; lines: number; workers: number[]; locale: Locale }) {
  const t = T[locale].clerks;
  const [name, setName] = useState(0), [n, setN] = useState(workers[0]);
  const r = clerks(mail, lines, n, !!name), done = (who: number, k: number) => r[mail.findIndex((m) => m.who === who && m.n === k)].done;
  const wrong = people.map((_, w) => w).filter((w) => done(w, 2) <= done(w, 1)), minutes = Math.max(...r.map((x) => x.done)), idle = Math.max(0, n - lines), slowest = Math.max(...workers.map((w) => Math.max(...clerks(mail, lines, w, !!name).map((x) => x.done))));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.turns }, { value: 1, label: t.names }]} value={name} set={setName} />
      <Choice q={t.how} options={workers.map((w) => ({ value: w, label: String(w) }))} value={n} set={setN} />
      <ul className={s.boards}>{range(lines).map((l) => <li key={l}><b>{t.line(l + 1, t.clerks[l % Math.min(n, lines)])}</b><span className={s.names}>{mail.map((m, k) => r[k].line === l && <b key={k} data-crowd={on(wrong.includes(m.who))}>{people[m.who]} {m.n}</b>)}</span></li>)}</ul>
      <Bars rows={[{ label: t.time, value: t.min(minutes), size: (minutes / slowest) * 100 }, { label: t.idle, value: String(idle), size: (idle / 4) * 100, bad: idle > 0 }]} />
      <p className={s.say} aria-live="polite">{wrong.length ? <><strong>{t.wrong(wrong.map((w) => people[w]))}</strong> {t.party}</> : idle ? <><strong>{t.spare(idle)}</strong> {t.one}</> : n === lines ? <><strong>{t.good(minutes)}</strong> {t.why}</> : <><strong>{t.slow(minutes)}</strong> {t.more}</>}</p>
    </div>
  );
}

/** A fridge with vaccines, and somebody who writes its temperature down each minute. How much do they write, and would you notice if the thermometer broke? */
export function Fridge({ temps, breaks, locale }: { temps: number[]; breaks: number; locale: Locale }) {
  const t = T[locale].fridge, ways = ["all", "skip", "dot"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("all"), [broken, setBroken] = useState(0);
  const at = broken ? temps.map((x, k) => (k < breaks ? x : null)) : temps, notes = fridge(at, how), letters = sum(notes.map((x) => x.length)), most = sum(fridge(temps, "all").map((x) => x.length));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <Choice q={t.today} options={[{ value: 0, label: t.fine }, { value: 1, label: t.broken(`10:${String(breaks).padStart(2, "0")}`) }]} value={broken} set={setBroken} />
      <ol className={s.strip} aria-label={t.rail}>{notes.map((x, k) => <li key={k} data-blank={on(!x)}>{x || <span className="sr-only">{t.blank}</span>}</li>)}</ol>
      <Bars rows={[{ label: t.letters, value: String(letters), size: (letters / most) * 100, bad: letters > most / 2 }]} />
      <p className={s.say} aria-live="polite">{how === "all" ? (broken ? t.stops : t.lots(most)) : how === "skip" ? <><strong>{broken ? t.doubt : t.few(letters)}</strong> {broken ? t.same : t.trap}</> : broken ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.few(letters)}</strong> {t.dots}</>}</p>
    </div>
  );
}

/** You pay a dollar for each flyer that comes back. One is handed in twice, whoever's counting faints, and another turns up late. How much do you pay? */
export function Flyers({ real, twice, late, locale }: { real: number[]; twice: number; late: number; locale: Locale }) {
  const t = T[locale].flyers;
  const [num, setNum] = useState(0), [over, setOver] = useState(0), [night, setNight] = useState(false);
  const r = flyers(real, twice, late, !!num, !!over), day = sum(r.minutes), top = sum(flyers(real, twice, late, false, false).minutes);
  const pick = (f: (x: number) => void) => (x: number) => { f(x); setNight(false); };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.stroke }, { value: 1, label: t.number }]} value={num} set={pick(setNum)} />
      <Choice q={t.faint} options={[{ value: 0, label: t.add }, { value: 1, label: t.replace }]} value={over} set={pick(setOver)} />
      <ul className={s.deck} aria-label={t.rail}>{r.minutes.map((x, k) => <li key={k}><i aria-hidden>📄</i>{x}<small>8:0{k}</small></li>)}</ul>
      <Bars rows={[{ label: t.pay, value: `$${day}`, size: (day / top) * 100, bad: day > r.night }, ...(night ? [{ label: t.box, value: `$${r.night}`, size: (r.night / top) * 100 }] : [])]} />
      <p className={s.say} aria-live="polite">{day > r.night ? <><strong>{t.much(day, r.night)}</strong> {num ? t.twice : over ? t.same(twice) : t.both}</> : night ? <><strong>{t.good(r.night)}</strong> {t.why}</> : <><strong>{t.less(day)}</strong> {t.late}</>}{night && day > r.night && <> {t.calm(r.night)}</>}</p>
      {!night && <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setNight(true)}>{t.count}</button></div>}
    </div>
  );
}

/** Three classes vote for the ice cream of the party. What does each one count, and how many names does it send you? */
export function Ballots({ flavours, votes, locale }: { flavours: string[]; votes: number[][]; locale: Locale }) {
  const t = T[locale].ballots;
  const [shared, setShared] = useState(0), [n, setN] = useState(1);
  const r = ballots(votes, !!shared, n), truth = ballots(votes, true, 1).winner, ok = r.winner.what === truth.what, name = (k: number) => flavours[k];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.own }, { value: 1, label: t.some }]} value={shared} set={setShared} />
      <Choice q={t.send} options={[1, 2, 3].map((value) => ({ value, label: t.first(value) }))} value={n} set={setN} />
      <ul className={s.boards}>{r.lists.map((l, c) => <li key={c}><b>{t.room(c + 1)}</b><span className={s.names}>{l.map((x) => <b key={x.what} data-off={on(!x.sent)}>{name(x.what)} {x.n}</b>)}</span></li>)}</ul>
      <Bars rows={[{ label: t.wins(name(r.winner.what)), value: String(r.winner.n), size: (r.winner.n / truth.n) * 100, bad: !ok }]} />
      <p className={s.say} aria-live="polite">{!ok ? <><strong>{t.wrong(name(truth.what), truth.n)}</strong> {t.third}</> : shared ? <><strong>{t.good(name(truth.what), truth.n)}</strong> {t.why}</> : <><strong>{t.found}</strong> {t.luck}</>}</p>
    </div>
  );
}

/** Sixteen players in a line, from the most points to the fewest. What place are you in, and what has to be rewritten when somebody overtakes the rest? */
export function Lineup({ size, every, you, from, to, locale }: { size: number; every: number; you: { who: string; place: number }[]; from: number; to: number; locale: Locale }) {
  const t = T[locale].lineup, ways = ["count", "shirt", "signs"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("count"), [who, setWho] = useState(0);
  const { place } = you[who], r = lineup(way, place, every, from, to), back = Math.max(...you.map((x) => x.place)), looked = (p: number) => way === "count" ? p < place : way === "shirt" ? p === place : p < place && p > place - 1 - ((place - 1) % every);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <Choice q={t.you} options={you.map((x, value) => ({ value, label: x.who }))} value={who} set={setWho} />
      <ol className={s.strip} aria-label={t.rail}>{range(size).flatMap((k) => { const p = k + 1; return [<li key={k} data-new={on(p === place)} data-seen={on(looked(p) && p !== place)}>{p === place ? you[who].who : "🧍"}{way === "shirt" ? ` ${p}` : ""}</li>, ...(way === "signs" && p % every === 0 && p < size ? [<li key={`s${k}`} data-sign="" data-seen={on(p < place)}>🪧 {p}</li>] : [])]; })}</ol>
      <Bars rows={[{ label: t.looks, value: String(r.looks), size: (r.looks / size) * 100, bad: r.looks > size / 2 }, { label: t.writes(from - to), value: String(r.writes), size: (r.writes / size) * 100, bad: r.writes > size / 2 }]} />
      <p className={s.say} aria-live="polite">{way === "count" ? (place === back ? <><strong>{t.many(r.looks)}</strong> {t.million}</> : <><strong>{t.quick(r.looks)}</strong> {t.front(you[you.length - 1].who)}</>) : way === "shirt" ? <><strong>{t.sew(r.writes)}</strong> {t.always}</> : <><strong>{t.good(r.looks, r.writes)}</strong> {t.why}</>}</p>
    </div>
  );
}
