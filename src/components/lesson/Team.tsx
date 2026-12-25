"use client";
// Things to try in the lessons about bigger agents: what goes on the table, who shares out the work, a writer and an
// editor, a plan that breaks, a notebook, half a bridge each, a power cut, and pressing buttons on a picture.
// The drafts and the labels are written by hand; everything that is counted or checked is real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bestDraft, crew, halves, jot, meets, onTable, powerCuts, replan, under, type Demand, type Half, type Jot, type Turn } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Bars } from "./Models";
import { Choice, Hits } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** A small table: put on it only what this step needs. */
export function Table({ room, papers, jobs, locale }: { room: number; papers: { label: string; size: number }[]; jobs: { text: string; needs: number[] }[]; locale: Locale }) {
  const t = T[locale].table;
  const [job, setJob] = useState(0), [on, setOn] = useState<number[]>(papers.map((_, k) => k));
  const { used, fits, missing, extra } = onTable(papers, on, jobs[job].needs, room);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={jobs.map((x, k) => ({ value: k, label: x.text }))} value={job} set={setJob} />
      <div className={s.choice}>
        <p className={s.name}>{t.papers}</p>
        <ul className={s.folder}>{papers.map((p, k) => <li key={k}><button type="button" className="btn" aria-pressed={on.includes(k)} data-on={on.includes(k) ? "" : undefined} onClick={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])}><span className={s.apart}><span>{p.label}</span><span>{t.size(p.size)}</span></span></button></li>)}</ul>
      </div>
      <Bars rows={[{ label: t.used, value: t.of(used, room), size: (100 * used) / room, bad: !fits }]} />
      <p className={s.say} aria-live="polite">{!fits ? t.full : missing.length ? t.missing : extra.length ? t.extra(extra.length) : t.right}</p>
    </div>
  );
}

/** The same kind of job in several sizes, and who decides how to share it out. */
export function Crew({ tasks, jobs, fixed, locale }: { tasks: string[]; jobs: { label: string; needs: number[] }[]; fixed: number[]; locale: Locale }) {
  const t = T[locale].crew;
  const [job, setJob] = useState(0), [who, setWho] = useState(0);
  const needs = jobs[job].needs, { done, wasted, missing } = crew(needs, who ? needs : fixed);
  return (
    <div className={s.box}>
      <Choice q={t.job} options={jobs.map((x, k) => ({ value: k, label: x.label }))} value={job} set={setJob} />
      <Choice q={t.q} options={t.who.map((x, k) => ({ value: k, label: x }))} value={who} set={setWho} />
      <ul className={s.states}>
        {[...done, ...wasted, ...missing].map((k) => { const kind = done.includes(k) ? "done" : wasted.includes(k) ? "wasted" : "missing"; return <li key={k} data-state={kind}><Mark ok={kind === "done"} /><span>{tasks[k]}<i>{t[kind]}</i></span></li>; })}
      </ul>
      <p className={s.say} aria-live="polite">{missing.length ? t.short(missing.length) : wasted.length ? t.over(wasted.length) : who ? t.right : t.luck}</p>
    </div>
  );
}

/** A writer and an editor, round after round. The demands are checked for real on each draft. */
export function Rounds({ task, rules, ways, locale }: { task: string; rules: (Demand & { label: string })[]; ways: { label: string; drafts: { text: string; note: string }[] }[]; locale: Locale }) {
  const t = T[locale].rounds;
  const [way, setWay] = useState(0), [n, setN] = useState(0);
  const { drafts } = ways[way], at = drafts[n], ok = rules.map((r) => meets(at.text, r)), pass = ok.every(Boolean), last = n === drafts.length - 1, best = bestDraft(drafts.map((x) => x.text), rules);
  return (
    <div className={s.box}>
      <p className={s.tag}>{task}</p>
      <Choice q={t.q} options={ways.map((x, k) => ({ value: k, label: x.label }))} value={way} set={(k) => { setWay(k); setN(0); }} />
      <p className={s.quote}><b>{t.draft(n + 1)}</b>{at.text}</p>
      <ul className={s.states}>{rules.map((r, k) => <li key={k} data-state={ok[k] ? "done" : "missing"}><Mark ok={ok[k]} /><span>{r.label}{r.max !== undefined && <i>{t.letters(at.text.length)}</i>}</span></li>)}</ul>
      <p className={s.quote} data-plain=""><b>{t.editor}</b>{at.note}</p>
      <p className={s.say} aria-live="polite">{pass ? t.pass(n + 1) : last ? t.over(best + 1) : t.more}</p>
      <div className={s.moves}>{pass || last ? <button type="button" className="btn" onClick={() => setN(0)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.go}</button>}</div>
    </div>
  );
}

/** Follow a plan until one step turns out to be impossible. Then decide what to do with the rest. */
export function Replan({ steps, breaks, news, rest, locale }: { steps: string[]; breaks: number; news: string; rest: string[]; locale: Locale }) {
  const t = T[locale].replan;
  const [n, setN] = useState(0), [how, setHow] = useState<Turn | null>(null);
  const { log, ok } = replan(steps.length, breaks, rest.length, how ?? "change"), stuck = n > breaks, shown = how ? log : log.slice(0, n);
  return (
    <div className={s.box}>
      {!how && <><p className={s.name}>{t.plan}</p><ol className={s.plain}>{steps.map((x, k) => <li key={k}>{x}</li>)}</ol></>}
      {shown.length > 0 && <><p className={s.name}>{t.log}</p><ul className={s.states}>{shown.map((x, k) => <li key={k} data-state={x.state === "ok" ? "done" : x.state === "twice" ? "wasted" : "missing"}><Mark ok={x.state !== "bad"} /><span>{x.fresh ? rest[x.step] : steps[x.step]}{x.state === "twice" && <i>{t.twice}</i>}</span></li>)}</ul></>}
      <p className={s.say} aria-live="polite">{how ? <><strong>{t.total(log.length)}</strong> {t.say[how]}</> : stuck ? news : n ? t.good : t.start}</p>
      {stuck
        ? <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{(["on", "again", "change"] as const).map((x) => <button key={x} type="button" className={x === how ? "btn btn-solid" : "btn"} aria-pressed={x === how} data-ok={x === how && ok ? "" : undefined} onClick={() => setHow(x)}>{t.ways[x]}</button>)}</div></div>
        : <div className={s.moves}><button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.go}</button></div>}
      {how && <div className={s.moves}><button type="button" className="btn" onClick={() => { setHow(null); setN(0); }}>{T[locale].again}</button></div>}
    </div>
  );
}

/** The same messages, written down in three ways. Later someone asks, and the notebook answers. */
export function Notebook({ says, ask, about, locale }: { says: { when: string; text: string; about?: string; note?: string }[]; ask: string; about: string; locale: Locale }) {
  const t = T[locale].notebook;
  const [how, setHow] = useState<Jot>("all");
  const kept = jot(says, how), found = kept.filter((k) => says[k].about === about);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["all", "facts", "last"] as const).map((x) => ({ value: x, label: t.ways[x] }))} value={how} set={setHow} />
      <div className={s.choice}><p className={s.name}>{t.book(kept.length)}</p><Hits rows={kept.map((k) => ({ key: k, text: how === "all" ? says[k].text : says[k].note!, side: says[k].when, tone: found.includes(k) ? "in" : undefined }))} /></div>
      <p className={s.quote} data-plain=""><b>{t.later}</b>{ask}</p>
      <p className={s.say} aria-live="polite">{found.length > 1 ? (how === "all" ? t.buried(kept.length) : t.clash(found.length)) : t.one}</p>
    </div>
  );
}

const Side = ({ at, x }: { at: Half; x: number }) => {
  const y = 100 - at.height, posts = [6, 18, 30, 42, 54, 66, 78, 90].map((p) => x + (p * 98) / 96);
  return (
    <g>
      <rect x={x} y={y} width={98} height={at.thick} data-part="deck" />
      <path data-part="rail" d={at.rail === "bars" ? `M${x},${y - 14} h98 ${posts.map((p) => `M${p},${y - 14} v14`).join(" ")}` : posts.slice(0, 7).map((p) => `M${p},${y - 14} l12.2,14 M${p + 12.2},${y - 14} l-12.2,14`).join(" ")} />
      <path data-part="leg" d={`M${x + 26},${y + at.thick} V100 M${x + 72},${y + at.thick} V100`} />
    </g>
  );
};

/** Two agents build half a bridge each, without seeing each other. */
export function Bridge({ locale }: { locale: Locale }) {
  const t = T[locale].bridge;
  const [told, setTold] = useState([false, false, false]);
  const [left, right] = halves(told), n = told.filter(Boolean).length;
  return (
    <div className={s.box}>
      <div className={s.choice}><p className={s.name}>{t.q}</p><div className={s.options}>{t.traits.map((x, k) => <button key={k} type="button" className={told[k] ? "btn btn-solid" : "btn"} aria-pressed={told[k]} onClick={() => setTold(told.map((y, i) => (i === k ? !y : y)))}>{x}</button>)}</div></div>
      <svg className={s.bridge} viewBox="0 0 200 100" role="img" aria-label={t.drawn(3 - n)}><Side at={left} x={1} /><Side at={right} x={101} /></svg>
      <p className={s.say} aria-live="polite">{n === 0 ? t.none : n < 3 ? t.some : t.all}</p>
    </div>
  );
}

/** Do the steps, pull the plug whenever you like, and see what has to be done again (and what gets paid twice). */
export function Crash({ steps, locale }: { steps: { label: string; pays?: boolean }[]; locale: Locale }) {
  const t = T[locale].crash;
  const [save, setSave] = useState(0), [number, setNumber] = useState(0), [events, setEvents] = useState<("go" | "cut")[]>([]);
  const { at, ran, paid } = powerCuts(steps.map((x) => !!x.pays), events, { save: !!save, number: !!number }), cut = events.at(-1) === "cut", end = at === steps.length, cuts = events.includes("cut");
  const start = (f: () => void) => () => { f(); setEvents([]); };
  return (
    <div className={s.box}>
      <Choice q={t.save} options={t.saves.map((x, k) => ({ value: k, label: x }))} value={save} set={(k) => start(() => setSave(k))()} />
      <Choice q={t.pay} options={t.pays.map((x, k) => ({ value: k, label: x }))} value={number} set={(k) => start(() => setNumber(k))()} />
      <ol className={s.hits}>{steps.map((x, k) => <li key={k} data-tone={k < at ? "in" : undefined}><span>{x.label}{k < at && <b><Mark ok />{t.done}</b>}</span></li>)}</ol>
      <Bars rows={[{ label: t.ran, value: `${ran}`, size: (100 * ran) / (3 * steps.length), bad: ran > steps.length + 1 }, { label: t.paid, value: t.times(paid), size: (100 * paid) / 3, bad: paid > 1 }]} />
      <p className={s.say} aria-live="polite">{cut ? (at ? t.back(at + 1) : t.zero) : paid > 1 ? t.twice : end ? (cuts ? t.fine : t.quiet) : t.go}</p>
      <div className={s.moves}>
        {end ? <button type="button" className="btn" onClick={() => setEvents([])}>{T[locale].again}</button> : <><button type="button" className="btn btn-solid" onClick={() => setEvents([...events, "go"])}>{t.next}</button><button type="button" className="btn" disabled={!at || cut} onClick={() => setEvents([...events, "cut"])}>{t.cut}</button></>}
      </div>
    </div>
  );
}

/** You are the model: a picture of a screen, and you say which square to press. */
export function Screen({ goal, shots, done, locale }: { goal: string; shots: { items: { label: string; x: number; y: number; w: number; h?: number; soft?: boolean }[]; want: number }[]; done: string; locale: Locale }) {
  const t = T[locale].screen;
  const [n, setN] = useState(0), [seen, setSeen] = useState(1), [hit, setHit] = useState<string | null | undefined>(undefined);
  const end = n === shots.length, { items, want } = shots[Math.min(n, shots.length - 1)];
  const press = (x: number, y: number) => { const k = under(items, x, y); setSeen(seen + 1); if (k === want) { setN(n + 1); setHit(undefined); } else setHit(k === null ? null : items[k].label); };
  return (
    <div className={s.box}>
      <p className={s.tag}>{goal}</p>
      {!end && <div className={s.screen}>
        {items.map((i, k) => <span key={k} aria-hidden data-soft={i.soft ? "" : undefined} style={{ gridColumn: `${i.x + 1} / span ${i.w}`, gridRow: `${i.y + 1} / span ${i.h ?? 1}` }}>{i.label}</span>)}
        {Array.from({ length: 30 }, (_, k) => { const x = k % 5, y = Math.floor(k / 5), i = under(items, x, y); return <button key={`${n}-${k}`} type="button" aria-label={t.cell(x + 1, y + 1, i === null ? t.nothing : items[i].label)} style={{ gridColumn: x + 1, gridRow: y + 1 }} onClick={() => press(x, y)} />; })}
      </div>}
      <Bars rows={[{ label: t.seen, value: `${seen}`, size: Math.min(100, 12 * seen) }]} />
      <p className={s.say} aria-live="polite">{end ? done : hit === undefined ? (n ? t.next : t.start) : hit === null ? t.empty : t.wrong(hit)}</p>
      {end && <div className={s.moves}><button type="button" className="btn" onClick={() => { setN(0); setSeen(1); }}>{T[locale].again}</button></div>}
    </div>
  );
}
