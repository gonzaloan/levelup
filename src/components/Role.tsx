"use client";
// A role's page, the live parts: make it your target (with a level), how ready you are, each
// skill's coverage and the loop with what you have rehearsed. Logic: src/lib/roles.ts.
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { LEVELS, LEVEL_NAME, saveTarget, stageApplies, type Level } from "@/lib/roles";
import { useStudyState } from "./practice/usePractice";
import { statusOf } from "./Mastered";
import { useReadiness, useRehearsals, useTarget, useTargetReadiness } from "./useRoles";
import { Seg } from "./labs/ui";
import { GoButton, GoLink } from "./Go";
import { Icon } from "./Icon";

const T = {
  en: { target: "Your target", make: "Make this my target", level: "Level", ready: "ready", change: "Change role", weakest: "Weakest core skill", next: "Next rehearsal", allDone: "Every stage rehearsed in the last 30 days.",
    setFor: (l: string) => `At ${l} level`, howTitle: "How this works", how: "Readiness counts what you have done: concepts studied, problems solved, project milestones (70%), and each stage of this loop rehearsed in the last 30 days (30%). It measures preparation, not a promise of an offer.",
    other: (r: string) => `Your target is ${r}.` },
  es: { target: "Tu objetivo", make: "Hacer este mi objetivo", level: "Nivel", ready: "listo", change: "Cambiar de rol", weakest: "Habilidad central más débil", next: "Próximo ensayo", allDone: "Todas las etapas ensayadas en los últimos 30 días.",
    setFor: (l: string) => `A nivel ${l}`, howTitle: "Cómo se calcula", how: "La preparación cuenta lo que hiciste: conceptos estudiados, problemas resueltos, hitos de proyecto (70 %) y cada etapa de este loop ensayada en los últimos 30 días (30 %). Mide preparación, no promete una oferta.",
    other: (r: string) => `Tu objetivo es ${r}.` },
};

/** The dark card at the top of a role page: pick it, or see how ready you are for it. */
export function RoleTarget({ id, title, otherTitles, locale }: { id: string; title: string; otherTitles: Record<string, string>; locale: Locale }) {
  const t = T[locale];
  const target = useTarget();
  const ready = useReadiness(locale);
  const mine = target?.role === id;
  const level: Level = target?.level ?? "staff";
  const pick = (l: Level) => saveTarget({ role: id, level: l });
  if (target === undefined) return <section className="next-step role-target skeleton" aria-busy="true" />;
  if (!mine) return (
    <section className="next-step role-target">
      <span className="hub-label">{t.target}</span>
      <strong className="ns-title">{title}</strong>
      {target && otherTitles[target.role] && <span className="hub-sub">{t.other(otherTitles[target.role])}</span>}
      <div className="ns-actions"><GoButton onClick={() => pick(level)} title={t.make} sub={t.setFor(LEVEL_NAME[locale][level])} /></div>
    </section>
  );
  const r = ready?.r;
  return (
    <section className="next-step role-target">
      <span className="hub-label">{t.target} · {LEVEL_NAME[locale][level]}</span>
      <strong className="ns-title">{r ? `${r.pct} % ${t.ready}` : "…"}</strong>
      <span className="today-bar role-bar" aria-hidden="true"><span style={{ width: `${r?.pct ?? 0}%` }} /></span>
      {r?.weakest && <span className="hub-sub">{t.weakest}: <b>{r.weakest.t}</b></span>}
      <div className="ns-actions">
        {r?.nextStage
          ? <GoLink href={`/${locale}/${r.nextStage.route}`} title={`${t.next}: ${r.nextStage.t}`} sub={r.nextStage.fmt} />
          : <span className="hub-sub">{t.allDone}</span>}
      </div>
      <div className="role-level">
        <Seg label={t.level} value={level} onChange={pick} options={LEVELS.map((l) => ({ value: l, label: LEVEL_NAME[locale][l] }))} />
      </div>
      <details className="role-how"><summary>{t.howTitle}</summary><p>{t.how}</p></details>
    </section>
  );
}

export interface SkillRow { id: string; t: string; core: boolean; ev: string; concepts: { id: string; t: string }[] }

/** Skills with a tick on each concept you have studied. */
export function RoleSkills({ skills, locale }: { skills: SkillRow[]; locale: Locale }) {
  const [s] = useStudyState();
  const es = locale === "es";
  const studied = (id: string) => !!s && statusOf(s, id) !== "none";
  return (
    <div className="module-group role-skills">
      {skills.map((k) => {
        const done = k.concepts.filter((c) => studied(c.id)).length;
        return (
          <details key={k.id} className="module-row role-skill">
            <summary>
              <span className="mr-t">
                <strong>{k.t}</strong>
                <small className="rs-ev"><span className={`rs-weight${k.core ? " core" : ""}`}>{k.core ? (es ? "Central" : "Core") : (es ? "Suma" : "Plus")}</span> · {k.ev}</small>
              </span>
              {/* Same rule as the path's modules: progress shows once you have started. */}
              {done > 0
                ? <><span className="mr-count">{done}/{k.concepts.length}</span><span className="mr-bar"><span style={{ width: `${Math.round((100 * done) / k.concepts.length)}%` }} /></span></>
                : <span className="mr-count mr-quiet">{k.concepts.length}</span>}
              <Icon name="right" size={16} className="mr-chev" />
            </summary>
            <ul className="rs-concepts">
              {k.concepts.map((c) => (
                <li key={c.id}>
                  <Link href={`/${locale}/c/${c.id}/`} className={studied(c.id) ? "done" : undefined}>
                    {studied(c.id) ? <Icon name="check" size={14} /> : <span className="rs-dot" aria-hidden="true" />}{c.t}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}

export interface StageRow { n: number; stage: string; t: string; fmt: string; graded: string; practice: string; route: string; from?: "staff" | "principal"; strength: string; strengthLabel: string; practiceT: string }

/** The loop in order: what each stage is, how it is graded, and the practice that rehearses it. */
export function RoleLoop({ id, stages, locale }: { id: string; stages: StageRow[]; locale: Locale }) {
  const target = useTarget();
  const rehearsals = useRehearsals();
  const es = locale === "es";
  const level: Level = target?.role === id ? target.level : "staff";
  const day = 86_400_000;
  return (
    <ol className="role-loop">
      {stages.map((st) => {
        const off = !stageApplies(st, level);
        const at = rehearsals?.[st.practice];
        const fresh = at !== undefined && Date.now() - at <= 30 * day;
        return (
          <li key={st.n} className={`rl-stage${off ? " off" : ""}`}>
            <span className={`rl-n${fresh ? " done" : ""}`} aria-hidden="true">{fresh ? <Icon name="check" size={14} /> : st.n}</span>
            <div className="rl-body">
              <div className="rl-head">
                <strong>{st.t}</strong>
                {st.from && <span className="rl-tag">{es ? `Desde ${LEVEL_NAME.es[st.from]}` : `From ${LEVEL_NAME.en[st.from]}`}</span>}
                <span className={`rl-tag rl-${st.strength}`}>{st.strengthLabel}</span>
              </div>
              <small className="rl-fmt">{st.fmt}</small>
              <p className="rl-graded"><span>{es ? "Evalúan" : "Graded on"}:</span> {st.graded}</p>
              <Link className="rl-practice" href={`/${locale}/${st.route}`}>
                <Icon name="play" size={14} /> {st.practiceT}
                {fresh && <small> · {es ? "ensayado" : "rehearsed"}</small>}
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Badge for the role list: "Your target · 34 %". */
export function RoleBadge({ id, locale }: { id: string; locale: Locale }) {
  const ready = useReadiness(locale);
  if (!ready || ready.role.id !== id) return null;
  return <strong className="pc-status">{T[locale].target} · {LEVEL_NAME[locale][ready.target.level]} · {ready.r.pct} %</strong>;
}

/** Clears the target (Perfil). */
export function ClearTarget({ locale }: { locale: Locale }) {
  return <button type="button" className="link-btn" onClick={() => saveTarget(null)}>{T[locale].change}</button>;
}

/** Perfil › Tu objetivo: the target role with its readiness, or the way to pick one. */
export function TargetCard({ locale }: { locale: Locale }) {
  const ready = useTargetReadiness(locale);
  const es = locale === "es";
  if (ready === undefined) return <div className="me-card skeleton role-mini" aria-busy="true" />;
  if (!ready) return (
    <Link className="me-card me-link" href={`/${locale}/roles/`}>
      <span className="hub-label">{es ? "Tu objetivo" : "Your target"}</span>
      <strong>{es ? "Elige el rol que buscas: AI Engineer, FDE, Staff Backend…" : "Pick the role you are after: AI Engineer, FDE, Staff Backend…"}</strong>
      <Icon name="right" size={16} />
    </Link>
  );
  return (
    <Link className="me-card me-link" href={`/${locale}/roles/${ready.role.id}/`}>
      <span className="hub-label">{es ? "Tu objetivo" : "Your target"} · {LEVEL_NAME[locale][ready.target.level]}</span>
      <strong>{ready.role.t} · {ready.r.pct} % {es ? "listo" : "ready"}</strong>
      <span className="today-bar" aria-hidden="true"><span style={{ width: `${ready.r.pct}%` }} /></span>
      {ready.r.weakest && <small>{es ? "Lo más débil" : "Weakest"}: {ready.r.weakest.t}</small>}
      <Icon name="right" size={16} />
    </Link>
  );
}

/** Simulacros › Tu loop: the target role's stages in order, each a link to its practice. */
export function YourLoop({ locale }: { locale: Locale }) {
  const ready = useTargetReadiness(locale);
  const es = locale === "es";
  if (ready === undefined) return <div className="me-card skeleton role-mini" aria-busy="true" />;
  if (!ready) return (
    <Link className="me-card me-link" href={`/${locale}/roles/`}>
      <span className="hub-label">{es ? "Tu loop" : "Your loop"}</span>
      <strong>{es ? "Elige tu rol objetivo y verás su loop de entrevistas en orden, con una práctica por etapa." : "Pick your target role to see its interview loop in order, with a practice for each stage."}</strong>
      <Icon name="right" size={16} />
    </Link>
  );
  return (
    <section className="your-loop">
      <div className="yl-head">
        <span className="hub-label">{es ? "Tu loop" : "Your loop"} · {ready.role.t} · {LEVEL_NAME[locale][ready.target.level]}</span>
        <Link href={`/${locale}/roles/${ready.role.id}/`} className="yl-more">{es ? "Ver el rol" : "See the role"}</Link>
      </div>
      <ol className="module-group yl-list">
        {ready.r.stages.map(({ stage, done }, i) => (
          <li key={i} className="module-row">
            <Link className="yl-row" href={`/${locale}/${stage.route}`}>
              <span className={`rl-n${done === 1 ? " done" : ""}`} aria-hidden="true">{done === 1 ? <Icon name="check" size={14} /> : i + 1}</span>
              <span className="tt-text"><strong>{stage.t}</strong><small>{stage.fmt}{done === 0.5 ? (es ? " · ensayado hace más de 30 días" : " · rehearsed over 30 days ago") : ""}</small></span>
              <Icon name="right" size={16} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
