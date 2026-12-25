"use client";
// Things to try in the lessons about serving a model: what fits in the memory, a bus that waits, tables in a restaurant,
// a sum done piece by piece, a photo in few bits, a helper that guesses, a morning rush, a job sent again, who sees each
// case, a binder of answers and a shared allowance. The people and the prices are toys; the arithmetic is real
// (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { binder, flatten, guesses, ledger, load, quota, resend, ride, rush, seating, shade, squeeze, triage, type Again, type Door, type Morning, type Watch } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), letter = (k: number) => String.fromCharCode(65 + k);

/** The memory of one or more cards, drawn square by square: the model, what's set aside, and room for people. */
export function Load({ card, aside, cards, models, each, want, locale }: { card: number; aside: number; cards: number[]; models: { label: string; size: number }[]; each: { label: string; size: number }[]; want: number; locale: Locale }) {
  const t = T[locale].load, SQUARE = 2;
  const [n, setN] = useState(cards[0]), [m, setM] = useState(0), [e, setE] = useState(0);
  const { size } = models[m], { free, people } = load(n, card, aside, size, each[e].size), kept = aside / SQUARE, whole = Math.min(card / SQUARE - kept, Math.round(size / n / SQUARE));
  return (
    <div className={s.box}>
      <Choice q={t.cards} options={cards.map((x) => ({ value: x, label: t.n(x) }))} value={n} set={setN} />
      <Choice q={t.model} options={models.map((x, k) => ({ value: k, label: x.label }))} value={m} set={setM} />
      {each.length > 1 && <Choice q={t.each} options={each.map((x, k) => ({ value: k, label: x.label }))} value={e} set={setE} />}
      <div className={s.gpus} role="img" aria-label={t.drawn(n, size, n * aside, Math.max(0, free))}>
        {range(n).map((k) => <div key={k}>{range(card / SQUARE).map((i) => <i key={i} data-part={i < kept ? "aside" : i < kept + whole ? (free < 0 ? "over" : "model") : "free"} />)}</div>)}
      </div>
      <ul className={s.key}><li><i data-part="aside" />{t.aside(n * aside)}</li><li><i data-part={free < 0 ? "over" : "model"} />{t.whole(size)}</li><li><i data-part="free" />{t.free(Math.max(0, free))}</li></ul>
      <p className={s.say} aria-live="polite"><strong>{free < 0 ? t.no(-free) : t.people(people)}</strong> {free < 0 ? "" : people >= want ? t.enough(want) : t.short(want)}</p>
    </div>
  );
}

/** Answers of different lengths on a few seats, with the time going to the right: the bus waits for everyone, or people get on and off. */
export function Ride({ seats, jobs, locale }: { seats: number; jobs: { label: string; steps: number }[]; locale: Locale }) {
  const t = T[locale].ride;
  const [wait, setWait] = useState(1);
  const steps = jobs.map((x) => x.steps), wide = ride(steps, seats, true).end, { rides, end } = ride(steps, seats, wait === 1), full = steps.reduce((a, b) => a + b, 0), last = rides.at(-1)!.from;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: 1, label: t.bus }, { value: 0, label: t.metro }]} value={wait} set={setWait} />
      <ol className={s.ride} style={{ gridTemplateColumns: `repeat(${wide}, minmax(0, 1fr))` }} aria-label={t.drawn(seats)}>
        {range(seats * wide).map((k) => <i key={k} aria-hidden data-in={k % wide < end ? "" : undefined} style={{ gridRow: Math.floor(k / wide) + 1, gridColumn: (k % wide) + 1 }} />)}
        {rides.map((r, k) => <li key={k} style={{ gridRow: r.seat + 1, gridColumn: `${r.from + 1} / span ${steps[k]}` }}><b>{jobs[k].label}</b><span className="sr-only">{t.at(r.seat + 1, r.from + 1, r.from + steps[k])}</span></li>)}
      </ol>
      <Bars rows={[{ label: t.end, value: String(end), size: (100 * end) / wide, bad: wait === 1 }, { label: t.used, value: `${Math.round((100 * full) / (end * seats))}%`, size: (100 * full) / (end * seats) }]} />
      <p className={s.say} aria-live="polite">{wait ? t.slow(jobs.at(-1)!.label, last) : t.quick(jobs.at(-1)!.label, last)}</p>
    </div>
  );
}

/** A room with a few chairs: a big table for each group just in case, or small tables that get added as they're needed. */
export function Seating({ room, big, small, groups, locale }: { room: number; big: number; small: number; groups: number[]; locale: Locale }) {
  const t = T[locale].seating;
  const [grow, setGrow] = useState(0);
  const given = seating(groups, room, grow ? small : big, grow === 1), used = given.reduce((a, _, k) => a + groups[k], 0), idle = given.reduce((a, n, k) => a + n - groups[k], 0);
  const chairs = given.flatMap((n, k) => range(n).map((i) => ({ who: k, on: i < groups[k] })));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.line(groups.map((n, k) => `${letter(k)} (${n})`).join(", "))}</p>
      <Choice q={t.q} options={[t.big(big), t.small(small)].map((x, k) => ({ value: k, label: x }))} value={grow} set={setGrow} />
      <div className={s.chairs} role="img" aria-label={t.drawn(given.length, used, idle)}>
        {range(room).map((k) => <i key={k} data-on={chairs[k]?.on ? "" : undefined} data-kept={chairs[k] && !chairs[k].on ? "" : undefined} data-odd={chairs[k] && chairs[k].who % 2 ? "" : undefined}>{chairs[k] ? letter(chairs[k].who) : ""}</i>)}
      </div>
      <Bars rows={[{ label: t.used, value: t.of(used, room), size: (100 * used) / room }, { label: t.idle, value: String(idle), size: (100 * idle) / room, bad: true }]} />
      <p className={s.say} aria-live="polite">{given.length < groups.length ? t.out(given.length, groups.length - given.length) : t.all(groups.length)}</p>
    </div>
  );
}

/** Add up every row of a big square: with all the numbers written down, or piece by piece on a tiny desk. */
export function Ledger({ rows, piece, locale }: { rows: number[][]; piece: number; locale: Locale }) {
  const t = T[locale].ledger, size = rows.length, all = (size / piece) ** 2;
  const [way, setWay] = useState(0), [done, setDone] = useState(0);
  const { totals, last } = ledger(rows, piece, way ? done : all), end = !way || done === all;
  const on = (i: number, j: number) => !way || (last !== null && i >= last[0] && i < last[0] + piece && j >= last[1] && j < last[1] + piece);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.ways.map((x, k) => ({ value: k, label: x }))} value={way} set={(k) => { setWay(k); setDone(0); }} />
      <div className={s.ledger} style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr)) 1.6fr` }} role="img" aria-label={t.drawn(way ? (done ? piece * piece : 0) : size * size, totals.join(", "))}>
        {rows.flatMap((r, i) => [...r.map((n, j) => <i key={`${i}-${j}`} data-on={on(i, j) ? "" : undefined} data-gone={way && !on(i, j) && Math.floor(i / piece) * (size / piece) + Math.floor(j / piece) < done ? "" : undefined}>{on(i, j) ? n : ""}</i>), <b key={i}>{totals[i]}</b>])}
      </div>
      <Bars rows={[{ label: t.desk, value: String(way ? piece * piece : size * size), size: way ? (100 * piece * piece) / (size * size) : 100, bad: !way }]} />
      {way === 1 && <div className={s.moves}><button type="button" className="btn btn-solid" disabled={end} onClick={() => setDone(done + 1)}>{t.next}</button><button type="button" className="btn" disabled={!done} onClick={() => setDone(0)}>{t.again}</button><span>{done} / {all}</span></div>}
      <p className={s.say} aria-live="polite">{!way ? t.whole(size * size) : end ? t.same : done ? t.gone : t.start}</p>
    </div>
  );
}

/** The same picture, saved with fewer and fewer shades. */
export function Picture({ bits, locale }: { bits: number[]; locale: Locale }) {
  const t = T[locale].picture, W = 40, H = 24;
  const [b, setB] = useState(bits[0]);
  const shades = new Map<number, string>(); // one path for each shade
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = flatten(shade(x, y), b); shades.set(v, `${shades.get(v) ?? ""}M${x} ${y}h1.03v1.03h-1.03z`); }
  return (
    <div className={s.box}>
      <Choice q={t.q} options={bits.map((x) => ({ value: x, label: t.bits(x) }))} value={b} set={setB} />
      <svg className={s.landscape} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.drawn(2 ** b)}>{[...shades].map(([v, d]) => <path key={v} d={d} fill={`hsl(205 ${30 + 30 * (1 - v)}% ${8 + 88 * v}%)`} />)}</svg>
      <Bars rows={[{ label: t.size, value: t.bytes((W * H * b) / 8), size: (100 * b) / bits[0] }]} />
      <p className={s.say} aria-live="polite"><strong>{t.shades(2 ** b)}</strong> {b >= 8 ? t.fine : b === 4 ? t.nearly : t.lost}</p>
    </div>
  );
}

/** Weights saved as small whole numbers, with one ruler for all of them or one for each group. */
export function Rulers({ values, group, bits, locale }: { values: number[]; group: number; bits: number[]; locale: Locale }) {
  const t = T[locale].rulers;
  const [b, setB] = useState(bits[0]), [own, setOwn] = useState(0);
  const { saved, back } = squeeze(values, b, own ? group : values.length), dead = values.filter((v, k) => v !== 0 && back[k] === 0).length;
  return (
    <div className={s.box}>
      <Choice q={t.bits} options={bits.map((x) => ({ value: x, label: t.n(x) }))} value={b} set={setB} />
      <Choice q={t.ruler} options={t.rulers.map((x, k) => ({ value: k, label: x }))} value={own} set={setOwn} />
      <table className={s.rulers}>
        <thead><tr><th scope="col">{t.was}</th><th scope="col">{t.saved}</th><th scope="col">{t.back}</th></tr></thead>
        <tbody>{values.map((v, k) => <tr key={k} data-cut={k > 0 && k % group === 0 ? "" : undefined}><td>{v.toFixed(2)}</td><td>{saved[k]}</td><td data-bad={back[k] === 0 ? "" : undefined}>{back[k].toFixed(2)}</td></tr>)}</tbody>
      </table>
      <p className={s.say} aria-live="polite">{dead ? t.dead(dead) : t.good} {t.top(2 ** (b - 1) - 1)}</p>
    </div>
  );
}

/** A helper guesses a few words ahead, and the big model only checks them. `wrong`: where the helper would say something else. */
export function Guess({ words, wrong, sizes, locale }: { words: string[]; wrong: { at: number; says: string }[]; sizes: number[]; locale: Locale }) {
  const t = T[locale].guess;
  const [k, setK] = useState(sizes[0]), [n, setN] = useState(0);
  const turns = guesses(words.map((_, i) => !wrong.some((w) => w.at === i)), k), shown = turns.slice(0, n), last = shown.at(-1), end = n === turns.length;
  const out: { text: string; own: boolean; now: boolean }[] = [];
  shown.forEach((r, i) => { for (let j = 0; j < r.kept + (r.own ? 1 : 0); j++) out.push({ text: words[out.length], own: j === r.kept, now: i === n - 1 }); });
  const miss = last?.thrown ? wrong.find((w) => w.at === out.length - 1)?.says : undefined;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={sizes.map((x) => ({ value: x, label: t.n(x) }))} value={k} set={(x) => { setK(x); setN(0); }} />
      <p className={s.guess} aria-live="polite">{out.length ? out.map((w, i) => <span key={i} data-own={w.own ? "" : undefined} data-now={w.now ? "" : undefined}>{w.text}</span>) : <em>{t.blank}</em>}</p>
      <ul className={s.key}><li><i data-part="model" />{t.own}</li>{k > 0 && <li><i data-part="free" />{t.kept}</li>}</ul>
      <Bars rows={[{ label: t.turns, value: String(n), size: (100 * n) / words.length }, { label: t.thrown, value: String(shown.reduce((a, r) => a + r.thrown, 0)), size: Math.min(100, (100 * shown.reduce((a, r) => a + r.thrown, 0)) / words.length), bad: true }]} />
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={end} onClick={() => setN(n + 1)}>{t.next}</button><button type="button" className="btn" disabled={!n} onClick={() => setN(0)}>{t.again}</button></div>
      <p className={s.say} aria-live="polite">{end ? t.end(words.length, turns.length) : !last ? t.start : last.thrown ? t.miss(miss ?? "", out.at(-1)!.text, last.thrown) : k ? t.good(last.kept) : t.alone}</p>
    </div>
  );
}

/** A morning when orders jump, minute by minute: what makes you open another kitchen, and how long it takes to warm up. */
export function Rush({ morning, warms, watch, locale }: { morning: Morning; warms: number[]; watch: Watch[]; locale: Locale }) {
  const t = T[locale].rush;
  const [by, setBy] = useState(watch[0]), [warm, setWarm] = useState(warms[0]);
  const line = rush(morning, by, warm), worst = Math.max(...line), top = Math.max(...watch.flatMap((w) => warms.map((x) => Math.max(...rush(morning, w, x))))), gone = line.findLastIndex((x) => x > 0) + 1;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={watch.map((w) => ({ value: w, label: t.watch[w] }))} value={by} set={setBy} />
      <Choice q={t.warm} options={warms.map((x) => ({ value: x, label: t.min(x) }))} value={warm} set={setWarm} />
      <div>
        <p className={s.name}>{t.chart}</p>
        <div className={s.rush} role="img" aria-label={t.drawn(worst)}>{line.map((x, k) => <i key={k} data-jump={k === morning.at ? "" : undefined}><i style={{ height: `${x ? Math.max(2, (100 * x) / top) : 0}%` }} /></i>)}</div>
        <p className={s.ends} aria-hidden><span>{t.from}</span><span>{t.to(morning.minutes)}</span></p>
      </div>
      <p className={s.say} aria-live="polite"><strong>{worst ? t.worst(worst) : t.nobody}</strong> {by === "chef" ? t.chef : by === "clock" ? t.clock : gone >= morning.minutes ? t.late : t.soon(gone)}</p>
    </div>
  );
}

/** A big job came back with holes. Send it again: what the table looks like afterwards, and what you pay twice. */
export function Resend({ items, locale }: { items: ("ok" | "error" | "none")[]; locale: Locale }) {
  const t = T[locale].resend;
  const [how, setHow] = useState<Again | "">("");
  const got = items.map((x) => x === "ok"), { rows, twice } = resend(got, how || "gaps"), extra = rows.filter((x) => x > 1).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["new", "same", "gaps"] as const).map((x) => ({ value: x, label: t.ways[x] }))} value={how} set={setHow} />
      <ul className={s.sent}>{items.map((x, k) => { const bad = how ? rows[k] > 1 : !got[k]; return <li key={k} data-bad={bad ? "" : undefined}><b>#{k + 1}</b><span><Mark ok={!bad} />{how ? t.rows(rows[k]) : t.back[x]}</span></li>; })}</ul>
      <Bars rows={[{ label: t.twice, value: String(how ? twice : 0), size: how ? (100 * twice) / items.length : 0, bad: true }]} />
      <p className={s.say} aria-live="polite">{how === "" ? t.start(got.filter((x) => !x).length) : how === "new" ? t.double(extra) : how === "same" ? t.paid(twice) : t.right}</p>
    </div>
  );
}

/** Cases that come in, easy and hard, and who sees each one: the small model, the large one, or first one and then the other. */
export function Triage({ cases, small, doors, locale }: { cases: { text: string; hard: boolean; sure: boolean }[]; small: number; doors: Door[]; locale: Locale }) {
  const t = T[locale].triage;
  const [how, setHow] = useState(doors[0]);
  const { by, wrong, cost } = triage(cases, how, small), full = 100 * cases.length, bad = wrong.filter(Boolean).length, share = Math.round((100 * cost) / full);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={doors.map((x) => ({ value: x, label: t.doors[x] }))} value={how} set={setHow} />
      <ul className={s.states}>{cases.map((c, k) => <li key={k} data-state={wrong[k] ? "missing" : "done"}><Mark ok={!wrong[k]} /><span>{c.text}<i>{t.by[by[k]]}{wrong[k] ? ` ${t.wrong}` : ""}</i></span></li>)}</ul>
      <Bars rows={[{ label: t.cost, value: `${share}%`, size: Math.min(100, share), bad: share > 100 }, { label: t.bad, value: t.of(bad, cases.length), size: (100 * bad) / cases.length, bad: true }]} />
      <p className={s.say} aria-live="polite">{t.say[how]}</p>
    </div>
  );
}

/** One saved answer, and the questions that look like it: how alike do they have to be to get it? */
export function Binder({ saved, answer, asks, cuts, locale }: { saved: string; answer: string; asks: { text: string; close: number; same: boolean }[]; cuts: number[]; locale: Locale }) {
  const t = T[locale].binder;
  const [cut, setCut] = useState(cuts[0]);
  const got = binder(asks, cut), n = (x: string) => got.filter((g) => g === x).length;
  return (
    <div className={s.box}>
      <p className={s.quote}><b>{t.saved}</b>{saved}</p>
      <p className={s.quote} data-plain=""><b>{t.answer}</b>{answer}</p>
      <Choice q={t.q} options={cuts.map((c) => ({ value: c, label: t.cut(c) }))} value={cut} set={setCut} />
      <ol className={s.cutoff}>{asks.map((x, k) => <li key={k} data-on={got[k] !== "new" ? "" : undefined}><b>{x.close}</b><span>{x.text}<em data-bad={got[k] === "wrong" ? "" : undefined}>{got[k] !== "new" && <Mark ok={got[k] === "right"} />}{t[got[k]]}</em></span></li>)}</ol>
      <p className={s.say} aria-live="polite">{t.say(n("right"), n("wrong"), n("new"))}</p>
    </div>
  );
}

/** Several teams on one allowance of tokens a minute: with no limits, a limit on calls, or a limit on tokens. */
export function Quota({ room, teams, calls, tokens, locale }: { room: number; teams: { label: string; calls: number; size: number }[]; calls: number; tokens: number; locale: Locale }) {
  const t = T[locale].quota;
  const [how, setHow] = useState<"none" | "calls" | "tokens">("none");
  const got = quota(teams, room, how === "calls" ? { calls } : how === "tokens" ? { tokens } : {}), cut = teams.filter((x, k) => k > 0 && got[k] < x.calls).map((x) => x.label);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: "none" as const, label: t.none }, { value: "calls" as const, label: t.calls(calls) }, { value: "tokens" as const, label: t.tokens(tokens) }]} value={how} set={setHow} />
      <div>
        <p className={s.name}>{t.room(room)}</p>
        <div className={s.road} role="img" aria-label={t.drawn(teams.map((x, k) => `${x.label}: ${got[k] * x.size}`).join(", "))}>{teams.map((x, k) => got[k] > 0 && <i key={k} data-n={k} style={{ width: `${(100 * got[k] * x.size) / room}%` }}>{letter(k)}</i>)}</div>
      </div>
      <Bars rows={teams.map((x, k) => ({ label: `${letter(k)}. ${x.label}`, value: t.of(got[k], x.calls), size: (100 * got[k]) / x.calls, bad: k > 0 && got[k] < x.calls }))} />
      <p className={s.say} aria-live="polite">{how === "tokens" ? t.right : `${how === "calls" ? t.still : t.free} ${t.cut(cut)}`}</p>
    </div>
  );
}
