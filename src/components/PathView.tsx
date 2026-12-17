"use client";
// The study path, built to answer one question first: "what do I do now?". One big next step,
// then the three phases, modules folded except the one you are in; progress shows once started.
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { useStudyState } from "./practice/usePractice";
import { statusOf } from "./Mastered";
import { Icon } from "./Icon";
import { GoLink } from "./Go";
import { ProjectProgress } from "./Project";
import { useReadiness, useTarget } from "./useRoles";
import { LEVEL_NAME } from "@/lib/roles";

const MINE_KEY = "fg.path.mine";

export interface PathConcept { id: string; t: string; h: number }
export interface PathModuleView { id: string; t: string; concepts: PathConcept[] }
export interface PathPhaseView { id: string; t: string; goal: string; modules: PathModuleView[]; project?: { id: string; t: string; n: number } }

/** "Fase 1 · Fundamentos" → "Fundamentos": the number is already drawn next to it. */
const shortName = (title: string) => title.split(" · ").pop() ?? title;

export function PathView({ phases, locale }: { phases: PathPhaseView[]; locale: Locale }) {
  const [s] = useStudyState();
  const es = locale === "es";
  const studied = (id: string) => statusOf(s, id) !== "none";
  const target = useTarget();
  const ready = useReadiness(locale);
  const scope = ready ? new Set(ready.role.scope) : null;
  // "Only my role" is a per-reader view setting, remembered in this browser.
  const [mine, setMine] = useState(false);
  useEffect(() => { try { setMine(localStorage.getItem(MINE_KEY) === "1"); } catch { /* ignore */ } }, []);
  const toggleMine = () => { const v = !mine; setMine(v); try { localStorage.setItem(MINE_KEY, v ? "1" : "0"); } catch { /* ignore */ } };
  const filtered = scope && mine
    ? phases.map((p) => ({ ...p, modules: p.modules.map((m) => ({ ...m, concepts: m.concepts.filter((c) => scope.has(c.id)) })).filter((m) => m.concepts.length) })).filter((p) => p.modules.length)
    : phases;
  const all = filtered.flatMap((p) => p.modules.flatMap((m) => m.concepts.map((c) => ({ ...c, module: m, phase: p }))));
  // With a target, the role's concepts come first (path order inside), then the rest.
  const next = (scope ? all.find((c) => scope.has(c.id) && !studied(c.id)) : undefined) ?? all.find((c) => !studied(c.id));
  const done = all.filter((c) => studied(c.id)).length;
  const started = done > 0;
  // Before the state loads (and on the server), the first module is "current", so a newcomer
  // sees exactly where to start.
  const currentModule = (s ? next?.module.id : undefined) ?? all[0]?.module.id;
  // Only the phase you are in shows its modules; the others fold to one line, so the page is a
  // short list with "you are here" in it, not thirty modules at once.
  const currentPhase = (s ? next?.phase.id : undefined) ?? filtered[0]?.id;
  let n = 0;

  return (
    <>
      {ready ? (
        <div className="path-target">
          <Link href={`/${locale}/roles/${ready.role.id}/`} className="pt-role">
            <span className="hub-label">{es ? "Objetivo" : "Target"}</span>
            <strong>{ready.role.t} · {LEVEL_NAME[locale][ready.target.level]}</strong>
            <span className="pt-pct">{ready.r.pct} % {es ? "listo" : "ready"}</span>
          </Link>
          <button type="button" className={`chip-btn pt-mine${mine ? " on" : ""}`} aria-pressed={mine} onClick={toggleMine}>
            {mine && <Icon name="check" size={14} />}{es ? "Solo mi rol" : "Only my role"}
          </button>
        </div>
      ) : target === null && (
        <Link href={`/${locale}/roles/`} className="path-target pt-none">
          <span>{es ? "Elige tu rol objetivo y la ruta pone primero lo que te van a preguntar." : "Pick your target role and the path puts first what you will be asked."}</span>
          <Icon name="right" size={16} />
        </Link>
      )}
      <section className="next-step">
        {next ? (
          <>
            <span className="hub-label">{started ? (es ? `Tu siguiente paso · ${done}/${all.length} estudiados` : `Your next step · ${done}/${all.length} studied`) : (es ? "Empieza aquí" : "Start here")}</span>
            <strong className="ns-title">{next.t}</strong>
            <span className="hub-sub">{next.phase.t} · {next.module.t}</span>
            <div className="ns-actions">
              <GoLink href={`/${locale}/c/${next.id}/`} title={started ? (es ? "Continuar" : "Continue") : (es ? "Empezar" : "Start")} sub={es ? "Léelo y responde «Pruébate»" : "Read it and answer “Check yourself”"} />
            </div>
          </>
        ) : (
          <>
            <span className="hub-label">{all.length}/{all.length}</span>
            <strong className="ns-title">{es ? "¡Ruta completa! Ahora, a mantenerla." : "Path complete! Now keep it fresh."}</strong>
            <div className="ns-actions"><GoLink href={`/${locale}/practice/play/?mode=daily`} title={es ? "Repaso de hoy" : "Today's review"} /></div>
          </>
        )}
        <p className="ns-how">{es ? "Un concepto a la vez: léelo, pruébate y repásalo el mismo día." : "One concept at a time: read it, check yourself, review it the same day."}</p>
      </section>

      {filtered.map((p) => (
        <section key={p.id} id={p.id} className="path-phase">
          <div className="phase-head">
            <h2><span className="ps-n">{phases.findIndex((x) => x.id === p.id) + 1}</span>{shortName(p.t)}</h2>
            <p>{p.goal}</p>
          </div>
          <details className="phase-fold" open={p.id === currentPhase}>
          <summary className="phase-more">
            <span>{es ? `${p.modules.length} módulos` : `${p.modules.length} modules`}</span>
            <span className="pm-open">{es ? "Ver" : "Show"}</span><span className="pm-close">{es ? "Ocultar" : "Hide"}</span>
            <Icon name="right" size={16} className="mr-chev" />
          </summary>
          <div className="module-group">
          {p.modules.map((mod) => {
            const k = mod.concepts.filter((c) => studied(c.id)).length;
            const complete = k === mod.concepts.length;
            return (
              <details key={mod.id} className={`module-row${complete ? " complete" : ""}`} open={mod.id === currentModule}>
                <summary>
                  <span className="mr-t">{complete && <span className="mr-ok">✓</span>}{mod.t}</span>
                  {/* Progress only once a module has started: untouched ones stay quiet, not a wall of zeros. */}
                  {k > 0
                    ? <><span className="mr-count">{k}/{mod.concepts.length}</span><span className="mr-bar"><span style={{ width: `${Math.round((100 * k) / mod.concepts.length)}%` }} /></span></>
                    : <span className="mr-count mr-quiet">{mod.concepts.length}</span>}
                  <Icon name="right" size={16} className="mr-chev" />
                </summary>
                <ol className="module-list">
                  {mod.concepts.map((c) => {
                    n++;
                    const st = statusOf(s, c.id);
                    return (
                      <li key={c.id} style={{ ["--h" as string]: c.h }} className={c.id === next?.id ? "is-next" : st !== "none" ? "done" : undefined}>
                        <Link href={`/${locale}/c/${c.id}/`}>
                          <span className={`ml-n${st !== "none" ? " ok" : ""}`}>{st !== "none" ? "✓" : n}</span>
                          <span className="ml-t">{c.t}</span>
                          {c.id === next?.id && <span className="ml-next">{es ? "siguiente" : "next"}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
                {k > 0 && <Link className="btn module-practice" href={`/${locale}/practice/play/?mode=module&id=${mod.id}`}><Icon name="cards" size={15} /> {es ? "Practicar módulo" : "Practice module"}</Link>}
              </details>
            );
          })}
          </div>
          </details>
          {/* The phase ends by building something real with what it taught. */}
          {p.project && (
            <Link className="path-project" href={`/${locale}/projects/${p.project.id}/`}>
              <span className="pp-art" aria-hidden="true"><Icon name="blueprint" size={22} /></span>
              <span className="pp-text">
                <small>{es ? "Proyecto de la fase" : "Phase project"}</small>
                <strong>{p.project.t}</strong>
                <ProjectProgress id={p.project.id} total={p.project.n} locale={locale} />
              </span>
              <Icon name="right" size={18} />
            </Link>
          )}
        </section>
      ))}
    </>
  );
}
