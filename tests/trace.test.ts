// The line-by-line recorder (public/py/runner.mjs), in the same Python the browser runs.
import { beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
// @ts-expect-error plain module shared with the worker
import { runCells, runTrace } from "../public/py/runner.mjs";
import type { CellOut, TraceOut } from "../src/lib/practice/python";

let py: unknown;
beforeAll(async () => {
  const at = path.join(process.cwd(), "node_modules", "pyodide");
  const { loadPyodide } = await import(path.join(at, "pyodide.mjs"));
  py = await loadPyodide({ indexURL: at + "/" });
}, 60_000);
const trace = (code: string, args: unknown[], more = {}) => runTrace(py, { code, fn: "f", args, ...more }) as Promise<TraceOut>;
const vars = (o: TraceOut, k: number) => Object.fromEntries(o.steps.at(k)!.vars);

describe("trace", () => {
  it("records each line with the values after it, what it read and what it returns", async () => {
    const o = await trace("def f(a):\n    t = a[0]\n    t += a[-1]\n    return t", [[4, 5, 6]]);
    expect(o.steps.map((s) => s.line)).toEqual([2, 3, 4]);
    expect(vars(o, 0).t).toBe("4");
    expect(vars(o, 1).t).toBe("10");
    expect(o.steps[1].hit).toEqual({ a: [2] }); // a[-1] is the last box
    expect(o.steps[2].gives).toBe("10");
  });
  it("tells the last look at a loop from the others", async () => {
    const o = await trace("def f(n):\n    t = 0\n    for i in range(n):\n        t += i\n    return t", [2]);
    expect(o.steps.filter((s) => s.line === 3).map((s) => !!s.end)).toEqual([false, false, true]);
  });
  it("stops at the line that fails and says why", async () => {
    const o = await trace("def f(a):\n    x = 1\n    return a[9]", [[1]]);
    expect(o.steps.at(-1)).toMatchObject({ line: 3, error: "IndexError: list index out of range" });
  });
  it("gives the first steps of a loop with no end", async () => {
    const o = await trace("def f(n):\n    while n:\n        pass", [1], { most: 30 });
    expect(o).toMatchObject({ more: true, error: null });
    expect(o.steps).toHaveLength(30);
  });
  it("marks the calls inside a call, and code that only prints or changes its input is safe", async () => {
    const o = await trace("def f(n):\n    if n < 2:\n        return 1\n    return n * f(n - 1)", [3]);
    expect(Math.max(...o.steps.map((s) => s.deep ?? 0))).toBe(2);
    expect(o.steps.at(-1)!.gives).toBe("1");
  });
  it("says what is wrong when there is nothing to run", async () => {
    expect((await trace("def g(): pass", [])).error).toContain("Define a function named f");
    expect((await trace("def f(:", [])).error).toContain("SyntaxError");
  });
  it("never changes the answer by looking: an index with a call is not evaluated twice", async () => {
    const o = await trace("def f(a):\n    b = [0, 1, 2]\n    return a[b.pop()] + len(b)", [[1, 2, 3]]);
    expect(o.steps.at(-1)!.gives).toBe("5");
  });
});

describe("cells", () => {
  const run = (before: string[], code: string) => runCells(py, { before, code }) as Promise<CellOut>;
  it("runs the ones before in silence and shows only the last", async () => {
    expect(await run(["a = 2\nprint('no')"], "print(a + 1)")).toEqual({ stdout: "3\n", error: null });
  });
  it("talks to a model with chat(), and brings back what traveled", async () => {
    const got: unknown[] = [];
    const send = (m: unknown, max: number) => { got.push([m, max]); return { text: "Ada", in: 9, out: 2, stop: "stop" }; };
    const o = await runCells(py, { before: [], code: "log = [user('hi')]\nr = chat(log, max_tokens=5000)\nlog.append(assistant(r.text))\nprint(r.text, r.tokens_in, r.stop)" }, send) as CellOut;
    expect(o.stdout).toBe("Ada 9 stop\n");
    expect(got).toEqual([[[{ role: "user", content: "hi" }], 1000]]); // never more than 1,000 tokens an answer
    expect(o.calls).toHaveLength(1);
  });
  it("says why there was no answer: our limit of calls, or the provider", async () => {
    let n = 0;
    const loop = await runCells(py, { before: [], code: "while True:\n    chat('hi')" }, () => (++n > 12 ? { error: "many" } : { text: "x", in: 1, out: 1, stop: "stop" })) as CellOut;
    expect([loop.calls!.length, loop.model]).toEqual([12, "many"]);
    const no = await runCells(py, { before: [], code: "print(1)\nchat('hi')" }, () => ({ error: "credit", detail: "no" })) as CellOut;
    expect(no).toMatchObject({ stdout: "1\n", model: "credit" });
  });
  it("has no chat() in the cells that don't talk to a model", async () => {
    expect((await run([], "chat('hi')")).error).toContain("name 'chat' is not defined");
  });
  it("starts clean every time and names the line that fails", async () => {
    expect((await run([], "print(1)\nprint(a)")).error).toBe("NameError: name 'a' is not defined (line 2)");
  });
});
