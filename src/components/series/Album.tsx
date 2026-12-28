"use client";
// The album: a season per phase, a stamp per module. A stamp is earned by studying the module, and
// Pío wears what the finished episodes have given him. Inicio shows the season you are in.
import { useMemo } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { gearOf, isClosed, type EpisodeCard } from "@/lib/series";
import { statusOf } from "../Mastered";
import { useStudyState } from "../practice/usePractice";
import { Icon } from "../Icon";
import { EP, Pio, Stamp } from "./Art";
import { useSeries } from "./useSeries";
import c from "./series.module.css";

export interface AlbumEpisode extends EpisodeCard { module: string; concepts: string[] }
export interface AlbumSeason { id: string; t: string; about: string; episodes: AlbumEpisode[] }

const T = {
  en: { album: "Your album", count: (k: number, n: number) => `${k} of ${n} stamps`, season: "Season", gear: (g: string, n: number) => `Pío gets ${g} at stamp ${n}.`, full: "Album complete. Pío wears everything.", all: "See the whole album", done: "earned", here: "you are here", how: "Each module is an episode. Finish its concepts and its stamp is yours.", mail: "You've got mail", letters: (n: number) => (n === 1 ? "You have an unopened letter" : `You have ${n} unopened letters`), show: "Show the story on Home and in Learn" },
  es: { album: "Tu álbum", count: (k: number, n: number) => `${k} de ${n} sellos`, season: "Temporada", gear: (g: string, n: number) => `Pío gana ${g} con el sello ${n}.`, full: "Álbum completo. Pío lo lleva todo puesto.", all: "Ver el álbum completo", done: "ganado", here: "vas aquí", how: "Cada módulo es un episodio. Termina sus conceptos y el sello es tuyo.", mail: "Te llegó una carta", letters: (n: number) => (n === 1 ? "Tienes una carta sin abrir" : `Tienes ${n} cartas sin abrir`), show: "Mostrar la historia en Inicio y en Aprender" },
};

function useAlbum(seasons: AlbumSeason[]) {
  const [s] = useStudyState();
  return useMemo(() => {
    const studied = (id: string) => !!s && statusOf(s, id) !== "none";
    const all = seasons.flatMap((x) => x.episodes);
    const closed = new Set(all.filter((e) => isClosed(e.concepts, studied)).map((e) => e.id));
    const here = s ? all.find((e) => !closed.has(e.id))?.id : undefined;
    return { ready: !!s, all, closed, here, k: (e: AlbumEpisode) => e.concepts.filter(studied).length };
  }, [s, seasons]);
}

function Bird({ closed, locale }: { closed: number; locale: Locale }) {
  const t = T[locale], g = gearOf(closed);
  return <div className={c.bird2}><Pio gear={g.n} size={116} /><p>{g.next ? t.gear(g.next[locale], g.next.at) : t.full}</p></div>;
}

/** On Inicio: Pío, and the stamps of the season you are in (`here`: the episode of your next concept). */
export function AlbumStrip({ seasons, locale, here }: { seasons: AlbumSeason[]; locale: Locale; here?: string }) {
  const t = T[locale], a = useAlbum(seasons);
  const [me] = useSeries();
  const mail = me ? a.all.filter((e) => a.closed.has(e.id) && (me.seen[e.id] ?? 0) < 2) : [];
  const at = here ?? a.here;
  const season = seasons.find((x) => x.episodes.some((e) => e.id === at)) ?? seasons[seasons.length - 1];
  const no = seasons.indexOf(season) + 1;
  return (
    <section className={c.strip} aria-labelledby="album">
      <div className="route-top">
        <h2 id="album">{t.album}</h2>
        <Link href={`/${locale}/story/`}>{a.closed.size ? t.count(a.closed.size, a.all.length) : t.all} <Icon name="right" size={16} /></Link>
      </div>
      <div className={c.page}>
        <Bird closed={a.closed.size} locale={locale} />
        <div>
          <p className={c.season}><b>{t.season} {no}: {season.t}</b> {season.about}</p>
          <ul className={c.stamps}>
            {season.episodes.map((e) => {
              const st = a.closed.has(e.id) ? "done" : e.id === at ? "here" : "ahead";
              return <li key={e.id}><Link href={`/${locale}/story/${e.id}/`} aria-label={`${EP(locale, e.no)}: ${e.t}${st === "ahead" ? "" : ` (${t[st]})`}`}><Stamp id={e.id} line={e.line} state={st} /></Link></li>;
            })}
          </ul>
          {mail.length > 0 && <Link className={c.mail} href={`/${locale}/story/${mail[0].id}/#after`}><Icon name="message" size={20} /><span><strong>{t.letters(mail.length)}</strong><small>{EP(locale, mail[0].no)}: {mail[0].t}</small></span><Icon name="right" size={18} /></Link>}
        </div>
      </div>
    </section>
  );
}

/** On Perfil: how many stamps, and Pío as he is today. */
export function AlbumCard({ seasons, locale }: { seasons: AlbumSeason[]; locale: Locale }) {
  const t = T[locale], a = useAlbum(seasons);
  return (
    <Link className={`me-card me-link ${c.card}`} href={`/${locale}/story/`}>
      <Pio gear={gearOf(a.closed.size).n} size={64} />
      <span><span className="hub-label">{t.album}</span><strong>{t.count(a.closed.size, a.all.length)}</strong></span>
      <Icon name="right" size={16} />
    </Link>
  );
}

/** The whole album, on /story. */
export function Album({ seasons, locale }: { seasons: AlbumSeason[]; locale: Locale }) {
  const t = T[locale], a = useAlbum(seasons);
  const [me, update] = useSeries();
  return (
    <>
      <div className={c.lead}>
        <Bird closed={a.closed.size} locale={locale} />
        <div><strong>{t.count(a.closed.size, a.all.length)}</strong><p>{t.how}</p>
          <label className={c.toggle}><input type="checkbox" checked={!me?.off} onChange={(e) => { const on = e.target.checked; update((x) => { if (on) delete x.off; else x.off = true; }); }} /> {t.show}</label>
        </div>
      </div>
      {seasons.map((x, i) => (
        <section key={x.id} className={c.seasonBox}>
          <h2><small>{t.season} {i + 1}</small>{x.t}</h2>
          <p>{x.about}</p>
          <ol className={c.eps}>
            {x.episodes.map((e) => {
              const st = a.closed.has(e.id) ? "done" : e.id === a.here ? "here" : "ahead";
              const mail = st === "done" && me && (me.seen[e.id] ?? 0) < 2;
              return (
                <li key={e.id} data-line={e.line}>
                  <Link href={`/${locale}/story/${e.id}/`} className={st === "here" ? c.isHere : undefined}>
                    <Stamp id={e.id} line={e.line} state={st} />
                    <span><small>{e.module}</small><strong>{e.t}</strong>
                      <em>{mail ? t.mail : st === "done" ? t.done : a.ready && a.k(e) ? `${a.k(e)}/${e.concepts.length}` : ""}</em></span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}
