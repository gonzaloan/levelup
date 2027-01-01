"use client";
// Write a Python function, run it against the problem's tests in the browser. Python (Pyodide,
// self-hosted) runs in a module Web Worker; the page enforces the time limit by terminating it,
// so an infinite loop never freezes the tab. Drafts and solved marks live in localStorage.
// A problem with `perf` adds one large, timed input once the tests pass (an online judge's time
// limit): correct but too slow is not solved. A problem with levels runs the tests of the levels
// unlocked so far; passing them all unlocks the next (src/lib/practice/levels.ts).
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { addActivity, loadState, saveState } from "@/lib/practice/store";
import { loadCode, saveCode } from "@/lib/practice/code-store";
import { afterSolve } from "@/lib/practice/resolve";
import { bootPython, holdPython, killPython, python, type TraceOut } from "@/lib/practice/python";
import { activeTests, levelOutcome, loadLevel, saveLevel } from "@/lib/practice/levels";
import { markPractice } from "@/lib/roles";
import { Icon } from "../Icon";
import { Editor } from "./Editor";
import { Trace } from "./Trace";
import tr from "./trace.module.css";

type Test = { args: unknown[]; expected: unknown; visible?: boolean; level?: number };
type Result = { ok: boolean; got: unknown; error: string | null; ms: number };
type Outcome = { results?: Result[]; error?: string; stdout?: string };
export type Perf = { gen: string; sha: string; limitMs: number; size: string };
type PerfOut = { ok: boolean; ms: number | null; right: boolean; fast: boolean; error: string | null; limit?: number };

const T = {
  en: { run: "Run tests", running: "Running…", loading: "Loading Python (~13 MB, first time only)…", reset: "Reset", passed: "All tests pass", partly: (n: number, t: number) => `${n}/${t} tests pass`,
    hidden: "Hidden test", input: "Input", expected: "Expected", got: "Got", timeout: "Time limit exceeded (5 s): an infinite loop, or a solution too slow for one of the tests.", stdout: "Printed output",
    xp: "+20 XP · marked solved", next: "Next problem", tip: "Ctrl/⌘ + Enter runs · Tab indents", failed: "Python could not start in this browser.", solvedBefore: "Solved before", noPaste: "Manual mode: type it yourself, pasting is off here.",
    perf: "Large input", perfRunning: "Timing the large input…", limit: (ms: number) => `limit ${ms} ms on this device`,
    slow: "Correct on the small tests, but too slow at scale: look for a better complexity (the reference takes a few ms).",
    wrong: "Fast, but a wrong answer on the large input: an edge case that only shows at scale.",
    perfTimeout: (s: number) => `Over ${s} s on the large input: far too slow (or stuck).`, tooSlow: "All tests pass, but too slow on the large input",
    level: (k: number, n: number) => `Level ${k} of ${n}`, unlocked: (k: number) => `Level ${k} unlocked: read what it adds, then extend your code. Earlier tests keep running.`, lv: "L", levelPassed: "Level passed", replay: "Watch my code, line by line", replayed: "Your code, with", noReplay: "One of its lines takes too long to replay." },
  es: { run: "Ejecutar tests", running: "Ejecutando…", loading: "Cargando Python (~13 MB, solo la primera vez)…", reset: "Reiniciar", passed: "Pasan todos los tests", partly: (n: number, t: number) => `Pasan ${n}/${t} tests`,
    hidden: "Test oculto", input: "Entrada", expected: "Esperado", got: "Obtenido", timeout: "Límite de tiempo excedido (5 s): un loop infinito, o una solución demasiado lenta para alguno de los tests.", stdout: "Salida impresa",
    xp: "+20 XP · marcado como resuelto", next: "Siguiente problema", tip: "Ctrl/⌘ + Enter ejecuta · Tab indenta", failed: "Python no pudo iniciar en este navegador.", solvedBefore: "Ya lo resolviste", noPaste: "Modo manual: escríbelo tú, pegar está desactivado aquí.",
    perf: "Entrada grande", perfRunning: "Midiendo la entrada grande…", limit: (ms: number) => `límite ${ms} ms en este equipo`,
    slow: "Correcto en los tests chicos, pero demasiado lento a escala: busca una mejor complejidad (la referencia tarda pocos ms).",
    wrong: "Rápido, pero da una respuesta incorrecta con la entrada grande: un caso borde que solo aparece a escala.",
    perfTimeout: (s: number) => `Más de ${s} s con la entrada grande: demasiado lento (o se quedó pegado).`, tooSlow: "Pasan todos los tests, pero es lento con la entrada grande",
    level: (k: number, n: number) => `Nivel ${k} de ${n}`, unlocked: (k: number) => `Nivel ${k} desbloqueado: lee lo que agrega y extiende tu código. Los tests anteriores siguen corriendo.`, lv: "N", levelPassed: "Nivel superado", replay: "Ver mi código, línea por línea", replayed: "Tu código, con", noReplay: "Una de sus líneas tarda demasiado para repetirla." },
};

const show = (v: unknown) => JSON.stringify(v);

export function CodeRunner({ id, fn, starter, tests: allTests, compare, concept, nextId, locale, draftId = id, onResult, noPaste, perf, levels, practice = "code", review = true, replay }: {
  id: string; fn: string; starter: string; tests: Test[]; compare: string; concept: string; nextId?: string; locale: Locale;
  /** One large, timed input, run after the tests pass. */
  perf?: Perf;
  /** Where the draft is kept: the mock uses its own key so an old solution is not pre-filled. */
  draftId?: string;
  onResult?: (passed: number, total: number) => void;
  /** The Gym's manual mode: pasting does nothing (and says why). */
  noPaste?: boolean;
  /** How many levels the problem has ("coding that grows"); each test names its level. */
  levels?: number;
  /** The loop practice a solve rehearses (src/lib/roles.ts). */
  practice?: string;
  /** Schedule re-solving from memory once solved (off for debug and review formats: their starter is the point). */
  review?: boolean;
  /** Offer to watch the learner's own code run line by line (off in the mock, the Gym and re-solving: there it is a test). */
  replay?: boolean;
}) {
  const t = T[locale];
  const [code, setCode] = useState(starter);
  const [status, setStatus] = useState<"idle" | "loading" | "running" | "perf">("idle");
  const [out, setOut] = useState<Outcome | null>(null);
  const [perfOut, setPerfOut] = useState<PerfOut | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [solvedAt, setSolvedAt] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState(1);
  const tests = useMemo(() => (levels ? activeTests(allTests, unlocked) : allTests), [allTests, levels, unlocked]);
  // The tests of the last run: unlocking a level adds tests, and the results must keep matching theirs.
  const [ran, setRan] = useState<Test[]>(tests);
  const [trace, setTrace] = useState<{ code: string; call: string; out: TraceOut } | null>(null);
  const [stuck, setStuck] = useState(false); // the last run never finished
  useEffect(() => {
    const s = loadCode();
    if (s.drafts[draftId]) setCode(s.drafts[draftId]);
    setSolvedAt(s.solved[id] ?? null);
    if (levels) setUnlocked(Math.min(levels, loadLevel(id)));
  }, [id, draftId, levels]);
  useEffect(holdPython, []);

  const run = async () => {
    if (status !== "idle") return;
    setNotice(null);
    setStatus("loading");
    setTrace(null); setStuck(false);
    try { await bootPython(); } catch { setStatus("idle"); setNotice(t.failed); killPython(); return; }
    setStatus("running");
    setPerfOut(null);
    try {
      const batch = tests;
      const res = await python<Outcome>("run", { code, fn, tests: batch, compare }, 5000);
      setOut(res); setRan(batch);
      const testsOk = !!res.results?.length && res.results.every((r) => r.ok);
      let perfOk = !perf;
      if (testsOk && perf) {
        setStatus("perf");
        const cap = Math.max(3000, perf.limitMs * 15);
        try {
          const pr = await python<PerfOut>("perf", { code, fn, compare, perf: { gen: perf.gen, sha: perf.sha, limitMs: perf.limitMs } }, cap);
          setPerfOut(pr);
          perfOk = pr.ok;
        } catch (e) {
          // Far over the limit: stop it like any runaway run, and say so.
          if ((e as Error).message !== "timeout") throw e;
          killPython();
          setPerfOut({ ok: false, ms: null, right: false, fast: false, error: t.perfTimeout(Math.round(cap / 1000)) });
        }
      }
      const step = levels ? levelOutcome(testsOk && perfOk, unlocked, levels) : { unlocked, solved: testsOk && perfOk };
      if (res.results) onResult?.(res.results.filter((r) => r.ok).length + (perf && perfOk && testsOk ? 1 : 0), res.results.length + (perf ? 1 : 0));
      if (levels && step.unlocked !== unlocked) {
        saveLevel(id, step.unlocked); setUnlocked(step.unlocked); setNotice(t.unlocked(step.unlocked));
      }
      if (step.solved) markPractice(practice);
      if (step.solved && !solvedAt) {
        const s = loadCode(); s.solved[id] = Date.now(); if (review) s.reviews[id] ??= afterSolve(s.solved[id]); saveCode(s); setSolvedAt(s.solved[id]);
        const st = loadState(); addActivity(st, new Date(), 20, true); st.read[concept] ??= Date.now(); saveState(st);
        setNotice(t.xp);
      }
    } catch (e) {
      // A run that never answers is an infinite loop (or a huge input): kill the worker, start fresh next time.
      if ((e as Error).message === "timeout") { killPython(); setNotice(t.timeout); setOut(null); setStuck(true); }
      else setOut({ error: (e as Error).message });
    }
    setStatus("idle");
  };

  const edit = (v: string) => {
    setCode(v);
    const s = loadCode(); s.drafts[draftId] = v; saveCode(s);
  };

  const results = out?.results ?? [];
  const passed = results.filter((r) => r.ok).length;
  const firstHiddenFail = results.findIndex((r, i) => !r.ok && !ran[i]?.visible);
  // The call worth watching: the first one that fails and is shown, or simply the first.
  const watch = results.findIndex((r, i) => !r.ok && (ran[i]?.visible || i === firstHiddenFail)), call = ran[Math.max(0, watch)];
  const replayIt = async () => {
    if (status !== "idle" || !call) return;
    setStatus("loading");
    try {
      await bootPython();
      const o = await python<TraceOut>("trace", { code, fn, args: call.args, most: 300 }, 5000);
      if (o.steps.length) setTrace({ code, call: `${fn}(${call.args.map(show).join(", ")})`, out: o }); else setNotice(o.error ?? t.failed);
    } catch (e) { if ((e as Error).message === "timeout") { killPython(); setNotice(t.noReplay); } else setNotice(t.failed); }
    setStatus("idle");
  };
  // A level passed but more to come: say so, rather than "all tests pass".
  const midLevels = !!levels && ran.length < allTests.length;

  return (
    <div className="code-runner">
      <Editor value={code} onChange={edit} onRun={() => void run()} onFocus={() => void bootPython().catch(() => undefined)} rows={Math.max(12, code.split("\n").length + 2)}
        onPaste={noPaste ? (e) => { e.preventDefault(); setNotice(t.noPaste); } : undefined} />
      <div className="cr-actions">
        <button type="button" className="btn btn-primary" onClick={() => void run()} disabled={status !== "idle"}>
          {status === "loading" ? t.loading : status === "running" ? t.running : status === "perf" ? t.perfRunning : t.run}
        </button>
        <button type="button" className="btn" onClick={() => { edit(starter); setOut(null); setNotice(null); if (levels) { saveLevel(id, 1); setUnlocked(1); } }}>{t.reset}</button>
        <span className="cr-tip kbd-hint">{t.tip}</span>
        {levels ? <span className="cr-level">{t.level(unlocked, levels)}</span> : null}
        {solvedAt && <span className="cr-solved">✓ {t.solvedBefore}</span>}
      </div>
      <div aria-live="polite">
        {notice && <p className="cr-notice">{notice}</p>}
        {out?.error && <pre className="cr-error">{out.error}</pre>}
        {results.length > 0 && (passed < results.length
          ? <div className="cr-summary bad">{t.partly(passed, results.length)}</div>
          : perfOut && !perfOut.ok ? <div className="cr-summary bad">{t.tooSlow}</div>
          : status === "perf" ? null
          : <div className="cr-summary ok">✓ {midLevels ? t.levelPassed : t.passed}</div>)}
      </div>
      {replay && (stuck || results.length > 0) && !trace && <button type="button" className="btn cr-replay" onClick={() => void replayIt()} disabled={status !== "idle"}><Icon name="play" size={17} /> {t.replay}</button>}
      {trace && (
        <div className={tr.mine} role="group" aria-label={t.replay}>
          <p>{t.replayed} <code>{trace.call}</code></p>
          <Trace key={trace.call + trace.code} code={trace.code} out={trace.out} endless={stuck} locale={locale} />
        </div>
      )}
      {results.length > 0 && (
        <ol className={`cr-results${levels ? " lv" : ""}`}>
          {results.map((r, i) => {
            const tc = ran[i];
            if (!tc) return null;
            const detail = tc.visible || i === firstHiddenFail;
            return (
              <li key={i} className={r.ok ? "ok" : "bad"}>
                <span className="cr-mark">{r.ok ? "✓" : "✗"}</span>
                {levels ? <span className="cr-lv">{t.lv}{tc.level ?? 1}</span> : null}
                {detail ? (
                  <span className="cr-case">
                    <code>{fn}({tc.args.map(show).join(", ")})</code>
                    {!r.ok && <span> → {t.expected} <code>{show(tc.expected)}</code>, {t.got} <code>{r.error ?? show(r.got)}</code></span>}
                  </span>
                ) : <span className="cr-case">{t.hidden} {i + 1}</span>}
                <span className="cr-ms">{r.ms.toFixed(1)} ms</span>
              </li>
            );
          })}
        </ol>
      )}
      {perf && perfOut && (
        <div className={`cr-perf ${perfOut.ok ? "ok" : "bad"}`}>
          <span className="cr-mark">{perfOut.ok ? "✓" : "✗"}</span>
          <span><strong className="perf-title"><Icon name="zap" size={15} /> {t.perf}</strong> · {perf.size}{!perfOut.ok && <small>{perfOut.error ?? (!perfOut.right ? t.wrong : t.slow)}</small>}</span>
          <span className="cr-ms">{perfOut.ms !== null ? `${perfOut.ms.toFixed(1)} ms · ` : ""}{t.limit(Math.round(perfOut.limit ?? perf.limitMs))}</span>
        </div>
      )}
      {out?.stdout && <details className="cr-stdout"><summary>{t.stdout}</summary><pre>{out.stdout}</pre></details>}
      {passed === results.length && results.length > 0 && (!perf || perfOut?.ok) && !midLevels && nextId && (
        <Link className="btn" href={`/${locale}/practice/code/${nextId}/`}>{t.next} <Icon name="right" size={16} /></Link>
      )}
    </div>
  );
}
