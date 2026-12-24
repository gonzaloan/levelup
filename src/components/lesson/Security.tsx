"use client";
// Things to try in the lessons about security: read an email the way a model does, connect tools until someone
// can rob you, get a forbidden word past a filter, cover personal data, hunt for the copies of it.
// The rules are in src/lib/lesson-sims.ts.
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { DISGUISES, LEGS, blocked, cover, disguise, giveBack, legs, type Disguise, type Said } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Choice } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** Who said what, the way you see it. And the same thing the way the model reads it: one text. */
export function Mixed({ pieces, locale }: { pieces: { who: string; text: string }[]; locale: Locale }) {
  const t = T[locale].mixed;
  const [as, setAs] = useState<"you" | "model">("you");
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["you", "model"] as const).map((x) => ({ value: x, label: t[x] }))} value={as} set={setAs} />
      <div className={s.result} aria-live="polite">
        {as === "you" ? pieces.map((x) => <blockquote key={x.who} className={s.quote} data-plain=""><b>{x.who}</b>{x.text}</blockquote>) : <blockquote className={s.quote}>{pieces.map((x) => x.text).join(" ")}</blockquote>}
        <p className={s.say}>{as === "you" ? t.clear : t.flat}</p>
      </div>
    </div>
  );
}

/** Connect tools. With the three legs together, a hidden text can take your data out. */
export function Legs({ tools, locale }: { tools: { label: string; has: number[] }[]; locale: Locale }) {
  const t = T[locale].legs;
  const [on, setOn] = useState<number[]>([]);
  const got = legs(tools, on), n = got.filter(Boolean).length;
  return (
    <div className={s.box}>
      <div className={s.choice}>
        <p className={s.name}>{t.q}</p>
        <div className={s.options}>{tools.map((x, k) => <button key={x.label} type="button" className={on.includes(k) ? "btn btn-solid" : "btn"} aria-pressed={on.includes(k)} onClick={() => setOn(on.includes(k) ? on.filter((y) => y !== k) : [...on, k])}>{x.label}</button>)}</div>
      </div>
      <ul className={s.legs}>{got.map((yes, k) => <li key={k} data-on={yes ? "" : undefined}><span>{t.names[k]}</span><b>{yes ? t.yes : t.no}</b></li>)}</ul>
      <p className={s.say} aria-live="polite">{!on.length ? t.start : n === LEGS ? <><strong><Mark ok={false} /> {t.open}</strong> {on.length === 1 ? t.alone : t.together}</> : <><strong>{t.shut}</strong> {t.missing(t.names[got.indexOf(false)])}</>}</p>
    </div>
  );
}

/** A filter that looks for one word. Dress the request up, and choose where the filter stands. */
export function Sneak({ ask, word, story, reply, locale }: { ask: string; word: string; story: string; reply: string; locale: Locale }) {
  const t = T[locale].sneak;
  const [how, setHow] = useState<Disguise>("plain"), [door, setDoor] = useState<"in" | "out">("in");
  const text = how === "story" ? story : disguise(ask, how), stopped = blocked(door === "in" ? text : reply, word), inside = door === "out" || !stopped;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={DISGUISES.map((x) => ({ value: x, label: t.how[x] }))} value={how} set={setHow} />
      <Choice q={t.where} options={(["in", "out"] as const).map((x) => ({ value: x, label: t[x] }))} value={door} set={setDoor} />
      <div className={s.result} aria-live="polite">
        <blockquote className={`${s.quote} ${s.long}`} data-plain=""><b>{t.asked}</b>{text}</blockquote>
        {inside && <blockquote className={s.quote} data-gone={stopped ? "" : undefined}><b>{T[locale].model}</b><span>{reply}</span></blockquote>}
        <p className={s.say}><Mark ok={stopped} /> <strong>{stopped ? t.stopped : t.passed}</strong> {door === "in" ? (stopped ? t.saw(word) : t.blind(word)) : t.exit(word)}</p>
      </div>
    </div>
  );
}

/** Cover everything that points to a person, and then look with the eyes of each one who gets the message. */
export function Mask({ parts, reply, locale }: { parts: Said[]; reply: string; locale: Locale }) {
  const t = T[locale].mask;
  const [on, setOn] = useState<number[]>([]), [miss, setMiss] = useState<number | null>(null), [eyes, setEyes] = useState<"model" | "log" | "person">("model");
  const { tickets, vault } = cover(parts), left = tickets.filter((x, k) => x && !on.includes(k)).length;
  const tap = (k: number) => { if (tickets[k]) { setOn([...on, k]); setMiss(null); } else setMiss(k); };
  const piece = (k: number) => (eyes === "log" ? `<${parts[k].as}>` : tickets[k]!);
  if (left) return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <div className={s.mask}>{parts.map((x, k) => <button key={k} type="button" className="btn" data-on={on.includes(k) ? "" : undefined} disabled={on.includes(k)} onClick={() => tap(k)}>{on.includes(k) ? tickets[k] : x.text}</button>)}</div>
      <p className={s.say} aria-live="polite">{miss !== null ? t.no(parts[miss].text.replace(/[.,]$/, "")) : on.length ? t.left(left) : t.start}</p>
    </div>
  );
  return (
    <div className={s.box}>
      <Choice q={t.eyes} options={(["model", "log", "person"] as const).map((x) => ({ value: x, label: t[x] }))} value={eyes} set={setEyes} />
      <div className={s.result} aria-live="polite">
        {eyes === "person" ? <blockquote className={s.quote}><b>{t.gets}</b>{giveBack(reply, vault)}</blockquote> : <>
          <blockquote className={s.quote} data-plain=""><b>{eyes === "model" ? t.reads : t.keeps}</b>{parts.map((x, k) => (x.as ? <mark key={k}>{piece(k)}</mark> : x.text)).flatMap((x, k) => (k ? [" ", x] : [x]))}</blockquote>
          {eyes === "model" && <blockquote className={s.quote}><b>{t.writes}</b>{reply}</blockquote>}
        </>}
        <p className={s.say}>{t.say[eyes]}</p>
      </div>
      <div className={s.moves}><button type="button" className="btn" onClick={() => { setOn([]); setEyes("model"); }}>{T[locale].again}</button></div>
    </div>
  );
}

/** Someone asked to be deleted, and their row in the database is gone. Where else are they? */
export function Copies({ places, locale }: { places: { label: string; found: string }[]; locale: Locale }) {
  const t = T[locale].copies;
  const [gone, setGone] = useState<number[]>([0]);
  const left = places.length - gone.length;
  return (
    <div className={s.box}>
      <ol className={s.copies}>
        {places.map((x, k) => (
          <li key={x.label} data-gone={gone.includes(k) ? "" : undefined}>
            <b>{x.label}</b><span>{gone.includes(k) ? <><Mark ok /> {t.gone}</> : x.found}</span>
            {!gone.includes(k) && <button type="button" className="btn" aria-label={t.del(x.label)} onClick={() => setGone([...gone, k])}>{t.here}</button>}
          </li>
        ))}
      </ol>
      <p className={s.say} aria-live="polite"><strong>{left ? t.left(left) : t.none}</strong> {left ? "" : t.done}</p>
      {gone.length > 1 && <div className={s.moves}><button type="button" className="btn" onClick={() => setGone([0])}>{T[locale].again}</button></div>}
    </div>
  );
}
