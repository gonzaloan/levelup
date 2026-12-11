"use client";
// Roles on the client: the lazy index (src/generated/roles-<locale>.json), the reader's target and
// rehearsals (src/lib/roles.ts) and their readiness, recomputed when any of them changes.
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/types";
import { LOOP_EVENT, TARGET_EVENT, loadRehearsals, loadTarget, readiness, type Readiness, type Rehearsals, type RoleView, type RolesData, type Target } from "@/lib/roles";
import { loadCode } from "@/lib/practice/code-store";
import { PROJECTS_EVENT, loadProjects, doneCount } from "@/lib/projects";
import { useStudyState } from "./practice/usePractice";
import { statusOf } from "./Mastered";

const loaders: Record<Locale, () => Promise<{ default: unknown }>> = {
  en: () => import("@/generated/roles-en.json"),
  es: () => import("@/generated/roles-es.json"),
};
const cache: Partial<Record<Locale, RolesData>> = {};

export function useRoles(locale: Locale): RolesData | null {
  const [data, setData] = useState<RolesData | null>(cache[locale] ?? null);
  useEffect(() => {
    if (cache[locale]) return;
    void loaders[locale]().then((m) => { cache[locale] = m.default as RolesData; setData(cache[locale]!); });
  }, [locale]);
  return data;
}

/** Re-reads `read` whenever one of `events` fires (in this tab) or storage changes (other tabs). */
function useLocal<T>(read: () => T, events: string[]): T | undefined {
  const [v, setV] = useState<T>();
  useEffect(() => {
    const sync = () => setV(read());
    sync();
    for (const e of [...events, "storage"]) window.addEventListener(e, sync);
    return () => { for (const e of [...events, "storage"]) window.removeEventListener(e, sync); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}

/** The target: undefined while loading, null when none is set. */
export const useTarget = () => useLocal<Target | null>(loadTarget, [TARGET_EVENT]);
export const useRehearsals = () => useLocal<Rehearsals>(loadRehearsals, [LOOP_EVENT]);

export interface RoleReadiness { role: RoleView; target: Target; r: Readiness }

/** The target role and how ready you are for it; null when there is no target (or it is loading). */
export function useReadiness(locale: Locale): RoleReadiness | null {
  const data = useRoles(locale);
  const target = useTarget();
  const rehearsals = useRehearsals();
  const [s] = useStudyState();
  const projects = useLocal(loadProjects, [PROJECTS_EVENT]);
  return useMemo(() => {
    const role = target && data?.roles.find((x) => x.id === target.role);
    if (!role || !target || !s || !rehearsals || !projects) return null;
    const solved = loadCode().solved;
    const r = readiness({
      role, level: target.level, order: data!.order, now: Date.now(),
      studied: (id) => statusOf(s, id) !== "none",
      solved: (id) => !!solved[id],
      milestones: (id) => doneCount(projects, id, 8),
      practiced: (id) => rehearsals[id],
    });
    return { role, target, r };
  }, [data, target, rehearsals, s, projects]);
}

/**
 * The target for cards that must tell "loading" from "none": undefined while anything loads, null
 * when there is no target or it names a role that no longer exists, else the readiness.
 */
export function useTargetReadiness(locale: Locale): RoleReadiness | null | undefined {
  const data = useRoles(locale);
  const target = useTarget();
  const ready = useReadiness(locale);
  if (target === undefined) return undefined;
  if (!target) return null;
  if (!data) return undefined;
  if (!data.roles.some((r) => r.id === target.role)) return null;
  return ready ?? undefined;
}
