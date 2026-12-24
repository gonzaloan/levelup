"use client";
// A prepared run, one move at a time: a picture changes and a sentence says what happened. The same
// player drives a row of boxes, a chain of nodes, a tree and bars on a timeline.
import { useState, type ReactNode } from "react";
import type { LessonFrame, LessonSpan, Locale } from "@/lib/types";
import { Icon } from "../Icon";
import { eq, T } from "./text";
import s from "./lesson.module.css";

type Val = string | number | null;
type Frame = Omit<LessonFrame, "note" | "values" | "items"> & { note: string; values?: Val[]; items?: (string | number)[] };
type Span = Omit<LessonSpan, "note"> & { note: string };

const tone = (k: number, f: { at?: number[]; mark?: number[]; out?: number[] }) => (f.mark?.includes(k) ? "mark" : f.at?.includes(k) ? "at" : f.out?.includes(k) ? "out" : undefined);

export function Moves({ i, n, set, locale }: { i: number; n: number; set: (i: number) => void; locale: Locale }) {
  const t = T[locale], end = i === n - 1;
  return (
    <div className={s.moves}>
      <button type="button" className="btn" disabled={i === 0} onClick={() => set(i - 1)}><Icon name="left" size={18} />{t.back}</button>
      <button type="button" className="btn btn-solid" onClick={() => set(end ? 0 : i + 1)}>{end ? t.again : t.next}{!end && <Icon name="right" size={18} />}</button>
      <span>{t.of(i + 1, n)}</span>
    </div>
  );
}

/** A row of boxes; with `from`/`to`, a frame is drawn over the stretch they cover. */
export function Row({ values, f, label }: { values: Val[]; f: Omit<Frame, "note">; label: string }) {
  const at = (k: number) => `calc(${k} * (100% + var(--gap)) / var(--n))`, { from, to } = f;
  const win = from !== undefined && to !== undefined;
  return (
    <div className={s.row} role="img" aria-label={`${label}: ${values.join(" ")}${win ? ` → ${values.slice(from, to + 1).join(" ")}` : ""}`} style={{ ["--n" as string]: values.length }}>
      {values.map((v, k) => <span key={k} data-in={win && k >= from && k <= to ? "" : undefined} data-tone={tone(k, f)}>{v}</span>)}
      {win && <i aria-hidden style={{ left: `calc(${at(from)} - 4px)`, width: `calc(${at(to - from + 1)} - var(--gap) + 8px)` }} />}
    </div>
  );
}

/** Nodes joined by arrows: `arrows[k]` sits between node k and node k + 1 ("" when there is none). */
function Chain({ values, f, n, label }: { values: Val[]; f: Frame; n: number; label: string }) {
  const arrow = (k: number) => f.arrows?.[k] ?? "→";
  return (
    <div className={s.chain} role="img" aria-label={`${label}: ${values.map((v, k) => (k ? `${arrow(k - 1) || "·"} ${v}` : v)).join(" ")}`} style={{ ["--n" as string]: n }}>
      {values.map((v, k) => [k > 0 && <b key={`a${k}`}>{arrow(k - 1)}</b>, <span key={k} data-tone={tone(k, f)}>{v}</span>])}
    </div>
  );
}

/** Words and pieces of words, which need more room than a square box. */
function Chips({ values, f, label }: { values: Val[]; f: Frame; label: string }) {
  return (
    <div className={s.chips} role="img" aria-label={`${label}: ${values.join(" ")}`}>
      {values.map((v, k) => <span key={k} data-in={f.on?.includes(k) || (f.from !== undefined && k >= f.from && k <= f.to!) ? "" : undefined} data-tone={tone(k, f)}>{v}</span>)}
    </div>
  );
}

/** A binary tree in level order (`null` where there is no node), at most three levels deep. */
function Tree({ values, f, label }: { values: Val[]; f: Frame; label: string }) {
  const spot = (k: number) => { const row = Math.floor(Math.log2(k + 1)), col = k + 1 - 2 ** row; return [((col + 0.5) / 2 ** row) * 320, 30 + row * 74]; };
  return (
    <svg className={s.tree} viewBox="0 0 320 208" role="img" aria-label={`${label}: ${values.filter((v) => v !== null).join(" ")}`}>
      {values.map((v, k) => { if (!k || v === null) return null; const [x, y] = spot(k), [px, py] = spot((k - 1) >> 1); return <line key={k} x1={px} y1={py} x2={x} y2={y} />; })}
      {values.map((v, k) => { if (v === null) return null; const [x, y] = spot(k); return <g key={k} data-tone={tone(k, f)} data-in={f.on?.includes(k) ? "" : undefined}><circle cx={x} cy={y} r="24" /><text x={x} y={y + 7}>{v}</text></g>; })}
    </svg>
  );
}

export function Frames({ shape, values, tray, frames, locale }: { shape?: "chain" | "tree" | "chips"; values: Val[]; tray?: string; frames: Frame[]; locale: Locale }) {
  const [i, setI] = useState(0);
  const f = frames[i], now = f.values ?? values, label = T[locale].row;
  const most = Math.max(...frames.map((x) => (x.values ?? values).length));
  return (
    <Player i={i} n={frames.length} set={setI} note={f.note} locale={locale}>
      {shape === "tree" ? <Tree values={now} f={f} label={label} /> : shape === "chain" ? <Chain values={now} f={f} n={most} label={label} /> : shape === "chips" ? <Chips values={now} f={f} label={label} /> : <Row values={now} f={f} label={label} />}
      {tray && (
        <div className={s.tray}>
          <span>{tray}</span>
          <ul>{(f.items ?? []).map((x, k) => <li key={k}>{x}</li>)}{!f.items?.length && <li data-none="">{T[locale].empty}</li>}</ul>
        </div>
      )}
    </Player>
  );
}

/** Ranges as bars on one timeline; `now` is a line that crosses them. */
export function Spans({ max, frames, locale }: { max: number; frames: Span[]; locale: Locale }) {
  const [i, setI] = useState(0);
  const f = frames[i], pct = (x: number) => `${(100 * x) / max}%`;
  return (
    <Player i={i} n={frames.length} set={setI} note={f.note} locale={locale}>
      <div className={s.spans} role="img" aria-label={f.bars.map(([a, b]) => `${a}–${b}`).join(", ")}>
        {f.bars.map(([a, b], k) => <span key={k} data-tone={tone(k, f)} style={{ marginLeft: pct(a), width: pct(b - a) }}>{a}–{b}</span>)}
        {f.now !== undefined && <i style={{ left: pct(f.now) }}><b>{f.now}</b></i>}
      </div>
    </Player>
  );
}

function Player({ i, n, set, note, locale, children }: { i: number; n: number; set: (i: number) => void; note: string; locale: Locale; children: ReactNode }) {
  return (
    <div className={s.box}>
      {children}
      <p className={s.say} aria-live="polite">{eq(note)}</p>
      <Moves i={i} n={n} set={set} locale={locale} />
    </div>
  );
}
