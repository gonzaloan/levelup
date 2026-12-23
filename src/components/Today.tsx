"use client";
// Inicio: a sign in the colour of the next concept's line, with the one next step (the yellow
// arrow) and the day as a line of three stops (learn one concept, review, the Gym); under it, the
// whole route with where you are. The mission logic is pure (src/lib/today.ts); this reads the
// reader's local state. Look: docs/specs/look.md.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { useStudyState } from "./practice/usePractice";
import { dayKey, isDue, levelOf, streakOf, totalXp } from "@/lib/practice/store";
import { loadGym, today as gymToday } from "@/lib/gym/store";
import { isToday, missionOf, type TaskId } from "@/lib/today";
import { Icon } from "./Icon";
import { RouteMap } from "./RouteMap";
import { Station } from "./Station";
import { GoLink } from "./Go";
import { useReadiness, useTarget } from "./useRoles";
import { LEVEL_NAME, loadAskSkipped, saveAskSkipped, saveTarget, type Target } from "@/lib/roles";
import { RoleAsk, type RoleOption } from "./RoleAsk";

/** One concept on the path: id, title, its module's index, its line and its number there. */
export interface PathStop { id: string; t: string; k: number; l: string; n: number }
/** One module: its title, phase index and main line. */
export interface PathStation { id: string; t: string; p: number; line: string }

const T = {
  en: { eyebrow: "The road to Staff and AI Architect", mission: "Your day in 3 steps", dayHint: "Learn something new, review so you don't forget it, then train by hand. To rehearse a real interview, open the Interview tab.", dayDone: "Day complete", dayDoneSub: "Come back tomorrow to keep your streak. Want more? Do a mock interview.", more: "Mock interview",
    learn: "Learn a concept", learnHow: "read it and answer “Check yourself”", review: "Review", dueSub: (n: number) => `${n} due · what you're about to forget`, freshSub: "New cards from what you've read, ~5 min",
    reviewedSub: (n: number) => `${n} card${n === 1 ? "" : "s"} reviewed today`, gym: "Gym", gymSub: "8 reps by hand, ~12 min", gymDoneSub: (p: number) => `Done today · ${p}%`,
    locked: "After your first concept", go: { learn: "Continue", review: "Review now", gym: "Go to the Gym" } as Record<TaskId, string>, start: "Start",
    rehearse: "Rehearse", ready: "ready",
    yourRole: "Your target role", askAgain: "Pick your target role and the path puts first what you will be asked.",
    level: "Level", streak: (n: number) => `${n}-day streak`, pathDone: "Path complete!", nextUp: "Your next concept", goHow: "Read it and check yourself",
    route: "Your path", studied: (d: number, n: number) => `${d} of ${n} concepts studied`, routeAll: (n: number) => `See all ${n} concepts`,
    title: { review: "Time to review", gym: "Time for the Gym", done: "Day complete" } as Record<Exclude<TaskId, "learn"> | "done", string> },
  es: { eyebrow: "La ruta a Staff y AI Architect", mission: "Tu día en 3 pasos", dayHint: "Aprende algo nuevo, repásalo para no olvidarlo y entrena a mano. Para ensayar una entrevista real, abre la pestaña Entrevista.", dayDone: "Día completo", dayDoneSub: "Vuelve mañana para mantener tu racha. ¿Quieres más? Haz un simulacro.", more: "Simulacro de entrevista",
    learn: "Aprende un concepto", learnHow: "léelo y responde «Pruébate»", review: "Repasa", dueSub: (n: number) => `${n} pendiente${n === 1 ? "" : "s"} · lo que estás por olvidar`, freshSub: "Tarjetas nuevas de lo que leíste, ~5 min",
    reviewedSub: (n: number) => `${n} tarjeta${n === 1 ? "" : "s"} repasada${n === 1 ? "" : "s"} hoy`, gym: "Gimnasio", gymSub: "8 ejercicios a mano, ~12 min", gymDoneSub: (p: number) => `Hecho hoy · ${p} %`,
    locked: "Tras tu primer concepto", go: { learn: "Continuar", review: "Repasar ahora", gym: "Ir al Gimnasio" } as Record<TaskId, string>, start: "Empezar",
    rehearse: "Ensaya", ready: "listo",
    yourRole: "Tu rol objetivo", askAgain: "Elige tu rol objetivo y la ruta pone primero lo que te van a preguntar.",
    level: "Nivel", streak: (n: number) => `Racha de ${n} día${n === 1 ? "" : "s"}`, pathDone: "¡Ruta completa!", nextUp: "Tu siguiente concepto", goHow: "Léelo y ponte a prueba",
    route: "Tu ruta", studied: (d: number, n: number) => `${d} de ${n} conceptos estudiados`, routeAll: (n: number) => `Ver los ${n} conceptos`,
    title: { review: "Hoy toca repasar", gym: "Hoy toca el Gimnasio", done: "Día completo" } as Record<Exclude<TaskId, "learn"> | "done", string> },
};
const ICON: Record<TaskId, string> = { learn: "book", review: "cycle", gym: "zap" };

export function Today({ order, modules, phases, locale, pitch, network, roles }: { order: PathStop[]; modules: PathStation[]; phases: string[]; locale: Locale; pitch: ReactNode; network: ReactNode; roles: RoleOption[] }) {
  const t = T[locale];
  const [s] = useStudyState();
  // The first question: with no target role (and no "not sure yet"), the home asks for it.
  const target = useTarget();
  const [skipped, setSkipped] = useState<boolean>();
  useEffect(() => setSkipped(loadAskSkipped()), []);
  // In private mode the choice cannot be stored: remember it for this page so the question ends.
  const [answered, setAnswered] = useState(false);
  const pick = (choice: Target) => { saveTarget(choice); setAnswered(true); };
  const skip = () => { saveAskSkipped(true); setSkipped(true); };
  // Also clears a target that names a role which no longer exists, or the question could not return.
  const askAgain = () => { if (target) saveTarget(null); saveAskSkipped(false); setAnswered(false); setSkipped(false); };
  const unknown = target === undefined || skipped === undefined;
  const ask = !unknown && !answered && target === null && !skipped;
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
    const stations = modules.map((m) => ({ id: m.id, t: m.t, line: m.line, total: 0, done: 0 }));
    for (const c of order) { stations[c.k].total++; if (isStudied(c.id)) stations[c.k].done++; }
    const route = phases.map((label, p) => ({ label, modules: stations.filter((_, k) => modules[k].p === p) }));
    const xp = totalXp(s);
    const studied = stations.reduce((n, m) => n + m.done, 0);
    return { next, learned, studied, due, reviewed, mission, route, xp, lvl: levelOf(xp), streak: streakOf(s, now).days };
  }, [s, order, modules, phases, now, gymDone, scope]);

  // Until the reader's state loads (and on the server), the sign shows the pitch, which the root
  // layout hides before paint for a returning reader ([data-returning]).
  if (ask) return <><RoleAsk roles={roles} locale={locale} onPick={pick} onSkip={skip} />{network}</>;
  // Before this browser's answer is known, both are drawn and CSS shows one: the question to a
  // reader with no target, the skeleton to everyone else (html[data-target], set before paint).
  if (!view || unknown) return (
    <>
      {unknown && <RoleAsk boot roles={roles} locale={locale} onPick={pick} onSkip={skip} />}
      <section className="sign sign-bleed today-sign today-boot" aria-busy="true">
        <div className="ts-next"><span className="ht-eyebrow">{t.eyebrow}</span>{pitch}<span className="today-go-skel" /></div>
      </section>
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
  // The role you are after, on top of the home; its title comes with the page, so it shows at once.
  const mine = target ? roles.find((r) => r.id === target.role) : undefined;
  // The sign takes the line of what you are on today: the next concept, or the one just learned.
  const stop = mission.next === "learn" ? next : learned ?? next;
  const title = mission.next === "learn" ? next?.t ?? t.pathDone : t.title[mission.next ?? "done"];

  return (
    <>
      <section className="sign sign-bleed today-sign" data-line={stop?.l}>
        <div className="ts-top">
          {mine && target
            ? <Link className="ht-role" href={`/${locale}/roles/${mine.id}/`} aria-label={`${t.yourRole}: ${mine.t} · ${LEVEL_NAME[locale][target.level]}`}><Icon name="user" size={16} /><span>{mine.t} · {LEVEL_NAME[locale][target.level]}</span><Icon name="right" size={16} /></Link>
            : <span className="ht-eyebrow">{t.eyebrow}</span>}
          {!isNew && (
            <p className="today-meta">
              {view.streak > 0 && <span><Icon name="flame" size={17} /> {t.streak(view.streak)}</span>}
              <span>{t.level} {view.lvl.index + 1} · {locale === "es" ? view.lvl.es : view.lvl.en}</span>
            </p>
          )}
        </div>
        <div className="ts-next">
          {isNew ? pitch : (
            <div className="ts-name">
              {mission.next === "learn" && next && <Station line={next.l} no={next.n} />}
              <div>
                {mission.next === "learn" && next && <span className="ht-eyebrow">{t.nextUp}</span>}
                <h2 className={`ht-title${title.length > 20 ? " long" : ""}`}>{title}</h2>
              </div>
            </div>
          )}
          {mission.next
            ? <GoLink className="today-go" href={href[mission.next]} title={mission.next === "learn" && isNew ? t.start : t.go[mission.next]}
                sub={mission.next === "learn" ? (isNew ? next?.t : t.goHow) : sub(mission.next, false).split(" · ")[0]} />
            : <Link className="btn today-go today-more" href={`/${locale}/interview/`}>{t.more} <Icon name="right" size={18} /></Link>}
        </div>
        <div className="today-day" role="group" aria-labelledby="mission">
          <div className="today-top">
            <h2 id="mission">{mission.next ? t.mission : t.dayDone}</h2>
            <span className="today-count" aria-label={`${mission.done}/3`}>{mission.done}/3</span>
          </div>
          <ol className="today-tasks ride">
            {mission.tasks.map((task) => {
              const locked = task.state === "locked", isNext = task.id === mission.next;
              const body = (
                <>
                  <span className={`tt-mark ${task.state}`} aria-hidden="true"><Icon name={task.state === "done" ? "check" : locked ? "lock" : ICON[task.id]} size={18} /></span>
                  <span className="tt-text"><strong>{label(task.id)}</strong><small>{sub(task.id, locked)}</small></span>
                  {!locked && task.state !== "done" && <Icon name="right" size={18} />}
                </>
              );
              return (
                <li key={task.id} className={`tt ${task.state}${isNext ? " next" : ""}`}>
                  {locked ? <div className="tt-row">{body}</div> : <Link className="tt-row" href={href[task.id]}>{body}</Link>}
                </li>
              );
            })}
          </ol>
          <p className="today-sub">{mission.next ? t.dayHint : t.dayDoneSub}</p>
        </div>
      </section>

      <section className="route" aria-labelledby="route">
        <div className="route-top">
          <h2 id="route">{t.route}</h2>
          <Link href={`/${locale}/path/`}>{view.studied ? t.studied(view.studied, order.length) : t.routeAll(order.length)} <Icon name="right" size={16} /></Link>
        </div>
        <Link className="route-link" href={`/${locale}/path/`} tabIndex={-1} aria-hidden="true"><RouteMap phases={view.route} here={next ? next.k : -1} /></Link>
      </section>

      {/* The target role: how ready you are and the next stage of its loop to rehearse. */}
      {ready && (
        <Link className="today-target" href={ready.r.nextStage ? `/${locale}/${ready.r.nextStage.route}` : `/${locale}/roles/${ready.role.id}/`}>
          <span className="tt-mark todo" aria-hidden="true"><Icon name="mic" size={18} /></span>
          <span className="tt-text">
            <strong>{ready.r.nextStage ? `${t.rehearse}: ${ready.r.nextStage.t}` : (locale === "es" ? "Todo tu loop ensayado este mes" : "Your whole loop rehearsed this month")}</strong>
            <small>{ready.role.t} · {LEVEL_NAME[locale][ready.target.level]} · {ready.r.pct} % {t.ready}</small>
          </span>
          <Icon name="right" size={18} />
        </Link>
      )}
      {/* "Not sure yet" is not forever: the question is one tap away. */}
      {!mine && (
        <button type="button" className="path-target pt-none ask-again" onClick={askAgain}>
          <span>{t.askAgain}</span><Icon name="right" size={18} />
        </button>
      )}
    </>
  );
}
