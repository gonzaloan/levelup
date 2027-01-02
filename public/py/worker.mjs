// Python in a Web Worker: the page stays responsive, and an infinite loop is stopped by
// terminating the worker (the page owns the time limit). Pyodide is served from our own origin.
//
// The code may be pasted from anywhere, so it gets nothing beyond Python. The page starts this from a
// blob: URL (src/lib/practice/python.ts), which brings the page's CSP along: no outside host but the
// ones listed there, and no text run as JavaScript. And what could reach the reader's data on this
// origin is removed below, before any Python runs: saved pages, databases, other tabs, a fresh worker.
import { loadPyodide } from "/pyodide/pyodide.mjs";
import { connect } from "./llm.mjs";
import { runCells, runPerf, runTests, runTrace } from "./runner.mjs";

const remove = (names) => { for (const k of names) for (let o = self; o; o = Object.getPrototypeOf(o)) delete o[k]; };
remove(["caches", "indexedDB", "BroadcastChannel", "Worker", "SharedWorker", "XMLHttpRequest", "WebSocket", "WebSocketStream", "WebTransport", "EventSource", "Notification"]);
for (const k of ["storage", "locks", "serviceWorker"]) delete Object.getPrototypeOf(navigator)[k];

let model = null; // from the "model" message, the first one if it comes
const RUN = {
  run: runTests, perf: runPerf, trace: runTrace,
  cells: (py, { llm, ...p }) => runCells(py, p, llm && model ? model() : undefined),
};

let ready = null;
async function start() {
  const py = await loadPyodide({ indexURL: new URL("/pyodide/", import.meta.url).href });
  remove(["fetch"]); // only Pyodide needed it
  return py;
}
self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  if (type === "model") { model ??= connect(payload); return; }
  try {
    // Trying a key needs no Python: it answers while that downloads.
    if (type === "talk") return self.postMessage({ id, ok: true, result: model()([{ role: "user", content: "Say hi." }], 16) });
    ready ??= start();
    const py = await ready;
    if (type === "warm") return self.postMessage({ id, ok: true });
    self.postMessage({ id, ok: true, result: await RUN[type](py, payload) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err?.message ?? err) });
  }
};
