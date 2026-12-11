"use client";
// Hoy: a dark hero with the one next step (gold) and the trail of the three phases, then today's
// mission as a short checklist (learn one concept, review, the Gym). The mission logic is pure
// (src/lib/today.ts); this reads the reader's local state. Look: docs/specs/look.md.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { useStudyState } from "./practice/usePractice";
import { dayKey, isDue, levelOf, streakOf, totalXp } from "@/lib/practice/store";
import { loadGym, today as gymToday } from "@/lib/gym/store";
import { isToday, missionOf, type TaskId } from "@/lib/today";
import { Icon } from "./Icon";
import { Trail } from "./Trail";
import { GoLink } from "./Go";
import { useReadiness } from "./useRoles";
import { LEVEL_NAME } from "@/lib/roles";

/** One concept on the path: id, title, module title, phase index. */
export interface PathStop { id: string; t: string; m: string; p: number }

const T = {
  en: { eyebrow: "The road to Staff and AI Architect", mission: "Today's mission", dayDone: "Day complete", dayDoneSub: "Come back tomorrow to keep your streak. Want more? Practice anything.", more: "Practice more",
    learn: "Learn a concept", learnHow: "read it and answer “Check yourself”", review: "Review", dueSub: (n: number) => `${n} due · what you're about to forget`, freshSub: "New cards from what you've read, ~5 min",
    reviewedSub: (n: number) => `${n} card${n === 1 ? "" : "s"} reviewed today`, gym: "Gym", gymSub: "8 reps by hand, ~12 min", gymDoneSub: (p: number) => `Done today · ${p}%`,
    locked: "After your first concept", go: { learn: "Learn now", review: "Review now", gym: "Go to the Gym" } as Record<TaskId, string>,
    level: "Level", streak: (n: number) => `${n}-day streak`, studied: "studied", pathDone: "Path complete!", trail: (p: string, d: number, n: number) => `Your path: ${p}, ${d} of ${n} concepts studied`,
    title: { learn: ["Today: ", ""], review: ["Time to ", "review."], gym: ["Time for the ", "Gym."], done: ["Day complete. ", "See you tomorrow."] } as Record<TaskId | "done", [string, string]> },
  es: { eyebrow: "La ruta a Staff y AI Architect", mission: "Misión de hoy", dayDone: "Día completo", dayDoneSub: "Vuelve mañana para mantener tu racha. ¿Quieres más? Practica lo que quieras.", more: "Practicar más",
    learn: "Aprende un concepto", learnHow: "léelo y responde «Pruébate»", review: "Repasa", dueSub: (n: number) => `${n} pendiente${n === 1 ? "" : "s"} · lo que estás por olvidar`, freshSub: "Tarjetas nuevas de lo que leíste, ~5 min",
    reviewedSub: (n: number) => `${n} tarjeta${n === 1 ? "" : "s"} repasada${n === 1 ? "" : "s"} hoy`, gym: "Gimnasio", gymSub: "8 ejercicios a mano, ~12 min", gymDoneSub: (p: number) => `Hecho hoy · ${p} %`,
    locked: "Tras tu primer concepto", go: { learn: "Aprender ahora", review: "Repasar ahora", gym: "Ir al Gimnasio" } as Record<TaskId, string>,
    level: "Nivel", streak: (n: number) => `Racha de ${n} día${n === 1 ? "" : "s"}`, studied: "estudiados", pathDone: "¡Ruta completa!", trail: (p: string, d: number, n: number) => `Tu ruta: ${p}, ${d} de ${n} conceptos estudiados`,
    title: { learn: ["Hoy: ", ""], review: ["Hoy toca ", "repasar."], gym: ["Hoy toca el ", "Gimnasio."], done: ["Día completo. ", "Vuelve mañana."] } as Record<TaskId | "done", [string, string]> },
};
const ICON: Record<TaskId, string> = { learn: "book", review: "cycle", gym: "zap" };

/** The horizon under the hero: two slow waves across the whole card, as on CloudForge's map. */
function Waves() {
  return (
    <svg className="ht-waves" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 34 C 120 14, 240 52, 380 34 S 640 14, 780 34 S 930 50, 1000 36 V80 H0 Z" />
      <path d="M0 54 C 140 40, 280 70, 440 54 S 720 38, 860 54 S 960 64, 1000 58 V80 H0 Z" />
    </svg>
  );
}


export function Today({ order, phases, locale, pitch }: { order: PathStop[]; phases: string[]; locale: Locale; pitch: ReactNode }) {
  const t = T[locale];
  const [s] = useStudyState();
  // Today's workout score when it is done (null until then).
  const [gymScore, setGymScore] = useState<number | null>(null);
  useEffect(() => { const d = loadGym().days[gymToday()]; setGymScore(d?.done ? d.score : null); }, []);
  const gymDone = gymScore !== null;
  const now = useMemo(() => new Date(), []);
  const ready = useReadiness(locale);
  const scope = useMemo(() => (ready ? new Set(ready.role.scope) : null), [ready]);

  const view = useMemo(() => {
    if (!s) return null;
    const practiced = new Set(Object.keys(s.cards).map((k) => k.slice(0, k.indexOf("."))));
    const isStudied = (id: string) => !!s.read[id] || practiced.has(id);
    // With a target role, its concepts come first (in path order), then the rest of the path.
    const next = (scope ? order.find((c) => scope.has(c.id) && !isStudied(c.id)) : undefined) ?? order.find((c) => !isStudied(c.id)) ?? null;
    // Once today's concept is learned, its row shows what you learned, not the next one.
    const learned = order.filter((c) => isToday(s.read[c.id], now)).sort((a, b) => s.read[b.id] - s.read[a.id])[0] ?? null;
    const cards = Object.values(s.cards);
    const due = cards.filter((c) => isDue(c, now)).length;
    const reviewed = cards.filter((c) => isToday(c.last_review, now)).length;
    const mission = missionOf({
      learnedToday: Object.values(s.read).some((ms) => isToday(ms, now)),
      canReview: cards.length > 0 || Object.keys(s.read).length > 0, due, gymDone,
      reviewedToday: reviewed,
      reviewSessionDone: (s.days[dayKey(now)]?.rs ?? 0) > 0,
    });
    const trail = phases.map((label, p) => {
      const stops = order.filter((c) => c.p === p);
      return { label, total: stops.length, done: stops.filter((c) => isStudied(c.id)).length };
    });
    const xp = totalXp(s);
    const studied = trail.reduce((n, ph) => n + ph.done, 0);
    return { next, learned, studied, due, reviewed, mission, trail, xp, lvl: levelOf(xp), streak: streakOf(s, now).days };
  }, [s, order, phases, now, gymDone, scope]);

  // Until the reader's state loads (and on the server), the hero shows the pitch, which the root
  // layout hides before paint for a returning reader ([data-returning]).
  if (!view) return (
    <>
      <section className="hero-trail" aria-busy="true">
        <div className="ht-copy"><span className="ht-eyebrow">{t.eyebrow}</span>{pitch}<span className="today-go-skel" /></div>
        <Trail phases={phases.map((label) => ({ label, done: 0, total: 0 }))} current={0} title={t.eyebrow} />
        <Waves />
      </section>
      <div className="today-card skeleton" aria-busy="true" />
    </>
  );

  const { next, learned, mission } = view;
  const isNew = view.xp === 0 && view.studied === 0;
  const learnDone = mission.tasks[0].state === "done";
  const href: Record<TaskId, string> = {
    learn: learnDone && learned ? `/${locale}/c/${learned.id}/` : next ? `/${locale}/c/${next.id}/` : `/${locale}/path/`,
    review: `/${locale}/practice/play/?mode=daily`,
    gym: `/${locale}/gym/`,
  };
  const label = (id: TaskId) => (id === "learn" ? t.learn : id === "review" ? t.review : t.gym);
  const sub = (id: TaskId, locked: boolean) => (locked ? t.locked
    : id === "learn" ? (learnDone && learned ? learned.t : next ? (view.studied ? next.t : `${next.t} · ${t.learnHow}`) : t.pathDone)
    : id === "review" ? (mission.tasks[1].state === "done" ? t.reviewedSub(view.reviewed) : view.due ? t.dueSub(view.due) : t.freshSub)
    : gymScore !== null ? t.gymDoneSub(Math.round(gymScore * 100)) : t.gymSub);
  const [lead, em] = t.title[mission.next ?? "done"];
  const phaseNow = next ? next.p : phases.length - 1;

  return (
    <>
      <section className="hero-trail">
        <div className="ht-copy">
          <span className="ht-eyebrow">{t.eyebrow}</span>
          {isNew ? pitch : <h2 className="ht-title">{lead}<em>{mission.next === "learn" ? next?.t : em}</em></h2>}
          {!isNew && (
            <p className="today-meta">
              {view.streak > 0 && <span><Icon name="flame" size={15} /> {t.streak(view.streak)}</span>}
              <span>{t.level} {view.lvl.index + 1} · {locale === "es" ? view.lvl.es : view.lvl.en}</span>
              <span>{view.studied}/{order.length} {t.studied}</span>
            </p>
          )}
          {mission.next
            ? (
              <GoLink className="today-go" href={href[mission.next]} title={t.go[mission.next]}
                sub={mission.next === "learn" ? next?.m : sub(mission.next, false).split(" · ")[0]} />
            )
            : <Link className="btn today-go today-more" href={`/${locale}/practice/`}>{t.more} <Icon name="right" size={18} /></Link>}
        </div>
        <Trail phases={view.trail} current={phaseNow} title={t.trail(phases[phaseNow] ?? "", view.studied, order.length)} />
        <Waves />
      </section>

      <section className="today-card" aria-labelledby="mission">
        <div className="today-top">
          <h2 id="mission">{mission.next ? t.mission : t.dayDone}</h2>
          <span className="today-count" aria-label={`${mission.done}/3`}>{mission.done}<small>/3</small></span>
        </div>
        <ol className="today-tasks">
          {mission.tasks.map((task) => {
            const locked = task.state === "locked", isNext = task.id === mission.next;
            const body = (
              <>
                <span className={`tt-mark ${task.state}`} aria-hidden="true"><Icon name={task.state === "done" ? "check" : locked ? "lock" : ICON[task.id]} size={16} /></span>
                <span className="tt-text"><strong>{label(task.id)}</strong><small>{sub(task.id, locked)}</small></span>
                {!locked && task.state !== "done" && <Icon name="right" size={16} />}
              </>
            );
            return (
              <li key={task.id} className={`tt ${task.state}${isNext ? " next" : ""}`}>
                {locked ? <div className="tt-row">{body}</div> : <Link className="tt-row" href={href[task.id]}>{body}</Link>}
              </li>
            );
          })}
        </ol>
        {!mission.next && <p className="today-sub">{t.dayDoneSub}</p>}
      </section>

      {/* The target role: how ready you are and the next stage of its loop to rehearse. */}
      {ready && (
        <Link className="today-target" href={ready.r.nextStage ? `/${locale}/${ready.r.nextStage.route}` : `/${locale}/roles/${ready.role.id}/`}>
          <span className="tt-mark todo" aria-hidden="true"><Icon name="user" size={16} /></span>
          <span className="tt-text">
            <strong>{ready.role.t} · {LEVEL_NAME[locale][ready.target.level]} · {ready.r.pct} % {locale === "es" ? "listo" : "ready"}</strong>
            <small>{ready.r.nextStage ? `${locale === "es" ? "Próximo ensayo" : "Next rehearsal"}: ${ready.r.nextStage.t}` : (locale === "es" ? "Todo tu loop ensayado este mes" : "Your whole loop rehearsed this month")}</small>
          </span>
          <Icon name="right" size={16} />
        </Link>
      )}
    </>
  );
}
