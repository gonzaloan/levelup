"use client";
// Things to try in the lessons about searching your own documents. Texts and closeness are toys and the
// lesson says so; the word search, the merge, the filter and the checks are real (src/lib/lesson-sims.ts).
import { useState, type ReactNode } from "react";
import type { Locale } from "@/lib/types";
import { bm25, checkQuote, gate, marked, pieces, ranking, readPage, rerank, rrf } from "@/lib/lesson-sims";
import { Mark } from "../labs/ui";
import { T } from "./text";
import s from "./lesson.module.css";

type Hit = { key: number; text: ReactNode; side?: string; tag?: string; tone?: "want" | "in" | "off" };

export function Hits({ rows }: { rows: Hit[] }) {
  return <ol className={s.hits}>{rows.map((r) => <li key={r.key} data-tone={r.tone}><span>{r.text}{r.tag && <b><Mark ok />{r.tag}</b>}</span>{r.side && <i>{r.side}</i>}</li>)}</ol>;
}

export function Choice<X extends string | number>({ q, name, options, value, set }: { q?: string; name?: string; options: { value: X; label: string }[]; value: X; set: (x: X) => void }) {
  return (
    <div className={s.choice}>
      {q && <p className={s.name}>{q}</p>}
      <div className={s.options} role={name ? "group" : undefined} aria-label={name}>{options.map((o) => <button key={o.value} type="button" className={o.value === value ? "btn btn-solid" : "btn"} aria-pressed={o.value === value} onClick={() => set(o.value)}>{o.label}</button>)}</div>
    </div>
  );
}

/** A search engine for five sentences: by words (real BM25), by meaning (toy closeness) or both (real RRF). */
export function Search({ docs, queries, by, locale }: { docs: string[]; queries: { text: string; close: number[]; want: number }[]; by: ("words" | "meaning" | "both")[]; locale: Locale }) {
  const t = T[locale].search;
  const [at, setAt] = useState(0), [how, setHow] = useState(by[0]);
  const q = queries[at], points = bm25(docs, q.text), words = ranking(points), close = ranking(q.close);
  const both = rrf([words, close], docs.length), list = how === "words" ? words : how === "meaning" ? close : ranking(both), place = list.indexOf(q.want);
  const where = (l: number[], k: number) => (l.includes(k) ? t.place(l.indexOf(k) + 1) : t.no);
  return (
    <div className={s.box}>
      <Choice q={t.q} options={queries.map((x, k) => ({ value: k, label: x.text }))} value={at} set={setAt} />
      {by.length > 1 && <Choice q={t.by} options={by.map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />}
      {list.length > 0 && <Hits rows={list.map((k) => ({
        key: k, tone: k === q.want ? "want" : undefined, tag: k === q.want ? t.want : undefined,
        text: how === "meaning" ? docs[k] : marked(docs[k], q.text).map((x, j) => (x.hit ? <mark key={j}>{x.text}</mark> : x.text)),
        side: how === "words" ? t.points(points[k].toFixed(1)) : how === "meaning" ? `${q.close[k]}%` : `${t.places(where(words, k), where(close, k))} = ${both[k].toFixed(3)}`,
      }))} />}
      <p className={s.say} aria-live="polite">{place === 0 ? t.first : place > 0 ? t.later(place + 1) : list.length ? t.missing : t.none}</p>
    </div>
  );
}

/** A quick search, then a careful reader who only has time for the first few. */
export function Rerank({ q, docs, want, keep, pools, locale }: { q: string; docs: { text: string; fast: number; careful: number }[]; want: number; keep: number; pools: number[]; locale: Locale }) {
  const t = T[locale].rerank;
  const [pool, setPool] = useState(pools[0]);
  const fast = docs.map((d) => d.fast), order = rerank(fast, docs.map((d) => d.careful), pool);
  const place = order.indexOf(want), was = ranking(fast).indexOf(want);
  return (
    <div className={s.box}>
      <p className={s.tag}>{q}</p>
      <Choice q={t.q} options={pools.map((p) => ({ value: p, label: p === 0 ? t.zero : t.first(p) }))} value={pool} set={setPool} />
      <Hits rows={order.map((k, i) => ({ key: k, text: docs[k].text, tone: k === want ? "want" : i < keep ? "in" : undefined, tag: k === want ? T[locale].search.want : undefined, side: `${i < pool ? t.careful(docs[k].careful) : t.fast(docs[k].fast)}${i < keep ? ` · ${t.sent}` : ""}` }))} />
      <p className={s.say} aria-live="polite">{place < keep ? t.good : was >= pool && pool ? t.unread(was + 1, pool) : t.bad(place + 1, keep)}</p>
    </div>
  );
}

/** Cut a manual by hand: each piece should be about one thing. */
export function Cut({ topics, lines, locale }: { topics: string[]; lines: { text: string; topic: number }[]; locale: Locale }) {
  const t = T[locale].cut;
  const [cuts, setCuts] = useState(lines.map(() => false));
  const now = pieces(lines.map((l) => l.topic), cuts), flip = (i: number) => setCuts(cuts.map((c, k) => (k === i ? !c : c)));
  const mixed = now.filter((p) => p.topics.length > 1).length, split = topics.filter((_, x) => now.filter((p) => p.topics.includes(x)).length > 1);
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.q}</p>
      <ol className={s.pieces}>
        {now.map((p) => (
          <li key={p.lines[0]} data-tone={p.topics.length > 1 ? "bad" : "good"}>
            {p.lines.map((i, j) => (
              <div key={i}>
                <span>{lines[i].text}</span>
                {j < p.lines.length - 1 && <button type="button" aria-label={t.after(t.cut, lines[i].text)} onClick={() => flip(i)}>{t.cut}</button>}
              </div>
            ))}
            <b><Mark ok={p.topics.length === 1} />{p.topics.length > 1 ? t.mixes(p.topics.map((x) => topics[x])) : topics[p.topics[0]]}</b>
            {p.lines.at(-1)! < lines.length - 1 && <button type="button" className={s.join} aria-label={t.after(t.join, lines[p.lines.at(-1)!].text)} onClick={() => flip(p.lines.at(-1)!)}>{t.join}</button>}
          </li>
        ))}
      </ol>
      <p className={s.say} aria-live="polite">{mixed ? t.mixed(mixed) : split.length ? t.split(split[0]) : t.done(now.length)}</p>
    </div>
  );
}

/** What a program gets out of a page with two columns. */
export function Page({ head, left, right, foot, locale }: { head: string; left: string[]; right: string[]; foot: string; locale: Locale }) {
  const t = T[locale].page;
  const [how, setHow] = useState<"across" | "columns" | "clean">("across");
  const n = left.length, skip = how === "clean", no = (col: number, i: number) => (how === "across" ? 2 * i + col : col * n + i) + (skip ? 1 : 2);
  const line = (text: string, k?: number) => <span key={text} data-off={k === undefined ? "" : undefined}>{k !== undefined && <i>{k}</i>}{text}</span>;
  return (
    <div className={s.box}>
      <Choice q={t.q} options={(["across", "columns", "clean"] as const).map((x) => ({ value: x, label: t[x] }))} value={how} set={setHow} />
      <div className={s.page} role="img" aria-label={t.drawn}>
        {line(head, skip ? undefined : 1)}
        <div><p>{left.map((x, i) => line(x, no(0, i)))}</p><p>{right.map((x, i) => line(x, no(1, i)))}</p></div>
        {line(foot, skip ? undefined : 2 * n + 2)}
      </div>
      <blockquote className={s.quote} aria-live="polite"><b>{t.out}</b>{readPage({ head, left, right, foot }, how)}</blockquote>
      <p className={s.say}>{t.say[how]}</p>
    </div>
  );
}

/** Who is asking, and whether what they can't read is dropped after the search or skipped during it. */
export function Filter({ people, docs, keep, locale }: { people: { label: string; can: number[] }[]; docs: string[]; keep: number; locale: Locale }) {
  const t = T[locale].filter;
  const [who, setWho] = useState(0), [when, setWhen] = useState<"after" | "before">("after");
  const state = gate(docs.length, people[who].can, keep, when === "before"), got = state.filter((x) => x === "in").length, out = state.filter((x) => x === "drop" || x === "skip").length;
  return (
    <div className={s.box}>
      <Choice q={t.who} options={people.map((p, k) => ({ value: k, label: p.label }))} value={who} set={setWho} />
      <Choice q={t.when} options={(["after", "before"] as const).map((x) => ({ value: x, label: t[x] }))} value={when} set={setWhen} />
      <Hits rows={docs.map((d, k) => ({ key: k, text: d, side: t[state[k]], tone: state[k] === "in" ? "in" : state[k] === "unseen" ? undefined : "off" }))} />
      <p className={s.say} aria-live="polite">{when === "after" ? t.dropped(keep, out, got) : t.skipped(out, got)}</p>
    </div>
  );
}

/** Check an answer against its sources, and see what a program would have caught. */
export function Verify({ sources, claims, locale }: { sources: { id: string; text: string }[]; claims: { text: string; id: string; quote: string; backs: boolean }[]; locale: Locale }) {
  const t = T[locale].verify;
  const [said, setSaid] = useState<(boolean | undefined)[]>(claims.map(() => undefined));
  return (
    <div className={s.box}>
      <p className={s.tag}>{t.sources}</p>
      <ul className={s.sources}>{sources.map((x) => <li key={x.id}><b>{x.id}</b>{x.text}</li>)}</ul>
      <p className={s.tag}>{t.answer}</p>
      <ol className={s.claims}>
        {claims.map((c, k) => {
          const code = checkQuote(sources, c.id, c.quote), ok = code === "ok" && c.backs, mine = said[k];
          return (
            <li key={k}>
              <span>{c.text} <b>[{c.id}]</b></span>
              <span data-quote="">{t.quote(c.quote)}</span>
              <div className={s.options}>{[true, false].map((x) => <button key={String(x)} type="button" className="btn" aria-pressed={mine === x} data-tone={mine === x ? (x === ok ? "good" : "bad") : undefined} aria-label={`${x ? t.keep : t.drop}: ${c.text}`} onClick={() => setSaid(said.map((y, j) => (j === k ? x : y)))}>{x ? t.keep : t.drop}</button>)}</div>
              <div aria-live="polite">{mine !== undefined && <p className={s.say}><strong>{mine === ok ? T[locale].right : t.look}</strong> {code === "ok" ? (c.backs ? t.fine(c.id) : t.tricky(c.id)) : t[code](c.id)}</p>}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
