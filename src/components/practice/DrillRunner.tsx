"use client";
// A drill: read the brief, write against the clock (pasting is off: the point is your own words),
// face the interviewer's push-back, then grade yourself on the rubric and compare with a reference.
// With role="interviewer" it is the sheet a friend uses: brief, push-back and reference open, a
// rubric to score you, and a write-up to send (drillFeedback in src/lib/drills.ts).
// The brief and the reference are server-rendered and passed in, so they cost no client JS.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { addActivity, loadState, saveState } from "@/lib/practice/store";
import { markPractice } from "@/lib/roles";
import { DRILL_PRACTICE, answerText, drillFeedback, drillScore, loadDrills, saveDrills, wordCount, wordState, type DrillKind } from "@/lib/drills";
import { CopyButton } from "../CopyButton";
import { GoButton } from "../Go";
import { Icon } from "../Icon";

export interface FieldView { id: string; label: string; hint: string; words?: [number, number] }
export interface DimView { title: string; strong: string; weak: string }

const T = {
  en: { start: "Start", minutes: (m: number) => `${m} minutes`, left: "left", over: "over time", pause: "Pause", resume: "Resume", words: "words", target: (a: number, b: number) => `aim for ${a}–${b}`,
    noPaste: "Type it yourself: pasting is off here.", done: "Done writing", push: "The interviewer pushes back", pushHow: "Answer each one aloud, or in two or three lines.", toRubric: "Grade yourself",
    assess: "Grade yourself honestly", grade: ["Weak", "Partly", "Strong"], strongIs: "Strong", weakIs: "Weak", ref: "A reference answer (read it after grading)", save: "Save attempt",
    saved: (s: number) => `Saved · ${s}/100 · +25 XP`, again: "Write it again", more: "More drills", copy: "Copy my answer", copied: "Copied", yours: "Your answer", brief: "The brief",
    friend: "Do it with a friend", friendHow: "Send a friend the interviewer sheet: they read the brief, push back and score you.", copyLink: "Copy link", history: "Your attempts",
    iIntro: (m: number) => `You interview: ${m} minutes. Give the candidate the brief, then mostly listen. Push back with the questions below; the reference is what a strong answer covers.`,
    iReview: (m: number) => `You review: the candidate has ${m} minutes to write. Read what they send you against the rubric and the reference.`,
    iAsk: "Push back with", iNotes: "Your notes on the candidate (stay in this browser)", iAssess: "Score the candidate", iWrite: "Write the feedback", iDone: "Send this to the candidate", iCopy: "Copy feedback", candidate: "The candidate opens" },
  es: { start: "Empezar", minutes: (m: number) => `${m} minutos`, left: "restantes", over: "pasado del tiempo", pause: "Pausar", resume: "Seguir", words: "palabras", target: (a: number, b: number) => `apunta a ${a}–${b}`,
    noPaste: "Escríbelo tú: pegar está desactivado aquí.", done: "Terminé de escribir", push: "El entrevistador te presiona", pushHow: "Responde cada una en voz alta, o en dos o tres líneas.", toRubric: "Evalúate",
    assess: "Evalúate con honestidad", grade: ["Débil", "A medias", "Fuerte"], strongIs: "Fuerte", weakIs: "Débil", ref: "Una respuesta de referencia (léela después de evaluarte)", save: "Guardar intento",
    saved: (s: number) => `Guardado · ${s}/100 · +25 XP`, again: "Escribirlo de nuevo", more: "Más drills", copy: "Copiar mi respuesta", copied: "Copiado", yours: "Tu respuesta", brief: "El enunciado",
    friend: "Hazlo con un amigo", friendHow: "Mándale a un amigo la hoja de entrevistador: lee el enunciado, te presiona y te evalúa.", copyLink: "Copiar link", history: "Tus intentos",
    iIntro: (m: number) => `Tú entrevistas: ${m} minutos. Dale el enunciado al candidato y después escucha. Presiona con las preguntas de abajo; la referencia es lo que cubriría una respuesta fuerte.`,
    iReview: (m: number) => `Tú revisas: el candidato tiene ${m} minutos para escribir. Lee lo que te mande contra la rúbrica y la referencia.`,
    iAsk: "Presiona con", iNotes: "Tus notas sobre el candidato (quedan en este navegador)", iAssess: "Evalúa al candidato", iWrite: "Escribir el feedback", iDone: "Mándale esto al candidato", iCopy: "Copiar feedback", candidate: "El candidato abre" },
};

const mmss = (s: number) => `${s < 0 ? "-" : ""}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, "0")}`;

export function DrillRunner({ id, kind, title, minutes, brief, fields, followUps, rubric, reference, locale, live, role = "self" }: {
  id: string; kind: DrillKind; title: string; minutes: number; brief: ReactNode; fields: FieldView[]; followUps: string[];
  rubric: DimView[]; reference: ReactNode; locale: Locale; live: boolean; role?: "self" | "interviewer";
}) {
  const t = T[locale];
  const iv = role === "interviewer";
  // The interviewer's notes are kept apart from the candidate's draft of the same drill.
  const draftKey = iv ? `${id}:interviewer` : id;
  const [stage, setStage] = useState<"intro" | "write" | "push" | "assess" | "done">("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Record<number, number>>({});
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [origin, setOrigin] = useState("");
  const [tries, setTries] = useState<{ at: number; score: number }[]>([]);

  useEffect(() => {
    setOrigin(window.location.origin);
    const s = loadDrills();
    setAnswers(s.drafts[draftKey] ?? {});
    setTries(s.attempts.filter((a) => a.id === id));
  }, [id, draftKey]);
  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(h);
  }, [running]);

  const write = (k: string, v: string) => {
    const next = { ...answers, [k]: v };
    setAnswers(next);
    const s = loadDrills(); s.drafts[draftKey] = next; saveDrills(s);
  };
  const left = minutes * 60 - elapsed;
  const candidateUrl = `${origin}/${locale}/practice/drills/${id}/`;
  const peerUrl = iv ? candidateUrl : `${candidateUrl}interviewer/`;

  const save = () => {
    const st = loadState(); addActivity(st, new Date(), iv ? 20 : 25, true); saveState(st);
    // The attempt is done: the next start is a blank page (the answer stays on screen until then).
    const s = loadDrills(); delete s.drafts[draftKey]; saveDrills(s);
    if (!iv) {
      const sc = drillScore(scores, rubric.length);
      s.attempts.push({ id, at: Date.now(), score: sc, minutes: Math.round(elapsed / 60) });
      saveDrills(s);
      setTries(s.attempts.filter((a) => a.id === id));
      setScore(sc);
      markPractice(DRILL_PRACTICE[kind]);
    }
    setStage("done");
  };
  const restart = () => {
    const s = loadDrills(); delete s.drafts[draftKey]; saveDrills(s);
    setAnswers({}); setScores({}); setElapsed(0); setScore(null); setStage("intro");
  };

  const clock = (
    <div className="dr-bar" role="timer" aria-live="off">
      <span className={`dr-clock${left < 0 ? " over" : ""}`}>{mmss(left)} {left < 0 ? t.over : t.left}</span>
      <button type="button" className="btn" onClick={() => setRunning(!running)}>{running ? t.pause : t.resume}</button>
    </div>
  );

  if (stage === "intro") return (
    <div className="dr drill">
      <p className="dr-intro">{iv ? (live ? t.iIntro(minutes) : t.iReview(minutes)) : null}</p>
      <section className="drill-brief" aria-label={t.brief}>{brief}</section>
      {iv && followUps.length > 0 && (
        <div className="drill-push">
          <p className="section-label">{t.iAsk}</p>
          <ol>{followUps.map((q, i) => <li key={i}>{q}</li>)}</ol>
        </div>
      )}
      {iv ? (
        <>
          <details className="fold-mini dr-ref" open><summary>{t.ref}</summary><div>{reference}</div></details>
          <label className="dr-notes"><span>{t.iNotes}</span>
            <textarea value={answers.notes ?? ""} onChange={(e) => write("notes", e.target.value)} rows={6} />
          </label>
          <button type="button" className="btn btn-primary" onClick={() => setStage("assess")}>{t.iAssess} <Icon name="right" size={16} /></button>
        </>
      ) : (
        <GoButton onClick={() => { setStage("write"); setRunning(true); }} title={t.start} sub={t.minutes(minutes)} />
      )}
      {origin && (
        <div className="dr-peer">
          <strong className="dr-friend-t"><Icon name="user" size={16} /> {iv ? t.candidate : t.friend}</strong>
          {!iv && <span>{t.friendHow}</span>}
          <span className="dr-link"><code>{peerUrl}</code><CopyButton text={peerUrl} label={t.copyLink} done={t.copied} /></span>
        </div>
      )}
      {!iv && tries.length > 0 && (
        <div className="dr-history">
          <h3>{t.history}</h3>
          <ul>{tries.slice(-5).reverse().map((a) => <li key={a.at}><span>{new Date(a.at).toLocaleDateString(locale)}</span><strong>{a.score}/100</strong></li>)}</ul>
        </div>
      )}
    </div>
  );

  if (stage === "write") return (
    <div className="dr drill">
      {clock}
      <details className="fold-mini drill-brief-fold"><summary>{t.brief}</summary><div>{brief}</div></details>
      {fields.map((f) => {
        const n = wordCount(answers[f.id] ?? "");
        const st = wordState(n, f.words);
        return (
          <label key={f.id} className="drill-field">
            <span className="df-label">{f.label}</span>
            <span className="df-hint">{f.hint}</span>
            <textarea value={answers[f.id] ?? ""} onChange={(e) => write(f.id, e.target.value)} rows={fields.length > 3 ? 5 : 10}
              onPaste={(e) => { e.preventDefault(); setNotice(t.noPaste); }} />
            <span className={`df-count${st ? ` ${st}` : ""}`}>{n} {t.words}{f.words ? ` · ${t.target(f.words[0], f.words[1])}` : ""}</span>
          </label>
        );
      })}
      {notice && <p className="cr-notice" aria-live="polite">{notice}</p>}
      <div className="dr-actions">
        <button type="button" className="btn btn-primary" onClick={() => { if (!followUps.length) setRunning(false); setStage(followUps.length ? "push" : "assess"); }}>{t.done} <Icon name="right" size={16} /></button>
      </div>
    </div>
  );

  if (stage === "push") return (
    <div className="dr drill">
      {clock}
      <h2>🎤 {t.push}</h2>
      <p className="page-sub">{t.pushHow}</p>
      {followUps.map((q, i) => (
        <label key={i} className="drill-field">
          <span className="df-label">{q}</span>
          <textarea value={answers[`fu-${i}`] ?? ""} onChange={(e) => write(`fu-${i}`, e.target.value)} rows={3} onPaste={(e) => { e.preventDefault(); setNotice(t.noPaste); }} />
        </label>
      ))}
      {notice && <p className="cr-notice" aria-live="polite">{notice}</p>}
      <div className="dr-actions">
        <button type="button" className="btn btn-primary" onClick={() => { setRunning(false); setStage("assess"); }}>{t.toRubric} <Icon name="right" size={16} /></button>
      </div>
    </div>
  );

  if (stage === "assess") return (
    <div className="dr drill">
      <h2>{iv ? t.iAssess : t.assess}</h2>
      <div className="dr-rubric">
        {rubric.map((d, i) => (
          <fieldset key={i}>
            <legend>{d.title}</legend>
            <p className="drill-dim"><b>{t.strongIs}:</b> {d.strong}<br /><b>{t.weakIs}:</b> {d.weak}</p>
            <div className="dr-levels">
              {t.grade.map((g, k) => (
                <button key={k} type="button" className={scores[i] === k + 1 ? "on" : undefined} aria-pressed={scores[i] === k + 1}
                  onClick={() => setScores({ ...scores, [i]: k + 1 })}><b>{k + 1}</b> {g}</button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={Object.keys(scores).length < rubric.length} onClick={save}>{iv ? t.iWrite : t.save}</button>
    </div>
  );

  if (iv) {
    const text = drillFeedback({ title, locale, minutes, rubric, scores, notes: answers.notes ?? "" });
    return (
      <div className="dr drill">
        <h2>{t.iDone}</h2>
        <pre className="dr-feedback">{text}</pre>
        <div className="dr-actions">
          <CopyButton text={text} label={t.iCopy} done={t.copied} />
          <Link className="btn" href={`/${locale}/practice/drills/`}>{t.more} <Icon name="right" size={16} /></Link>
        </div>
      </div>
    );
  }

  const mine = answerText(title, fields, answers);
  return (
    <div className="dr drill">
      {score !== null && <p className="cr-notice">{t.saved(score)}</p>}
      <div className="drill-compare">
        <details className="fold-mini" open><summary>{t.ref}</summary><div>{reference}</div></details>
        <details className="fold-mini"><summary>{t.yours}</summary><pre className="dr-feedback">{mine}</pre></details>
      </div>
      <div className="dr-actions">
        <CopyButton text={mine} label={t.copy} done={t.copied} />
        <button type="button" className="btn" onClick={restart}>{t.again}</button>
        <Link className="btn" href={`/${locale}/practice/drills/`}>{t.more} <Icon name="right" size={16} /></Link>
      </div>
    </div>
  );
}
