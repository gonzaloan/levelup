"use client";
// Things to try in the lessons about how models learn: a curve through dots, a hill in the fog, nights of study, fences round
// some sheep, prices guessed by small corrections, clues you may not use, an umbrella, a shelf, lunches, a stencil, a party
// and a picture that comes out of noise. The data are toys; the arithmetic is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bestQuestion, boost, curve, develop, downhill, duel, field, goodSide, lunches, mingle, misses, offBy, sold, stamp, thompson, umbrella, type Fence, type Spot } from "@/lib/lesson-sims";
import { Bars } from "./Models";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

const range = (n: number) => Array.from({ length: n }, (_, k) => k), W = 300;

/** Dots, and a curve that may bend a little or a lot. Then new dots arrive. */
export function Curve({ known, fresh, bends, locale }: { known: Spot[]; fresh: Spot[]; bends: number[]; locale: Locale }) {
  const t = T[locale].curve, H = 190, all = [...known, ...fresh], maxX = Math.max(...all.map((p) => p.x)) + 0.5, maxY = Math.max(...all.map((p) => p.y)) * 1.25;
  const [k, setK] = useState(0), [open, setOpen] = useState(false);
  const f = curve(known, bends[k]), x = (v: number) => (W * v) / maxX, y = (v: number) => H - (H * v) / maxY, off = [misses(known, f), misses(fresh, f)], from = Math.min(...known.map((p) => p.x)), to = Math.max(...known.map((p) => p.x));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.bends.map((label, i) => ({ value: i, label }))} value={k} set={setK} />
      <svg className={s.curve} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.drawn(known.length, open ? fresh.length : 0)}>
        <path d={range(121).map((i) => { const v = from + ((to - from) * i) / 120; return `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(f(v)).toFixed(1)}`; }).join("")} />
        {known.map((p, i) => <circle key={i} cx={x(p.x)} cy={y(p.y)} r="5" />)}
        {open && fresh.map((p, i) => <rect key={i} x={x(p.x) - 4.5} y={y(p.y) - 4.5} width="9" height="9" />)}
      </svg>
      <p className={s.ends}><span>{t.near}</span><span>{t.far}</span></p>
      <Bars rows={off.slice(0, open ? 2 : 1).map((v, i) => ({ label: t.off[i], value: t.min(v), size: v * 11, bad: i === 1 && v > 2 * Math.max(off[0], 1) }))} />
      <p className={s.say} aria-live="polite">{!open ? t.start : t.notes[k]}</p>
      {!open && <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setOpen(true)}>{t.go}</button></div>}
    </div>
  );
}

/** Down a hill in the fog: you only feel the slope under your feet. How long is your stride? */
export function Downhill({ start, strides, locale }: { start: number; strides: number[]; locale: Locale }) {
  const t = T[locale].downhill, H = 170, wide = 5.6;
  const [k, setK] = useState(0), [n, setN] = useState(0);
  const at = downhill(start, strides[k], n), now = at[n], home = Math.abs(now) < 0.15, lost = Math.abs(now) > wide - 0.4, over = home || lost || n === 8;
  const x = (v: number) => W / 2 + (v / wide) * (W / 2), y = (v: number) => H - 18 - ((v * v) / (wide * wide)) * (H - 34), inside = at.filter((v) => Math.abs(v) <= wide);
  const hill = `M0 ${H}` + range(57).map((i) => { const v = -wide + (2 * wide * i) / 56; return `L${x(v).toFixed(1)} ${y(v).toFixed(1)}`; }).join("") + `L${W} ${H}Z`;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={t.strides.map((label, i) => ({ value: i, label }))} value={k} set={(v) => { setK(v); setN(0); }} />
      <svg className={s.downhill} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.drawn(n, over)}>
        <clipPath id="lantern"><circle cx={x(now)} cy={y(now)} r="34" /></clipPath>
        <g clipPath={over ? undefined : "url(#lantern)"}><path d={hill} /></g>
        <polyline points={inside.map((v) => `${x(v)},${y(v)}`).join(" ")} />
        {inside.map((v, i) => <circle key={i} cx={x(v)} cy={y(v)} r={i === n ? 6 : 3} data-now={i === n ? "" : undefined} />)}
      </svg>
      <p className={s.say} aria-live="polite">{home ? <strong>{t.home(n)}</strong> : lost ? <strong>{t.lost(n)}</strong> : n === 8 ? <strong>{t.slow(n)}</strong> : n === 0 ? t.start : t.feel(now > 0, Math.abs(now) > Math.abs(at[n - 1]))}</p>
      <div className={s.moves}>{over ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.step}</button>}<span>{t.n(n)}</span></div>
    </div>
  );
}

/** Night after night, the same twenty questions: when do you stop studying? */
export function Nights({ practice, exam, locale }: { practice: number[]; exam: number[]; locale: Locale }) {
  const t = T[locale].nights, H = 170, all = practice.length, best = exam.indexOf(Math.max(...exam));
  const [n, setN] = useState(1), [stop, setStop] = useState(false);
  const end = stop || n === all, x = (k: number) => 12 + ((W - 24) * k) / (all - 1), y = (v: number) => H - 8 - ((v - 40) / 60) * (H - 16), upTo = end ? all : n, line = (v: number[]) => v.slice(0, upTo).map((a, k) => `${x(k)},${y(a)}`).join(" ");
  return (
    <div className={s.box}>
      <svg className={s.nights} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.drawn(n, practice[n - 1], exam[n - 1])}>
        {end && <line x1={x(best)} x2={x(best)} y1="0" y2={H} />}
        <polyline points={line(practice)} data-kind="practice" /><polyline points={line(exam)} />
        <circle cx={x(n - 1)} cy={y(practice[n - 1])} r="5" data-kind="practice" /><circle cx={x(n - 1)} cy={y(exam[n - 1])} r="5" />
      </svg>
      <ul className={s.key}><li><i data-line="practice" />{t.practice}: {practice[n - 1]}</li><li><i data-line="exam" />{t.exam}: {exam[n - 1]}</li></ul>
      <p className={s.say} aria-live="polite">{!end ? (n === 1 ? t.start : exam[n - 1] < exam[n - 2] ? t.down : t.up) : <><strong>{n - 1 === best ? t.right(n) : t.off(n, exam[n - 1], best + 1, exam[best])}</strong> {t.why}</>}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => { setN(1); setStop(false); }}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.more}</button><button type="button" className="btn" onClick={() => setStop(true)}>{t.stop}</button></>}<span>{t.night(n)}</span></div>
    </div>
  );
}

/** Straight fences round some sheep: one can't do it, a few together can. */
export function Fences({ sheep, others, fences, locale }: { sheep: [number, number][]; others: [number, number][]; fences: Fence[]; locale: Locale }) {
  const t = T[locale].fences;
  const [on, setOn] = useState<number[]>([]);
  const up = on.map((k) => fences[k]), kept = (p: [number, number]) => up.every((f) => goodSide(f, p[0], p[1])), left = sheep.filter((p) => !kept(p)).length, inside = others.filter(kept).length, done = !left && !inside;
  return (
    <div className={s.box}>
      <svg className={s.fences} viewBox="0 0 100 70" role="img" aria-label={t.drawn(sheep.length - left, inside)}>
        <polygon points={field([[0, 0], [100, 0], [100, 70], [0, 70]], up).map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")} />
        {up.map((f, k) => <line key={on[k]} x1={f.from[0]} y1={f.from[1]} x2={f.to[0]} y2={f.to[1]} />)}
        {sheep.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="2.6" />)}
        {others.map(([x, y], k) => <path key={k} d={`M${x - 2.2} ${y - 2.2}l4.4 4.4m0-4.4l-4.4 4.4`} />)}
      </svg>
      <ul className={s.key}><li><i data-dot="sheep" />{t.sheep}</li><li><i data-dot="wolf">✕</i>{t.wolf}</li></ul>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{fences.map((_, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])}>{t.fence(k + 1)}</button>)}</div></div>
      <p className={s.say} aria-live="polite">{done ? <strong>{t.done(on.length)}</strong> : !on.length ? t.start : t.state(inside, left)}</p>
    </div>
  );
}

/** Prices guessed by small corrections: each question moves every flat a part of what its group still lacks. */
export function Boost({ rows, questions, rate, enough, locale }: { rows: { label: string; value: number; has: boolean[] }[]; questions: string[]; rate: number; enough: number; locale: Locale }) {
  const t = T[locale].boost, top = Math.max(...rows.map((r) => r.value));
  const [asked, setAsked] = useState<number[]>([]);
  const guess = boost(rows, asked, rate), off = offBy(rows, guess), first = offBy(rows, boost(rows, [], rate)), done = off <= enough;
  const many = () => { let a = asked; for (let k = 0; k < 20; k++) a = [...a, bestQuestion(rows, a, rate)]; setAsked(a); };
  return (
    <div className={s.box}>
      <ul className={s.boost}>{rows.map((r, k) => { const d = Math.round(r.value - guess[k]); return <li key={k}><b>{r.label}</b><span>{t.says(Math.round(guess[k]), r.value)}</span><i aria-hidden><i style={{ width: `${(100 * Math.min(guess[k], r.value)) / top}%` }} /><i data-off={d > 0 ? "less" : "more"} style={{ width: `${(100 * Math.abs(d)) / top}%` }} /></i></li>; })}</ul>
      <Bars rows={[{ label: t.off, value: `$${Math.round(off)}`, size: (100 * off) / first }]} />
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{questions.map((x, k) => <button key={k} type="button" className="btn" disabled={asked.length >= 40} onClick={() => setAsked([...asked, k])}>{x}</button>)}</div></div>
      <p className={s.say} aria-live="polite">{!asked.length ? t.start(Math.round(rows.reduce((a, r) => a + r.value, 0) / rows.length)) : done ? <strong>{t.done(asked.length, Math.round(off))}</strong> : t.after(questions[asked.at(-1)!], Math.round(offBy(rows, boost(rows, asked.slice(0, -1), rate))), Math.round(off))}</p>
      <div className={s.moves}><button type="button" className="btn btn-solid" disabled={!asked.length || asked.length > 20} onClick={many}>{t.many}</button><button type="button" className="btn" disabled={!asked.length} onClick={() => setAsked([])}>{T[locale].again}</button><span>{t.n(asked.length)}</span></div>
    </div>
  );
}

/** Clues for a guess: some of them only exist after it has happened. */
export function Clues({ clues, base, locale }: { clues: { label: string; old: number; now: number; note: string }[]; base: number; locale: Locale }) {
  const t = T[locale].clues;
  const [on, setOn] = useState<number[]>([]);
  const sum = (k: "old" | "now") => Math.min(99, on.reduce((a, i) => a + clues[i][k], base)), old = sum("old"), now = sum("now"), best = clues.reduce((a, c) => a + Math.max(0, c.now), base), late = on.filter((i) => clues[i].old - clues[i].now > 5);
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{clues.map((c, k) => <button key={k} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])}>{c.label}</button>)}</div></div>
      <Bars rows={[{ label: t.old, value: t.of(old), size: old }, { label: t.now, value: t.of(now), size: now, bad: old - now > 5 }]} />
      <p className={s.say} aria-live="polite">{!on.length ? t.start : late.length ? <><strong>{t.late}</strong> {clues[late.at(-1)!].note}</> : now >= best ? <strong>{t.done}</strong> : clues[on.at(-1)!].note}</p>
    </div>
  );
}

/** The forecast says a number, and you decide from which one on you carry the umbrella. */
export function Umbrella({ days, wets, locale }: { days: { says: number; days: number; rain: number }[]; wets: { label: string; cost: number }[]; locale: Locale }) {
  const t = T[locale].umbrella;
  const [w, setW] = useState(0), [k, setK] = useState(days.length - 1);
  const cost = wets[w].cost, all = days.map((d) => umbrella(days, d.says, cost)), now = all[k], best = Math.min(...all.map((a) => a.cost)), worst = Math.max(...all.map((a) => a.cost));
  return (
    <div className={s.box}>
      <Choice q={t.bag} options={wets.map((x, i) => ({ value: i, label: x.label }))} value={w} set={setW} />
      <Choice q={t.q} options={days.map((d, i) => ({ value: i, label: t.from(d.says) }))} value={k} set={setK} />
      <ul className={s.umbrella}>{days.map((d, i) => <li key={i} data-carry={i >= k ? "" : undefined}><b>{t.says(d.says)}</b><span aria-label={t.rained(d.rain, d.days)} role="img">{range(d.days).map((j) => <i key={j} data-rain={j < d.rain ? "" : undefined} />)}</span><em>{i >= k ? t.with : t.without}</em></li>)}</ul>
      <ul className={s.key}><li><i data-rain="" />{t.rain}</li></ul>
      <Bars rows={[{ label: t.extra, value: String(now.extra), size: (100 * now.extra) / 40 }, { label: t.soaked, value: String(now.soaked), size: (100 * now.soaked) / 40, bad: now.soaked > 0 }, { label: t.cost, value: t.points(now.cost), size: (100 * now.cost) / worst }]} />
      <p className={s.say} aria-live="polite">{now.cost === best ? <strong>{t.best(cost)}</strong> : now.soaked * cost > now.extra ? t.wet(now.soaked, cost) : t.heavy(now.extra)}</p>
    </div>
  );
}

/** Which of these two do you like more? A few answers, and the whole list comes out in order. */
export function Duel({ items, locale }: { items: string[]; locale: Locale }) {
  const t = T[locale].duel;
  const [answers, setAnswers] = useState<boolean[]>([]);
  const { order, ask } = duel(items.length, answers);
  return (
    <div className={s.box}>
      <p className={s.tag}>{ask ? t.q : t.end}</p>
      {ask && <div className={s.duel}>{ask.map((k, side) => <button key={k} type="button" className="btn" onClick={() => setAnswers([...answers, side === 0])}>{items[k]}</button>)}</div>}
      <ol className={s.lines} aria-label={t.list}>{order.map((k) => <li key={k}>{items[k]}</li>)}</ol>
      <p className={s.say} aria-live="polite">{ask ? (answers.length ? t.so(order.length) : t.start) : <><strong>{t.done(answers.length)}</strong> {t.why}</>}</p>
      <div className={s.moves}><button type="button" className="btn" disabled={!answers.length} onClick={() => setAnswers([])}>{T[locale].again}</button><span>{t.n(answers.length)}</span></div>
    </div>
  );
}

/** A shelf: what's at eye level sells the most, whatever it is. Which order do you put them in next week? */
export function Shelf({ items, seen, locale }: { items: { label: string; likes: number }[]; seen: number[]; locale: Locale }) {
  const t = T[locale].shelf, n = items.length, likes = items.map((x) => x.likes);
  const [order, setOrder] = useState(range(n)), [week, setWeek] = useState(1), [how, setHow] = useState<"" | "sales" | "fair">("");
  const sales = sold(order, likes, seen), total = sales.reduce((a, b) => a + b, 0), first = sold(range(n), likes, seen).reduce((a, b) => a + b, 0);
  const again = (by: "sales" | "fair") => { const rank = (place: number) => (by === "sales" ? sales[place] : sales[place] / seen[place]); setOrder(range(n).sort((a, b) => rank(b) - rank(a)).map((p) => order[p])); setWeek(week + 1); setHow(by); };
  return (
    <div className={s.box}>
      <ol className={s.shelf}>{order.map((k, p) => <li key={p}><b>{items[k].label}</b><span>{t.seen(seen[p])}</span><em>{t.sold(sales[p])}</em></li>)}</ol>
      <Bars rows={[{ label: t.total(week), value: String(total), size: total }]} />
      <p className={s.say} aria-live="polite">{!how ? t.start : how === "sales" ? (total > first ? t.kept : t.same) : <><strong>{t.better(total)}</strong> {t.why}</>}</p>
      <div className={s.moves}><button type="button" className={how === "fair" ? "btn" : "btn btn-solid"} onClick={() => again("sales")}>{t.sales}</button><button type="button" className={how === "fair" ? "btn btn-solid" : "btn"} onClick={() => again("fair")}>{t.fair}</button>{week > 1 && <button type="button" className="btn" onClick={() => { setOrder(range(n)); setWeek(1); setHow(""); }}>{T[locale].again}</button>}</div>
    </div>
  );
}

/** Twenty lunches and three stalls that you don't know: keep trying, or stay with the best one so far? */
export function Stalls({ names, rates, visits, seed, locale }: { names: string[]; rates: number[]; visits: number; seed: number; locale: Locale }) {
  const t = T[locale].stalls, luck = lunches(rates, visits, seed);
  const [went, setWent] = useState<number[]>([]);
  const tries = names.map((_, k) => went.filter((x) => x === k).length), good = names.map((_, k) => luck[k].slice(0, tries[k]).filter(Boolean).length), mine = good.reduce((a, b) => a + b, 0), end = went.length === visits, last = went.at(-1), best = rates.indexOf(Math.max(...rates));
  return (
    <div className={s.box}>
      <ul className={s.stalls}>{names.map((x, k) => (
        <li key={k} data-best={end && k === best ? "" : undefined}>
          <button type="button" className="btn" disabled={end} onClick={() => setWent([...went, k])}>{x}</button>
          <span role="img" aria-label={t.tally(good[k], tries[k])}>{range(tries[k]).map((j) => <i key={j} data-good={luck[k][j] ? "" : undefined} />)}</span>
          <em>{end ? t.truth(Math.round(100 * rates[k])) : tries[k] ? t.tally(good[k], tries[k]) : t.never}</em>
        </li>))}</ul>
      {end && <Bars rows={[{ label: t.you, value: String(mine), size: (100 * mine) / visits }, { label: t.even, value: `~${Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * visits)}`, size: (100 * rates.reduce((a, b) => a + b, 0)) / rates.length }, { label: t.machine, value: `~${Math.round(thompson(rates, visits, 400, 5))}`, size: (100 * thompson(rates, visits, 400, 5)) / visits }, { label: t.always, value: `~${Math.round(rates[best] * visits)}`, size: 100 * rates[best] }]} />}
      <p className={s.say} aria-live="polite">{last === undefined ? t.start(visits) : end ? <><strong>{t.end(mine, visits)}</strong> {t.why}</> : luck[last][tries[last] - 1] ? t.good : t.bad}</p>
      <div className={s.moves}><button type="button" className="btn" disabled={!went.length} onClick={() => setWent([])}>{T[locale].again}</button><span>{T[locale].of(went.length, visits)}</span></div>
    </div>
  );
}

/** A small stencil that slides over a drawing and lights up wherever it finds its stroke. */
export function Stencil({ drawing, stencils, locale }: { drawing: string[]; stencils: { label: string; cells: number[][]; note: string }[]; locale: Locale }) {
  const t = T[locale].stencil, wide = drawing[0].length, tall = drawing.length;
  const [k, setK] = useState(0), [moved, setMoved] = useState(false);
  const from = moved ? 3 : 0, image = range(tall).map((y) => range(wide).map((x) => (drawing[y][(x - from + wide) % wide] === "#" ? 1 : 0))), out = stamp(image, stencils[k].cells), lit = out.flat().filter((v) => v >= 3).length;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={stencils.map((x, i) => ({ value: i, label: x.label }))} value={k} set={setK} />
      <div className={s.stencil}>
        <figure><svg viewBox={`-0.05 -0.05 ${wide + 0.1} ${tall + 0.1}`} role="img" aria-label={t.photo}>{image.flatMap((r, y) => r.map((v, x) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" data-on={v ? "" : undefined} />))}</svg><figcaption>{t.photo}</figcaption></figure>
        <figure><svg viewBox={`-0.05 -0.05 ${wide + 0.1} ${tall + 0.1}`} role="img" aria-label={t.found(lit)}>{out.flatMap((r, y) => r.map((v, x) => <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" data-lit={v >= 3 ? "" : undefined} />))}</svg><figcaption>{t.map}</figcaption></figure>
      </div>
      <p className={s.say} aria-live="polite"><strong>{t.found(lit)}</strong> {moved ? t.still : stencils[k].note}</p>
      <div className={s.moves}><button type="button" className="btn" aria-pressed={moved} onClick={() => setMoved(!moved)}>{moved ? t.back : t.move}</button></div>
    </div>
  );
}

/** A party: every photo looks for its own caption and gets away from the others, until you can find them by where they are. */
export function Party({ pairs, start, asks, rounds, locale }: { pairs: { photo: string; text: string }[]; start: { photos: Spot[]; texts: Spot[] }; asks: { text: string; at: number }[]; rounds: number; locale: Locale }) {
  const t = T[locale].party;
  const [n, setN] = useState(0), [a, setA] = useState(-1);
  const { photos, texts } = range(n).reduce((p) => mingle(p.photos, p.texts), start), end = n === rounds, here = a >= 0 ? texts[asks[a].at] : null;
  const near = here ? photos.map((p, k) => [Math.hypot(p.x - here.x, p.y - here.y), k]).sort((p, q) => p[0] - q[0])[0][1] : -1;
  return (
    <div className={s.box}>
      <svg className={s.party} viewBox="-6 -4 112 116" role="img" aria-label={t.drawn(n)}>
        {photos.map((p, k) => <line key={k} x1={p.x} y1={p.y} x2={texts[k].x} y2={texts[k].y} />)}
        {texts.map((p, k) => <text key={k} x={Math.min(90, Math.max(10, p.x))} y={p.y + (end ? 11 : 2)}>{pairs[k].text}</text>)}
        {photos.map((p, k) => <g key={k} data-near={k === near ? "" : undefined}><circle cx={p.x} cy={p.y} r="6.5" /><text x={p.x} y={p.y + 2.8} data-photo="">{pairs[k].photo}</text></g>)}
      </svg>
      {end && <Choice q={t.q} options={asks.map((x, k) => ({ value: k, label: x.text }))} value={a} set={setA} />}
      <p className={s.say} aria-live="polite">{!end ? (n ? t.going : t.start) : a < 0 ? t.end : <strong>{t.found(pairs[near].photo)}</strong>}{end && a >= 0 && ` ${t.why}`}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => { setN(0); setA(-1); }}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.round}</button>}<span>{T[locale].of(n, rounds)}</span></div>
    </div>
  );
}

/** Pure noise that turns into a drawing, step by step. The "model" knows three drawings, so its guess is exact. */
export function Develop({ drawings, steps, seeds, locale }: { drawings: { label: string; rows: string[] }[]; steps: number[]; seeds: number[]; locale: Locale }) {
  const t = T[locale].develop, side = drawings[0].rows.length, flat = drawings.map((d) => d.rows.join("").split("").map((c) => (c === "#" ? 1 : -1)));
  const [n, setN] = useState(steps.at(-1)!), [k, setK] = useState(0), [seed, setSeed] = useState(0), [want, setWant] = useState(-1);
  const run = develop(want < 0 ? flat : [flat[want]], seeds[seed], n), end = k === n, show = end ? run[Math.max(0, n - 1)].guess : run[k].noisy, off = flat.map((d) => d.reduce((a, v, i) => a + Math.abs(v - show[i]), 0) / d.length), near = off.indexOf(Math.min(...off)), clear = off[near] < 0.15;
  const tone = (v: number) => Math.round(50 - 46 * Math.min(1, Math.max(-1, v)));
  return (
    <div className={s.box}>
      <Choice q={t.q} options={[{ value: -1, label: t.any }, ...drawings.map((d, i) => ({ value: i, label: d.label }))]} value={want} set={(v) => { setWant(v); setK(0); }} />
      <Choice q={t.steps} options={steps.map((x) => ({ value: x, label: t.n(x) }))} value={n} set={(v) => { setN(v); setK(0); }} />
      <svg className={s.develop} viewBox={`0 0 ${side} ${side}`} role="img" aria-label={end ? (clear ? t.is(drawings[near].label) : t.blur) : t.noise(k)}>{show.map((v, i) => <rect key={i} x={i % side} y={Math.floor(i / side)} width="1.02" height="1.02" fill={`hsl(210 8% ${tone(v)}%)`} />)}</svg>
      <p className={s.say} aria-live="polite">{end ? (clear ? <><strong>{t.is(drawings[near].label)}</strong> {want < 0 ? t.free : t.asked}</> : <><strong>{t.blur}</strong> {t.mix}</>) : k ? t.going : t.start}</p>
      <div className={s.moves}>{end ? <><button type="button" className="btn btn-solid" onClick={() => { setSeed((seed + 1) % seeds.length); setK(0); }}>{t.other}</button><button type="button" className="btn" onClick={() => setK(0)}>{T[locale].again}</button></> : <button type="button" className="btn btn-solid" onClick={() => setK(k + 1)}>{t.clean}</button>}<span>{T[locale].of(k, n)}</span></div>
    </div>
  );
}
