"use client";
// Things to try in the lessons about working with a customer: a bread machine on loan, four minutes at a door, two address books, a recipe that
// can't leave the house, the building's gym and an hour of bikes. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bikes, books, funnel, kitchen, showing, trial } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** A bread machine, yours for a month. What did you agree on before, and which week do you look at? */
export function Trial({ weeks, bar, price, locale }: { weeks: number[]; bar: number; price: number; locale: Locale }) {
  const t = T[locale].trial;
  const [rule, setRule] = useState(0), [look, setLook] = useState<"first" | "last">("first"), r = trial(weeks, rule ? bar : null, look), at = look === "first" ? 0 : weeks.length - 1, top = Math.max(...weeks);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.none }, { value: 1, label: t.rule(bar) }]} value={rule} set={setRule} />
      {rule > 0 && <Choice q={t.look} options={[{ value: "first", label: t.first }, { value: "last", label: t.last }]} value={look} set={setLook} />}
      <Bars rows={weeks.map((n, k) => ({ label: t.week(k + 1), value: t.loaves(n), size: (n / top) * 100, off: rule > 0 && k !== at, bad: rule > 0 && k === at && n < bar }))} />
      <p className={s.say} aria-live="polite">{r.keep === null ? <><strong>{t.limbo}</strong> {t.nobody}</> : r.keep ? <><strong>{t.keep(r.uses, price)}</strong> {t.fresh(weeks[weeks.length - 1])}</> : <><strong>{t.back(r.uses)}</strong> {t.free(price)}</>}</p>
    </div>
  );
}

/** Somebody opens the door, and they've got four minutes. In what order do you show things? */
export function Showing({ pieces, stays, locale }: { pieces: { what: string; mins: number; theirs: boolean }[]; stays: number; locale: Locale }) {
  const t = T[locale].showing, mins = pieces.map((p) => p.mins), key = pieces.findIndex((p) => p.theirs);
  const [order, setOrder] = useState<number[]>([]), seen = showing(mins, order, stays), shut = order.length > seen.length, full = order.length === pieces.length, good = seen.includes(key);
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q(stays)}</p><div className={s.options}>{pieces.map((p, k) => <button key={k} type="button" className={order.includes(k) ? "btn btn-solid" : "btn"} disabled={order.includes(k) || shut} onClick={() => setOrder([...order, k])}>{t.item(p.what, p.mins)}</button>)}</div></div>
      {order.length > 0 && <ol className={s.boards} aria-label={t.rail}>{order.map((k) => <li key={k} data-in={on(seen.includes(k))} data-gone={on(!seen.includes(k))}><b>{pieces[k].what}</b><span>{seen.includes(k) ? t.saw : t.shut}</span></li>)}</ol>}
      <p className={s.say} aria-live="polite">{!order.length ? t.start : good ? <><strong>{t.good}</strong> {shut || full ? t.why : t.more}</> : shut ? <><strong>{t.bad(stays)}</strong> {t.next(pieces[key].what)}</> : t.go}</p>
      {order.length > 0 && <div className={s.moves}><button type="button" className="btn" onClick={() => setOrder([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Two address books with the same person in both, and two people who write on the same day. */
export function Books({ every, locale }: { every: number[]; locale: Locale }) {
  const t = T[locale].books;
  const [how, setHow] = useState(every[0]), [owner, setOwner] = useState(0), r = books(how, !!owner), days = 7;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={every.map((value) => ({ value, label: t.every(value) }))} value={how} set={setHow} />
      <Choice q={t.who} options={[{ value: 0, label: t.last }, { value: 1, label: t.owner }]} value={owner} set={setOwner} />
      <ul className={s.boards} aria-label={t.rail}>
        <li data-in={on(r.phone)} data-bad={on(!r.phone)}><b>{t.phone}</b><span>{r.phone ? t.new : t.old}</span></li>
        <li data-in={on(r.street)} data-bad={on(!r.street)}><b>{t.street}</b><span>{r.street ? t.new : t.old}</span></li>
      </ul>
      <Bars rows={[{ label: t.wrong, value: t.of(r.wrong, days), size: (r.wrong / days) * 100, bad: r.wrong > 0 }]} />
      <p className={s.say} aria-live="polite">{!r.phone ? <><strong>{t.lost}</strong> {t.whole}</> : !r.wrong ? owner ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.lucky}</strong> {t.race}</> : <><strong>{t.late(r.wrong)}</strong> {t.but}</>}</p>
    </div>
  );
}

/** You cook for several homes, and the recipe had too much salt. Where do you cook, and how do you correct it? */
export function Kitchen({ homes, hours, slow, locale }: { homes: number[]; hours: number; slow: number; locale: Locale }) {
  const t = T[locale].kitchen, most = homes[homes.length - 1];
  const [n, setN] = useState(homes[0]), [way, setWay] = useState<"mine" | "visit" | "leaflet">("mine"), r = kitchen(n, way, hours, slow);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "mine", label: t.mine }, { value: "visit", label: t.visit }, { value: "leaflet", label: t.leaflet }]} value={way} set={setWay} />
      <Choice q={t.homes} options={homes.map((value) => ({ value, label: t.home(value) }))} value={n} set={setN} />
      <Bars rows={[{ label: t.secret, value: r.leaves ? t.yes : t.no, size: r.leaves ? 100 : 0, bad: r.leaves }, { label: t.took, value: t.hours(r.hours), size: (r.hours / (most * hours)) * 100, bad: r.hours > 8 }, { label: t.old, value: t.of(r.old, n), size: (r.old / n) * 100, bad: r.old > 0 }]} />
      <p className={s.say} aria-live="polite">{way === "mine" ? <><strong>{t.easy}</strong> {t.door}</> : way === "visit" ? <><strong>{t.safe}</strong> {n === homes[0] ? t.one : t.tired(r.hours)}</> : <><strong>{t.pull}</strong> {r.old ? t.late(r.old) : t.all}</>}</p>
    </div>
  );
}

/** The building opened a gym. A hundred neighbors, and money for one change only. */
export function Funnel({ people, steps, fixes, worth, cost, locale }: { people: number; steps: { what: string; pass: number }[]; fixes: { what: string; step: number; to: number }[]; worth: number; cost: number; locale: Locale }) {
  const t = T[locale].funnel, rates = steps.map((x) => x.pass);
  const [k, setK] = useState(-1), left = funnel(people, rates, k < 0 ? null : fixes[k]), stay = left[left.length - 1], net = stay * worth - cost;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: -1, label: t.none }, ...fixes.map((f, value) => ({ value, label: f.what }))]} value={k} set={setK} />
      <Bars rows={steps.map((x, i) => ({ label: x.what, value: t.of(left[i], people), size: (left[i] / people) * 100, bad: i === steps.length - 1 && net < 0 }))} />
      <p className={s.say} aria-live="polite">{k < 0 ? <><strong>{t.start(left[0])}</strong> {t.look(stay)}</> : <><strong>{net < 0 ? t.lose(-net) : t.gain(net)}</strong> {net < 0 ? t.still(stay) : t.why}</>} <span>{t.sum(stay, worth, cost)}</span></p>
    </div>
  );
}

/** Twelve children, an hour, and nobody can ride a bike yet. */
export function Bikes({ kids, hour, talk, each, locale }: { kids: number; hour: number; talk: number[]; each: number; locale: Locale }) {
  const t = T[locale].bikes;
  const [min, setMin] = useState(talk[0]), [help, setHelp] = useState(0), r = bikes(kids, hour, min, each, !!help);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={talk.map((value) => ({ value, label: t.min(value) }))} value={min} set={setMin} />
      <Choice q={t.who} options={[{ value: 0, label: t.me }, { value: 1, label: t.them }]} value={help} set={setHelp} />
      <Bars rows={[{ label: t.talk, value: t.mins(min), size: (min / hour) * 100 }, { label: t.ride, value: t.of(r.ride, kids), size: (r.ride / kids) * 100, bad: r.ride < kids / 2 }]} />
      <p className={s.say} aria-live="polite">{min === talk[0] ? <><strong>{t.one(r.ride)}</strong> {t.heard}</> : r.ride < kids ? <><strong>{t.some(r.ride)}</strong> {t.hands}</> : <><strong>{t.all(hour - r.minutes)}</strong> {t.why}</>}</p>
    </div>
  );
}
