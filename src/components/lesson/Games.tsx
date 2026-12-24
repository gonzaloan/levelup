"use client";
// The things to try inside a lesson. Each one is small, says in words what just happened, and never
// grades: a wrong answer just lets you try again.
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/types";
import { shuffle } from "@/lib/practice/rng";
import { Mark } from "../labs/ui";
import { Moves, Row } from "./Frames";
import { eq, T } from "./text";
import s from "./lesson.module.css";

/** Slide a fixed window by hand and look for the biggest sum. */
export function Slide({ values, size, locale }: { values: number[]; size: number; locale: Locale }) {
  const t = T[locale], n = values.length - size + 1;
  const [i, setI] = useState(0);
  const [far, setFar] = useState(0); // the furthest stretch seen
  const sums = useMemo(() => Array.from({ length: n }, (_, k) => values.slice(k, k + size).reduce((a, b) => a + b, 0)), [values, size, n]);
  const best = Math.max(...sums.slice(0, far + 1)), bestAt = sums.indexOf(best);
  const plus = (k: number) => values.slice(k, k + size).join(" + ");
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.try}</p>
      <Row values={values} f={{ from: i, to: i + size - 1 }} label={t.row} />
      <div className={s.say} aria-live="polite">
        <p>{t.sum}: {eq(`${plus(i)} = ${sums[i]}`).slice(0, -String(sums[i]).length)}<strong>{sums[i]}</strong></p>
        <p>{far === n - 1 ? t.all(n, eq(`${plus(bestAt)} = ${best}`)) : <>{t.best}: <strong>{best}</strong>. {t.more}</>}</p>
      </div>
      <Moves i={i} n={n} locale={locale} set={(k) => { setI(k); setFar((f) => Math.max(f, k)); }} />
    </div>
  );
}

/** Sorted cards face down: turn over as few as you can to find one. */
export function Hunt({ values, target, locale }: { values: number[]; target: number; locale: Locale }) {
  const t = T[locale];
  const [open, setOpen] = useState<number[]>([]);
  const last = open.at(-1), goal = values.indexOf(target), done = open.includes(goal);
  const lo = Math.max(-1, ...open.filter((k) => k < goal)), hi = Math.min(values.length, ...open.filter((k) => k > goal));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.find(target)}</p>
      <div className={s.cards}>
        {values.map((v, k) => {
          const up = open.includes(k);
          return <button key={k} type="button" aria-label={t.card(k + 1, up ? v : undefined)} aria-disabled={done || up} data-tone={up ? (k === goal ? "at" : "up") : k <= lo || k >= hi || done ? "gone" : undefined} onClick={() => { if (!done && !up) setOpen([...open, k]); }}>{up ? v : ""}</button>;
        })}
      </div>
      <p className={s.say} aria-live="polite">{last === undefined ? t.start : done ? t.found(open.length, Math.floor(Math.log2(values.length)) + 1) : values[last] < target ? t.low(values[last], target) : t.high(values[last], target)}</p>
      {open.length > 0 && <div className={s.moves}><button type="button" className="btn" onClick={() => setOpen([])}>{t.again}</button></div>}
    </div>
  );
}

/** Two pointers by hand: one end is too cheap, the other too dear; which one do you drop? */
export function Pair({ values, target, locale }: { values: number[]; target: number; locale: Locale }) {
  const t = T[locale];
  const [{ lo, hi, n, no }, set] = useState({ lo: 0, hi: values.length - 1, n: 0, no: false });
  const sum = values[lo] + values[hi], gap = sum - target, all = (values.length * (values.length - 1)) / 2;
  const move = (left: boolean) => set(left === gap < 0 ? { lo: lo + (left ? 1 : 0), hi: hi - (left ? 0 : 1), n: n + 1, no: false } : { lo, hi, n, no: true });
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.pair(target)}</p>
      <Row values={values} f={{ at: [lo, hi], out: values.map((_, k) => k).filter((k) => k < lo || k > hi) }} label={t.row} />
      <div className={s.say} aria-live="polite">
        <p>{eq(`${values[lo]} + ${values[hi]} = ${sum}`)}. <strong>{gap < 0 ? t.short(-gap) : gap > 0 ? t.over(gap) : t.pairFound(n, all)}</strong></p>
        {no && <p>{gap < 0 ? t.lower : t.higher}</p>}
      </div>
      <div className={s.moves}>
        {gap === 0 ? <button type="button" className="btn" onClick={() => set({ lo: 0, hi: values.length - 1, n: 0, no: false })}>{t.again}</button> : (
          <>
            <button type="button" className="btn" onClick={() => move(true)}>{t.swap(values[lo], values[lo + 1])}</button>
            <button type="button" className="btn" onClick={() => move(false)}>{t.swap(values[hi], values[hi - 1])}</button>
          </>
        )}
      </div>
    </div>
  );
}

const SPEED = 2e8; // steps per second, said on screen
const COSTS = [["log", "O(log n)", Math.log2], ["n", "O(n)", (n: number) => n], ["nlogn", "O(n log n)", (n: number) => n * Math.log2(n)], ["n2", "O(n²)", (n: number) => n * n]] as const;

/** Pick a size and see how long four ways of working take. */
export function Growth({ sizes, locale }: { sizes: number[]; locale: Locale }) {
  const t = T[locale];
  const [n, setN] = useState(sizes[0]);
  const num = (x: number, d = 0) => x.toLocaleString("en-US", { maximumFractionDigits: d });
  const time = (sec: number) => (sec < 0.001 ? t.less : sec < 1 ? `${num(sec * 1000)} ${t.units.ms}` : sec < 120 ? `${num(sec, 1)} ${t.units.s}` : sec < 7200 ? `${num(sec / 60)} ${t.units.min}` : `${num(sec / 3600)} ${t.units.h}`);
  return (
    <div className={s.box}>
      <p className={s.tag} id="growth-n">{t.size}</p>
      <div className={s.options} role="group" aria-labelledby="growth-n">
        {sizes.map((x) => <button key={x} type="button" className={x === n ? "btn btn-solid" : "btn"} aria-pressed={x === n} onClick={() => setN(x)}>{num(x)}</button>)}
      </div>
      <ul className={s.costs} aria-live="polite">
        {COSTS.map(([id, o, f]) => {
          const steps = f(n), ok = steps / SPEED <= 1;
          return <li key={id}><Mark ok={ok} /><span className="sr-only">{ok ? t.fits : t.not}. </span><div><strong>{t.grow[id]}</strong><span>{o} · {num(steps)} {t.steps}</span></div><b>{time(steps / SPEED)}</b></li>;
        })}
      </ul>
      <p className={s.fine}>{t.speed}</p>
    </div>
  );
}

/** One quick question. `q` and `why` arrive as rendered inline markdown. */
export function Ask({ q, options, answer, why, locale }: { q: string; options: string[]; answer: number; why: string; locale: Locale }) {
  const t = T[locale];
  const [pick, setPick] = useState<number | null>(null);
  const order = useMemo(() => shuffle(options.map((_, k) => k), q), [options, q]);
  const ok = pick === answer;
  return (
    <div className={s.box}>
      <p className={s.q} dangerouslySetInnerHTML={{ __html: q }} />
      <div className={s.options}>
        {order.map((k) => (
          <button key={k} type="button" className="btn" aria-pressed={pick === k} data-tone={pick === k ? (ok ? "good" : "bad") : undefined} onClick={() => setPick(k)}>
            {pick === k && <Mark ok={ok} />}{options[k]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {pick !== null && <p className={s.say}><strong>{ok ? t.right : t.wrong}</strong> {ok && <span dangerouslySetInnerHTML={{ __html: eq(why) }} />}</p>}
      </div>
    </div>
  );
}
