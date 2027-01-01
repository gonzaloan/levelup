// Python in the browser (Pyodide, self-hosted), one worker for the whole page: every editor, cell and
// trace shares the ~13 MB runtime. The page owns the time limit: it terminates the worker, so an
// infinite loop never freezes the tab, and the next run starts a fresh one.

/** One executed line: the values after it, and the items it looked at (public/py/runner.mjs). */
export type Shown = string | { t: "row" | "text" | "set"; v: string[] } | { t: "map"; v: [string, string][] };
export type TraceStep = { line: number; vars: [string, Shown][]; hit?: Record<string, number[]>; box?: [number, number]; end?: boolean; gives?: string; error?: string; deep?: number };
export type TraceOut = { steps: TraceStep[]; more?: boolean; error?: string | null };
export type CellOut = { stdout: string; error: string | null };

let shared: { w: Worker; ready: Promise<void> } | null = null;
let seq = 0;
let users = 0;

function rpc<R>(w: Worker, type: string, payload?: unknown, timeoutMs?: number) {
  return new Promise<R>((resolve, reject) => {
    const n = ++seq;
    const timer = timeoutMs ? setTimeout(() => reject(new Error("timeout")), timeoutMs) : undefined;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.id !== n) return;
      clearTimeout(timer);
      w.removeEventListener("message", onMsg);
      if (e.data.ok) resolve(e.data.result ?? {}); else reject(new Error(e.data.error));
    };
    w.addEventListener("message", onMsg);
    w.postMessage({ id: n, type, payload });
  });
}

export function killPython() { shared?.w.terminate(); shared = null; }

/** Starts Python if it isn't running; resolves when it can take work. */
export function bootPython() {
  if (!shared) {
    const w = new Worker("/py/worker.mjs", { type: "module" });
    shared = { w, ready: rpc(w, "warm").then(() => undefined) };
  }
  return shared.ready;
}

/** Runs one job; past the limit it rejects with "timeout" (the caller kills the worker and says so). */
export async function python<R>(type: "run" | "perf" | "cells" | "trace", payload: unknown, timeoutMs: number): Promise<R> {
  await bootPython();
  return rpc<R>(shared!.w, type, payload, timeoutMs);
}

/** For a component that runs Python: the worker stops when the last one leaves the page. */
export function holdPython() { users++; return () => { if (--users === 0) killPython(); }; }
