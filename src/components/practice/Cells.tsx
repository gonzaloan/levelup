"use client";
// Code step by step: a few lines, run them, see what they print, change one thing, run again; then
// fill in the line that matters. The answers to every tap were recorded from the same Python
// (tools/check-cells.mjs), so they come at once and offline; anything the learner types runs live.
import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/types";
import { bootPython, holdPython, killPython, python, type CellOut } from "@/lib/practice/python";
import { eq } from "../lesson/text";
import { Mark } from "../labs/ui";
import { Colored, Editor } from "./Editor";
import s from "./trace.module.css";

const T = {
  en: { run: "Run", prints: "It prints", again: "Back to the start", change: "Now change something", drop: "remove a line", edit: "Edit it yourself", loading: "Starting Python (only the first time)…", running: "Running…",
    gap: "What goes in the gap?", yes: "That's it.", no: "Not that one.", failed: "Python couldn't start in this browser.", timeout: "It ran for 5 seconds and didn't finish: there's a loop with no end.", nothing: "(nothing)", code: "Code of this step" },
  es: { run: "Correr", prints: "Imprime", again: "Volver al inicio", change: "Ahora cambia algo", drop: "quitar una línea", edit: "Edítalo tú", loading: "Iniciando Python (solo la primera vez)…", running: "Corriendo…",
    gap: "¿Qué va en el hueco?", yes: "Eso es.", no: "Esa no.", failed: "Python no pudo iniciar en este navegador.", timeout: "Corrió 5 segundos y no terminó: hay un ciclo sin fin.", nothing: "(nada)", code: "Código de este paso" },
};

type Out = { text: string; say?: string; error?: string | null };

function Printed({ out, locale }: { out: Out | null; locale: Locale }) {
  const t = T[locale];
  return (
    <div className={s.out} aria-live="polite">
      {out && <>
        <span>{t.prints}</span>
        <pre>{out.text.trimEnd() || (out.error ? "" : t.nothing)}{out.error ? <b>{out.text.trim() ? "\n" : ""}{out.error}</b> : null}</pre>
        {out.say && <p className={s.say}>{eq(out.say)}</p>}
      </>}
    </div>
  );
}

/** Code with one part picked out: what a tap just changed, or the gap. */
function Code({ code, at = -1, mark, hole, label }: { code: string; /** Where `mark` starts. */ at?: number; mark?: string; hole?: boolean; label: string }) {
  return (
    <pre className={s.cell} aria-label={label} tabIndex={0}>
      {at < 0 || !mark ? <Colored code={code} /> : <><Colored code={code.slice(0, at)} /><mark data-hole={hole ? "" : undefined}>{hole ? mark : <Colored code={mark} />}</mark><Colored code={code.slice(at + mark.length)} /></>}
    </pre>
  );
}

/** Lines to run as they are, with one change or two to try, or anything the learner types. */
export function RunCell({ code, say, recorded, swaps, before, locale }: {
  code: string; say: string; recorded: string; swaps: { from: string; to: string; say: string; recorded: string }[]; /** The cells above, run first in silence. */ before: string[]; locale: Locale;
}) {
  const t = T[locale];
  const [now, setNow] = useState(code);
  const [pick, setPick] = useState(-1);
  const [open, setOpen] = useState(false); // typing
  const [busy, setBusy] = useState<"" | "loading" | "running">("");
  const [out, setOut] = useState<Out | null>(null);
  useEffect(holdPython, []);
  const known = (c: string): Out | null => { if (c === code) return { text: recorded, say }; const w = swaps.find((x) => code.replace(x.from, x.to) === c); return w ? { text: w.recorded, say: w.say } : null; };
  const run = async (c = now) => {
    if (busy) return;
    const k = known(c);
    if (k) { setOut(k); return; }
    setBusy("loading");
    try { await bootPython(); } catch { killPython(); setBusy(""); setOut({ text: "", error: t.failed }); return; }
    setBusy("running");
    try { const r = await python<CellOut>("cells", { before, code: c }, 5000); setOut({ text: r.stdout, error: r.error }); } catch (e) {
      if ((e as Error).message === "timeout") { killPython(); setOut({ text: "", error: t.timeout }); } else setOut({ text: "", error: (e as Error).message });
    }
    setBusy("");
  };
  const tap = (k: number) => { const c = k < 0 ? code : code.replace(swaps[k].from, swaps[k].to); setPick(k); setNow(c); void run(c); };
  return (
    <div className={s.box}>
      {open ? <Editor value={now} onChange={(v) => { setNow(v); setPick(-1); }} onRun={() => void run()} onFocus={() => void bootPython().catch(() => undefined)} rows={Math.max(3, now.split("\n").length)} label={t.code} />
        : <Code code={now} at={pick >= 0 ? code.indexOf(swaps[pick].from) : -1} mark={pick >= 0 ? swaps[pick].to : undefined} label={t.code} />}
      <div className={s.acts}>
        <button type="button" className="btn btn-primary" onClick={() => void run()} disabled={!!busy}>{busy === "loading" ? t.loading : busy ? t.running : t.run}</button>
        {!open && <button type="button" className="btn" onClick={() => setOpen(true)}>{t.edit}</button>}
        {now !== code && <button type="button" className="btn" onClick={() => tap(-1)} disabled={!!busy}>{t.again}</button>}
      </div>
      <Printed out={out} locale={locale} />
      {out && swaps.length > 0 && (
        <div className={s.try}>
          <p>{t.change}</p>
          <div className={s.acts}>{swaps.map((w, k) => <button key={k} type="button" className="btn" aria-pressed={pick === k} onClick={() => tap(k)} disabled={!!busy}>{w.to.trim() ? <code>{w.to.trim()}</code> : <>{t.drop}: <code>{w.from.trim()}</code></>}</button>)}</div>
        </div>
      )}
    </div>
  );
}

/** One gap: every option runs, so a wrong one shows what it does instead of only being wrong. */
export function GapCell({ code, options, answer, locale }: { code: string; options: { code: string; say: string; recorded: string }[]; answer: number; locale: Locale }) {
  const t = T[locale], id = useId();
  const [pick, setPick] = useState(-1);
  const o = options[pick], right = pick === answer;
  return (
    <div className={s.box}>
      <Code code={code.replace("____", o?.code ?? "____")} at={code.indexOf("____")} mark={o?.code ?? "____"} hole={!o} label={t.code} />
      <p id={id} className={s.ask}>{t.gap}</p>
      <div className={s.acts} role="group" aria-labelledby={id}>
        {options.map((x, k) => <button key={k} type="button" className="btn" aria-pressed={pick === k} data-tone={pick === k ? (right ? "good" : "bad") : undefined} onClick={() => setPick(k)}>{pick === k && <Mark ok={right} />}<code>{x.code}</code></button>)}
      </div>
      <div className={s.out} aria-live="polite">
        {o && <><span>{t.prints}</span><pre>{o.recorded.trimEnd()}</pre><p className={s.say}><b>{right ? t.yes : t.no}</b> {eq(o.say)}</p></>}
      </div>
    </div>
  );
}
