"use client";
// Things to try in the lessons that design a platform for others: who rings for the taxis, two robots and some crumbs, three hairdressers, a shoe shop's
// storeroom and a bookshop with cards. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { barbers, bookshop, boots, reception, vacuums, type Boot, type Client } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** Six teams who take taxis. Something goes wrong today: how many of them notice? */
export function Reception({ teams, locale }: { teams: string[]; locale: Locale }) {
  const t = T[locale].reception, ways = ["each", "shared", "desk"] as const, events = ["lost", "bill", "strike"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("each"), [event, setEvent] = useState<(typeof events)[number]>("lost");
  const n = reception(teams.length, way, event), [head, why] = t.says[way][event];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <Choice q={t.today} options={events.map((x) => ({ value: x, label: t[x] }))} value={event} set={setEvent} />
      <ul className={s.names} aria-label={t.rail}>{teams.map((x, k) => <li key={x} data-off={on(way === "desk" && event === "strike" ? true : k >= n)}>{x}</li>)}</ul>
      <Bars rows={[{ label: way === "desk" && event === "strike" ? t.desks : t.hit, value: way === "desk" && event === "strike" ? "1" : t.of(n, teams.length), size: (n / teams.length) * 100, bad: n > 1 }]} />
      <p className={s.say} aria-live="polite"><strong>{head(teams[0])}</strong> {why}</p>
    </div>
  );
}

/** Two robots that pick up crumbs. Which one do you buy? It depends on how you try them out. */
export function Vacuums({ crumbs, a, b, locale }: { crumbs: number; a: number[]; b: number[]; locale: Locale }) {
  const t = T[locale].vacuums;
  const [again, setAgain] = useState(0), [times, setTimes] = useState(1);
  const r = vacuums(a.slice(0, times), b.slice(0, times), crumbs, !!again), sum = (v: number[]) => v.reduce((x, y) => x + y, 0), x = sum(r.a), y = sum(r.b), top = crumbs * times;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.leave }, { value: 1, label: t.drop(crumbs) }]} value={again} set={setAgain} />
      <Choice q={t.many} options={[1, a.length].map((value) => ({ value, label: t.goes(value) }))} value={times} set={setTimes} />
      <table className={s.till}>
        <thead><tr><th scope="col">{t.go}</th><th scope="col">{t.one}</th><th scope="col">{t.two}</th></tr></thead>
        <tbody>{r.a.map((v, k) => <tr key={k}><td>{k + 1}</td><td data-on={on(v > r.b[k])}>{v}</td><td data-on={on(r.b[k] > v)}>{r.b[k]}</td></tr>)}</tbody>
      </table>
      <Bars rows={[{ label: t.one, value: t.of(x, top), size: (x / top) * 100 }, { label: t.two, value: t.of(y, top), size: (y / top) * 100 }]} />
      <p className={s.say} aria-live="polite">{!again ? <><strong>{t.beat(x, y)}</strong> {times > 1 ? t.nothing : t.clean(crumbs - a[0])}</> : times === 1 ? <><strong>{t.close(x, y)}</strong> {t.luck}</> : <><strong>{t.good(y, x)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Three hairdressers, who are quick with a cut they've already done. Who does each person go to? */
export function Barbers({ clients, names, known, fresh, locale }: { clients: (Client & { who: string })[]; names: string[]; known: number; fresh: number; locale: Locale }) {
  const t = T[locale].barbers, ways = ["free", "usual", "wise"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("free");
  const run = (w: (typeof ways)[number]) => { const r = barbers(clients, names.length, w, known, fresh); return { r, told: r.filter((x) => x.told).length, slow: Math.max(...r.map((x) => x.minutes)) }; };
  const now = run(way), most = Math.max(...ways.map((w) => run(w).slow));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      <table className={s.till}>
        <thead><tr><th scope="col">{t.at}</th><th scope="col">{t.who}</th><th scope="col">{t.chair}</th><th scope="col">{t.out}</th></tr></thead>
        <tbody>{clients.map((c, k) => <tr key={k}><td>{c.at}</td><td>{c.who}</td><td>{names[now.r[k].who]}{now.r[k].told ? " 💬" : ""}{now.r[k].told && <span className="sr-only">{t.tells}</span>}</td><td data-on={on(now.r[k].minutes === now.slow)}>{t.min(now.r[k].minutes)}</td></tr>)}</tbody>
      </table>
      <Bars rows={[{ label: t.told, value: String(now.told), size: (now.told / clients.length) * 100, bad: now.told > 5 }, { label: t.slow, value: t.min(now.slow), size: (now.slow / most) * 100, bad: way !== "wise" }]} />
      <p className={s.say} aria-live="polite">{way === "free" ? <><strong>{t.tell(now.told)}</strong> {t.again(fresh, known)}</> : way === "usual" ? <><strong>{t.queue(now.slow)}</strong> {t.idle(names[0])}</> : <><strong>{t.good(now.slow)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** You ask for boots like the ones in a photo, in your size. When do you say the size, and how old is the list of what's been sold? */
export function Boots({ boxes, size, bring, locale }: { boxes: Boot[]; size: number; bring: number; locale: Locale }) {
  const t = T[locale].boots;
  const [before, setBefore] = useState(0), [live, setLive] = useState(0);
  const got = boots(boxes, size, bring, !!before, !!live), sad = got.filter((k) => boxes[k].sold !== "no").length, good = got.length - sad;
  return (
    <div className={s.box}>
      <Choice q={t.q(size)} options={[{ value: 0, label: t.after(bring) }, { value: 1, label: t.before }]} value={before} set={setBefore} />
      <Choice q={t.list} options={[{ value: 0, label: t.night }, { value: 1, label: t.now }]} value={live} set={setLive} />
      <ul className={s.deck} aria-label={t.rail}>{boxes.map((b, k) => { const has = got.includes(k), gone = b.sold === "before" || (b.sold === "today" && !!live); return <li key={k} data-sold={on(has && b.sold === "no")} data-twin={on(has && b.sold !== "no")} data-free={on(!has && !(!before && k < bring))}><i aria-hidden>🥾</i>{b.size}{gone ? <small>{t.sold}</small> : has ? <small>{b.sold === "no" ? t.yours : t.oops}</small> : !before && k < bring ? <small>{t.brought}</small> : null}</li>; })}</ul>
      <Bars rows={[{ label: t.take, value: String(good), size: (good / bring) * 100, bad: good < 2 }, { label: t.sad, value: String(sad), size: (sad / bring) * 100, bad: sad > 0 }]} />
      <p className={s.say} aria-live="polite">{!before ? <><strong>{t.none(bring)}</strong> {sad ? t.morning : t.honest}</> : sad ? <><strong>{t.some(good, sad)}</strong> {t.stale}</> : <><strong>{t.good(good)}</strong> {t.why}</>}</p>
    </div>
  );
}

/** Five new books a day, and customers who want advice. When do you read? */
export function Bookshop({ books, read, card, customers, day, locale }: { books: number; read: number; card: number; customers: number[]; day: number; locale: Locale }) {
  const t = T[locale].bookshop;
  const [n, setN] = useState(customers[0]), [once, setOnce] = useState(0);
  const hours = bookshop(books, n, read, card, !!once), staff = Math.ceil(hours / day), most = bookshop(books, n, read, card, false), h = Math.round(hours);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.each }, { value: 1, label: t.once }]} value={once} set={setOnce} />
      <Choice q={t.many} options={customers.map((x) => ({ value: x, label: String(x) }))} value={n} set={setN} />
      <Bars rows={[{ label: t.hours, value: t.h(h), size: Math.min(100, (hours / most) * 100), bad: !once && n > 1 }, { label: t.staff, value: String(staff), size: Math.min(100, (staff / Math.ceil(most / day)) * 100), bad: !once && n > 1 }]} />
      <p className={s.say} aria-live="polite">{!once ? n === 1 ? <><strong>{t.one(h)}</strong> {t.tomorrow}</> : <><strong>{t.lots(h, staff)}</strong> {t.same(books)}</> : n === 1 ? <><strong>{t.equal(h)}</strong> {t.bring}</> : <><strong>{t.good(h, n)}</strong> {t.why}</>}</p>
    </div>
  );
}
