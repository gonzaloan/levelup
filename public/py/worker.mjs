// Python in a Web Worker: the page stays responsive, and an infinite loop is stopped by
// terminating the worker (the page owns the time limit). Pyodide is served from our own origin.
import { loadPyodide } from "/pyodide/pyodide.mjs";
import { talk } from "./llm.mjs";
import { runCells, runPerf, runTests, runTrace } from "./runner.mjs";

const RUN = {
  run: runTests, perf: runPerf, trace: runTrace,
  // `model` ({ provider, model, key }) only comes with the cells that talk to one.
  cells: (py, { model, ...p }) => runCells(py, p, model && ((messages, max) => talk(model, messages, max))),
};

let ready = null;
self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  try {
    // Trying a key needs no Python: it answers while that downloads.
    if (type === "talk") return self.postMessage({ id, ok: true, result: talk(payload.model, [{ role: "user", content: "Say hi." }], 16) });
    ready ??= loadPyodide({ indexURL: "/pyodide/" });
    const py = await ready;
    if (type === "warm") return self.postMessage({ id, ok: true });
    self.postMessage({ id, ok: true, result: await RUN[type](py, payload) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err?.message ?? err) });
  }
};
