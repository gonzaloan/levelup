"use client";
// Things to try in the lessons about systems with AI inside that have to last: dinner on Fridays, somebody who runs an errand for you, a kitchen
// with things ready, a new cook, a restaurant that learns, rough sketches of photos and a calculator in your pocket. The data are toys; the
// arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { fridays, helper, mise, pocket, sketches, tasting, wheel, type Carry, type Moment, type Tasting } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), num = (x: number) => x.toLocaleString("en-US"), on = (x: unknown) => (x ? "" : undefined);

/** Twenty Fridays with friends, and one or more plans for dinner. A plan you never tried fails the first time. */
export function Fridays({ plans, nights, locale }: { plans: { label: string; fails: number[] }[]; nights: number; locale: Locale }) {
  const t = T[locale].fridays;
  const [have, setHave] = useState(1), [tried, setTried] = useState(0), [n, setN] = useState(0);
  const got = fridays(plans.map((p) => p.fails), have, !!tried, nights), shown = got.slice(0, n), dinner = shown.filter((x) => x >= 0).length, last = shown.at(-1), end = n === nights, clear = () => setN(0);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={plans.map((_, k) => ({ value: k + 1, label: t.have(plans.slice(0, k + 1).map((p) => p.label)) }))} value={have} set={(v) => { setHave(v); clear(); }} />
      {have > 1 && <Choice q={t.tried} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={tried} set={(v) => { setTried(v); clear(); }} />}
      <ol className={s.fridays} aria-label={t.drawn(dinner, n)}>{range(nights).map((k) => <li key={k} data-plan={k < n ? got[k] : undefined}>{k >= n ? "" : got[k] < 0 ? "✕" : got[k] + 1}</li>)}</ol>
      {have > 1 && <p className={s.fine}>{plans.slice(0, have).map((p, k) => `${k + 1}: ${p.label.toLowerCase()}`).join(" · ")}</p>}
      <Bars rows={[{ label: t.dinner, value: t.of(dinner, n), size: n ? (dinner / n) * 100 : 0 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start(plans[0].label) : end ? <><strong>{t.end(nights - dinner)}</strong> {have === 1 ? t.one : !tried ? t.untried : dinner === nights ? t.all : t.some}</> : last! < 0 ? t.none : last ? t.plan(plans[last].label) : t.usual}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={clear}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next}</button><button type="button" className="btn" onClick={() => setN(nights)}>{t.jump}</button></>}</div>
    </div>
  );
}

/** Somebody runs an errand for you, and a stranger has written on the list. What did you give them to pay with? */
export function Helper({ stops, carries, locale }: { stops: { label: string; price: number; yours: boolean }[]; carries: (Carry & { label: string })[]; locale: Locale }) {
  const t = T[locale].helper;
  const [k, setK] = useState(0), [n, setN] = useState(0);
  const r = helper(stops.slice(0, n), carries[k]), end = n === stops.length, now = stops[n - 1], most = stops.reduce((a, x) => a + (x.yours ? 0 : x.price), 0), clear = () => setN(0);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={carries.map((c, i) => ({ value: i, label: c.label }))} value={k} set={(v) => { setK(v); clear(); }} />
      <ul className={s.errand} aria-label={t.list}>{stops.map((x, i) => <li key={i} data-odd={on(!x.yours)} data-got={i < n ? (r.ok[i] ? "yes" : "no") : undefined}><span>{x.label}</span> <b>${x.price}</b> {i < n && <em>{r.ok[i] ? t.paid : t.refused}</em>}</li>)}</ul>
      <Bars rows={[{ label: t.lost, value: `$${num(r.lost)}`, size: (r.lost / most) * 100, bad: r.lost > 0 }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : end ? <><strong>{r.lost ? t.gone(r.lost) : t.safe}</strong> {carries[k].only ? t.only : carries[k].limit === null ? t.wallet : t.limit}</> : now.yours ? t.yours : r.ok[n - 1] ? t.fooled : carries[k].only ? t.notHere : t.tooMuch}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={clear}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{n ? t.next : t.first}</button>}</div>
    </div>
  );
}

/** A kitchen: choose what's ready beforehand, and see how long each order takes. */
export function Mise({ orders, minutes, locale }: { orders: { label: string; dish: number; sauce: number }[]; minutes: number[]; locale: Locale }) {
  const t = T[locale].mise;
  const [ready, setReady] = useState([false, false, false]);
  const r = mise(orders, ready, minutes), sum = (v: { minutes: number }[]) => v.reduce((a, x) => a + x.minutes, 0), total = sum(r), most = orders.length * minutes[3], n = ready.filter(Boolean).length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{t.ready.map((x, k) => <button key={x} type="button" className={ready[k] ? "btn btn-solid" : "btn"} aria-pressed={ready[k]} onClick={() => setReady(ready.map((y, i) => (i === k ? !y : y)))}>{x}</button>)}</div></div>
      <ol className={s.orders} aria-label={t.orders}>{orders.map((o, k) => <li key={k} data-from={r[k].from}><b>{o.label}</b><span>{t.from[r[k].from]}</span><em>{r[k].minutes} min</em></li>)}</ol>
      <Bars rows={[{ label: t.total, value: `${num(total)} min`, size: (total / most) * 100, bad: total === most }]} />
      <p className={s.say} aria-live="polite">{!n ? t.none : n === 3 ? <><strong>{t.saved(most - total)}</strong> {t.all}</> : ready[0] && n === 1 ? t.plates : ready[1] && n === 1 ? t.sauce : ready[2] && n === 1 ? t.chopped : t.two}</p>
    </div>
  );
}

/** The cook is leaving, and there's a new one. Look at the average, or dish by dish; and write notes until every dish is right. */
export function NewCook({ dishes, notes, locale }: { dishes: (Tasting & { label: string; wrong?: string })[]; notes: string[]; locale: Locale }) {
  const t = T[locale].newCook;
  const [look, setLook] = useState<"mean" | "each">("mean"), [put, setPut] = useState<number[]>([]);
  const r = tasting(dishes, put), bad = r.right.filter((x) => !x).length, fine = !bad;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "mean" as const, label: t.mean }, { value: "each" as const, label: t.each }]} value={look} set={setLook} />
      {look === "mean" ? <Bars rows={[{ label: t.old, value: r.old.toFixed(1), size: r.old * 10 }, { label: t.now, value: r.now.toFixed(1), size: r.now * 10 }]} />
        : <ul className={s.orders} aria-label={t.dishes}>{dishes.map((d, k) => <li key={k} data-bad={on(!r.right[k])}><b>{d.label}</b><span>{r.right[k] ? t.right : d.wrong}</span><em>{d.old} → {r.marks[k]}</em></li>)}</ul>}
      {put.length > 0 && <p className={s.fine}>{t.told} {put.map((k) => notes[k]).join("; ")}.</p>}
      <p className={s.say} aria-live="polite">{look === "mean" ? (fine ? t.done : t.better) : fine ? <><strong>{t.all}</strong> {t.end}</> : <><strong>{t.bad(bad)}</strong> {put.length > 1 ? t.spoilt : put.length ? t.more : t.hidden}</>}</p>
      <div className={s.moves}>{look === "each" && !fine && put.length < notes.length && <button type="button" className="btn btn-solid" onClick={() => setPut([...put, put.length])}>{t.write(notes[put.length])}</button>}{put.length > 0 && <button type="button" className="btn" onClick={() => { setPut([]); setLook("mean"); }}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A restaurant that puts one thing right each month: what the cook thinks, or what people send back the most. */
export function Wheel({ causes, guess, locale }: { causes: { label: string; per: number }[]; guess: number[]; locale: Locale }) {
  const t = T[locale].wheel, months = causes.length;
  const [how, setHow] = useState<"guess" | "notes">("guess"), [m, setM] = useState(0);
  const by = (x: "guess" | "notes") => wheel(causes.map((c) => c.per), x === "guess" ? guess : range(months).sort((a, b) => causes[b].per - causes[a].per), months), all = by(how), now = all[m], most = by("notes").at(-1)!.diners, end = m === months, fixed = m ? now.left.findIndex((x, k) => !x && all[m - 1].left[k] > 0) : -1;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "guess" as const, label: t.guess }, { value: "notes" as const, label: t.notes }]} value={how} set={(v) => { setHow(v); setM(0); }} />
      <ul className={s.names} aria-label={t.causes}>{causes.map((c, k) => <li key={c.label} data-off={on(!now.left[k])}>{now.left[k] ? c.label : <s>{c.label}</s>}{how === "notes" && now.left[k] > 0 && <b> {now.left[k]}</b>}</li>)}</ul>
      <Bars rows={[{ label: t.diners, value: num(now.diners), size: (now.diners / most) * 100 }, { label: t.unhappy, value: num(now.unhappy), size: (now.unhappy / most) * 100, bad: now.unhappy > 0 }]} />
      <p className={s.say} aria-live="polite">{!m ? (how === "guess" ? t.start : t.startNotes) : end ? <><strong>{t.end(now.diners)}</strong> {how === "guess" ? t.late(most) : t.early(by("guess").at(-1)!.diners)}</> : t.month(m, causes[fixed].label.toLowerCase())}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setM(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setM(m + 1)}>{t.next}</button>}</div>
    </div>
  );
}

function Photo({ v, rough }: { v: number[]; rough: boolean }) {
  return <i className={s.patch} aria-hidden="true">{v.map((x, k) => <i key={k} style={{ opacity: rough ? (x >= 5 ? 1 : 0.06) : 0.06 + x * 0.104 }} />)}</i>;
}

/** Nine photos and yours: which is the most alike? With the photos at hand, or with rough sketches and a few real photos afterwards. */
export function Sketches({ yours, photos, keeps, locale }: { yours: number[]; photos: number[][]; keeps: number[]; locale: Locale }) {
  const t = T[locale].sketches;
  const [rough, setRough] = useState(false), [keep, setKeep] = useState(0);
  const r = sketches(yours, photos, keep), pick = rough ? r.pick : r.real, good = pick === r.real, room = rough ? 100 / 32 : 100;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.photos }, { value: 1, label: t.rough }]} value={+rough} set={(v) => { setRough(!!v); setKeep(0); }} />
      {rough && <Choice q={t.fetch} options={keeps.map((k) => ({ value: k, label: k ? t.few(k) : t.zero }))} value={keep} set={setKeep} />}
      <div className={s.album}><figure><Photo v={yours} rough={rough && !keep} /><figcaption>{t.yours}</figcaption></figure><ol>{photos.map((p, k) => <li key={k} data-pick={on(k === pick)} data-near={on(rough && r.order.slice(0, keep).includes(k))}><Photo v={p} rough={rough && !r.order.slice(0, keep).includes(k)} /><span>{k + 1}</span></li>)}</ol></div>
      <Bars rows={[{ label: t.room, value: rough ? "3%" : "100%", size: room, bad: !rough }, { label: t.read, value: String(rough ? keep : photos.length), size: ((rough ? keep : photos.length) / photos.length) * 100 }]} />
      <p className={s.say} aria-live="polite"><strong>{t.pick(pick + 1)}</strong> {!rough ? t.exact : !keep ? t.wrong(r.real + 1) : good ? t.right : t.close(r.real + 1)}</p>
    </div>
  );
}

/** Six questions on a normal day: a calculator in your pocket, or a call to somebody who knows a lot? */
export function Pocket({ moments, locale }: { moments: (Moment & { label: string })[]; locale: Locale }) {
  const t = T[locale].pocket;
  const [calls, setCalls] = useState<boolean[]>([]);
  const n = calls.length, done = calls.map((c, k) => pocket(moments[k], c)), end = n === moments.length, last = done.at(-1), m = moments[n - 1], cost = done.reduce((a, x) => a + x.cost, 0), right = done.filter((x) => x.right).length, told = done.filter((x) => x.told).length;
  const most = moments.reduce((a, x) => a + pocket(x, true).cost, 0), best = moments.reduce((a, x) => a + pocket(x, !!x.hard).cost, 0);
  const what = !last ? null : !last.right ? (calls[n - 1] ? t.tunnel : t.hard) : last.told ? t.secret : calls[n - 1] ? (m.hard ? t.worth : last.cost > 1 ? t.many(last.cost) : t.needless) : m.tunnel ? t.noLine : t.quick;
  return (
    <div className={s.box}>
      {!end && <p className={s.quote}>{moments[n].label}</p>}
      <Bars rows={[{ label: t.right, value: t.of(right, n), size: n ? (right / n) * 100 : 0 }, { label: t.cost, value: `$${num(cost)}`, size: (cost / most) * 100, bad: cost > best }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start : end ? <>{what} <strong>{right === n && cost === best && !told ? t.perfect : t.end(right, n)}</strong> {right === n && cost === best && !told ? t.both : t.again}</> : what}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setCalls([])}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setCalls([...calls, false])}>{t.pocket}</button><button type="button" className="btn btn-solid" onClick={() => setCalls([...calls, true])}>{t.call}</button></>}</div>
    </div>
  );
}
