"use client";
// Where the story meets the rest of the site: a line from the current episode on Inicio, in Aprender
// and on a module's first concept, and the letter when a module's last concept is studied.
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { isClosed, type EpisodeCard } from "@/lib/series";
import { statusOf } from "../Mastered";
import { useStudyState } from "../practice/usePractice";
import { GoLink } from "../Go";
import { Icon } from "../Icon";
import { EP, Says, Stamp } from "./Art";
import { useSeries } from "./useSeries";
import c from "./series.module.css";

/** Someone from Recado says why this module matters; the link opens the episode (`quiet`: without it,
 *  when the button next to it already does). */
export function EpisodeNote({ ep, locale, onSign, quiet }: { ep: EpisodeCard; locale: Locale; onSign?: boolean; quiet?: boolean }) {
  const [me] = useSeries();
  if (me?.off) return null;
  return (
    <div className={`${c.note} ${onSign ? c.onSign : ""}`}>
      <Says line={ep.hook} size={onSign ? 72 : 60}>
        {!quiet && <Link href={`/${locale}/story/${ep.id}/`}>{EP(locale, ep.no)}: {ep.t} <Icon name="right" size={15} /></Link>}
      </Says>
    </div>
  );
}

/** At the end of a concept: when it was the last one of its module, a letter is waiting. Returns
 *  null otherwise, so the page keeps its usual next step. */
export function useLetter(ep: EpisodeCard | undefined, ids: string[]): boolean {
  const [s] = useStudyState();
  const [me] = useSeries();
  return !!ep && !!s && !!me && !me.off && (me.seen[ep.id] ?? 0) < 2 && isClosed(ids, (id) => statusOf(s, id) !== "none");
}
export function Letter({ ep, locale }: { ep: EpisodeCard; locale: Locale }) {
  const es = locale === "es";
  return (
    <div className={c.letter} role="status">
      <Stamp id={ep.id} line={ep.line} state="done" />
      <div>
        <strong>{es ? "¡Módulo completo! El sello es tuyo." : "Module complete! The stamp is yours."}</strong>
        <GoLink href={`/${locale}/story/${ep.id}/#after`} icon="message" title={es ? "Abrir la carta" : "Open the letter"} sub={`${EP(locale, ep.no)}: ${ep.t}`} />
      </div>
    </div>
  );
}
