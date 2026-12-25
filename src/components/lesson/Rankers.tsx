"use client";
// Things to try in the lessons that design something that chooses: a mixing desk for a feed, a wall for rent, some orders you doubt, sieves for ten thousand
// notes and somebody learning to drive. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { doubts, learner, mixer, poster, sieves, type Notes, type Offer, type Order, type Post } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** Four posts, and what 100 people do with each one. What do you count to decide which goes first? */
export function Mixer({ posts, weights, locale }: { posts: (Post & { text: string })[]; weights: Post; locale: Locale }) {
  const t = T[locale].mixer;
  const [way, setWay] = useState<"likes" | "comments" | "all">("likes");
  const list = mixer(posts, way === "likes" ? { like: 1, comment: 0, hide: 0 } : way === "comments" ? { like: 0, comment: 1, hide: 0 } : weights), first = posts[list[0].k], most = Math.max(...posts.map((p) => p.hide));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "likes", label: t.likes }, { value: "comments", label: t.comments }, { value: "all", label: t.all(weights.comment, -weights.hide) }]} value={way} set={setWay} />
      <ol className={s.boards}>{list.map(({ k, score }, i) => <li key={k} data-in={on(i === 0)} data-gone={on(score < 0)}><b>{i + 1}. {posts[k].text}</b><span>{t.what(posts[k].like, posts[k].comment, posts[k].hide)}</span>{way === "all" && <em>{score < 0 ? t.out(score) : t.points(score)}</em>}</li>)}</ol>
      <Bars rows={[{ label: t.hide, value: t.of(first.hide), size: (first.hide / most) * 100, bad: first.hide > 5 }]} />
      <p className={s.say} aria-live="polite">{way === "likes" ? <><strong>{t.joke}</strong> {t.tired}</> : way === "comments" ? <><strong>{t.fight}</strong> {t.leave}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Four shops want your wall, and each one pays for something different. Who do you give it to? */
export function Poster({ offers, locale }: { offers: (Offer & { who: string; deal: string })[]; locale: Locale }) {
  const t = T[locale].poster;
  const [way, setWay] = useState<"pays" | "liked" | "both">("pays"), [bad, setBad] = useState(0);
  const wrong = way === "both" && !!bad, r = poster(offers, way, wrong), best = Math.max(...offers.map((o) => o.pays * o.of)), off = offers.findIndex((o) => o.guess !== o.of), hope = offers[r.who].pays * offers[r.who].guess;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["pays", "liked", "both"] as const).map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      {way === "both" && <Choice q={t.guess(offers[off].who)} options={[{ value: 0, label: t.right(offers[off].of) }, { value: 1, label: t.wrong(offers[off].guess) }]} value={bad} set={setBad} />}
      <ul className={s.boards}>{offers.map((o, k) => <li key={k} data-in={on(k === r.who)}><b>{o.who}</b><span>{o.deal}</span><span>{t.of(wrong ? o.guess : o.of)}</span></li>)}</ul>
      <Bars rows={[{ label: t.earn, value: `$${r.earns}`, size: (r.earns / best) * 100, bad: r.earns < best }]} />
      <p className={s.say} aria-live="polite">{way === "pays" ? <><strong>{t.dear(r.earns)}</strong> {t.nobody}</> : way === "liked" ? <><strong>{t.cheap(r.earns)}</strong> {t.little}</> : wrong ? <><strong>{t.hoped(hope, r.earns)}</strong> {t.quiet}</> : <><strong>{t.good(r.earns)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Five orders, and how much you doubt each one. Do you say yes, ask for proof or say no? */
export function Doubts({ orders, line, locale }: { orders: (Order & { what: string })[]; line: number; locale: Locale }) {
  const t = T[locale].doubts;
  const [rule, setRule] = useState<"all" | "line" | "each">("all");
  const sum = (x: "all" | "line" | "each") => doubts(orders, x, line).reduce((a, r) => a + r.cost, 0), r = doubts(orders, rule, line), cost = Math.round(sum(rule)), small = orders.reduce((m, o) => (o.amount < m.amount ? o : m)), big = orders.filter((o) => o.doubt <= line).reduce((m, o) => (o.amount > m.amount ? o : m));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "all", label: t.all }, { value: "line", label: t.line(line) }, { value: "each", label: t.each }]} value={rule} set={setRule} />
      <ul className={s.boards}>{orders.map((o, k) => <li key={k} data-in={on(r[k].reply === "ask")} data-bad={on(r[k].cost > 20)}><b>{o.what} · ${o.amount}</b><span>{t.odds(o.doubt)}</span><em>{t[r[k].reply]}</em></li>)}</ul>
      <Bars rows={[{ label: t.cost, value: `$${cost}`, size: Math.sqrt(cost / sum("all")) * 100, bad: rule !== "each" }]} />
      <p className={s.say} aria-live="polite">{rule === "all" ? <><strong>{t.lose(cost)}</strong> {t.few}</> : rule === "line" ? <><strong>{t.better(cost)}</strong> {t.odd(small.what, small.amount, big.what, big.amount)}</> : <><strong>{t.good(cost)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Ten thousand notes a day for a school's board. Which sieves do you put before the people? */
export function Sieves({ notes, seconds, cents, locale }: { notes: Notes; seconds: number; cents: number; locale: Locale }) {
  const t = T[locale].sieves, all = ["list", "quick", "careful"] as const;
  const [use, setUse] = useState<(typeof all)[number][]>([]);
  const r = sieves(notes, use), most = sieves(notes, []).people, hours = (r.people * seconds) / 3600, money = (r.read * cents) / 100, time = hours >= 1 ? t.h(Math.round(hours * 10) / 10) : t.m(Math.round(hours * 60));
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{all.map((x) => <button key={x} type="button" className={use.includes(x) ? "btn btn-solid" : "btn"} aria-pressed={use.includes(x)} onClick={() => setUse(use.includes(x) ? use.filter((y) => y !== x) : [...use, x])}>{t[x]}</button>)}</div></div>
      <Bars rows={[{ label: t.people, value: String(r.people), size: Math.sqrt(r.people / most) * 100, bad: hours >= 1 }, { label: t.time, value: time, size: Math.sqrt(r.people / most) * 100, bad: hours >= 1 }, { label: t.paid, value: `$${money}`, size: Math.sqrt(r.read / most) * 100, bad: money > 10 }]} />
      <p className={s.say} aria-live="polite">{!use.length ? <><strong>{t.all(time)}</strong> {t.easy}</> : hours >= 1 ? <><strong>{t.still(time)}</strong> {use.includes("quick") ? t.close : t.hello}</> : money > 10 ? <><strong>{t.dear(money)}</strong> {t.expert}</> : use.includes("list") ? <><strong>{t.good(time, money)}</strong> {t.why}</> : <><strong>{t.near(time, money)}</strong> {t.twice}</>}</p>
    </div>
  );
}

/** Somebody's learning to drive, with twelve lessons. What do they practise, and how do you examine them? */
export function Learner({ roads, skills, share, lessons, pass, floor, locale }: { roads: string[]; skills: number[]; share: number[]; lessons: number; pass: number; floor: number; locale: Locale }) {
  const t = T[locale].learner, hows = ["most", "even", "worst"] as const;
  const [how, setHow] = useState<(typeof hows)[number]>("most"), [exam, setExam] = useState(0);
  const now = learner(skills, share, lessons, how).map(Math.round), mean = Math.round(learner(skills, share, lessons, how).reduce((a, x, k) => a + (x * share[k]) / 100, 0)), low = now.indexOf(Math.min(...now)), ok = now[low] >= floor;
  return (
    <div className={s.box}>
      <Choice q={t.q(lessons)} options={hows.map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <Choice q={t.exam} options={[{ value: 0, label: t.mean(pass) }, { value: 1, label: t.all(floor) }]} value={exam} set={setExam} />
      <Bars rows={[...roads.map((x, k) => ({ label: t.road(x, share[k]), value: String(now[k]), size: now[k], bad: now[k] < floor })), { label: t.average, value: String(mean), size: mean }]} />
      <p className={s.say} aria-live="polite">{exam ? ok ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.fails(roads[low], now[low])}</strong> {t.here}</> : ok ? <><strong>{t.passes(mean)}</strong> {t.blind}</> : <><strong>{t.passes(mean)}</strong> {t.hides(roads[low], now[low])}</>}</p>
    </div>
  );
}
