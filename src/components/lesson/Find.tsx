"use client";
// Things to try in the lessons about searching in depth: notes on loose pieces, asking the neighbours for directions,
// a map cut into zones, the place of the right document, names joined by threads, word against word, and a copy that
// gets old. Closeness is a toy and the lesson says so; the rules are real (src/lib/lesson-sims.ts).
import { useState } from "react";
import type { Locale } from "@/lib/types";
import { bm25, border, grade, hop, marked, ranking, resync, route, truly, wordByWord, zones, type Spot, type Sync } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { Bars } from "./Models";
import { Choice, Hits } from "./Rag";
import { T } from "./text";
import s from "./lesson.module.css";

/** The same pieces, alone, with the title of their document, or with a note that says where they come from. */
export function Notes({ q, want, pieces, locale }: { q: string; want: number; pieces: { text: string; title: string; note: string }[]; locale: Locale }) {
  const t = T[locale].notes, w = T[locale].search;
  const [how, setHow] = useState(0);
  const label = pieces.map((p) => ["", `${p.title}. `, `${p.note} `][how]), docs = pieces.map((p, k) => label[k] + p.text), points = bm25(docs, q), list = ranking(points), place = list.indexOf(want);
  const show = (text: string) => marked(text, q).map((x, j) => (x.hit ? <mark key={j}>{x.text}</mark> : x.text));
  return (
    <div className={s.box}>
      <p className={s.quote} data-plain=""><b>{t.asks}</b>{q}</p>
      <Choice q={t.q} options={t.ways.map((x, k) => ({ value: k, label: x }))} value={how} set={setHow} />
      <Hits rows={list.map((k) => ({ key: k, tone: k === want ? "want" : undefined, tag: k === want ? w.want : undefined, text: <>{how > 0 && <em className={s.note}>{show(label[k])}</em>}{show(pieces[k].text)}</>, side: w.points(points[k].toFixed(1)) }))} />
      <p className={s.say} aria-live="polite">{place === 0 ? t.first : w.later(place + 1)}</p>
    </div>
  );
}

const Star = ({ at }: { at: Spot }) => <path className={s.star} d="M0,-5 L1.5,-1.6 5,-1.5 2.3,0.8 3.2,4.2 0,2.2 -3.2,4.2 -2.3,0.8 -5,-1.5 -1.5,-1.6 Z" transform={`translate(${at.x * 10} ${100 - at.y * 10})`} />;
const px = (p: Spot) => ({ cx: p.x * 10, cy: 100 - p.y * 10 });

/** Get to the star asking only the neighbours, with one or several in mind. */
export function Hops({ points, links, start, star, keeps, locale }: { points: Spot[]; links: [number, number][]; start: number; star: Spot; keeps: number[]; locale: Locale }) {
  const t = T[locale].hops;
  const [keep, setKeep] = useState(keeps[0]), [n, setN] = useState(1);
  const { opened, met, best } = hop(points, links, start, star, keep), end = n > opened.length;
  const open = opened.slice(0, n), known = met.slice(0, n).flat(), here = end ? best : opened[n - 1], real = truly(points, star);
  return (
    <div className={s.box}>
      {keeps.length > 1 && <Choice q={t.q} options={keeps.map((k) => ({ value: k, label: t.keep(k) }))} value={keep} set={(k) => { setKeep(k); setN(1); }} />}
      <svg className={s.plan} viewBox="0 0 100 100" role="img" aria-label={t.drawn}>
        {links.map(([a, b], k) => <line key={k} x1={points[a].x * 10} y1={100 - points[a].y * 10} x2={points[b].x * 10} y2={100 - points[b].y * 10} data-on={(open.includes(a) && known.includes(b)) || (open.includes(b) && known.includes(a)) ? "" : undefined} />)}
        <Star at={star} />
        {points.map((p, k) => <circle key={k} {...px(p)} r={k === here ? 4 : 3} data-tone={k === here ? "here" : open.includes(k) ? "open" : known.includes(k) ? "met" : undefined} />)}
        {end && best !== real && <circle {...px(points[real])} r={5.5} data-tone="missed" />}
      </svg>
      <Bars rows={[{ label: t.looked, value: t.of(known.length, points.length), size: (100 * known.length) / points.length }]} />
      <p className={s.say} aria-live="polite">{end ? (best === real ? t.found(known.length, points.length) : t.stuck) : n === 1 ? t.start : t.step(met[n - 1].length)}</p>
      <div className={s.moves}>{end ? <button type="button" className="btn" onClick={() => setN(1)}>{T[locale].again}</button> : <button type="button" className="btn btn-solid" onClick={() => setN(n + 1)}>{t.go}</button>}</div>
    </div>
  );
}

/** A map cut into zones: open one, some or all of them. */
export function Zones({ points, centers, star, opens, locale }: { points: Spot[]; centers: Spot[]; star: Spot; opens: number[]; locale: Locale }) {
  const t = T[locale].zones;
  const [open, setOpen] = useState(opens[0]);
  const { opened, seen, best } = zones(points, centers, star, open), real = truly(points, star);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={opens.map((n) => ({ value: n, label: n === centers.length ? t.all : t.n(n) }))} value={open} set={setOpen} />
      <svg className={s.plan} viewBox="0 0 100 100" role="img" aria-label={t.drawn}>
        {centers.map((_, k) => <polygon key={k} points={border(centers, k).map((p) => `${p.x * 10},${100 - p.y * 10}`).join(" ")} data-on={opened.includes(k) ? "" : undefined} />)}
        <Star at={star} />
        {points.map((p, k) => <circle key={k} {...px(p)} r={k === best ? 4 : 3} data-tone={k === best ? "here" : seen.includes(k) ? "met" : undefined} />)}
        {best !== real && <circle {...px(points[real])} r={5.5} data-tone="missed" />}
      </svg>
      <Bars rows={[{ label: T[locale].hops.looked, value: T[locale].hops.of(seen.length, points.length), size: (100 * seen.length) / points.length }]} />
      <p className={s.say} aria-live="polite">{best !== real ? t.missed : open === centers.length ? t.whole : t.found}</p>
    </div>
  );
}

/** Move the right document up and down each list, and see which grade notices. */
export function Ranks({ questions, reads, locale }: { questions: { text: string; place: number }[]; reads: number; locale: Locale }) {
  const t = T[locale].ranks, last = 10;
  const [at, setAt] = useState(questions.map((x) => x.place));
  const { found, read, mrr } = grade(at, reads), n = at.length, move = (k: number, by: number) => setAt(at.map((p, i) => (i === k ? ((p || last + 1) + by) % (last + 1) : p)));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q(reads)}</p>
      <ol className={s.ranks}>
        {questions.map((x, k) => (
          <li key={k}>
            <span>{x.text}</span>
            <div aria-hidden>{Array.from({ length: last }, (_, i) => <i key={i} data-in={i < reads ? "" : undefined} data-on={at[k] === i + 1 ? "" : undefined}>{i + 1}</i>)}</div>
            <div className={s.moves}>
              <button type="button" className="btn" disabled={at[k] === 1} aria-label={`${t.up}: ${x.text}`} onClick={() => move(k, -1)}>{t.up}</button>
              <button type="button" className="btn" disabled={at[k] === 0} aria-label={`${t.down}: ${x.text}`} onClick={() => move(k, 1)}>{t.down}</button>
              <span>{at[k] ? t.place(at[k]) : t.none}</span>
            </div>
          </li>
        ))}
      </ol>
      <Bars rows={[{ label: t.found, value: t.of(found, n), size: (100 * found) / n, bad: found < n }, { label: t.read, value: t.of(read, n), size: (100 * read) / n, bad: read < n }, { label: t.mrr, value: mrr.toFixed(2), size: 100 * mrr }]} />
      <p className={s.say} aria-live="polite">{found < n ? t.lost : read < n ? t.low : mrr < 1 ? t.good : t.top}</p>
    </div>
  );
}

/** Read documents one by one: the names they mention get joined, until there's a way between two of them. */
export function Web({ q, names, docs, from, to, answer, locale }: { q: string; names: (Spot & { label: string })[]; docs: { text: string; links: [number, number][] }[]; from: number; to: number; answer: string; locale: Locale }) {
  const t = T[locale].web;
  const [read, setRead] = useState<number[]>([]);
  const links = read.flatMap((k) => docs[k].links), way = route(links, from, to), known = new Set([from, ...links.flat()]);
  const lit = ([a, b]: [number, number]) => !!way && Math.abs(way.indexOf(a) - way.indexOf(b)) === 1 && way.includes(a) && way.includes(b);
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <div className={s.map}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{links.map((l, k) => <line key={k} data-lit={lit(l) ? "" : undefined} x1={names[l[0]].x * 10} y1={100 - names[l[0]].y * 10} x2={names[l[1]].x * 10} y2={100 - names[l[1]].y * 10} />)}</svg>
        {names.map((p, k) => known.has(k) && <span key={k} style={{ left: `${p.x * 10}%`, top: `${100 - p.y * 10}%` }} data-in={way?.includes(k) ? "" : undefined}>{p.label}</span>)}
      </div>
      <ul className={s.folder} aria-label={t.docs}>{docs.map((d, k) => <li key={k}><button type="button" className="btn" aria-pressed={read.includes(k)} data-on={read.includes(k) ? "" : undefined} onClick={() => setRead(read.includes(k) ? read.filter((x) => x !== k) : [...read, k])}>{d.text}</button></li>)}</ul>
      <p className={s.say} aria-live="polite">{way ? <><strong>{way.map((k) => names[k].label).join(" → ")}.</strong> {answer}</> : read.length ? t.some(links.length) : t.start}</p>
    </div>
  );
}

/** Each word of the question against each word of a text: its best match counts. */
export function Match({ words, texts, locale }: { words: string[]; texts: { label: string; words: string[]; close: number[][]; one: number }[]; locale: Locale }) {
  const t = T[locale].match;
  const [k, setK] = useState(0), [w, setW] = useState<number | null>(null);
  const x = texts[k], { best } = wordByWord(x.close), totals = texts.map((y) => wordByWord(y.close).total), first = (xs: number[]) => xs.indexOf(Math.max(...xs));
  return (
    <div className={s.box}>
      <Choice q={t.which} options={texts.map((y, i) => ({ value: i, label: y.label }))} value={k} set={setK} />
      <div className={s.choice}><p className={s.name}>{t.ask}</p><div className={s.options}>{words.map((y, i) => <button key={i} type="button" className={i === w ? "btn btn-solid" : "btn"} aria-pressed={i === w} onClick={() => setW(i === w ? null : i)}>{y}</button>)}</div></div>
      <div className={s.choice}><p className={s.name}>{t.text}</p><div className={s.chips}>{x.words.map((y, i) => <span key={i} data-in={(w === null ? best.includes(i) : best[w] === i) ? "" : undefined}>{y}</span>)}</div></div>
      <Bars rows={words.map((y, i) => ({ label: `${y} → ${x.words[best[i]]}`, value: `${x.close[i][best[i]]}`, size: x.close[i][best[i]], off: undefined }))} />
      <p className={s.say} aria-live="polite">{t.total(totals[k])} {t.one(texts[first(texts.map((y) => y.one))].label, texts.map((y) => y.one).sort((a, b) => b - a))} {t.many(texts[first(totals)].label)}</p>
    </div>
  );
}

/** The originals changed. Bring the copy up to date in three ways, and see what's left behind. */
export function Replica({ pages, locale }: { pages: { name: string; was: string; now?: string; pieces: number; touched: number }[]; locale: Locale }) {
  const t = T[locale].replica;
  const [how, setHow] = useState<Sync>("none");
  const { state, redone } = resync(pages.map((p) => ({ ...p, gone: p.now === undefined })), how), all = pages.reduce((a, p) => a + p.pieces, 0);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["none", "all", "changed", "both"] as const).map((x) => ({ value: x, label: t.ways[x] }))} value={how} set={setHow} />
      <ul className={s.replica}>
        {pages.map((p, k) => { const bad = state[k] === "old" || state[k] === "ghost"; return (
          <li key={k} data-bad={bad ? "" : undefined}>
            <b>{p.name}</b>
            <span><i>{t.original}</i>{p.now ?? t.deleted}</span>
            <span><i>{t.copy}</i><em><Mark ok={!bad} />{state[k] === "out" ? t.deleted : state[k] === "new" ? p.now : p.was}</em></span>
          </li>
        ); })}
      </ul>
      <Bars rows={[{ label: t.redone, value: t.of(redone, all), size: (100 * redone) / all }]} />
      <p className={s.say} aria-live="polite">{t.say[how]}</p>
    </div>
  );
}
