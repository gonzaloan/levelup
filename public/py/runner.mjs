// Runs a learner's Python function against test cases inside Pyodide. Shared by the browser
// worker (public/py/worker.mjs) and the content gate (tools/check-problems.mjs), so a reference
// solution is checked by exactly the code that will grade the learner.
export const HARNESS = String.raw`
import json, time, copy, traceback, io, contextlib, math, hashlib

def __norm(x):
    return json.loads(json.dumps(x, default=lambda v: sorted(v, key=repr) if isinstance(v, (set, frozenset)) else list(v)))

def __key(v):
    return json.dumps(v, sort_keys=True)

def __eq(got, exp, mode):
    try:
        g = __norm(got)
    except Exception:
        return False
    if mode == "float":
        return isinstance(g, (int, float)) and not isinstance(g, bool) and math.isclose(g, exp, rel_tol=1e-6, abs_tol=1e-6)
    if mode in ("unordered", "unordered-nested") and isinstance(g, list) and isinstance(exp, list):
        if mode == "unordered-nested":
            g = [sorted(x, key=__key) if isinstance(x, list) else x for x in g]
            exp = [sorted(x, key=__key) if isinstance(x, list) else x for x in exp]
        return sorted(map(__key, g)) == sorted(map(__key, exp))
    return g == exp

def __where(tb):
    frames = [f for f in traceback.extract_tb(tb) if f.filename == "solution.py"]
    return f" (line {frames[-1].lineno})" if frames else ""

def __run(payload_json):
    p = json.loads(payload_json)
    ns = {"__name__": "solution"}
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(p["code"], "solution.py", "exec"), ns)
    except SyntaxError as e:
        return json.dumps({"error": f"SyntaxError: {e.msg} (line {e.lineno})"})
    except Exception as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}{__where(e.__traceback__)}"})
    f = ns.get(p["fn"])
    if not callable(f):
        return json.dumps({"error": f"Define a function named {p['fn']}"})
    results = []
    for t in p["tests"]:
        args = copy.deepcopy(t["args"])
        err, got = None, None
        t0 = time.perf_counter()
        try:
            with contextlib.redirect_stdout(out):
                got = f(*args)
        except Exception as e:
            err = f"{type(e).__name__}: {e}{__where(e.__traceback__)}"
        ms = (time.perf_counter() - t0) * 1000
        try:
            shown = __norm(got)
        except Exception:
            shown = repr(got)
        results.append({"ok": err is None and __eq(got, t["expected"], p.get("compare", "exact")), "got": shown, "error": err, "ms": round(ms, 2)})
    return json.dumps({"results": results, "stdout": out.getvalue()[-2000:]})

# Performance test (like an online judge's time limit): one large input, built by the problem's
# gen(), run once and timed. Its expected answer is stored as a digest, so the page never ships
# the large output; the digest normalizes like __eq (unordered lists sorted, floats rounded).
def __digest(x, mode):
    g = __norm(x)
    if mode in ("unordered", "unordered-nested") and isinstance(g, list):
        if mode == "unordered-nested":
            g = [sorted(v, key=__key) if isinstance(v, list) else v for v in g]
        g = sorted(g, key=__key)
    if mode == "float" and isinstance(g, (int, float)):
        g = round(float(g), 6)
    return hashlib.sha256(json.dumps(g, sort_keys=True, separators=(",", ":")).encode()).hexdigest()[:16]

# Devices differ several-fold in speed, so a fixed limit would be too strict on a slow phone and
# let brute force through on a fast laptop. limitMs is in "reference machine" milliseconds; this
# small benchmark measures how fast this device runs Python and scales the limit to it. The gate
# (tools/check-problems.mjs) scales the same way, so it gives the same verdict on any machine.
__BENCH_REF_MS = 6.3  # __bench() on the machine where the limits were calibrated (Nov 2026)

def __bench():
    best = 1e9
    for _ in range(7):
        t0 = time.perf_counter()
        s, d = 0, {}
        for i in range(60000):
            s += i % 7
            d[i & 255] = s
        best = min(best, (time.perf_counter() - t0) * 1000)
    return best

def __perf(payload_json):
    p = json.loads(payload_json)
    ns, gns = {"__name__": "solution"}, {"__name__": "gen"}
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(p["code"], "solution.py", "exec"), ns)
    except Exception as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}{__where(e.__traceback__)}"})
    f = ns.get(p["fn"])
    if not callable(f):
        return json.dumps({"error": f"Define a function named {p['fn']}"})
    exec(compile(p["perf"]["gen"], "gen.py", "exec"), gns)
    args = gns["gen"]()
    scale = min(8.0, max(0.25, __bench() / __BENCH_REF_MS))
    limit = p["perf"]["limitMs"] * scale
    err, got = None, None
    t0 = time.perf_counter()
    try:
        with contextlib.redirect_stdout(out):
            got = f(*args)
    except Exception as e:
        err = f"{type(e).__name__}: {e}{__where(e.__traceback__)}"
    ms = (time.perf_counter() - t0) * 1000
    digest = None if err else __digest(got, p.get("compare", "exact"))
    right = err is None and digest == p["perf"].get("sha")
    fast = ms <= limit
    return json.dumps({"ok": right and fast, "ms": round(ms, 1), "right": right, "fast": fast, "digest": digest, "error": err, "limit": round(limit, 1), "scale": round(scale, 2)})
# The cells of "code step by step" (content/cells): the ones before run first, in silence, so a
# cell can use what they left; only the last one's output is shown. Every run starts clean: there
# is no hidden state to get lost in.
class Reply:
    """What chat() gives back. The names are the same whoever the provider is."""
    def __init__(self, r):
        self.text, self.tokens_in, self.tokens_out, self.stop = r["text"], r["in"], r["out"], r["stop"]
    def __repr__(self):
        return self.text

class ModelError(Exception):
    pass

def __message(role):
    return lambda text: {"role": role, "content": str(text)}

# chat() for the cells that talk to a model. At most 12 calls a run: a loop gone wrong must not
# spend the reader's money.
def __chat(calls):
    def chat(messages, max_tokens=300):
        if isinstance(messages, str):
            messages = [{"role": "user", "content": messages}]
        if not (isinstance(messages, list) and messages and all(isinstance(m, dict) and {"role", "content"} <= set(m) for m in messages)):
            raise TypeError("chat() takes a text or a list of messages")
        if len(calls) >= 12:
            raise ModelError("many")
        sent = json.dumps([{"role": m["role"], "content": str(m["content"])} for m in messages])
        got = json.loads(__send(sent, max(1, min(int(max_tokens), 1000))))
        calls.append({"sent": json.loads(sent), "got": got})
        if got.get("error"):
            raise ModelError(got["error"])
        return Reply(got)
    return chat

def __cells(payload_json):
    p = json.loads(payload_json)
    ns = {"__name__": "cell"}
    out = io.StringIO()
    calls = []
    if p.get("llm"):
        ns.update(chat=__chat(calls), user=__message("user"), assistant=__message("assistant"), system=__message("system"))
    done = lambda **r: json.dumps({"stdout": out.getvalue()[-4000:], "error": None, **r, **({"calls": calls} if p.get("llm") else {})})
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            for c in p["before"]:
                exec(compile(c, "before.py", "exec"), ns)
        with contextlib.redirect_stdout(out):
            exec(compile(p["code"], "solution.py", "exec"), ns)
    except SyntaxError as e:
        return done(error=f"SyntaxError: {e.msg} (line {e.lineno})")
    except ModelError as e:
        return done(model=str(e))
    except Exception as e:
        return done(error=f"{type(e).__name__}: {e}{__where(e.__traceback__)}")
    return done()

# Runs one call and writes down what each line did: the values after it, and which items of a list
# or keys of a dict it looked at. A step is one line executed; the page replays them.
import ast, sys, types, collections

class __Enough(BaseException):
    pass

def __small(v):
    r = repr(v)
    return r if len(r) <= 60 else r[:57] + "..."

def __shown(v):
    if isinstance(v, dict) and len(v) <= 12:
        return {"t": "map", "v": [[__small(k), __small(x)] for k, x in v.items()]}
    if isinstance(v, (set, frozenset)) and len(v) <= 16:
        try:
            return {"t": "set", "v": [__small(x) for x in sorted(v)]}
        except TypeError:
            return {"t": "set", "v": [__small(x) for x in v]}
    if isinstance(v, (list, tuple, collections.deque)) and len(v) <= 16 and all(len(repr(x)) <= 12 for x in v):
        return {"t": "row", "v": [__small(x) for x in v]}
    if isinstance(v, str) and 1 < len(v) <= 16:
        return {"t": "text", "v": list(v)}
    return __small(v)

__PLAIN = (ast.Name, ast.Constant, ast.BinOp, ast.UnaryOp, ast.Subscript, ast.Slice, ast.Tuple, ast.operator, ast.unaryop, ast.expr_context)

def __looks(tree):
    """line -> [(name, its index, ready to evaluate)]; only indexes with no calls, so looking never changes anything."""
    found = collections.defaultdict(list)
    for n in ast.walk(tree):
        if isinstance(n, ast.Subscript) and isinstance(n.value, ast.Name) and all(isinstance(x, __PLAIN) for x in ast.walk(n.slice)):
            found[n.lineno].append((n.value.id, compile(ast.fix_missing_locations(ast.Expression(ast.Subscript(ast.Name("__at", ast.Load()), n.slice, ast.Load()) )), "look", "eval")))
    return found

class __At:
    def __getitem__(self, k):
        return k

def __touch(looks, line, g, l):
    hit = {}
    for name, idx in looks.get(line, []):
        v = l.get(name, g.get(name))
        try:
            k = eval(idx, g, {**l, "__at": __At()})
            if isinstance(v, dict):
                at = [list(v).index(k)] if k in v else []
            elif isinstance(k, slice):
                at = list(range(*k.indices(len(v))))
            else:
                at = [k + len(v) if k < 0 else k] if -len(v) <= k < len(v) else []
        except Exception:
            continue
        hit[name] = sorted(set(hit.get(name, []) + at))
    return {k: v for k, v in hit.items() if v}

def __trace(payload_json):
    p = json.loads(payload_json)
    most = p.get("most", 400)
    ns = {"__name__": "solution"}
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            tree = ast.parse(p["code"])
            exec(compile(p["code"], "solution.py", "exec"), ns)
        except SyntaxError as e:
            return json.dumps({"error": f"SyntaxError: {e.msg} (line {e.lineno})", "steps": []})
        except Exception as e:
            return json.dumps({"error": f"{type(e).__name__}: {e}{__where(e.__traceback__)}", "steps": []})
    f = ns.get(p["fn"])
    if not callable(f):
        return json.dumps({"error": f"Define a function named {p['fn']}", "steps": []})
    looks = __looks(tree)
    loops = {n.lineno: (n.body[0].lineno, n.body[-1].end_lineno) for n in ast.walk(tree) if isinstance(n, (ast.For, ast.While))}
    frames_of = {int(k): compile(v, "frame", "eval") for k, v in (p.get("frames") or {}).items()}
    ends_of = {int(k): compile(v, "frame", "eval") for k, v in (p.get("ends") or {}).items()}
    steps, open_, depth = [], {}, {}

    def close(fr, to=None):
        k = open_.pop(id(fr), None)
        if k is None:
            return
        st = steps[k]
        l = dict(fr.f_locals)
        st["vars"] = [[n, __shown(v)] for n, v in l.items() if not n.startswith(("__", ".")) and not isinstance(v, (types.FunctionType, types.ModuleType, type))]
        if st["line"] in loops and not (to is not None and loops[st["line"]][0] <= to <= loops[st["line"]][1]):
            st["end"] = True
        box = (ends_of if st.get("end") else frames_of).get(st["line"]) or frames_of.get(st["line"])
        if box:
            try:
                st["box"] = list(eval(box, ns, l))
            except Exception:
                pass

    def watch(fr, ev, arg):
        if fr.f_code.co_filename != "solution.py" or fr.f_code.co_name.startswith("<"):
            return None
        if ev == "call":
            depth[id(fr)] = len(depth)
            return watch
        if ev == "line":
            close(fr, fr.f_lineno)
            if len(steps) >= most:
                raise __Enough()
            st = {"line": fr.f_lineno, "vars": []}
            hit = __touch(looks, fr.f_lineno, ns, dict(fr.f_locals))
            if hit:
                st["hit"] = hit
            if depth[id(fr)]:
                st["deep"] = depth[id(fr)]
            open_[id(fr)] = len(steps)
            steps.append(st)
        elif ev == "exception" and id(fr) in open_ and not issubclass(arg[0], (StopIteration, GeneratorExit, __Enough)):
            steps[open_[id(fr)]]["error"] = f"{arg[0].__name__}: {arg[1]}"
        elif ev == "return":
            k = open_.get(id(fr))
            close(fr)
            if k is not None and not steps[k].get("error"):
                steps[k]["gives"] = __small(arg)
            depth.pop(id(fr), None)
        return watch

    more, err = False, None
    with contextlib.redirect_stdout(io.StringIO()):
        args = copy.deepcopy(p["args"])
        sys.settrace(watch)
        try:
            f(*args)
        except __Enough:
            more = True
        except Exception as e:
            err = f"{type(e).__name__}: {e}{__where(e.__traceback__)}"
        finally:
            sys.settrace(None)
    return json.dumps({"steps": steps, "more": more, "error": err})
`;

// The harness is defined once per Python: compiling it on every run cost more than most runs.
const loaded = new WeakSet();
const ready = (pyodide) => { if (!loaded.has(pyodide)) { pyodide.runPython(HARNESS); loaded.add(pyodide); } };

/** payload: { code, fn, tests: [{ args, expected }], compare } → { results } | { error } */
export async function runTests(pyodide, payload) {
  ready(pyodide);
  pyodide.globals.set("__payload", JSON.stringify(payload));
  return JSON.parse(pyodide.runPython("__run(__payload)"));
}

/** payload: { code, fn, compare, perf: { gen, sha, limitMs } } → { ok, ms, right, fast, digest, error, limit, scale } */
export async function runPerf(pyodide, payload) {
  ready(pyodide);
  pyodide.globals.set("__payload", JSON.stringify(payload));
  return JSON.parse(pyodide.runPython("__perf(__payload)"));
}

/** payload: { before: [code, …], code } → { stdout, error }. With `send(messages, max)`, which answers as
 *  public/py/llm.mjs does, the code also has chat(), and the result brings its `calls` and, when the
 *  provider refused, why (`model`). */
export async function runCells(pyodide, payload, send) {
  ready(pyodide);
  if (send) { payload = { ...payload, llm: true }; pyodide.globals.set("__send", (sent, max) => JSON.stringify(send(JSON.parse(sent), max))); }
  pyodide.globals.set("__payload", JSON.stringify(payload));
  return JSON.parse(pyodide.runPython("__cells(__payload)"));
}

/** payload: { code, fn, args, most?, frames?, ends? } → { steps: [{ line, vars, hit?, box?, end?, gives?, error?, deep? }], more, error } */
export async function runTrace(pyodide, payload) {
  ready(pyodide);
  pyodide.globals.set("__payload", JSON.stringify(payload));
  return JSON.parse(pyodide.runPython("__trace(__payload)"));
}
