"use client";
// Code step by step: a few lines, run them, see what they print, change one thing, run again; then
// fill in the line that matters. The answers to every tap were recorded from the same Python
// (tools/check-cells.mjs), so they come at once and offline; anything the learner types runs live.
// Cells that talk to a model show example answers until the reader connects theirs (Connect.tsx);
// from then on every tap asks the real one.
import { useEffect, useId, useState } from "react";
import type { Tap } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { addSpent, PROVIDERS, useModel, type Model } from "@/lib/practice/llm";
import { bootPython, holdPython, killPython, python, type Call, type CellOut } from "@/lib/practice/python";
import { Mark } from "../labs/ui";
import { REFUSED } from "./Connect";
import { Colored, Editor, Words } from "./Editor";
import s from "./trace.module.css";

const T = {
  en: { run: "Run", prints: "It prints", again: "Back to the start", change: "Now change something", drop: "remove a line", edit: "Edit it yourself", loading: "Starting Python (only the first time)…", running: "Running…", asking: "Asking the model…",
    gap: "What goes in the gap?", yes: "That's it.", no: "Not that one.", failed: "Python couldn't start in this browser.", timeout: (n: number) => `It ran for ${n} seconds and didn't finish.`, nothing: "(nothing)", code: "Code of this step",
    example: "Example answer", real: (m: string) => `Real answer from ${m}`, connect: "To try your own change, connect a model.", how: "How", sent: "See what went out and what came back", call: (k: number, n: number) => (n > 1 ? `Call ${k} of ${n}` : "The call"), tokens: (a: number, b: number) => `${a} tokens sent, ${b} received` },
  es: { run: "Correr", prints: "Imprime", again: "Volver al inicio", change: "Ahora cambia algo", drop: "quitar una línea", edit: "Edítalo tú", loading: "Iniciando Python (solo la primera vez)…", running: "Corriendo…", asking: "Preguntándole al modelo…",
    gap: "¿Qué va en el hueco?", yes: "Eso es.", no: "Esa no.", failed: "Python no pudo iniciar en este navegador.", timeout: (n: number) => `Corrió ${n} segundos y no terminó.`, nothing: "(nada)", code: "Código de este paso",
    example: "Respuesta de ejemplo", real: (m: string) => `Respuesta real de ${m}`, connect: "Para probar tu propio cambio, conecta un modelo.", how: "Cómo", sent: "Ver lo que se envió y lo que volvió", call: (k: number, n: number) => (n > 1 ? `Llamada ${k} de ${n}` : "La llamada"), tokens: (a: number, b: number) => `${a} tokens enviados, ${b} recibidos` },
};

type Out = { text: string; say?: string; error?: string | null; calls?: Call[]; /** Which model answered; none for an example. */ from?: string; connect?: boolean };
type Busy = "" | "loading" | "running";

/** Runs a cell live: the learner's code, or any cell once a model is connected. */
function useLive(locale: Locale, before: string[], llm: boolean) {
  const t = T[locale], model = useModel();
  const [busy, setBusy] = useState<Busy>("");
  useEffect(holdPython, []);
  const live = async (code: string, say?: string): Promise<Out> => {
    const use: Model | undefined = (llm && model) || undefined, limit = use ? 60 : 5;
    setBusy("loading");
    try {
      try { await bootPython(use); } catch { killPython(); return { text: "", error: t.failed }; }
      setBusy("running");
      const r = await python<CellOut>("cells", { before, code, llm: !!use }, limit * 1000, use);
      addSpent((r.calls ?? []).reduce((n, c) => n + (c.got.in ?? 0) + (c.got.out ?? 0), 0));
      return { text: r.stdout, error: r.model ? REFUSED[locale][r.model](PROVIDERS[use!.provider].name) : r.error, say: r.error || r.model ? undefined : say, calls: r.calls, from: use?.model };
    } catch (e) {
      if ((e as Error).message !== "timeout") return { text: "", error: (e as Error).message };
      killPython();
      return { text: "", error: t.timeout(limit) };
    } finally { setBusy(""); }
  };
  return { live, busy, model: llm ? model : null };
}

const shownAs = (x: Tap): Out => ({ text: x.out, say: x.say, calls: x.calls });

function Printed({ out, llm, lead, locale }: { out: Out | null; llm: boolean; /** Before the words: right or wrong. */ lead?: string; locale: Locale }) {
  const t = T[locale];
  return (
    <div className={s.out} aria-live="polite">
      {out?.connect ? <p className={s.say}>{t.connect} <a href="#model">{t.how}</a></p> : out && <>
        <span>{!llm ? t.prints : out.from ? t.real(out.from) : t.example}</span>
        <pre>{out.text.trimEnd() || (out.error ? "" : t.nothing)}{out.error ? <b>{out.text.trim() ? "\n" : ""}{out.error}</b> : null}</pre>
        {(lead || out.say) && <p className={s.say}>{lead && <b>{lead} </b>}{out.say && <Words text={out.say} />}</p>}
        {!!out.calls?.length && (
          <details className={s.sent}>
            <summary>{t.sent}</summary>
            {out.calls.map((c, k) => (
              <div key={k}>
                <p>{t.call(k + 1, out.calls!.length)}{c.got.in ? ` · ${t.tokens(c.got.in, c.got.out ?? 0)}` : ""}</p>
                <ul>{c.sent.map((m, n) => <li key={n}><code>{m.role}</code> {m.content}</li>)}{c.got.text ? <li data-back=""><code>assistant</code> {c.got.text}</li> : c.got.detail ? <li data-back="">{c.got.detail}</li> : null}</ul>
              </div>
            ))}
          </details>
        )}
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
export function RunCell({ first, swaps, before, llm, locale }: { first: Tap; swaps: (Tap & { from: string; to: string })[]; /** The cells above, run first in silence. */ before: string[]; llm: boolean; locale: Locale }) {
  const t = T[locale], { live, busy, model } = useLive(locale, before, llm);
  const [now, setNow] = useState(first.code);
  const [pick, setPick] = useState(-1);
  const [open, setOpen] = useState(false); // typing
  const [out, setOut] = useState<Out | null>(null);
  const run = async (c = now) => {
    if (busy) return;
    const k = [first, ...swaps].find((x) => x.code === c);
    if (k && !model) setOut(shownAs(k)); else if (llm && !model) setOut({ text: "", connect: true }); else setOut(await live(c, k?.say));
  };
  const tap = (k: number) => { const c = k < 0 ? first.code : swaps[k].code; setPick(k); setNow(c); void run(c); };
  return (
    <div className={s.box}>
      {open ? <Editor value={now} onChange={(v) => { setNow(v); setPick(-1); }} onRun={() => void run()} onFocus={() => void bootPython(model ?? undefined).catch(() => undefined)} rows={Math.max(3, now.split("\n").length)} label={t.code} />
        : <Code code={now} at={pick >= 0 ? first.code.indexOf(swaps[pick].from) : -1} mark={pick >= 0 ? swaps[pick].to : undefined} label={t.code} />}
      <div className={s.acts}>
        <button type="button" className="btn btn-primary" onClick={() => void run()} disabled={!!busy}>{busy === "loading" ? t.loading : busy ? (model ? t.asking : t.running) : t.run}</button>
        {!open && <button type="button" className="btn" onClick={() => setOpen(true)}>{t.edit}</button>}
        {now !== first.code && <button type="button" className="btn" onClick={() => tap(-1)} disabled={!!busy}>{t.again}</button>}
      </div>
      <Printed out={out} llm={llm} locale={locale} />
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
export function GapCell({ code, options, answer, llm, locale }: { code: string; options: (Tap & { label: string })[]; answer: number; llm: boolean; locale: Locale }) {
  const t = T[locale], id = useId(), { live, busy, model } = useLive(locale, [], llm);
  const [pick, setPick] = useState(-1);
  const [out, setOut] = useState<Out | null>(null);
  const o = options[pick], right = pick === answer;
  const tap = async (k: number) => { setPick(k); if (!model) { setOut(shownAs(options[k])); return; } setOut(null); setOut(await live(options[k].code, options[k].say)); };
  return (
    <div className={s.box}>
      <Code code={o?.code ?? code} at={code.indexOf("____")} mark={o?.label ?? "____"} hole={!o} label={t.code} />
      <p id={id} className={s.ask}>{t.gap}</p>
      <div className={s.acts} role="group" aria-labelledby={id}>
        {options.map((x, k) => <button key={k} type="button" className="btn" aria-pressed={pick === k} data-tone={pick === k ? (right ? "good" : "bad") : undefined} onClick={() => void tap(k)} disabled={!!busy}>{pick === k && <Mark ok={right} />}<code>{x.label}</code></button>)}
      </div>
      {busy && <p className={s.say}>{busy === "loading" ? t.loading : t.asking}</p>}
      <Printed out={out} llm={llm} lead={out && !out.error ? (right ? t.yes : t.no) : undefined} locale={locale} />
    </div>
  );
}
