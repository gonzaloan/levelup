"use client";
// Things to try in the lessons that design a service: free ice creams, a street's recipes, three neighbours who keep a note, ten waiters who know
// the menu by heart, a cake shop's till, money on its way, jackets on the seats, the dog's supper and a list cut into pieces. The data are toys;
// the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { byHeart, courier, cutUp, doorsteps, jackets, keepers, scoops, supper, till, unseen, type Fan, type Recipe } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), on = (x: unknown) => (x ? "" : undefined);

/** So many ice creams for each family, and four stands. How do the stands know how many have been given? */
export function Scoops({ stands, limit, locale }: { stands: number; limit: number; locale: Locale }) {
  const t = T[locale].scoops, ways = ["alone", "look", "step"] as const;
  const [how, setHow] = useState<(typeof ways)[number]>("alone"), [n, setN] = useState(0);
  const given = scoops(how, stands, limit, n), all = sum(given), end = n === limit;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={(v) => { setHow(v); setN(0); }} />
      <ul className={s.deck} aria-label={t.rail(all)}>{given.map((x, k) => <li key={k} data-free={on(!x)}><i aria-hidden>🍦</i>{x}</li>)}</ul>
      <Bars rows={[{ label: t.given, value: t.of(all, limit), size: (all / (stands * limit)) * 100, bad: all > limit }]} />
      <p className={s.say} aria-live="polite">{!n ? t.start(limit) : all <= limit ? (end ? <><strong>{t.good(all)}</strong> {t.why}</> : t.going) : how === "alone" ? <><strong>{t.over(all)}</strong> {t.apart(limit)}</> : <><strong>{t.over(all)}</strong> {t.same}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.run}</button><button type="button" className="btn" onClick={() => setN(limit)}>{t.all}</button></>}</div>
    </div>
  );
}

/** You're copying the street's recipes with three helpers. Who goes to which door, and when? */
export function Doorsteps({ houses, found, helpers, locale }: { houses: string[]; found: Recipe[]; helpers: number; locale: Locale }) {
  const t = T[locale].doorsteps;
  const [line, setLine] = useState(0), [once, setOnce] = useState(0);
  const plan = doorsteps(found, helpers, !!line, !!once), crowd = Math.max(...plan.map((m) => Math.max(...m.map((x) => m.filter((y) => y.house === x.house).length)))), seen = new Set<string>(), twice = found.length - doorsteps(found, helpers, false, true).flat().length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.order }, { value: 1, label: t.line }]} value={line} set={setLine} />
      <Choice q={t.back} options={[{ value: 0, label: t.no }, { value: 1, label: t.yes }]} value={once} set={setOnce} />
      <ol className={s.errand} aria-label={t.rail}>{plan.map((m, k) => <li key={k}><span className={s.names}>{m.map((x, i) => { const key = `${x.house}.${x.page}`, old = seen.has(key), many = m.filter((y) => y.house === x.house).length > 1; seen.add(key); return <b key={i} data-crowd={on(many)} data-old={on(old)}>{houses[x.house]} {x.page}</b>; })}</span><i>{t.min(k + 1)}</i></li>)}</ol>
      <Bars rows={[{ label: t.crowd, value: String(crowd), size: (crowd / helpers) * 100, bad: crowd > 1 }, { label: t.again, value: once ? "0" : String(twice), size: once ? 0 : (twice / 4) * 100, bad: !once }]} />
      <p className={s.say} aria-live="polite">{crowd > 1 ? <><strong>{t.angry(crowd)}</strong> {once ? t.still : t.first}</> : once ? <><strong>{t.good(plan.length)}</strong> {t.why}</> : t.copied(twice)}</p>
    </div>
  );
}

/** Three neighbours keep your note. How many do you wait for when you change it, and how many do you ask when you read it? */
export function Keepers({ people, before, now, locale }: { people: string[]; before: string; now: string; locale: Locale }) {
  const t = T[locale].keepers, n = people.length, some = range(n).map((k) => ({ value: k + 1, label: String(k + 1) })), last = people[n - 1];
  const [w, setW] = useState(1), [r, setR] = useState(1), [out, setOut] = useState(0);
  const x = keepers(n, w, r, !!out), stuck = !x.wrote.length ? "write" : !x.asked.length ? "read" : null, firm = x.sure && w < n && r < n;
  return (
    <div className={s.box}>
      <Choice q={t.write} options={some} value={w} set={setW} />
      <Choice q={t.read} options={some} value={r} set={setR} />
      <Choice q={t.where(last)} options={[{ value: 0, label: t.home }, { value: 1, label: t.away }]} value={out} set={setOut} />
      <ul className={s.boards}>{people.map((p, k) => { const gone = !!out && k === n - 1, has = x.wrote.includes(k); return <li key={p} data-in={on(x.asked.includes(k))} data-gone={on(gone)}><b>{p}{x.asked.includes(k) ? ` · ${t.asked}` : gone ? ` · ${t.away.toLowerCase()}` : ""}</b><span>{has ? now : before}</span></li>; })}</ul>
      <p className={s.say} aria-live="polite">{stuck === "write" ? <><strong>{t.cantWrite}</strong> {t.needs(w, last)}</> : stuck === "read" ? <><strong>{t.cantRead}</strong> {t.needs(r, last)}</> : !x.saw ? <><strong>{t.old(before)}</strong> {t.missed}</> : firm ? <><strong>{t.good}</strong> {t.why}</> : x.sure ? <><strong>{t.fresh(now)}</strong> {t.risky(last)}</> : <><strong>{t.luck}</strong> {t.back(last)}</>}</p>
    </div>
  );
}

/** Ten waiters, and each one knows a tenth of the menu by heart. What reaches the kitchen? */
export function Menu({ waiters, knows, soup, most, locale }: { waiters: number; knows: number; soup: number; most: number; locale: Locale }) {
  const t = T[locale].menu;
  const [who, setWho] = useState(0), [hot, setHot] = useState(0);
  const r = byHeart(waiters, knows, who > 0, who === 2, hot ? soup : 0), busy = Math.max(...r.each), usual = byHeart(waiters, knows, false, false, 0).kitchen;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[t.all, t.missing, t.spare].map((label, value) => ({ value, label }))} value={who} set={setWho} />
      <Choice q={t.ask} options={[t.mixed, t.soup].map((label, value) => ({ value, label }))} value={hot} set={setHot} />
      <ul className={s.deck} aria-label={t.rail}>{r.each.map((x, k) => <li key={k} data-free={on(!x)} data-twin={on(x > 2 * (100 / waiters))}><i aria-hidden>{who === 2 && k === waiters - 1 ? "🧑‍🎓" : "🧑‍🍳"}</i>{x || "·"}</li>)}</ul>
      <Bars rows={[{ label: t.kitchen, value: String(r.kitchen), size: Math.min(100, r.kitchen * 5), bad: r.kitchen > most }, { label: t.busiest, value: String(busy), size: busy, bad: busy > 2 * (100 / waiters) }]} />
      <p className={s.say} aria-live="polite">{hot ? <><strong>{t.queue(busy)}</strong> {t.idle}</> : who === 1 ? <><strong>{t.burst(r.kitchen, Math.round(r.kitchen / usual))}</strong> {t.over(most)}</> : who === 2 ? <><strong>{t.good}</strong> {t.why}</> : t.start(r.kitchen, most)}</p>
    </div>
  );
}

/** You're at a cake shop's till, and strange things happen. Three decisions, one after another. */
export function Till({ price, locale }: { price: number; locale: Locale }) {
  const t = T[locale].till, order = [1, 0, 1];
  const [did, setDid] = useState<boolean[]>([]);
  const k = did.length, end = k === t.events.length, r = till(did), right = r.charged === 1 && r.cakes === 1;
  return (
    <div className={s.box}>
      <p className={s.name}>{end ? t.close : t.events[k].what}</p>
      {!end && <div className={s.moves}>{(order[k] ? [false, true] : [true, false]).map((ok) => <button key={String(ok)} type="button" className="btn" onClick={() => setDid([...did, ok])}>{ok ? t.events[k].good : t.events[k].bad}</button>)}</div>}
      <Bars rows={[{ label: t.charged, value: `$${r.charged * price}`, size: k ? (r.charged / 3) * 100 : 33, bad: r.charged > 1 }, { label: t.cakes, value: String(r.cakes), size: (r.cakes / 4) * 100, bad: r.cakes > 1 }]} />
      <p className={s.say} aria-live="polite">{!k ? t.start(price) : <><strong>{did[k - 1] ? t.events[k - 1].fine : t.events[k - 1].oops}</strong>{end && <> {right ? t.why : t.lost(r.charged, r.cakes)}</>}</>}</p>
      {end && <div className={s.moves}><button type="button" className="btn" onClick={() => setDid([])}>{T[locale].again}</button></div>}
    </div>
  );
}

/** Money that goes from Ana's bank to Luis's. What's done first, and what if the light goes out halfway? */
export function Courier({ from, to, n, locale }: { from: number; to: number; n: number; locale: Locale }) {
  const t = T[locale].courier, ways = ["give", "take", "note"] as const, all = from + to;
  const [how, setHow] = useState<(typeof ways)[number]>("give"), [cut, setCut] = useState(0), [back, setBack] = useState(false);
  const r = courier(how, from, to, n, !!cut, back), total = r.from + r.way + r.to, half = !!cut && !(how === "note" && back);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={how} set={(v) => { setHow(v); setBack(false); }} />
      <Choice q={t.light} options={[{ value: 0, label: t.fine }, { value: 1, label: t.out }]} value={cut} set={(v) => { setCut(v); setBack(false); }} />
      <Bars rows={[{ label: "Ana", value: `$${r.from}`, size: (r.from / (all + n)) * 100 }, ...(how === "note" ? [{ label: t.way, value: `$${r.way}`, size: (r.way / (all + n)) * 100 }] : []), { label: "Luis", value: `$${r.to}`, size: (r.to / (all + n)) * 100 }, { label: t.total, value: `$${total}`, size: (total / (all + n)) * 100, bad: total !== all }]} />
      <p className={s.say} aria-live="polite">{!cut ? t.ok : back && half ? <><strong>{how === "give" ? t.stillMore : t.stillLess}</strong> {t.nobody}</> : back ? <><strong>{t.good}</strong> {t.why}</> : how === "give" ? <><strong>{t.more(total - all)}</strong> {t.both}</> : how === "take" ? <><strong>{t.less(all - total)}</strong> {t.neither}</> : t.waits(n)}</p>
      {!!cut && !back && <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setBack(true)}>{t.on}</button></div>}
    </div>
  );
}

/** Three seats, and people who leave their jacket on one while they go to pay. What's a jacket worth? */
export function Jackets({ fans, seats, mins, locale }: { fans: Fan[]; seats: number; mins: number; locale: Locale }) {
  const t = T[locale].jackets, rules = ["none", "ever", "timed"] as const;
  const [rule, setRule] = useState<(typeof rules)[number]>("none"), [n, setN] = useState(0);
  const all = jackets(fans, seats, rule, mins), seen = all.slice(0, n), last = seen.at(-1), end = n === all.length, sold = seen.filter((x) => x.what === "pay").length, now = last?.at ?? 0;
  const seat = (k: number) => { const paid = seen.find((x) => x.what === "pay" && x.seat === k); if (paid) return { icon: "🎟️", who: paid.who, sold: true }; const sat = seen.filter((x) => (x.what === "sit" || x.what === "move") && x.seat === k).at(-1); return sat && rule !== "none" && (rule === "ever" || sat.at + mins >= now) ? { icon: "🧥", who: sat.who, sold: false } : { icon: "💺", who: "", sold: false }; };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={rules.map((x) => ({ value: x, label: t[x] }))} value={rule} set={(v) => { setRule(v); setN(0); }} />
      <ul className={s.deck} aria-label={t.rail}>{range(seats).map((k) => { const x = seat(k); return <li key={k} data-sold={on(x.sold)} data-free={on(!x.who)}><i aria-hidden>{x.icon}</i>{x.who || t.seat(k + 1)}</li>; })}</ul>
      <Bars rows={[{ label: t.sold, value: t.of(sold, seats), size: (sold / seats) * 100, bad: end && sold < seats }]} />
      <p className={s.say} aria-live="polite">{!last ? t.start : <>{t.at(last.at)} {last.what === "none" ? t.full(last.who) : t[last.what](last.who, last.seat + 1)}{end && <> <strong>{rule === "timed" ? t.good : rule === "ever" ? t.empty : t.fight}</strong> {rule === "timed" ? t.why : null}</>}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.next}</button>}</div>
    </div>
  );
}

/** Somebody has to feed the dog at eight. What's the rule, and what happens to Leo? */
export function Supper({ locale }: { locale: Locale }) {
  const t = T[locale].supper, rules = ["none", "name", "clock", "bowl"] as const, leos = ["well", "before", "after"] as const;
  const [rule, setRule] = useState<(typeof rules)[number]>("none"), [leo, setLeo] = useState<(typeof leos)[number]>("well");
  const n = supper(rule, leo), always = leos.every((x) => supper(rule, x) === 1);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={rules.map((x) => ({ value: x, label: t[x] }))} value={rule} set={setRule} />
      <Choice q={t.leo} options={leos.map((x) => ({ value: x, label: t[x] }))} value={leo} set={setLeo} />
      <Bars rows={[{ label: t.suppers, value: `${"🥣".repeat(n) || "—"} ${n}`, size: (n / 2) * 100, bad: n !== 1 }]} />
      <p className={s.say} aria-live="polite"><strong>{n === 1 ? t.one : n ? t.two : t.zero}</strong> {always ? t.why : rule === "none" ? (leo === "before" ? t.luck : t.both) : rule === "name" ? (leo === "before" ? t.taken : leo === "after" ? t.doubt : t.easy) : leo === "before" ? t.mia : leo === "after" ? t.late : t.easy}</p>
    </div>
  );
}

/** A list cut into pieces. You change something: how many pieces does the other side not have yet? */
export function Scissors({ text, more, swap, first, size, locale }: { text: string; more: string; swap: [string, string]; first: string; size: number; locale: Locale }) {
  const t = T[locale].scissors, versions = [text + more, text.replace(swap[0], swap[1]), first + text];
  const [comma, setComma] = useState(0), [did, setDid] = useState(0);
  const old = cutUp(text, !!comma, size), now = cutUp(versions[did], !!comma, size), fresh = unseen(old, now), send = fresh.filter(Boolean).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.fixed(size) }, { value: 1, label: t.comma }]} value={comma} set={setComma} />
      <Choice q={t.change} options={[t.end(more.trim().replace(",", "")), t.middle(swap[0], swap[1]), t.start(first.trim().replace(",", ""))].map((label, value) => ({ value, label }))} value={did} set={setDid} />
      <ol className={s.strip} aria-label={t.rail}>{now.map((x, k) => <li key={k} data-new={on(fresh[k])}>{x.replace(/ /g, "␣")}</li>)}</ol>
      <Bars rows={[{ label: t.send, value: t.of(send, now.length), size: (send / now.length) * 100, bad: send > now.length / 2 }]} />
      <p className={s.say} aria-live="polite">{send > now.length / 2 ? <><strong>{t.shift}</strong> {t.slid(first.length)}</> : did === 2 ? <><strong>{t.good}</strong> {t.why}</> : t.few}</p>
    </div>
  );
}
