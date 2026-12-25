"use client";
// Things to try in the lessons that design something that reads and looks things up: smudged invoices, opinions about some headphones, friends at the library,
// eight phone calls and a target. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { library, phones, poll, smudges, target, type Paper } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** A machine has read five invoices, and got three wrong. Which checks do you put in before paying? */
export function Smudges({ papers, locale }: { papers: (Paper & { shop: string; wrong: boolean })[]; locale: Locale }) {
  const t = T[locale].smudges, all = ["sum", "digit", "known"] as const;
  const [checks, setChecks] = useState<(typeof all)[number][]>([]);
  const stop = smudges(papers, checks), out = papers.filter((p, k) => p.wrong && !stop[k]).length, bad = papers.filter((p) => p.wrong).length, look = stop.filter(Boolean).length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{all.map((c) => <button key={c} type="button" className={checks.includes(c) ? "btn btn-solid" : "btn"} aria-pressed={checks.includes(c)} onClick={() => setChecks(checks.includes(c) ? checks.filter((x) => x !== c) : [...checks, c])}>{t[c]}</button>)}</div></div>
      <ul className={s.boards}>{papers.map((p, k) => <li key={k} data-in={on(stop[k])} data-bad={on(p.wrong && !stop[k])}><b>{p.shop}</b><span>{p.lines.join(" + ")} = {p.total}</span><span>{t.account(p.account)}{" · "}{p.known === null ? t.first : t.usual(p.known)}</span><em>{stop[k] ? t.look : p.wrong ? t.oops : t.paid}</em></li>)}</ul>
      <Bars rows={[{ label: t.out, value: String(out), size: (out / bad) * 100, bad: out > 0 }, { label: t.yours, value: t.of(look, papers.length), size: (look / papers.length) * 100 }]} />
      <p className={s.say} aria-live="polite">{out ? <><strong>{t.wrong(out)}</strong> {checks.length ? t.more : t.nobody}</> : <><strong>{t.good(look, papers.length)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Seven opinions about some headphones, and one is a prank. Who turns them into a summary, and how? */
export function Poll({ things, reviews, locale }: { things: string[]; reviews: { text: string; says: { what: number; good: boolean }[]; trick?: boolean }[]; locale: Locale }) {
  const t = T[locale].poll;
  const [way, setWay] = useState(0), [prank, setPrank] = useState(1);
  const list = reviews.filter((r) => prank || !r.trick), count = poll(list.map((r) => r.says), things.length);
  return (
    <div className={s.box}>
      <ul className={s.boards}>{reviews.map((r, k) => <li key={k} data-gone={on(r.trick && !prank)} data-bad={on(r.trick && prank)}>{r.text}</li>)}</ul>
      <Choice q={t.prank} options={[{ value: 1, label: t.stays }, { value: 0, label: t.goes }]} value={prank} set={setPrank} />
      <Choice q={t.q} options={[t.tell, t.chain, t.stroke].map((label, value) => ({ value, label }))} value={way} set={setWay} />
      {way === 2 ? <Bars rows={things.map((x, k) => ({ label: x, value: count[k].good >= count[k].bad ? t.like(count[k].good) : t.hate(count[k].bad), size: (Math.max(count[k].good, count[k].bad) / list.length) * 100, bad: count[k].bad > count[k].good }))} /> : <p className={s.quote}>{way ? t.vague : prank ? t.best : t.some}</p>}
      <p className={s.say} aria-live="polite">{way === 2 ? <><strong>{prank ? t.one : t.exact}</strong> {t.why}</> : way ? <><strong>{t.lost}</strong> {t.half}</> : prank ? <><strong>{t.obeyed}</strong> {t.three}</> : <><strong>{t.better}</strong> {t.many}</>}</p>
    </div>
  );
}

/** A school project with five questions, and some friends to send to the library. How many go, and what do they bring you? */
export function Library({ questions, friends, hours, book, note, desk, locale }: { questions: number; friends: number[]; hours: number; book: number; note: number; desk: number; locale: Locale }) {
  const t = T[locale].library;
  const [n, setN] = useState(friends[0]), [notes, setNotes] = useState(0);
  const r = library(questions, n, hours, notes ? note : book), most = library(questions, friends[0], hours, book), top = Math.max(...friends);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={friends.map((x) => ({ value: x, label: String(x) }))} value={n} set={setN} />
      <Choice q={t.bring} options={[{ value: 0, label: t.books }, { value: 1, label: t.notes }]} value={notes} set={setNotes} />
      <Bars rows={[{ label: t.time, value: t.h(r.hours), size: (r.hours / most.hours) * 100, bad: r.hours > hours }, { label: t.pages, value: String(r.pages), size: (r.pages / most.pages) * 100, bad: r.pages > desk }, { label: t.pizzas, value: String(n), size: (n / top) * 100, bad: r.idle > 0 }]} />
      <p className={s.say} aria-live="polite">{r.pages > desk ? <><strong>{t.heap(r.pages)}</strong> {t.fits(desk)}</> : r.idle ? <><strong>{t.idle(r.idle)}</strong> {t.owe}</> : r.hours > hours ? <><strong>{t.slow(r.hours)}</strong> {t.apart}</> : <><strong>{t.good(r.hours, r.pages)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** You ring eight shops to ask for a price. How do you call, and when do you hang up on whoever doesn't answer? */
export function Phones({ times, limits, locale }: { times: number[]; limits: number[]; locale: Locale }) {
  const t = T[locale].phones;
  const [all, setAll] = useState(0), [limit, setLimit] = useState(limits[limits.length - 1]);
  const r = phones(times, limit, !!all), most = phones(times, limits[limits.length - 1], false).wait, last = limit === limits[limits.length - 1];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.row }, { value: 1, label: t.once }]} value={all} set={setAll} />
      <Choice q={t.hang} options={limits.map((value, k) => ({ value, label: k === limits.length - 1 ? t.never : t.after(value) }))} value={limit} set={setLimit} />
      <ul className={s.deck} aria-label={t.rail}>{times.map((x, k) => <li key={k} data-sold={on(x <= limit)} data-free={on(x > limit)}><i aria-hidden>📞</i>{x <= limit ? t.s(x) : t.no}</li>)}</ul>
      <Bars rows={[{ label: t.answer, value: t.of(r.answered, times.length), size: (r.answered / times.length) * 100 }, { label: t.wait, value: t.s(r.wait), size: (r.wait / most) * 100, bad: r.wait > 20 }]} />
      <p className={s.say} aria-live="polite">{!all ? <><strong>{t.long(r.wait)}</strong> {t.time}</> : last ? <><strong>{t.slowest(r.wait)}</strong> {t.one}</> : r.wait > 5 ? <><strong>{t.more(r.answered, r.wait)}</strong> {t.worth}</> : <><strong>{t.good(r.answered, r.wait)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Six arrows, and a target that can be painted before or after shooting. Who's any good? */
export function Target({ size, from, to, archers, locale }: { size: number; from: number; to: number; archers: { who: string; arrows: number[] }[]; locale: Locale }) {
  const t = T[locale].target;
  const [who, setWho] = useState(0), [after, setAfter] = useState(1);
  const { arrows } = archers[who], hits = target(arrows, from, to, !!after), here = (k: number) => arrows.filter((x) => x === k).length;
  return (
    <div className={s.box}>
      <Choice q={t.who} options={archers.map((a, value) => ({ value, label: a.who }))} value={who} set={setWho} />
      <Choice q={t.q} options={[{ value: 1, label: t.after }, { value: 0, label: t.before }]} value={after} set={setAfter} />
      <ol className={s.wall} aria-label={t.rail}>{Array.from({ length: size }, (_, k) => <li key={k} data-red={on(after ? here(k) : k >= from && k <= to)}>{"🏹".repeat(here(k))}{(after ? here(k) : k >= from && k <= to) ? <span className="sr-only">{t.red}</span> : null}</li>)}</ol>
      <Bars rows={[{ label: t.hits, value: t.of(hits, arrows.length), size: (hits / arrows.length) * 100 }]} />
      <p className={s.say} aria-live="polite">{after ? <><strong>{t.all}</strong> {t.nothing}</> : hits > arrows.length / 2 ? <><strong>{t.good(archers[who].who)}</strong> {t.now(archers[1 - who].who)}</> : <><strong>{t.not(archers[who].who)}</strong> {t.why}</>}</p>
    </div>
  );
}
