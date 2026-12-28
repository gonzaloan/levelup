"use client";
// Things to try in the lessons about working with people: a kitchen, a vote on a lift, a mechanic who explains, a burst pipe, three friends who are stuck
// and a story to tell. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { chef, leak, mechanic, neighbours, tale, type Piece } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const on = (x: unknown) => (x ? "" : undefined);

/** You cook very well. Do you cook every day, or do you teach the others? */
export function Chef({ days, mine, cooks, each, more, locale }: { days: number[]; mine: number; cooks: number; each: number; more: number; locale: Locale }) {
  const t = T[locale].chef;
  const [teach, setTeach] = useState(0), [n, setN] = useState(days[0]);
  const total = (k: number) => chef(n, mine, cooks, each, more, k), a = total(0), b = total(cooks), top = Math.max(a, b), away = cooks * (each + (teach ? more : 0));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.cook }, { value: 1, label: t.teach(cooks) }]} value={teach} set={setTeach} />
      <Choice q={t.when} options={days.map((value, k) => ({ value, label: k ? t.month(value) : t.week(value) }))} value={n} set={setN} />
      <Bars rows={[{ label: t.cook, value: t.dishes(a), size: (a / top) * 100, off: !!teach }, { label: t.teach(cooks), value: t.dishes(b), size: (b / top) * 100, off: !teach }, { label: t.away, value: t.dishes(away), size: (away / (cooks * (each + more))) * 100, bad: !teach }]} />
      <p className={s.say} aria-live="polite">{n === days[0] ? teach ? <><strong>{t.fewer(a - b)}</strong> {t.wait}</> : <><strong>{t.best}</strong> {t.look}</> : teach ? <><strong>{t.good(b - a)}</strong> {t.why}</> : <><strong>{t.stuck(b - a)}</strong> {t.only}</>}</p>
    </div>
  );
}

/** Five neighbours vote on a lift tomorrow. Who do you go to see today? */
export function Neighbours({ people, need, locale }: { people: { who: string; fear?: string; fix?: string }[]; need: number; locale: Locale }) {
  const t = T[locale].neighbours;
  const [seen, setSeen] = useState<number[]>([]);
  const votes = neighbours(people.map((p) => !!p.fear), seen), yes = votes.filter(Boolean).length, all = people.every((p, k) => !p.fear || seen.includes(k));
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{people.map((p, k) => <button key={k} type="button" className={seen.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={seen.includes(k)} onClick={() => setSeen(seen.includes(k) ? seen.filter((x) => x !== k) : [...seen, k])}>{p.who}</button>)}</div></div>
      <ul className={s.boards} aria-label={t.rail}>{people.map((p, k) => <li key={k} data-in={on(votes[k])} data-bad={on(!votes[k])}><b>{p.who}: {votes[k] ? t.yes : t.no}</b><span>{seen.includes(k) ? (p.fear ? `${p.fear} ${p.fix}` : t.already) : votes[k] ? t.keen : t.nobody}</span></li>)}</ul>
      <Bars rows={[{ label: t.votes, value: t.of(yes, people.length), size: (yes / people.length) * 100, bad: yes < need }]} />
      <p className={s.say} aria-live="polite">{!seen.length ? <><strong>{t.lost(yes)}</strong> {t.surprise}</> : yes < need ? <><strong>{t.still(yes, need)}</strong> {t.more}</> : all ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.enough(yes)}</strong> {t.quiet}</>}</p>
    </div>
  );
}

/** The mechanic explains what's wrong with your car. In what order, and how long do you listen? */
export function Mechanic({ lines, patience, locale }: { lines: { text: string; secs: number; tells?: string }[]; patience: number[]; locale: Locale }) {
  const t = T[locale].mechanic, found = lines.map((_, k) => k);
  const [back, setBack] = useState(0), [p, setP] = useState(patience[0]);
  const order = back ? [...found].reverse() : found, got = mechanic(lines.map((x) => x.secs), order, p), knows = lines.filter((x, k) => x.tells && got.includes(k)), wanted = lines.filter((x) => x.tells), ok = knows.length === wanted.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 0, label: t.found }, { value: 1, label: t.useful }]} value={back} set={setBack} />
      <Choice q={t.how} options={patience.map((value) => ({ value, label: t.secs(value) }))} value={p} set={setP} />
      <ul className={s.boards} aria-label={t.rail}>{order.map((k) => <li key={k} data-in={on(got.includes(k) && lines[k].tells)} data-gone={on(!got.includes(k))}><span>{lines[k].text}</span>{!got.includes(k) && <small>{t.missed}</small>}</li>)}</ul>
      <Bars rows={[{ label: t.knows, value: t.of(knows.length, wanted.length), size: (knows.length / wanted.length) * 100, bad: !ok }]} />
      <p className={s.say} aria-live="polite">{!ok ? <><strong>{t.lost}</strong> {t.end}</> : back ? <><strong>{t.good}</strong> {t.why}</> : <><strong>{t.luck}</strong> {t.busy}</>}</p>
    </div>
  );
}

/** There's water all over the floor. What do you do first, and is anybody in charge? */
export function Leak({ rate, find, tap, muddle, locale }: { rate: number; find: number; tap: number; muddle: number; locale: Locale }) {
  const t = T[locale].leak;
  const [first, setFirst] = useState<"find" | "tap">("find"), [chief, setChief] = useState(0);
  const min = leak(find, tap, muddle, first, !!chief), most = leak(find, tap, muddle, "find", false), litres = min * rate;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "find", label: t.find }, { value: "tap", label: t.tap }]} value={first} set={setFirst} />
      <Choice q={t.who} options={[{ value: 0, label: t.all }, { value: 1, label: t.one }]} value={chief} set={setChief} />
      <Bars rows={[{ label: t.minutes, value: t.min(min), size: (min / most) * 100, bad: min > 5 }, { label: t.water, value: t.l(litres), size: (min / most) * 100, bad: min > 5 }]} />
      <p className={s.say} aria-live="polite">{first === "find" ? <><strong>{t.wet(litres)}</strong> {chief ? t.cause : t.mess}</> : chief ? <><strong>{t.good(litres)}</strong> {t.why}</> : <><strong>{t.better(litres)}</strong> {t.thought}</>}</p>
    </div>
  );
}

/** Three friends who are stuck, each for a different reason. Do you tell them, ask them or open a door for them? */
export function Stuck({ people, locale }: { people: { who: string; says: string; needs: "tell" | "ask" | "open"; then: { tell: string; ask: string; open: string } }[]; locale: Locale }) {
  const t = T[locale].stuck, ways = ["tell", "ask", "open"] as const;
  const [k, setK] = useState(0), [gave, setGave] = useState<("tell" | "ask" | "open" | "")[]>(people.map(() => ""));
  const p = people[k], g = gave[k], done = people.filter((x, j) => gave[j] === x.needs).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={people.map((x, value) => ({ value, label: `${x.who}${gave[value] === x.needs ? " ✓" : ""}` }))} value={k} set={setK} />
      <blockquote className={s.quote}><b>{p.who}</b>{p.says}</blockquote>
      <Choice q={t.how} options={ways.map((x) => ({ value: x as "tell" | "ask" | "open" | "", label: t[x] }))} value={g} set={(x) => setGave(gave.map((y, j) => (j === k ? x : y)))} />
      <Bars rows={[{ label: t.done, value: t.of(done, people.length), size: (done / people.length) * 100 }]} />
      <p className={s.say} aria-live="polite">{!g ? t.start : <><strong>{g === p.needs ? t.yes : t.no}</strong> {p.then[g]}{done === people.length && <> {t.why}</>}</>}</p>
    </div>
  );
}

/** A story, in pieces, and people who listen for so many seconds. What do you tell? */
export function Tale({ pieces, limit, locale }: { pieces: (Piece & { text: string })[]; limit: number; locale: Locale }) {
  const t = T[locale].tale, asks = ["where", "mine", "did", "end", "learnt"] as const;
  const [kept, setKept] = useState<number[]>(pieces.map((_, k) => k));
  const r = tale(pieces, kept), long = r.secs > limit, missing = asks.filter((a) => !r.told.includes(a)), extra = kept.some((k) => !pieces[k].tells);
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{pieces.map((p, k) => <button key={k} type="button" className={kept.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={kept.includes(k)} onClick={() => setKept(kept.includes(k) ? kept.filter((x) => x !== k) : [...kept, k])}>{p.text} · {t.secs(p.secs)}</button>)}</div></div>
      <ul className={s.names} aria-label={t.rail}>{asks.map((a) => <li key={a} data-off={on(!r.told.includes(a))}>{t[a]}</li>)}</ul>
      <Bars rows={[{ label: t.time, value: t.secs(r.secs), size: Math.min(100, (r.secs / limit) * 100), bad: long }]} />
      <p className={s.say} aria-live="polite">{long ? <><strong>{t.long(limit)}</strong> {t.sleep}</> : missing.length ? <><strong>{t.gap}</strong> {t.which(t[missing[0]])}</> : extra ? <><strong>{t.fits}</strong> {t.cut}</> : <><strong>{t.good(r.secs)}</strong> {t.why}</>}</p>
    </div>
  );
}
