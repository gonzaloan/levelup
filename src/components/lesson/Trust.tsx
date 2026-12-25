"use client";
// Things to try in the lessons about trusting a measurement: two inspectors, a highlighter, a task tried many times, two
// signs that are the same one, an exam that leaked, a gate, a recipe with versions, a bill added up by friends, a coffee
// machine and a detector that beeps. The people and the scores are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { agree, enters, fooled, sift, streak, tally, wander } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** The reader inspects a few rooms with no rule, compares with two other people, and then does it again with a written rule. */
export function Inspect({ first, rule, then, people, locale }: { first: { text: string; a: boolean; b: boolean }[]; rule: string; then: { text: string; ok: boolean }[]; people: [string, string]; locale: Locale }) {
  const t = T[locale].inspect;
  const [part, setPart] = useState(0), [marks, setMarks] = useState<(boolean | undefined)[]>([]), [seen, setSeen] = useState(false);
  const rooms: { text: string }[] = part ? then : first, full = rooms.every((_, k) => marks[k] !== undefined), mine = marks as boolean[];
  const a = part ? then.map((x) => x.ok) : first.map((x) => x.a), b = part ? a : first.map((x) => x.b), n = rooms.length;
  const go = (p: number) => { setPart(p); setMarks([]); setSeen(false); };
  return (
    <div className={s.box}>
      {part === 1 && <p className={s.quote}><b>{t.rule}</b>{rule}</p>}
      <p className={s.tag}>{t.q}</p>
      <ol className={s.inspect}>{rooms.map((x, k) => (
        <li key={k}>
          <span>{x.text}</span>
          <div role="group" aria-label={x.text}>{[true, false].map((v) => <button key={String(v)} type="button" className={marks[k] === v ? "btn btn-solid" : "btn"} aria-pressed={marks[k] === v} disabled={seen} onClick={() => setMarks(range(n).map((i) => (i === k ? v : marks[i])))}>{v ? t.yes : t.no}</button>)}</div>
          {seen && <em data-bad={a[k] !== mine[k] || b[k] !== mine[k] ? "" : undefined}>{part ? t.both(people.join(` ${t.and} `), a[k] ? t.yes : t.no) : `${people[0]}: ${a[k] ? t.yes : t.no}. ${people[1]}: ${b[k] ? t.yes : t.no}.`}</em>}
        </li>))}</ol>
      {seen && <Bars rows={[{ label: t.pair(people[0], people[1]), value: t.of(agree(a, b).same, n), size: (100 * agree(a, b).same) / n, bad: !part }, ...(part ? [{ label: t.you(people.join(` ${t.and} `)), value: t.of(agree(mine, a).same, n), size: (100 * agree(mine, a).same) / n }] : people.map((p, k) => ({ label: t.you(p), value: t.of(agree(mine, k ? b : a).same, n), size: (100 * agree(mine, k ? b : a).same) / n })))]} />}
      <p className={s.say} aria-live="polite">{!seen ? t.start(marks.filter((x) => x !== undefined).length, n) : part ? t.good : t.bad}</p>
      <div className={s.moves}>
        {!seen ? <button type="button" className="btn btn-solid" disabled={!full} onClick={() => setSeen(true)}>{t.compare}</button> : part ? <button type="button" className="btn" onClick={() => go(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => go(1)}>{t.write}</button>}
      </div>
    </div>
  );
}

/** Sentence by sentence: which line of the notes backs it? Or none of them. */
export function Highlight({ notes, claims, locale }: { notes: string[]; claims: { text: string; line: number; twist?: string }[]; locale: Locale }) {
  const t = T[locale].highlight;
  const [k, setK] = useState(0), [tried, setTried] = useState<number | null>(null);
  const end = k === claims.length, now = claims[k], right = !end && tried === now.line, backed = claims.filter((x) => x.line >= 0).length;
  return (
    <div className={s.box}>
      <ol className={s.lines} aria-label={t.notes}>{notes.map((x, i) => <li key={i} data-on={right && now.line === i ? "" : undefined}>{x}</li>)}</ol>
      {end ? (
        <>
          <ul className={s.states}>{claims.map((x, i) => <li key={i} data-state={x.line < 0 ? "missing" : undefined}><Mark ok={x.line >= 0} /><span>{x.text}<i>{x.line < 0 ? t.none : t.from(x.line + 1)} {x.twist}</i></span></li>)}</ul>
          <Bars rows={[{ label: t.share, value: t.of(backed, claims.length), size: (100 * backed) / claims.length }]} />
          <p className={s.say} aria-live="polite"><strong>{t.score(backed, claims.length)}</strong> {t.end}</p>
          <div className={s.moves}><button type="button" className="btn" onClick={() => { setK(0); setTried(null); }}>{T[locale].again}</button></div>
        </>
      ) : (
        <>
          <p className={s.quote}><b>{t.said}</b>{now.text}</p>
          <Choice q={t.q} options={[...notes.map((_, i) => ({ value: i, label: t.line(i + 1) })), { value: -1, label: t.nowhere }]} value={tried ?? -2} set={(x) => { if (!right) setTried(x); }} />
          <p className={s.say} aria-live="polite">{tried === null ? t.start : right ? (now.line < 0 ? t.lost : t.found(now.line + 1)) : t.no}</p>
          <div className={s.moves}><button type="button" className="btn btn-solid" disabled={!right} onClick={() => { setK(k + 1); setTried(null); }}>{T[locale].next}</button><span>{T[locale].of(k + 1, claims.length)}</span></div>
        </>
      )}
    </div>
  );
}

/** The same tasks, tried several times: a task counts only if it went right in every one of the tries you look at. */
export function Streak({ tries, looks, locale }: { tries: string[]; looks: number[]; locale: Locale }) {
  const t = T[locale].streak, wide = tries[0].length;
  const [k, setK] = useState(looks[0]);
  const good = streak(tries, k), n = tries.length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={looks.map((x) => ({ value: x, label: t.n(x) }))} value={k} set={setK} />
      <ol className={s.streak} aria-label={t.drawn(n, k)}>{tries.map((row, i) => { const bad = row.slice(0, k).includes("x"); return (
        <li key={i} data-bad={bad ? "" : undefined}><b>{i + 1}</b><span aria-hidden>{range(wide).map((j) => <i key={j} data-try={j < k ? (row[j] === "x" ? "bad" : "good") : undefined}>{j < k && row[j] === "x" ? "✕" : ""}</i>)}</span><Mark ok={!bad} /></li>); })}</ol>
      <Bars rows={[{ label: t.always, value: t.of(good, n), size: (100 * good) / n, bad: good < n / 2 }]} />
      <p className={s.say} aria-live="polite">{k === 1 ? t.one(good, n) : k === wide ? t.all(good, n, k) : t.some(good, n, k)}</p>
    </div>
  );
}

/** Two signs that are really the same one. Day by day, one of them seems to win; then a hundred cafés do the same. */
export function Peek({ seed, from, days, margin, cafes, locale }: { seed: number; from: number; days: number; margin: number; cafes: number; locale: Locale }) {
  const t = T[locale].peek, W = 300, H = 170, top = 7;
  const [d, setD] = useState(1), [stop, setStop] = useState(0), [how, setHow] = useState<"" | "daily" | "end">("");
  const walk = wander(seed, days, margin), now = walk[d - 1], out = Math.abs(now.lead) > now.luck, end = d === days || stop > 0;
  const x = (k: number) => 14 + ((W - 28) * k) / (days - 1), y = (v: number) => H / 2 - (v * (H / 2 - 8)) / top;
  const band = [...walk.map((w, k) => `${x(k)},${y(w.luck)}`), ...walk.map((w, k) => `${x(k)},${y(-w.luck)}`).reverse()].join(" ");
  const many = range(cafes).map((k) => { const w = wander(from + k, days, margin); return how === "daily" ? fooled(w) > 0 : Math.abs(w[days - 1].lead) > w[days - 1].luck; }), won = many.filter(Boolean).length;
  return (
    <div className={s.box}>
      <svg className={s.peek} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.drawn(d, now.lead.toFixed(1), out)}>
        <polygon points={band} /><path d={`M8 ${H / 2}H${W - 8}`} />
        <polyline points={walk.slice(0, d).map((w, k) => `${x(k)},${y(w.lead)}`).join(" ")} />
        {walk.slice(0, d).map((w, k) => <circle key={k} cx={x(k)} cy={y(w.lead)} r={k === d - 1 ? 5.5 : 3.2} data-out={Math.abs(w.lead) > w.luck ? "" : undefined} />)}
      </svg>
      <p className={s.ends}><span>{t.from}</span><span>{t.to(days)}</span></p>
      <ul className={s.key}><li><i data-part="free" />{t.area}</li></ul>
      <p className={s.say} aria-live="polite"><strong>{t.lead(d, now.lead)}</strong> {stop ? t.stopped(stop) : d === days ? t.last : out ? t.out : t.inside}</p>
      <div className={s.moves}>
        {end ? <button type="button" className="btn" onClick={() => { setD(1); setStop(0); setHow(""); }}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setD(d + 1)}>{t.next}</button><button type="button" className="btn" disabled={!out} onClick={() => setStop(d)}>{t.stop}</button></>}
      </div>
      {end && <>
        <Choice q={t.cafes(cafes)} options={[{ value: "daily" as "" | "daily" | "end", label: t.daily }, { value: "end", label: t.once }]} value={how} set={setHow} />
        {how && <><div className={s.dots} data-plain="" role="img" aria-label={t.won(won, cafes)}>{many.map((m, k) => <i key={k} data-out={m ? "" : undefined} />)}</div>
          <p className={s.say} aria-live="polite"><strong>{t.won(won, cafes)}</strong> {how === "daily" ? t.many : t.few}</p></>}
      </>}
    </div>
  );
}

/** The same candidates in three tests: the order changes with what you ask them. */
export function League({ people, tests, locale }: { people: { name: string; scores: number[] }[]; tests: { label: string; note: string }[]; locale: Locale }) {
  const t = T[locale].league;
  const [k, setK] = useState(0);
  const order = range(people.length).sort((a, b) => people[b].scores[k] - people[a].scores[k]);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={tests.map((x, i) => ({ value: i, label: x.label }))} value={k} set={setK} />
      <p className="sr-only" aria-live="polite">{order.map((i, r) => `${r + 1}. ${people[i].name}: ${people[i].scores[k]}`).join(", ")}</p>
      <div className={s.league} style={{ height: people.length * 54 - 6 }} aria-hidden>{people.map((p, i) => { const r = order.indexOf(i); return <div key={i} data-first={r ? undefined : ""} style={{ transform: `translateY(${r * 54}px)` }}><b>{r + 1}</b><span>{p.name}</span><i><i style={{ width: `${p.scores[k]}%` }} /></i><em>{p.scores[k]}</em></div>; })}</div>
      <p className={s.say} aria-live="polite">{tests[k].note}</p>
    </div>
  );
}

/** Changes that want to get in, and the reader's rule at the door: look at the average or at each group, and how much may be lost. */
export function Gate({ groups, before, changes, slacks, locale }: { groups: string[]; before: number[]; changes: { label: string; after: number[]; bad: boolean }[]; slacks: number[]; locale: Locale }) {
  const t = T[locale].gate;
  const [by, setBy] = useState<"mean" | "group">("mean"), [slack, setSlack] = useState(slacks[0]);
  const pass = changes.map((c) => enters(before, c.after, by, slack)), slipped = changes.filter((c, k) => c.bad && pass[k]).length, stopped = changes.filter((c, k) => !c.bad && !pass[k]).length;
  const change = (a: number, b: number) => { const d = Math.round(b - a); return d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "0"; };
  return (
    <div className={s.box}>
      <Choice q={t.by} options={[{ value: "mean" as const, label: t.mean }, { value: "group" as const, label: t.group }]} value={by} set={setBy} />
      <Choice q={t.slack} options={slacks.map((x) => ({ value: x, label: t.points(x) }))} value={slack} set={setSlack} />
      <ul className={s.gate}>{changes.map((c, k) => (
        <li key={k} data-in={pass[k] ? "" : undefined}>
          <b>{c.label}</b><span>{by === "mean" ? <i>{t.average}: {change(mean(before), mean(c.after))}</i> : groups.map((g, j) => <i key={g}>{g}: {change(before[j], c.after[j])}</i>)}</span>
          <em data-bad={pass[k] === c.bad ? "" : undefined}><Mark ok={pass[k] !== c.bad} />{pass[k] ? (c.bad ? t.slipped : t.fine) : c.bad ? t.caught : t.stopped}</em>
        </li>))}</ul>
      <p className={s.say} aria-live="polite">{!slipped && !stopped ? <strong>{t.good}</strong> : t.say(slipped, stopped)}{by === "mean" && slipped > 0 && ` ${t.hidden}`}</p>
    </div>
  );
}

/** A recipe that people keep changing: on one sheet, or with a new page each time and a clip on the one in use. */
export function Pages({ sheets, trouble, lost, back, locale }: { sheets: string[]; trouble: string; lost: string; back: string; locale: Locale }) {
  const t = T[locale].pages;
  const [keep, setKeep] = useState(0), [n, setN] = useState(1), [use, setUse] = useState(0), [asked, setAsked] = useState(false);
  const full = n === sheets.length, reset = (k: number) => { setKeep(k); setN(1); setUse(0); setAsked(false); };
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.ways.map((x, k) => ({ value: k, label: x }))} value={keep} set={reset} />
      <ol className={s.pages}>{(keep ? range(n) : [n - 1]).map((k) => <li key={keep ? k : "one"} data-use={k === use || !keep ? "" : undefined}><b>{keep ? t.page(k + 1) : t.sheet}{(k === use || !keep) && <em>{t.use}</em>}</b>{sheets[k]}</li>)}</ol>
      <p className={s.say} aria-live="polite">{!full ? t.start : !asked ? <strong>{trouble}</strong> : keep ? back : lost}</p>
      <div className={s.moves}>
        {!full ? <button type="button" className="btn btn-solid" onClick={() => { setN(n + 1); setUse(n); }}>{t.change}</button> : !asked ? <button type="button" className="btn btn-solid" onClick={() => { setAsked(true); if (keep) setUse(use - 1); }}>{t.undo}</button> : <button type="button" className="btn" onClick={() => reset(keep)}>{T[locale].again}</button>}
      </div>
    </div>
  );
}

/** Friends who add up the same bill, one by one: the answers pile up, and how much they agree says how far to trust them. */
export function Tally({ cases, locale }: { cases: { label: string; answers: string[]; right: string; note: string }[]; locale: Locale }) {
  const t = T[locale].tally;
  const [k, setK] = useState(0), [n, setN] = useState(1);
  const { answers, right, note } = cases[k], all = answers.length, piles = tally(answers.slice(0, n)), end = n === all, top = piles[0];
  return (
    <div className={s.box}>
      <Choice q={t.q} options={cases.map((x, i) => ({ value: i, label: x.label }))} value={k} set={(x) => { setK(x); setN(1); }} />
      <Bars rows={piles.map((p, i) => ({ label: p.text, value: t.votes(p.votes), size: (100 * p.votes) / all, off: end && i > 0 }))} />
      <p className={s.say} aria-live="polite">{end ? <><strong>{t.end(top.votes, all, top.text, right)}</strong> {note}</> : n === 1 ? t.first : t.so(top.votes, n, top.text)}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={end} onClick={() => setN(n + 1)}>{t.ask}</button><button type="button" className="btn" disabled={n === 1} onClick={() => setN(1)}>{T[locale].again}</button><span>{T[locale].of(n, all)}</span></div>
    </div>
  );
}

/** A grid of combinations with hidden scores: the reader tries a few, the machine tries them all, and then somebody else judges. */
export function Tune({ rows, cols, mine, others, tries, locale }: { rows: string[]; cols: string[]; mine: number[][]; others: number[][]; tries: number; locale: Locale }) {
  const t = T[locale].tune, all = rows.length * cols.length;
  const [seen, setSeen] = useState<number[]>([]), [auto, setAuto] = useState(false), [who, setWho] = useState<0 | 1>(0), [mybest, setMybest] = useState(0);
  const at = (g: number[][], k: number) => g[Math.floor(k / cols.length)][k % cols.length], best = (g: number[][], of: number[]) => of.reduce((a, b) => (at(g, b) > at(g, a) ? b : a), of[0]);
  const grid = who ? others : mine, open = auto ? range(all) : seen, top = open.length ? best(grid, open) : -1, winner = best(mine, range(all)), name = (k: number) => `${rows[Math.floor(k / cols.length)]}, ${cols[k % cols.length]}`;
  return (
    <div className={s.box}>
      <div className={s.tune} style={{ gridTemplateColumns: `minmax(0, 1.5fr) repeat(${cols.length}, minmax(0, 1fr))` }}>
        <span />{cols.map((c) => <span key={c}>{c}</span>)}
        {rows.flatMap((r, i) => [<span key={r}>{r}</span>, ...cols.map((c, j) => { const k = i * cols.length + j, on = open.includes(k); return <button key={`${i}-${j}`} type="button" aria-label={`${r}, ${c}${on ? `: ${at(grid, k)}` : ""}`} disabled={on || seen.length >= tries} data-on={on ? "" : undefined} data-top={k === top ? "" : undefined} data-was={who && k === winner && k !== top ? "" : undefined} onClick={() => setSeen([...seen, k])}>{on ? at(grid, k) : "?"}</button>; })])}
      </div>
      {auto && <Choice q={t.who} options={[{ value: 0 as const, label: t.me }, { value: 1 as const, label: t.them }]} value={who} set={setWho} />}
      <p className={s.say} aria-live="polite">{!auto ? (seen.length ? <><strong>{t.best(at(mine, top), name(top))}</strong> {seen.length < tries ? t.left(tries - seen.length) : t.done(all - tries)}</> : t.start(tries, all)) : who ? <><strong>{t.other(name(top), at(others, top))}</strong> {t.lost(at(mine, winner), at(others, winner))}</> : <><strong>{t.best(at(mine, top), name(top))}</strong> {t.machine(mybest)}</>}</p>
      <div className={s.moves}>{!auto ? <button type="button" className="btn btn-solid" disabled={seen.length < tries} onClick={() => { setMybest(at(mine, best(mine, seen))); setAuto(true); }}>{t.go}</button> : <button type="button" className="btn" onClick={() => { setSeen([]); setAuto(false); setWho(0); }}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** A detector and 200 people: how many beeps are real, when almost nobody is hiding something. */
export function Sift({ n, bad, catches, clears, locale }: { n: number; bad: number[]; catches: number; clears: number; locale: Locale }) {
  const t = T[locale].sift;
  const [b, setB] = useState(bad[0]);
  const { caught, missed, alarms } = sift(n, b, catches, clears), beeps = caught + alarms, pct = (x: number) => `${Math.round((1000 * x) / n) / 10}%`;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={bad.map((x) => ({ value: x, label: x ? String(x) : t.nobody }))} value={b} set={setB} />
      <div className={s.dots} data-plain="" role="img" aria-label={t.drawn(caught, alarms, missed)}>{range(n).map((k) => <i key={k} data-part={k < caught ? "caught" : k < b ? "missed" : k < b + alarms ? "alarm" : undefined} />)}</div>
      <ul className={s.key}><li><i data-part="model" />{t.caught(caught)}</li><li><i data-part="alarm" />{t.alarms(alarms)}</li><li><i data-part="missed" />{t.missed(missed)}</li></ul>
      <Bars rows={[{ label: t.beeps, value: pct(beeps), size: (100 * beeps) / n }, { label: t.truth, value: pct(b), size: (100 * b) / n }]} />
      <p className={s.say} aria-live="polite">{!b ? t.none(alarms) : beeps > b ? t.more(alarms, beeps) : t.less}</p>
    </div>
  );
}
