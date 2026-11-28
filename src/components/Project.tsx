"use client";
// A phase project's milestones as a checklist (the page's one action), and its progress on Ruta.
// The first open milestone is highlighted like "next" on the path; checking one pays XP once.
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { doneCount, loadProjects, milestoneKey, PROJECTS_EVENT, saveProjects, toggleMilestone, type ProjectsState } from "@/lib/projects";
import { addXp, loadState, saveState } from "@/lib/practice/store";
import { Icon } from "./Icon";

export interface MilestoneView { title: string; done: string; concepts: { id: string; t: string }[] }

function useProjects(): ProjectsState | null {
  const [st, setSt] = useState<ProjectsState | null>(null);
  useEffect(() => {
    const sync = () => setSt(loadProjects());
    sync();
    window.addEventListener(PROJECTS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(PROJECTS_EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  return st;
}

export function ProjectChecklist({ id, locale, milestones }: { id: string; locale: Locale; milestones: MilestoneView[] }) {
  const st = useProjects();
  const [paid, setPaid] = useState<number | null>(null);
  const es = locale === "es";
  const n = st ? doneCount(st, id, milestones.length) : 0;
  const next = st ? milestones.findIndex((_, i) => !st.done[milestoneKey(id, i)]) : 0;
  const toggle = (i: number) => {
    const cur = loadProjects();
    const xp = toggleMilestone(cur, id, i, Date.now());
    saveProjects(cur);
    if (xp) { const s = loadState(); addXp(s, new Date(), xp); saveState(s); }
    setPaid(xp || null);
  };
  return (
    <section id="milestones" className="pj-milestones" aria-labelledby="pj-m">
      <div className="pj-top">
        <h2 id="pj-m">{es ? "Hitos" : "Milestones"}</h2>
        <span className="today-count">{n}/{milestones.length}</span>
      </div>
      <span className="today-bar" aria-hidden="true"><span style={{ width: `${Math.round((100 * n) / milestones.length)}%` }} /></span>
      {paid && <p className="ce-done" role="status"><Icon name="check" size={16} /> +{paid} XP</p>}
      {st && n === milestones.length && <p className="ce-done" role="status">{es ? "¡Proyecto terminado! Ya tienes una historia para tu entrevista." : "Project finished! You have a story for your interview."}</p>}
      <ol className="pj-list">
        {milestones.map((m, i) => {
          const done = !!st?.done[milestoneKey(id, i)];
          return (
            <li key={i} className={`pj-m${done ? " done" : ""}${i === next ? " next" : ""}`}>
              <button type="button" className="pj-check" aria-pressed={done} onClick={() => toggle(i)}
                aria-label={`${i + 1}. ${m.title}: ${done ? (es ? "hecho" : "done") : (es ? "marcar como hecho" : "mark as done")}`}>
                {done ? <Icon name="check" size={16} /> : <span>{i + 1}</span>}
              </button>
              <div className="pj-body">
                <strong>{m.title}</strong>
                <p><span className="pj-when">{es ? "Listo cuando:" : "Done when:"}</span> {m.done}</p>
                <div className="pj-concepts">
                  {m.concepts.map((c) => <Link key={c.id} href={`/${locale}/c/${c.id}/`} className="related-chip">{c.t}</Link>)}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** "n/N milestones" for a project card on Ruta. */
export function ProjectProgress({ id, total, locale }: { id: string; total: number; locale: Locale }) {
  const st = useProjects();
  const n = st ? doneCount(st, id, total) : 0;
  return <small className="pj-progress">{n}/{total} {locale === "es" ? "hitos" : "milestones"}</small>;
}
