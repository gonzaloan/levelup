"use client";
// Things to try in the lessons about deciding: a rule for a shared flat, the plan of a house, odd things in the attic, a tattoo, a moped, a messy house,
// a robot's first job, an app that promises time and a juice stall. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { blueprint, gps, lemonade, mess, moped, motto, oddities, robot, tattoo, type Choosing, type Job, type Mess } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined), cap = (x: string) => x[0].toUpperCase() + x.slice(1), money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** Six questions that came up this week in a shared flat. What do you write on the fridge? */
export function Motto({ wish, rule, cases, minutes, locale }: { wish: string; rule: string; cases: { q: string; answer?: string }[]; minutes: number; locale: Locale }) {
  const t = T[locale].motto;
  const [way, setWay] = useState<"talk" | "wish" | "rule">("talk");
  const open = motto(cases.map((c) => !!c.answer), way), min = open.length * minutes;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "talk", label: t.nothing }, { value: "wish", label: `“${wish}”` }, { value: "rule", label: `“${rule}”` }].map((o) => ({ value: o.value as "talk" | "wish" | "rule", label: locale === "es" ? o.label.replace("“", "«").replace("”", "»") : o.label }))} value={way} set={setWay} />
      <ul className={s.errand}>{cases.map((c, k) => <li key={k} data-got={open.includes(k) ? "miss" : "yes"}><span>{c.q}</span><em>{open.includes(k) ? t.talk(minutes) : c.answer}</em></li>)}</ul>
      <Bars rows={[{ label: t.time, value: t.min(min), size: (min / (cases.length * minutes)) * 100, bad: way !== "rule" }]} />
      <p className={s.say} aria-live="polite">{way === "talk" ? <><strong>{t.lots(min)}</strong> {t.again}</> : way === "wish" ? <><strong>{t.same(min)}</strong> {t.agree}</> : <><strong>{t.good(cases.length - open.length, cases.length)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** The plan of a house, before building it. Who do you show it to? */
export function Blueprint({ people, locale }: { people: { who: string; sees: string; costs: number }[]; locale: Locale }) {
  const t = T[locale].blueprint;
  const [shown, setShown] = useState<number[]>([]);
  const r = blueprint(people.map((p) => p.costs), shown), most = blueprint(people.map((p) => p.costs), []).cost, useless = shown.length > 0 && shown.every((k) => !people[k].costs);
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{people.map((p, k) => <button key={k} type="button" className={shown.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={shown.includes(k)} onClick={() => setShown(shown.includes(k) ? shown.filter((x) => x !== k) : [...shown, k])}>{p.who}</button>)}</div></div>
      <ul className={s.boards} aria-label={t.rail}>{people.map((p, k) => (p.costs || shown.includes(k)) && <li key={k} data-in={on(shown.includes(k) && p.costs)} data-bad={on(r.late.includes(k))}><b>{shown.includes(k) ? t.paper : t.built}</b><span>{shown.includes(k) ? p.who : t.somebody}: {p.sees}</span><em>{shown.includes(k) ? (p.costs ? t.rubber : t.zero) : money(p.costs)}</em></li>)}</ul>
      <Bars rows={[{ label: t.cost, value: money(r.cost), size: (r.cost / most) * 100, bad: r.cost > 0 }]} />
      <p className={s.say} aria-live="polite">{!shown.length ? <><strong>{t.lots(money(r.cost))}</strong> {t.hammer}</> : useless ? <><strong>{t.nice}</strong> {t.who}</> : r.cost ? <><strong>{t.left(r.late.length, money(r.cost))}</strong> {t.ask}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** You inherit a house with some odd things in it. Do you take them away? */
export function Oddities({ things, locale }: { things: { thing: string; note: string; needed: boolean; happens: string }[]; locale: Locale }) {
  const t = T[locale].oddities, ways = ["take", "leave", "read"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("take");
  const r = oddities(things.map((x) => x.needed), way), bad = r.filter((x) => x === "broken").length, junk = r.filter((x) => x === "useless").length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <ul className={s.boards}>{things.map((x, k) => <li key={k} data-in={on(way === "read" && x.needed)} data-bad={on(r[k] === "broken")} data-gone={on((way !== "leave" && !x.needed))}><b>{x.thing}</b><span>{way === "read" ? x.note : r[k] === "broken" ? x.happens : r[k] === "useless" ? t.dust : way === "take" ? t.nothing : t.works}</span>{way === "read" && <small>{x.needed ? t.stays : t.goes}</small>}</li>)}</ul>
      <Bars rows={[{ label: t.broken, value: String(bad), size: (bad / things.length) * 100, bad: bad > 0 }, { label: t.junk, value: String(junk), size: (junk / things.length) * 100, bad: junk > 0 }]} />
      <p className={s.say} aria-live="polite">{way === "take" ? <><strong>{t.oops(bad)}</strong> {t.knew}</> : way === "leave" ? <><strong>{t.safe}</strong> {t.fear(junk)}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Five decisions, and your first idea isn't always good. Which ones do you think over? */
export function Tattoo({ list, think, line, locale }: { list: (Choosing & { what: string; back: string })[]; think: number; line: number; locale: Locale }) {
  const t = T[locale].tattoo, ways = ["all", "none", "hard"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("all");
  const run = (w: (typeof ways)[number]) => tattoo(list, think, w, line), r = run(way), most = Math.max(...ways.map((w) => run(w).thinking + run(w).undoing)), size = (n: number) => Math.sqrt(n / most) * 100;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <ul className={s.boards}>{list.map((x, k) => <li key={k} data-in={on(r.slow.includes(k))} data-bad={on(!r.slow.includes(k) && x.wrong && x.undo > line)}><b>{x.what}</b><span>{x.back}</span><small>{r.slow.includes(k) ? t.slow(think) : x.wrong ? t.wrong : t.right}</small></li>)}</ul>
      <Bars rows={[{ label: t.thinking, value: t.days(r.thinking), size: size(r.thinking), bad: r.thinking > 10 }, { label: t.undoing, value: t.days(r.undoing), size: size(r.undoing), bad: r.undoing > 10 }]} />
      <p className={s.say} aria-live="polite">{way === "all" ? <><strong>{t.late(r.thinking)}</strong> {t.dinner}</> : way === "none" ? <><strong>{t.regret(r.undoing)}</strong> {t.ink}</> : <><strong>{t.good(r.thinking + r.undoing)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** A pizzeria that wants to deliver. Its own moped, or a delivery company? */
export function Moped({ buy, keep, rent, months, locale }: { buy: number; keep: number; rent: number; months: number[]; locale: Locale }) {
  const t = T[locale].moped;
  const [all, setAll] = useState(0), [n, setN] = useState(months[0]);
  const r = moped(buy, keep, rent, n, !!all), top = Math.max(r.own, r.hire);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.price }, { value: 1, label: t.everything }]} value={all} set={setAll} />
      <Choice q={t.when} options={months.map((value) => ({ value, label: value < 12 ? t.first : t.years(value / 12) }))} value={n} set={setN} />
      <ul className={s.errand}><li><span>{t.buys}</span><b>{money(buy)}</b></li>{!!all && <li><span>{t.keeps}</span><b>{t.month(money(keep))}</b></li>}<li><span>{t.hires}</span><b>{t.month(money(rent))}</b></li></ul>
      <Bars rows={[{ label: t.own, value: money(r.own), size: (r.own / top) * 100, off: r.own > r.hire }, { label: t.hire, value: money(r.hire), size: (r.hire / top) * 100, off: r.hire > r.own }]} />
      <p className={s.say} aria-live="polite">{n < 12 ? <><strong>{t.early}</strong> {t.longer}</> : !all ? <><strong>{t.cheap(money(r.hire - r.own))}</strong> {t.forgot}</> : <><strong>{t.good(money(r.own - r.hire))}</strong> {t.why}</>}</p>
    </div>
  );
}

/** A messy house and one free afternoon. Where do you start? */
export function Messy({ places, hours, locale }: { places: (Mess & { what: string })[]; hours: number; locale: Locale }) {
  const t = T[locale].mess;
  const [way, setWay] = useState<"ugly" | "lost">("ugly");
  const r = mess(places, hours, way), best = Math.max(mess(places, hours, "ugly").saved, mess(places, hours, "lost").saved);
  return (
    <div className={s.box}>
      <Choice q={t.q(hours)} options={[{ value: "ugly", label: t.ugly }, { value: "lost", label: t.lost }]} value={way} set={setWay} />
      <ul className={s.boards}>{places.map((p, k) => <li key={k} data-in={on(r.done.includes(k))}><b>{p.what} {"🧦".repeat(p.ugly)}<span className="sr-only">{t.mess(p.ugly)}</span></b><span>{t.what(p.minutes, p.times, p.hours)}</span>{r.done.includes(k) && <small>{t.tidy}</small>}</li>)}</ul>
      <Bars rows={[{ label: t.saved, value: t.min(r.saved), size: (r.saved / best) * 100, bad: r.saved < best }]} />
      <p className={s.say} aria-live="polite">{way === "ugly" ? <><strong>{t.pretty(places[r.done[0]].what, r.saved)}</strong> {t.keys}</> : <><strong>{t.good(r.saved)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** A hotel gets a robot. What's its first job? */
export function Robot({ jobs, locale }: { jobs: (Job & { what: string; then: string })[]; locale: Locale }) {
  const t = T[locale].robot, ways = ["wow", "add", "times"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("wow");
  const v = robot(jobs, way), k = v.indexOf(Math.max(...v)), top = v[k];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <table className={s.till}>
        <thead><tr><th scope="col">{t.job}</th>{t.marks.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
        <tbody>{jobs.map((j, i) => <tr key={i}><td data-on={on(i === k)}>{j.what}</td>{j.marks.map((m, n) => <td key={n}>{m}</td>)}</tr>)}</tbody>
      </table>
      <Bars rows={jobs.map((j, i) => ({ label: j.what, value: way === "wow" ? `${v[i]} 📸` : String(v[i]), size: (v[i] / top) * 100, off: i !== k }))} />
      <p className={s.say} aria-live="polite"><strong>{t.first(jobs[k].what)}</strong> {jobs[k].then} {way === "wow" ? t.photo : way === "add" ? t.hidden : t.why}</p>
    </div>
  );
}

/** An app that promises you'll get to work sooner. Does it? It depends on how you find out. */
export function Gps({ me, friend, felt, locale }: { me: [number, number]; friend: [number, number]; felt: number; locale: Locale }) {
  const t = T[locale].gps, ways = ["feel", "before", "friend"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("feel");
  const n = gps(me, friend, felt, way);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      {way === "feel" ? <blockquote className={s.quote}>{t.quote}</blockquote> : <Bars rows={[{ label: t.mine(t.last), value: t.min(me[0]), size: 100, off: true }, { label: t.mine(t.now), value: t.min(me[1]), size: (me[1] / me[0]) * 100 }, ...(way === "friend" ? [{ label: t.theirs(t.last), value: t.min(friend[0]), size: (friend[0] / me[0]) * 100, off: true }, { label: t.theirs(t.now), value: t.min(friend[1]), size: (friend[1] / me[0]) * 100 }] : [])]} />}
      <p className={s.say} aria-live="polite">{way === "feel" ? <><strong>{t.saves(n)}</strong> {t.watch}</> : way === "before" ? <><strong>{t.saves(n)}</strong> {t.other}</> : <><strong>{t.good(-n)}</strong> {t.why(friend[0] - friend[1])}</>}</p>
    </div>
  );
}

/** A juice stall, month by month. When do you worry? */
export function Lemonade({ months, locale }: { months: { name: string; spent: number; cups: number }[]; locale: Locale }) {
  const t = T[locale].lemonade;
  const [way, setWay] = useState<"total" | "each">("total");
  const r = lemonade(months, way), top = Math.max(...r.values), bad = months[r.worst];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "total", label: t.total }, { value: "each", label: t.each }]} value={way} set={setWay} />
      <Bars rows={months.map((m, k) => ({ label: cap(way === "total" ? m.name : t.sold(m.name, m.cups)), value: way === "total" ? `$${m.spent}` : `$${r.values[k].toFixed(2)}`, size: (r.values[k] / top) * 100, bad: k === r.worst }))} />
      <p className={s.say} aria-live="polite">{way === "total" ? <><strong>{t.alarm(bad.name)}</strong> {t.wait}</> : <><strong>{t.good(bad.name)}</strong> {t.why}</>}</p>
    </div>
  );
}
