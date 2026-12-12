"use client";
// The home's first question (docs/specs/look.md, simplicity pass): with no target role, Inicio asks
// for it before anything else, one tap for the role and one for the level, then shows the mission.
// It lives in the dark card because it is the next step; the choices are equals, so none is gold.
import { useState, type ReactNode } from "react";
import type { Locale } from "@/lib/types";
import { LEVELS, LEVEL_NAME, type Target } from "@/lib/roles";
import { Icon } from "./Icon";

/** A role as the home lists it; `art` is its illustration, rendered on the server. */
export interface RoleOption { id: string; t: string; art: ReactNode }

const T = {
  en: { eyebrow: "Start here", q1: "Which role are you after?", sub1: "Your path puts first what that role gets asked.", q2: "At what level?", back: "Change role", skip: "Not sure yet: see the whole path", roles: "Roles", levels: "Levels" },
  es: { eyebrow: "Empieza aquí", q1: "¿Qué rol buscas?", sub1: "Tu ruta pone primero lo que te preguntan en ese rol.", q2: "¿A qué nivel?", back: "Cambiar rol", skip: "Aún no lo sé: ver toda la ruta", roles: "Roles", levels: "Niveles" },
};

/** `boot` marks the copy drawn before this browser's choice is known: CSS shows it only to a reader
 *  with no target (`html:not([data-target])`, set before paint by the root layout). */
export function RoleAsk({ roles, locale, onPick, onSkip, boot }: { roles: RoleOption[]; locale: Locale; onPick: (t: Target) => void; onSkip: () => void; boot?: boolean }) {
  const t = T[locale];
  const [role, setRole] = useState<RoleOption | null>(null);
  return (
    <section className={`hero-trail role-ask${boot ? " boot" : ""}`} aria-labelledby="ask-q">
      <div className="ht-copy">
        <span className="ht-eyebrow">{t.eyebrow}</span>
        <h2 id="ask-q" className="ht-title">{role ? t.q2 : t.q1}</h2>
        <p className="ask-sub">{role ? role.t : t.sub1}</p>
      </div>
      {role ? (
        <ul className="ask-list" aria-label={t.levels}>
          {LEVELS.map((l) => (
            <li key={l}>
              <button type="button" className="ask-row ask-level" onClick={() => onPick({ role: role.id, level: l })}>
                <span>{LEVEL_NAME[locale][l]}</span><Icon name="right" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="ask-list" aria-label={t.roles}>
          {roles.map((r) => (
            <li key={r.id}>
              <button type="button" className="ask-row" onClick={() => setRole(r)}>
                <span className="ask-art" aria-hidden="true">{r.art}</span><span>{r.t}</span><Icon name="right" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {role
        ? <button type="button" className="ask-skip" onClick={() => setRole(null)}><Icon name="left" size={14} /> {t.back}</button>
        : <button type="button" className="ask-skip" onClick={onSkip}>{t.skip}</button>}
    </section>
  );
}
