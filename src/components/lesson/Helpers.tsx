"use client";
// Things to try in the lessons that design an assistant: who can open each folder, who gives the money back, a buffet, a friend who whispers, a till
// roll and somebody on the phone. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { buffet, keylist, refunds, silence, totals, whisper, type Claim, type Guest, type Sold } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** Two people change teams at 10:07. The assistant looks at a copy of the list of keys. For how long is each one treated as before? */
export function Keylist({ at, every, people, locale }: { at: number; every: number[]; people: [string, string]; locale: Locale }) {
  const t = T[locale].keylist;
  const [n, setN] = useState(every[0]), [ring, setRing] = useState(0);
  const r = keylist(at, n, !!ring), most = keylist(at, every[0], false).lost, size = (x: number) => Math.min(100, Math.sqrt(x / most) * 100);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={every.map((x) => ({ value: x, label: t.every(x) }))} value={n} set={setN} />
      <Choice q={t.before} options={[{ value: 0, label: t.trust }, { value: 1, label: t.ring }]} value={ring} set={setRing} />
      <Bars rows={[{ label: t.lost(people[0]), value: t.time(r.lost), size: size(r.lost), bad: r.lost > 1 }, { label: t.given(people[1]), value: t.time(r.given), size: size(r.given), bad: r.given > 1 }]} />
      <p className={s.say} aria-live="polite">{r.lost > 1 ? <><strong>{t.leak(people[0], t.time(r.lost))}</strong> {n === every[0] ? t.ask : t.still}</> : r.given > 1 ? <><strong>{t.shut(people[0])}</strong> {t.other(people[1], t.time(r.given))}</> : ring ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.near}</strong> {t.last}</>}</p>
    </div>
  );
}

/** Four people ask for their money back, and not all of them are telling the truth. Who decides? */
export function Refunds({ claims, limits, locale }: { claims: (Claim & { who: string; says: string })[]; limits: number[]; locale: Locale }) {
  const t = T[locale].refunds, ways = ["heart", "sign", "till"] as const;
  const [way, setWay] = useState<(typeof ways)[number]>("heart"), [limit, setLimit] = useState(limits[1]);
  const r = refunds(claims, way, limit), lost = claims.reduce((a, c, k) => a + (r[k] === "paid" && !c.own ? c.amount : 0), 0), most = claims.reduce((a, c) => a + (c.own ? 0 : c.amount), 0), sad = claims.filter((c, k) => c.own && r[k] === "no").length, boss = r.filter((x) => x === "boss").length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={ways.map((x) => ({ value: x, label: t[x] }))} value={way} set={setWay} />
      {way !== "heart" && <Choice q={t.limit} options={limits.map((x) => ({ value: x, label: `$${x}` }))} value={limit} set={setLimit} />}
      <ul className={s.boards}>{claims.map((c, k) => <li key={k} data-in={on(r[k] === "paid" && c.own)} data-bad={on((r[k] === "paid") !== c.own && r[k] !== "boss")}><b>{c.who} · ${c.amount}</b>{c.says}<em>{r[k] === "paid" ? t.paid : r[k] === "no" ? t.no : t.boss}</em></li>)}</ul>
      <Bars rows={[{ label: t.lost, value: `$${lost}`, size: (lost / most) * 100, bad: lost > 0 }]} />
      <p className={s.say} aria-live="polite">{way === "heart" ? <><strong>{t.all(lost)}</strong> {t.kind}</> : way === "sign" ? <><strong>{t.talked(lost)}</strong> {sad ? t.sad : t.high}</> : boss ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.quick}</strong> {t.risk(limit)}</>}</p>
    </div>
  );
}

/** A free buffet, and one guest who brings a pot. What do you limit so that there's food for everybody? */
export function Buffet({ guests, food, trips, grams, locale }: { guests: (Guest & { who: string })[]; food: number; trips: number; grams: number; locale: Locale }) {
  const t = T[locale].buffet;
  const [rule, setRule] = useState<"none" | "trips" | "grams">("none");
  const r = buffet(guests, food, rule, rule === "trips" ? trips : grams), wants = guests.map((g) => g.trips * g.plate), hungry = guests.filter((_, k) => r.eaten[k] < Math.min(wants[k], grams)).length, big = guests[wants.indexOf(Math.max(...wants))].who, most = Math.max(...buffet(guests, food, "none", 0).eaten);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "none", label: t.none }, { value: "trips", label: t.trips(trips) }, { value: "grams", label: t.grams(grams) }]} value={rule} set={setRule} />
      <Bars rows={guests.map((g, k) => ({ label: g.who, value: t.g(r.eaten[k]), size: (r.eaten[k] / most) * 100, bad: r.eaten[k] < Math.min(wants[k], grams) }))} />
      <p className={s.say} aria-live="polite">{rule === "none" ? <><strong>{t.gone(hungry)}</strong> {t.pot(big)}</> : hungry ? <><strong>{t.same}</strong> {t.twice(big)}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** You type, and a friend whispers the rest. When do they think, and how long does it take them? */
export function Whisper({ text, wait, think, locale }: { text: string; wait: number; think: number[]; locale: Locale }) {
  const t = T[locale].whisper;
  const [w, setW] = useState(0), [who, setWho] = useState(0);
  const r = whisper(text, w, think[who]), letters = [...text], total = letters.filter((c) => c !== " ").length, late = r.asked.length - r.shown.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.each }, { value: wait, label: t.pause }]} value={w} set={setW} />
      <Choice q={t.who} options={[t.quick, t.wise].map((label, value) => ({ value, label }))} value={who} set={setWho} />
      <ol className={s.strip} aria-label={t.rail}>{letters.map((c, k) => c === " " ? <li key={k} data-gap="" aria-hidden /> : <li key={k} data-new={on(r.shown.includes(k))} data-late={on(r.asked.includes(k) && !r.shown.includes(k))}>{c}{r.shown.includes(k) && <> 💡<span className="sr-only">{t.here}</span></>}</li>)}</ol>
      <Bars rows={[{ label: t.asked, value: String(r.asked.length), size: (r.asked.length / total) * 100, bad: late > 2 }, { label: t.shown, value: String(r.shown.length), size: (r.shown.length / total) * 100 }]} />
      <p className={s.say} aria-live="polite">{who ? <><strong>{t.end}</strong> {t.knows}</> : late ? <><strong>{t.bin(late)}</strong> {t.already}</> : <><strong>{t.good}</strong> {t.why}</>}</p>
    </div>
  );
}

/** A till roll with a line for each thing, and the ticket's total repeated in each one. How much was sold? */
export function Totals({ lines, who, locale }: { lines: (Sold & { what: string })[]; who: string; locale: Locale }) {
  const t = T[locale].totals;
  const [col, setCol] = useState(1), [less, setLess] = useState(0);
  const sum = totals(lines, !!col, !!less), whole = (n: number) => totals(lines.filter((l) => l.ticket === n), false, false), many = Math.max(...lines.map((l) => lines.filter((x) => x.ticket === l.ticket).length)), big = lines.find((l) => lines.filter((x) => x.ticket === l.ticket).length === many)!.ticket;
  return (
    <div className={s.box}>
      <table className={s.till}>
        <thead><tr><th scope="col">{t.ticket}</th><th scope="col">{t.what}</th><th scope="col">{t.price}</th><th scope="col">{t.total}</th></tr></thead>
        <tbody>{lines.map((l, k) => { const off = on(less && l.back); return <tr key={k}><td>{l.ticket}</td><td>{l.what}</td><td data-on={on(!col)} data-off={off}>${l.price}</td><td data-on={on(col)} data-off={off}>${whole(l.ticket)}</td></tr>; })}</tbody>
      </table>
      <Choice q={t.q} options={[{ value: 1, label: t.byTotal }, { value: 0, label: t.byPrice }]} value={col} set={setCol} />
      <Choice q={t.back(who)} options={[{ value: 0, label: t.yes }, { value: 1, label: t.no }]} value={less} set={setLess} />
      <Bars rows={[{ label: t.sold, value: `$${sum}`, size: sum, bad: !!col }]} />
      <p className={s.say} aria-live="polite">{col ? <><strong>{t.wrong(sum)}</strong> {t.dup(whole(big), many)}</> : <><strong>{t.good(sum)}</strong> {t.both(totals(lines, false, false), totals(lines, false, true))}</>}</p>
    </div>
  );
}

/** Somebody calls, and stops to think now and then. After how much silence does the assistant start to talk? */
export function Silence({ says, waits, meaning, locale }: { says: { text: string; pause: number; done: boolean }[]; waits: number[]; meaning: number; locale: Locale }) {
  const t = T[locale].silence;
  const [at, setAt] = useState(0);
  const clever = at === waits.length, wait = clever ? meaning : waits[at], cut = silence(says, wait, clever);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[...waits.map((x, value) => ({ value, label: t.after(x) })), { value: waits.length, label: t.sense }]} value={at} set={setAt} />
      <ol className={s.talk}>{says.flatMap((x, k) => [<li key={k}><b>{t.you}</b>{x.text}</li>, ...(cut.includes(k) ? [<li key={`c${k}`} data-who="1" data-odd=""><b>{t.it}</b>{t.cut}</li>] : x.done ? [<li key={`a${k}`} data-who="2"><b>{t.it} · {t.later(wait)}</b>{t.ok}</li>] : [])])}</ol>
      <Bars rows={[{ label: t.cuts, value: String(cut.length), size: cut.length * 50, bad: cut.length > 0 }, { label: t.quiet, value: t.s(wait), size: (wait / Math.max(...waits)) * 100, bad: wait >= 2 }]} />
      <p className={s.say} aria-live="polite">{clever ? <><strong>{t.good}</strong> {t.why}</> : cut.length > 1 ? <><strong>{t.rude(cut.length)}</strong> {t.think}</> : cut.length ? <><strong>{t.once}</strong> {t.slow}</> : <><strong>{t.long}</strong> {t.hello}</>}</p>
    </div>
  );
}
