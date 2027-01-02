"use client";
// A call replayed one line at a time: which line ran, which items it looked at and what every value
// is afterwards. The steps come from Python itself (public/py/runner.mjs), never written by hand, so
// it works the same for a lesson's code and for the learner's own.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/types";
import type { Shown, TraceOut, TraceStep } from "@/lib/practice/python";
import { Moves } from "../lesson/Frames";
import { Colored, Words } from "./Editor";
import s from "./trace.module.css";

const T = {
  en: { line: "Line", was: "was", gives: "Returns", stops: "It stops here", more: "It goes on. These are the first steps.", endless: "It never gets to the end: look at which values stop changing.", deep: (n: number) => `Inside another call (${n} deep)`, step: "Step", none: "No values yet.", values: "Values", empty: "empty" },
  es: { line: "Línea", was: "antes", gives: "Devuelve", stops: "Aquí se detiene", more: "Sigue más. Estos son los primeros pasos.", endless: "Nunca llega al final: mira qué valores dejan de cambiar.", deep: (n: number) => `Dentro de otra llamada (nivel ${n})`, step: "Paso", none: "Todavía no hay valores.", values: "Valores", empty: "vacío" },
};

/** What a line does, in words; `end` is for a loop that has nothing left to go through. `{name}` is that value. */
export type Notes = Record<number, { say: string; end?: string }>;

const plain = (v: Shown | undefined) => (v === undefined ? "" : typeof v === "string" ? v : v.t === "map" ? `{${v.v.map(([k, x]) => `${k}: ${x}`).join(", ")}}` : v.t === "text" ? v.v.join("") : v.v.join(", "));

export function Trace({ code, out, notes, of, endless, locale }: { code: string; out: TraceOut; notes?: Notes; /** The list the window is drawn on. */ of?: string; endless?: boolean; locale: Locale }) {
  const t = T[locale], steps = out.steps;
  const [i, setI] = useState(0);
  const st = steps[Math.min(i, steps.length - 1)];
  // The values this same call had one step before: what changed is what the line did.
  const before = useMemo(() => { for (let k = i - 1; k >= 0; k--) if ((steps[k].deep ?? 0) === (st.deep ?? 0)) return new Map(steps[k].vars); return new Map<string, Shown>(); }, [steps, i, st.deep]);
  const note = notes?.[st.line], words = (st.end && note?.end) || note?.say;
  const said = words?.replace(/\{(\w+)\}/g, (_, n) => plain(st.vars.find(([x]) => x === n)?.[1]));
  const lines = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const box = lines.current, on = box?.children[st.line - 1] as HTMLElement | undefined;
    if (box && on) { const top = on.offsetTop - box.offsetTop; if (top < box.scrollTop || top + on.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 2; }
  }, [st.line]);
  const last = i === steps.length - 1;
  return (
    <div className={s.trace}>
      <ol ref={lines} className={s.code} aria-hidden="true">
        {code.replace(/\n+$/, "").split("\n").map((l, k) => <li key={k} data-on={k + 1 === st.line ? "" : undefined} data-bad={k + 1 === st.line && st.error ? "" : undefined}><Colored code={l || " "} /></li>)}
      </ol>
      <div className={s.now} aria-live="polite">
        <p className={s.say}>{said ? <Words text={said} /> : <><b>{t.line} {st.line}</b> <code>{code.split("\n")[st.line - 1]?.trim()}</code></>}</p>
        {st.deep ? <p className={s.deep}>{t.deep(st.deep + 1)}</p> : null}
        {st.gives !== undefined && <p className={s.gives}>{t.gives} <code>{st.gives}</code></p>}
        {st.error && <p className={s.bad}>{t.stops}: {st.error}</p>}
        {last && out.more && !st.error && <p className={s.bad}>{endless ? t.endless : t.more}</p>}
      </div>
      <dl className={s.values} aria-label={t.values}>
        {st.vars.length === 0 && <p>{t.none}</p>}
        {st.vars.map(([name, v]) => {
          const old = before.get(name), changed = i > 0 && JSON.stringify(old) !== JSON.stringify(v), wide = typeof v !== "string";
          return (
            <div key={name} data-new={changed ? "" : undefined} data-wide={wide ? "" : undefined}>
              <dt>{name}</dt>
              <dd><Value v={v} hit={st.hit?.[name]} box={st.box && (of ?? name) === name ? st.box : undefined} empty={t.empty} />{changed && !wide && typeof old === "string" && <small>{t.was} {old}</small>}</dd>
            </div>
          );
        })}
      </dl>
      <input className={s.scrub} type="range" min={0} max={steps.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label={t.step} aria-valuetext={`${i + 1} / ${steps.length}`} style={{ ["--pct" as string]: `${steps.length > 1 ? (100 * i) / (steps.length - 1) : 0}%` }} />
      <Moves i={i} n={steps.length} set={setI} locale={locale} />
    </div>
  );
}

function Value({ v, hit = [], box, empty }: { v: Shown; hit?: number[]; box?: TraceStep["box"]; empty: string }) {
  if (typeof v === "string") return <code>{v}</code>;
  if (!v.v.length) return <em>{empty}</em>;
  if (v.t === "map") return <ul className={s.chips}>{v.v.map(([k, x], n) => <li key={n} data-hit={hit.includes(n) ? "" : undefined}>{k}: <b>{x}</b></li>)}</ul>;
  if (v.t === "set") return <ul className={s.chips}>{v.v.map((x, n) => <li key={n}>{x}</li>)}</ul>;
  // A short list reads best as boxes with their index; a long one, or one with words, as chips.
  const boxes = v.v.length <= 9 && v.v.every((x) => x.length <= 3);
  return (
    <ul className={boxes ? s.boxes : s.chips} style={{ ["--n" as string]: v.v.length }}>
      {v.v.map((x, n) => <li key={n} data-hit={hit.includes(n) ? "" : undefined} data-in={box && n >= box[0] && n <= box[1] ? "" : undefined}><b>{x}</b>{boxes && <small>{n}</small>}</li>)}
    </ul>
  );
}
