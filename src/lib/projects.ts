// Progress on the phase projects (content/projects): which milestones are done. Local to this
// browser (fg.projects.v1); the XP a milestone pays lives in the study state, so it syncs.
// A milestone pays once: unchecking and checking again doesn't pay twice (`paid`).
import { asRecord, isObj } from "./storage";

export const PROJECTS_KEY = "fg.projects.v1";
export const PROJECTS_EVENT = "fg-projects";
/** XP for finishing a milestone: hours of real work, so worth a few review sessions. */
export const PROJECT_XP = 50;

export interface ProjectsState { done: Record<string, number>; paid: Record<string, 1> }
export const emptyProjects = (): ProjectsState => ({ done: {}, paid: {} });
export const milestoneKey = (project: string, i: number) => `${project}.${i}`;

/** Checks or unchecks a milestone. Returns the XP to pay (only the first time it is checked). */
export function toggleMilestone(st: ProjectsState, project: string, i: number, now: number): number {
  const k = milestoneKey(project, i);
  if (st.done[k]) { delete st.done[k]; return 0; }
  st.done[k] = now;
  if (st.paid[k]) return 0;
  st.paid[k] = 1;
  return PROJECT_XP;
}

export const doneCount = (st: ProjectsState, project: string, n: number) =>
  Array.from({ length: n }, (_, i) => milestoneKey(project, i)).filter((k) => st.done[k]).length;

export function loadProjects(): ProjectsState {
  try {
    const raw = JSON.parse(localStorage.getItem(PROJECTS_KEY) ?? "null");
    if (isObj(raw)) return { done: asRecord(raw.done), paid: asRecord(raw.paid) };
  } catch { /* private mode / corrupt → start fresh */ }
  return emptyProjects();
}

export function saveProjects(st: ProjectsState) {
  try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(st)); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent(PROJECTS_EVENT)); } catch { /* ignore */ }
}
