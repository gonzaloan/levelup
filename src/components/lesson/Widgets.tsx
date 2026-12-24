"use client";
// The things to try inside a lesson. Each one is small, says in words what just happened, and never
// grades: a wrong answer just lets you try again.
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/types";
import { shuffle } from "@/lib/practice/rng";
import { Icon } from "../Icon";
import { Mark } from "../labs/ui";
import s from "./lesson.module.css";

const T = {
  en: { back: "Back", next: "Next", again: "Again", of: (i: number, n: number) => `${i} of ${n}`, sum: "This stretch adds up to", best: "Best so far", more: "Keep going to the end to be sure.", all: (n: number, b: string) => `You checked all ${n} stretches. The best one is ${b}.`, try: "Try it", right: "That's it.", wrong: "Not that one. Try again.", row: "Row" },
  es: { back: "Atrás", next: "Avanzar", again: "Otra vez", of: (i: number, n: number) => `${i} de ${n}`, sum: "Este tramo suma", best: "Mejor hasta ahora", more: "Sigue hasta el final para estar seguro.", all: (n: number, b: string) => `Revisaste los ${n} tramos. El mejor es ${b}.`, try: "Pruébalo", right: "Eso es.", wrong: "Esa no. Prueba otra vez.", row: "Fila" },
};

type Val = string | number;
/** Keeps a sum such as "11 − 3 + 9 = 17" on one line. */
const eq = (x: string) => x.replace(/(\d) ([+−=]) (?=\d)/g, "$1\u00a0$2\u00a0");

/** A row of boxes with the window drawn as a frame over it. */
function Row({ values, from, to, out = [], mark = [], label }: { values: Val[]; from: number; to: number; out?: number[]; mark?: number[]; label: string }) {
  const at = (k: number) => `calc(${k} * (100% + var(--gap)) / var(--n))`;
  return (
    <div className={s.row} role="img" aria-label={`${label}: ${values.join(" ")} → ${values.slice(from, to + 1).join(" ")}`} style={{ ["--n" as string]: values.length }}>
      {values.map((v, k) => <span key={k} data-in={k >= from && k <= to ? "" : undefined} data-tone={mark.includes(k) ? "mark" : out.includes(k) ? "out" : undefined}>{v}</span>)}
      <i aria-hidden style={{ left: `calc(${at(from)} - 4px)`, width: `calc(${at(to - from + 1)} - var(--gap) + 8px)` }} />
    </div>
  );
}

function Moves({ i, n, set, locale }: { i: number; n: number; set: (i: number) => void; locale: Locale }) {
  const t = T[locale], end = i === n - 1;
  return (
    <div className={s.moves}>
      <button type="button" className="btn" disabled={i === 0} onClick={() => set(i - 1)}><Icon name="left" size={18} />{t.back}</button>
      <button type="button" className="btn btn-solid" onClick={() => set(end ? 0 : i + 1)}>{end ? t.again : t.next}{!end && <Icon name="right" size={18} />}</button>
      <span>{t.of(i + 1, n)}</span>
    </div>
  );
}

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
      <Row values={values} from={i} to={i + size - 1} label={t.row} />
      <div className={s.say} aria-live="polite">
        <p>{t.sum}: {eq(`${plus(i)} = ${sums[i]}`).slice(0, -String(sums[i]).length)}<strong>{sums[i]}</strong></p>
        <p>{far === n - 1 ? t.all(n, eq(`${plus(bestAt)} = ${best}`)) : <>{t.best}: <strong>{best}</strong>. {t.more}</>}</p>
      </div>
      <Moves i={i} n={n} locale={locale} set={(k) => { setI(k); setFar((f) => Math.max(f, k)); }} />
    </div>
  );
}

/** A prepared run, one move at a time: the frame moves and a sentence says what happened. */
export function Frames({ values, frames, locale }: { values: Val[]; frames: { from: number; to: number; out?: number[]; mark?: number[]; note: string }[]; locale: Locale }) {
  const [i, setI] = useState(0);
  const f = frames[i];
  return (
    <div className={s.box}>
      <Row values={values} from={f.from} to={f.to} out={f.out} mark={f.mark} label={T[locale].row} />
      <p className={s.say} aria-live="polite">{eq(f.note)}</p>
      <Moves i={i} n={frames.length} set={setI} locale={locale} />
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
