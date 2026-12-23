"use client";
// The network map's live part: stations you have studied are filled, and a sign under the map names
// the station you point at. With a finger the first tap names it and the second opens it (or the
// sign does), so nobody opens a concept by accident. Without JavaScript every station is a link.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { useStudyState } from "./practice/usePractice";
import { statusOf } from "./Mastered";
import { Station } from "./Station";
import { Icon } from "./Icon";

interface Stop { id: string; line: string; no: number; title: string }
const stopOf = (e: { target: EventTarget }): Stop | null => {
  const a = (e.target as Element).closest?.<SVGAElement>("a.gn");
  return a ? { id: a.dataset.id!, line: a.dataset.line!, no: Number(a.dataset.no), title: a.getAttribute("aria-label")! } : null;
};

export function NetworkMap({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [s] = useStudyState();
  const box = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState<Stop | null>(null);
  const touch = useRef(false);
  useEffect(() => {
    box.current?.querySelectorAll<SVGAElement>("a.gn").forEach((a) => {
      a.classList.toggle("done", statusOf(s, a.dataset.id!) !== "none");
      a.classList.toggle("on", a.dataset.id === stop?.id);
    });
  }, [s, stop]);
  const show = (e: { target: EventTarget }) => { const x = stopOf(e); if (x) setStop(x); };
  return (
    <div className="net-map">
      <div className="net-wrap" ref={box}
        onPointerOver={(e) => { if (e.pointerType === "mouse") show(e); }} onFocus={(e) => { if (!touch.current) show(e); }}
        onPointerDown={(e) => { touch.current = e.pointerType !== "mouse"; }}
        onClick={(e) => { const x = stopOf(e); if (x && touch.current && x.id !== stop?.id) { e.preventDefault(); setStop(x); } }}>
        {children}
      </div>
      <p className="net-sign" data-line={stop?.line}>
        {stop
          ? <Link href={`/${locale}/c/${stop.id}/`}><Station line={stop.line} no={stop.no} size="md" /><strong>{stop.title}</strong><Icon name="right" size={20} /></Link>
          : <span>{locale === "es" ? "Elige una estación para ver su nombre." : "Pick a station to see its name."}</span>}
      </p>
    </div>
  );
}
