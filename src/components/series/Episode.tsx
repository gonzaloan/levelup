"use client";
// One episode: the opening scene, your guess, and the way into the module; then the letter that
// arrives when you have studied all of it. A closed letter can still be opened: it is a treat, not
// a lock (docs/specs/story.md).
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { gearOf, GEAR, isClosed, type EpisodeCard, type Guess, type Line } from "@/lib/series";
import { statusOf } from "../Mastered";
import { useStudyState } from "../practice/usePractice";
import { GoLink } from "../Go";
import { Icon } from "../Icon";
import { EP, Pio, Says, Stamp } from "./Art";
import { Scene } from "./Scene";
import { useSeries } from "./useSeries";
import c from "./series.module.css";

export interface EpisodeData extends EpisodeCard {
  place: string; before: Line[]; guess: Guess; after: Line[]; concepts: { id: string; t: string }[];
  next: EpisodeCard | null;
  /** Every module's concepts, to know how many episodes are closed. */
  modules: string[][];
}

const T = {
  en: { first: (t: string) => `Start with ${t}`, go: "Go on", back: "Read it again", goSub: (k: number, n: number) => `${k} of ${n} concepts studied`, letter: "The letter at the end", locked: (n: number) => (n === 1 ? "It arrives when you finish the module. One concept to go." : `It arrives when you finish the module. ${n} concepts to go.`), peek: "Open it anyway", arrived: "You've got mail", open: "Open the letter", stamp: "A new stamp for your album", gear: (g: string) => `Pío now has ${g}.`, nextEp: "Next", album: "See the album", you: "Your guess", end: "The end. Or the beginning.", module: (n: number) => `${n} concepts, one at a time` },
  es: { first: (t: string) => `Empieza con ${t}`, go: "Seguir", back: "Leerla otra vez", goSub: (k: number, n: number) => `${k} de ${n} conceptos estudiados`, letter: "La carta del final", locked: (n: number) => (n === 1 ? "Llega cuando termines el módulo. Te falta un concepto." : `Llega cuando termines el módulo. Te faltan ${n} conceptos.`), peek: "Abrirla de todos modos", arrived: "Te llegó una carta", open: "Abrir la carta", stamp: "Un sello nuevo para tu álbum", gear: (g: string) => `Pío ahora tiene ${g}.`, nextEp: "Siguiente", album: "Ver el álbum", you: "Tu apuesta", end: "Fin. O principio.", module: (n: number) => `${n} conceptos, uno a la vez` },
};

export function Episode({ ep, locale }: { ep: EpisodeData; locale: Locale }) {
  const t = T[locale];
  const [s] = useStudyState();
  const [me, update] = useSeries();
  const [opened, setOpened] = useState(false);
  const [again, setAgain] = useState(false);
  // A link to #after (from the end of a concept) opens the letter, if it has arrived.
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (location.hash === "#after") setAsked(true); }, []);
  if (!s || !me) return <div className={`${c.scene} ${c.wait}`} aria-busy="true" />;

  const studied = (id: string) => statusOf(s, id) !== "none";
  const left = ep.concepts.filter((x) => !studied(x.id));
  const k = ep.concepts.length - left.length;
  const closed = isClosed(ep.concepts.map((x) => x.id), studied);
  const total = ep.modules.filter((ids) => isClosed(ids, studied)).length;
  const seen = me.seen[ep.id] ?? 0;
  const picked = me.guess[ep.id];
  const showLetter = opened || (closed && (asked || seen >= 2));
  const gear = gearOf(total);
  const won = closed ? GEAR.find((g) => g.at === total) : undefined;

  return (
    <>
      <Scene key={again ? "again" : "first"} place={ep.place} lines={ep.before} locale={locale} open={seen >= 1 && !again}
        onEnd={() => { if (!seen) update((x) => { x.seen[ep.id] = Math.max(1, x.seen[ep.id] ?? 0); }); }}>
        <div className={c.guess}>
          <Says line={{ who: ep.guess.who, name: ep.guess.name, mood: "calm", say: ep.guess.q }} size={44} />
          <div className={c.options} role="group" aria-label={t.you}>
            {ep.guess.options.map((o, i) => (
              <button key={i} type="button" className="btn" aria-pressed={picked === i} onClick={() => update((x) => { x.guess[ep.id] = i; })}>{o.t}</button>
            ))}
          </div>
          <div aria-live="polite">{ep.guess.options[picked] && <Says line={ep.guess.options[picked].re} size={44} />}</div>
        </div>
        {!closed && (
          <div className={c.acts}>
            <GoLink href={`/${locale}/c/${left[0].id}/`} title={k ? t.go : t.first(left[0].t)} sub={k ? left[0].t : t.module(ep.concepts.length)} />
          </div>
        )}
        {seen >= 1 && !again && <button type="button" className="link-btn" onClick={() => setAgain(true)}>{t.back}</button>}
      </Scene>

      <section id="after" className={c.after} aria-labelledby="letter">
        <h2 id="letter">{closed && !showLetter ? t.arrived : t.letter}</h2>
        {showLetter ? (
          <Scene place={ep.place} lines={ep.after} locale={locale} open={seen >= 2} onEnd={() => { if (closed && seen < 2) update((x) => { x.seen[ep.id] = 2; }); }}>
            {closed && (
              <div className={c.won}>
                <Stamp id={ep.id} line={ep.line} state="done" alt={ep.stamp} big />
                <div>
                  <strong>{t.stamp}</strong>
                  <p>{ep.no}. {ep.t}</p>
                  {won && <p>{t.gear(won[locale])}</p>}
                  <Link className={c.more} href={`/${locale}/story/`}>{t.album} <Icon name="right" size={16} /></Link>
                </div>
                <Pio gear={gear.n} size={104} />
              </div>
            )}
            {closed && (ep.next
              ? <div className={c.acts}><GoLink href={`/${locale}/story/${ep.next.id}/`} title={`${EP(locale, ep.next.no)}: ${ep.next.t}`} sub={t.nextEp} /></div>
              : <p className={c.end}>{t.end}</p>)}
          </Scene>
        ) : (
          <div className={`${c.envelope} ${closed ? c.here : ""}`} data-line={ep.line}>
            <span className={c.seal} aria-hidden="true">{closed ? <Icon name="message" size={22} /> : `${k}/${ep.concepts.length}`}</span>
            {closed
              ? <button type="button" className="btn btn-primary" onClick={() => setOpened(true)}>{t.open}</button>
              : <><p>{t.locked(left.length)}</p><button type="button" className="link-btn" onClick={() => setOpened(true)}>{t.peek}</button></>}
          </div>
        )}
      </section>
    </>
  );
}
