"use client";
// Things to try in the lessons about the interview itself: a treehouse, a cold house, a weekend in a tent, a calculator with a key that sticks, a
// science fair and a note for whoever feeds the cat. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { calculator, camping, catsitter, chilly, fair, treehouse } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);
const flip = (list: number[], k: number) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);

/** Buttons that stay down: any number of them, up to `most`. */
function Several({ q, options, value, set, most = Infinity }: { q: string; options: string[]; value: number[]; set: (v: number[]) => void; most?: number }) {
  return <div className={s.choice}><p className={s.name}>{q}</p><div className={s.options}>{options.map((x, k) => <button key={k} type="button" className={value.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={value.includes(k)} disabled={!value.includes(k) && value.length >= most} onClick={() => set(flip(value, k))}>{x}</button>)}</div></div>;
}

/** Something you're proud of, and a neighbour who asks. Which one do you tell? */
export function Treehouse({ stories, asks, locale }: { stories: { what: string; answers: (string | null)[]; say: string }[]; asks: string[]; locale: Locale }) {
  const t = T[locale].treehouse;
  const [k, setK] = useState(0), known = treehouse(stories.map((x) => x.answers.map((a) => a !== null)))[k], x = stories[k];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={stories.map((y, value) => ({ value, label: y.what }))} value={k} set={setK} />
      <ul className={s.boards} aria-label={t.rail}>{asks.map((q, i) => <li key={i} data-in={on(x.answers[i] !== null)} data-gone={on(x.answers[i] === null)}><b>{q}</b><span>{x.answers[i] ?? t.blank}</span></li>)}</ul>
      <Bars rows={[{ label: t.known, value: t.of(known, asks.length), size: (known / asks.length) * 100, bad: known * 2 < asks.length }]} />
      <p className={s.say} aria-live="polite"><strong>{t.score(known, asks.length)}</strong> {x.say}</p>
    </div>
  );
}

/** "My house is cold." Do you buy something, or ask first? */
export function Chilly({ causes, asks, locale }: { causes: { what: string; cost: number; fits: boolean[] }[]; asks: { q: string; a: string }[]; locale: Locale }) {
  const t = T[locale].chilly, dear = causes.reduce((m, c) => (c.cost > m.cost ? c : m));
  const [asked, setAsked] = useState<number[]>([]), left = chilly(causes.map((c) => c.fits), asked), one = left.length === 1 ? causes[left[0]] : null;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{asks.map((x, k) => <button key={k} type="button" className={asked.includes(k) ? "btn btn-solid" : "btn"} disabled={asked.includes(k)} onClick={() => setAsked([...asked, k])}>{x.q}</button>)}</div></div>
      {asked.map((k) => <blockquote key={k} className={s.quote}><b>{asks[k].q}</b>{asks[k].a}</blockquote>)}
      <ul className={s.boards} aria-label={t.rail}>{causes.map((c, k) => <li key={k} data-in={on(one && left.includes(k))} data-gone={on(!left.includes(k))}><b>{c.what}</b><span>{!left.includes(k) ? t.no : c.cost ? t.cost(c.cost) : t.free}</span></li>)}</ul>
      <Bars rows={[{ label: t.left, value: t.of(left.length, causes.length), size: (left.length / causes.length) * 100, bad: !asked.length }]} />
      <p className={s.say} aria-live="polite">{one ? <><strong>{t.found(one.what, one.cost)}</strong> {t.saved(dear.cost, asked.length)}</> : asked.length ? <><strong>{t.fewer(left.length)}</strong> {t.more}</> : <><strong>{t.blind(causes.length)}</strong> {t.start(dear.what, dear.cost)}</>}</p>
      {asked.length > 0 && <div className={s.moves}><button type="button" className="btn" onClick={() => setAsked([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** A friend shows you the plan for a weekend in a tent, and there's time to say two things. */
export function Camping({ notes, most, locale }: { notes: { text: string; harm: number; then: string }[]; most: number; locale: Locale }) {
  const t = T[locale].camping, harm = notes.map((n) => n.harm), worst = camping(harm, []);
  const [said, setSaid] = useState<number[]>([]), lost = camping(harm, said), full = said.length === most, bad = notes.filter((n, k) => n.harm && !said.includes(k));
  return (
    <div className={s.box}>
      <Several q={t.q(most)} options={notes.map((n) => n.text)} value={said} set={setSaid} most={most} />
      {full && <ul className={s.boards} aria-label={t.rail}>{(bad.length ? bad : notes.filter((_, k) => said.includes(k))).map((n, k) => <li key={k} data-in={on(!bad.length)} data-bad={on(bad.length)}><b>{bad.length ? n.then : n.text}</b><span>{bad.length ? t.hours(n.harm) : t.fixed}</span></li>)}</ul>}
      {full && <Bars rows={[{ label: t.lost, value: t.hours(lost), size: (lost / worst) * 100, bad: lost > 0 }]} />}
      <p className={s.say} aria-live="polite">{!full ? t.start(most - said.length) : !lost ? <><strong>{t.good}</strong> {t.why}</> : lost < worst ? <><strong>{t.half}</strong> {t.almost}</> : <><strong>{t.none}</strong> {t.taste}</>}</p>
    </div>
  );
}

/** Ten sums in twenty minutes, and a calculator with a key that sticks. */
export function Calculator({ sums, minutes, hand, trust, check, slips, locale }: { sums: number; minutes: number; hand: number; trust: number; check: number; slips: number; locale: Locale }) {
  const t = T[locale].calculator, ways = { hand: { per: hand, slips: 0, uses: false }, trust: { per: trust, slips, uses: true }, check: { per: check, slips: 0, uses: true } };
  const [allowed, setAllowed] = useState(1), [way, setWay] = useState<keyof typeof ways>("trust"), r = calculator(sums, minutes, ways[way], !!allowed), out = !r.marks;
  return (
    <div className={s.box}>
      <Choice q={t.rule} options={[{ value: 1, label: t.yes }, { value: 0, label: t.no }]} value={allowed} set={setAllowed} />
      <Choice q={t.q} options={[{ value: "trust", label: t.trust }, { value: "check", label: t.check }, { value: "hand", label: t.hand }]} value={way} set={setWay} />
      <Bars rows={[{ label: t.done, value: t.of(r.done, sums), size: (r.done / sums) * 100 }, { label: t.wrong, value: String(r.wrong), size: (r.wrong / sums) * 100, bad: r.wrong > 0 }, { label: t.marks, value: t.of(r.marks, sums), size: (r.marks / sums) * 100, bad: out }]} />
      <p className={s.say} aria-live="polite">{out ? <><strong>{t.zero}</strong> {t.cheat}</> : <><strong>{t.score(r.marks, sums)}</strong> {way === "trust" ? t.stuck(r.wrong) : way === "check" ? t.looked : allowed ? t.slow : t.own}</>}</p>
    </div>
  );
}

/** The science fair: three hours, six things you could do. Which ones? */
export function Fair({ jobs, time, fine, first, locale }: { jobs: { what: string; minutes: number; points: number; need?: string }[]; time: number; fine: number; first: number[]; locale: Locale }) {
  const t = T[locale].fair;
  const [chosen, setChosen] = useState(first), r = fair(jobs, chosen, time, fine), missing = jobs.find((j, k) => j.need && !chosen.includes(k));
  return (
    <div className={s.box}>
      <Several q={t.q} options={jobs.map((j) => t.job(j.what, j.minutes))} value={chosen} set={setChosen} />
      <Bars rows={[{ label: t.took, value: t.min(r.minutes, time), size: (r.minutes / fair(jobs, jobs.map((_, k) => k), time, 0).minutes) * 100, bad: r.over > 0 }, { label: t.marks, value: t.of(r.points), size: r.points, bad: r.points < 60 }]} />
      <p className={s.say} aria-live="polite">{r.over ? <><strong>{t.over(r.over)}</strong> {t.late(fine)}</> : missing ? <><strong>{t.points(r.points)}</strong> {missing.need}</> : <><strong>{t.points(r.points)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** You're on a journey, and a neighbour's going to feed the cat. What does your message say? */
export function Catsitter({ pieces, gap, locale }: { pieces: { what: string; ask: string }[]; gap: number; locale: Locale }) {
  const t = T[locale].catsitter;
  const [said, setSaid] = useState<number[]>([]), hours = catsitter(pieces.length, said, gap), asked = pieces.filter((_, k) => !said.includes(k));
  return (
    <div className={s.box}>
      <Several q={t.q} options={pieces.map((p) => p.what)} value={said} set={setSaid} />
      <blockquote className={s.quote}><b>{t.you}</b>{[t.hello, ...pieces.filter((_, k) => said.includes(k)).map((p) => (/[?!.]$/.test(p.what) ? p.what : `${p.what}.`))].join(" ")}</blockquote>
      {asked.length > 0 && <ul className={s.boards} aria-label={t.rail}>{asked.map((p, k) => <li key={k} data-bad=""><b>{p.ask}</b><span>{t.reply((k + 1) * gap)}</span></li>)}</ul>}
      <Bars rows={[{ label: t.eats, value: hours ? t.hours(hours) : t.now, size: (hours / (pieces.length * gap)) * 100, bad: hours > 0 }]} />
      <p className={s.say} aria-live="polite">{!said.length ? <><strong>{t.hungry(hours)}</strong> {t.polite}</> : hours ? <><strong>{t.hungry(hours)}</strong> {t.each(gap)}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}
