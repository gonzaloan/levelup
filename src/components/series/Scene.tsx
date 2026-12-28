"use client";
// A scene, told like a chat: the place and who is in it on top, one line per tap below. Everything
// said stays on the page, so nobody loses the thread; "Show all" is for whoever would rather read.
/* eslint-disable @next/next/no-img-element -- small static SVGs */
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Line } from "@/lib/series";
import type { Locale } from "@/lib/types";
import { Icon } from "../Icon";
import { Says } from "./Art";
import c from "./series.module.css";

const T = {
  en: { next: "Go on", all: "Show the whole scene", scene: "Scene" },
  es: { next: "Seguir", all: "Ver la escena completa", scene: "Escena" },
};

export function Scene({ place, lines, locale, open, onEnd, children }: { place: string; lines: Line[]; locale: Locale; open?: boolean; onEnd?: () => void; children?: ReactNode }) {
  const t = T[locale];
  const [n, setN] = useState(open ? lines.length : 1);
  const done = n >= lines.length;
  const last = useRef<HTMLLIElement>(null);
  const moved = useRef(false);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => { if (done) end.current?.(); }, [done]);
  // A tap brings the new line into view; the first paint never scrolls.
  useEffect(() => { if (moved.current) last.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [n]);
  const go = (k: number) => { moved.current = true; setN(k); };

  // On stage: the last three people who spoke, in the order they came in; whoever talks steps up.
  const said = lines.slice(0, n);
  const now = said[said.length - 1];
  const cast: Line["who"][] = [];
  for (let i = said.length - 1; i >= 0 && cast.length < 3; i--) if (said[i].who !== "you" && !cast.includes(said[i].who)) cast.push(said[i].who);
  const order = lines.map((l) => l.who);
  cast.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const moodOf = (who: string) => said.filter((l) => l.who === who).pop()?.mood ?? "calm";

  return (
    <div className={c.scene}>
      <div className={c.stage} aria-hidden="true">
        <img className={c.place} src={`/art/place/${place}.svg`} alt="" width={640} height={300} />
        <div className={c.cast}>
          {cast.map((who) => <img key={who} className={`${who === now.who ? c.on : ""} ${who === "pio" ? c.bird : ""}`} src={`/art/face/${who}-${moodOf(who)}.svg`} alt="" width={150} height={150} />)}
        </div>
      </div>
      <ol className={c.talk} aria-live="polite" aria-label={t.scene}>
        {said.map((l, i) => (
          <li key={i} ref={i === n - 1 ? last : undefined} className={l.who === "you" ? c.mine : undefined}><Says line={l} size={44} /></li>
        ))}
      </ol>
      {done ? children : (
        <div className={c.acts}>
          <button type="button" className="btn btn-primary" onClick={() => go(n + 1)}>{t.next} <Icon name="right" size={18} /></button>
          <button type="button" className="link-btn" onClick={() => go(lines.length)}>{t.all}</button>
        </div>
      )}
    </div>
  );
}
