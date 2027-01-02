// The one call that carries the reader's API key (public/py/llm.mjs) and how the key is kept.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain module shared with the worker
import { answer, request, talk } from "../public/py/llm.mjs";
import { parseModel, PROVIDERS, type Provider } from "../src/lib/practice/llm";

const conf = (provider: Provider) => ({ provider, model: PROVIDERS[provider].model, key: "k-123" });
const said = [{ role: "system", content: "Be brief" }, { role: "user", content: "hi" }];

describe("request", () => {
  it("goes over https to the provider it names, with the key in a header and never in the address or the body", () => {
    const hosts = { gemini: "generativelanguage.googleapis.com", openrouter: "openrouter.ai", openai: "api.openai.com", anthropic: "api.anthropic.com" };
    for (const p of Object.keys(PROVIDERS) as Provider[]) {
      const q = request(conf(p), said, 20), url = new URL(q.url);
      expect([url.protocol, url.host, url.search]).toEqual(["https:", hosts[p], ""]);
      expect(JSON.stringify(q.headers)).toContain("k-123");
      expect(JSON.stringify(q.body)).not.toContain("k-123");
    }
  });
  it("speaks each dialect", () => {
    expect(request(conf("anthropic"), said, 20).body).toEqual({ model: "claude-haiku-5-5", max_tokens: 20, system: "Be brief", messages: [said[1]] });
    expect(request(conf("openai"), said, 20).body).toMatchObject({ max_completion_tokens: 20, messages: said });
    expect(request(conf("openrouter"), said, 20).body).toEqual({ model: "openrouter/free", max_tokens: 20, messages: said });
    expect(() => request({ provider: "toString", model: "x", key: "k" }, said, 1)).toThrow("Unknown provider");
  });
});

describe("answer", () => {
  it("reads both shapes the same way", () => {
    expect(answer("anthropic", 200, { content: [{ type: "text", text: "Hi" }], usage: { input_tokens: 9, output_tokens: 2 }, stop_reason: "max_tokens" })).toEqual({ text: "Hi", in: 9, out: 2, stop: "length" });
    expect(answer("gemini", 200, { choices: [{ message: { content: "Hi" }, finish_reason: "stop" }], usage: { prompt_tokens: 9, completion_tokens: 2 } })).toEqual({ text: "Hi", in: 9, out: 2, stop: "stop" });
    expect(answer("gemini", 200, { choices: [{ message: {}, finish_reason: "length" }] })).toEqual({ text: "", in: 0, out: 0, stop: "length" });
  });
  it("turns each refusal into one the page can explain", () => {
    const e = (p: string, status: number, error: unknown) => answer(p, status, { error }).error;
    expect(e("openai", 401, { message: "Incorrect API key provided" })).toBe("key");
    expect(answer("gemini", 400, [{ error: { message: "Please pass a valid API key" } }]).error).toBe("key"); // Gemini answers 400, in a list
    expect(e("openai", 429, { type: "insufficient_quota", message: "You exceeded your current quota" })).toBe("credit");
    expect(e("anthropic", 400, { message: "Your credit balance is too low" })).toBe("credit");
    expect(e("openrouter", 429, { message: "Rate limit exceeded" })).toBe("busy");
    expect(e("anthropic", 404, { type: "not_found_error", message: "model: nope" })).toBe("model");
    expect(e("anthropic", 529, { type: "overloaded_error", message: "Overloaded" })).toBe("down");
    expect(answer("openai", 502, null).error).toBe("down");
  });
});

describe("talk", () => {
  it("tries again without the thinking setting when the model doesn't take it, and only then", () => {
    const sent: unknown[] = [];
    const send = ({ body }: { body: Record<string, unknown> }) => { sent.push({ ...body }); return body.reasoning_effort ? { status: 400, json: { error: { message: "reasoning_effort is not supported" } } } : { status: 200, json: { choices: [{ message: { content: "ok" }, finish_reason: "stop" }] } }; };
    expect(talk(conf("gemini"), said, 20, send).text).toBe("ok");
    expect(sent).toHaveLength(2);
    sent.length = 0;
    expect(talk(conf("openrouter"), said, 20, send).text).toBe("ok");
    expect(sent).toHaveLength(1);
  });
  it("says so when there is no network", () => {
    expect(talk(conf("openai"), said, 20, () => { throw new Error("offline"); })).toEqual({ error: "net", detail: "" });
  });
});

describe("the saved key", () => {
  it("drops anything that isn't a whole model", () => {
    expect(parseModel(JSON.stringify(conf("openai")))).toEqual(conf("openai"));
    for (const bad of [null, "", "{", "[]", "1", JSON.stringify({ ...conf("openai"), provider: "evil.example" }), JSON.stringify({ ...conf("openai"), provider: "toString" }), JSON.stringify({ ...conf("openai"), key: "" }), JSON.stringify({ ...conf("openai"), key: 1 })]) expect(parseModel(bad)).toBeNull();
  });
});
