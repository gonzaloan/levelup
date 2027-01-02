// One question to a real model, with the reader's own API key, straight from their browser to the
// provider: levelup has no server in between. Runs inside the Python worker, where a request can
// wait for its answer, so the learner's code reads top to bottom with no `await`.
//
// The code in the editor may be someone else's, pasted, and it runs in this same worker. So the key
// comes once, before Python starts, and stays inside `connect`: no code can read it there. What sends
// it is kept here from the start too, because that code can replace XMLHttpRequest's own functions.
// Checked 2027-01-02: all four accept calls from a browser; Anthropic only with its header below.
const { apply } = Reflect, { XMLHttpRequest: Xhr } = globalThis, { open, setRequestHeader, send: dispatch } = Xhr?.prototype ?? {};
const COMPATIBLE = { openai: "https://api.openai.com/v1", gemini: "https://generativelanguage.googleapis.com/v1beta/openai", openrouter: "https://openrouter.ai/api/v1" };

/** conf: { provider, model, key }; messages: [{ role, content }] → what to POST, and where. */
export function request({ provider, model, key }, messages, max) {
  if (provider === "anthropic") {
    const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
    return {
      url: "https://api.anthropic.com/v1/messages",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: { model, max_tokens: max, ...(system && { system }), messages: messages.filter((m) => m.role !== "system") },
    };
  }
  if (!Object.hasOwn(COMPATIBLE, provider)) throw new Error(`Unknown provider: ${provider}`);
  return {
    url: `${COMPATIBLE[provider]}/chat/completions`, headers: { authorization: `Bearer ${key}` },
    // Thinking would spend the few tokens these cells allow before the first word.
    body: { model, messages, ...(provider === "openai" ? { max_completion_tokens: max, reasoning_effort: "none" } : provider === "gemini" ? { max_tokens: max, reasoning_effort: "minimal" } : { max_tokens: max }) },
  };
}

/** The provider's answer in one shape: { text, in, out, stop } or { error, detail }. */
export function answer(provider, status, json) {
  const e = (Array.isArray(json) ? json[0] : json)?.error;
  if (status !== 200 || e) {
    const detail = String(e?.message ?? `HTTP ${status}`).slice(0, 300), code = `${e?.type ?? ""} ${e?.code ?? ""} ${detail}`;
    const error = status === 402 || /insufficient_quota|credit balance|billing/i.test(code) ? "credit" : status === 429 ? "busy" : status === 401 || status === 403 || /api.?key/i.test(code) ? "key" : status === 404 || /model/i.test(code) ? "model" : status >= 500 ? "down" : "other";
    return { error, detail: error === "key" ? "" : detail }; // some providers repeat part of the key
  }
  if (provider === "anthropic") return { text: (json.content ?? []).map((b) => b.text ?? "").join(""), in: json.usage?.input_tokens ?? 0, out: json.usage?.output_tokens ?? 0, stop: json.stop_reason === "max_tokens" ? "length" : "stop" };
  const c = json.choices?.[0];
  return { text: c?.message?.content ?? "", in: json.usage?.prompt_tokens ?? 0, out: json.usage?.completion_tokens ?? 0, stop: c?.finish_reason === "length" ? "length" : "stop" };
}

function post({ url, headers, body }) {
  const x = new Xhr();
  apply(open, x, ["POST", url, false]); // waits: allowed in a worker, and it only blocks the worker
  x.timeout = 45_000;
  apply(setRequestHeader, x, ["content-type", "application/json"]);
  for (const k in headers) apply(setRequestHeader, x, [k, headers[k]]);
  apply(dispatch, x, [JSON.stringify(body)]);
  let json = null;
  try { json = JSON.parse(x.responseText); } catch { /* an error page */ }
  return { status: x.status, json };
}

export function talk(conf, messages, max, send = post) {
  const q = request(conf, messages, max);
  try {
    let r = send(q);
    // A model that doesn't take our thinking setting still answers without it.
    if (r.status === 400 && q.body.reasoning_effort && /reasoning|thinking/i.test(JSON.stringify(r.json))) { delete q.body.reasoning_effort; r = send(q); }
    return answer(conf.provider, r.status, r.json);
  } catch { return { error: "net", detail: "" }; }
}

/** Holds the key. Each run gets its own `ask`, which stops at 12 calls and 1,000 tokens an answer:
 *  a loop gone wrong, or pasted code, must not spend the reader's money. */
export function connect(conf, send = post) {
  return () => {
    let n = 0;
    return (messages, max) => (++n > 12 ? { error: "many" } : talk(conf, messages, max >= 1 && max <= 1000 ? max : 1000, send));
  };
}
