"use client";
// The reader's own model for the cells that talk to one: which provider, which model and their API
// key. The key stays in this browser (the tab, or the device if they ask) and goes only from the
// Python worker to the provider (public/py/llm.mjs). Never synced, never in a backup.
import { useSyncExternalStore } from "react";
import type { I18n } from "@/lib/types";
import { isObj, isStr } from "@/lib/storage";

export const LLM_KEY = "fg.llm.v1";
export type Provider = "gemini" | "openrouter" | "openai" | "anthropic";
export interface Model { provider: Provider; model: string; key: string }
/** Why a provider said no (public/py/llm.mjs), plus our own cap of calls per run. */
export type Refusal = "key" | "credit" | "busy" | "model" | "down" | "net" | "other" | "many";

// Names, default models, key pages and terms checked on 2027-01-02. The free ones first.
export const PROVIDERS: Record<Provider, { name: string; model: string; keys: string; free?: boolean; note: I18n }> = {
  gemini: { name: "Gemini", model: "gemini-flash-latest", keys: "https://aistudio.google.com/apikey", free: true, note: { en: "It has a free plan with limits. On that plan, Google can use what you write to improve its products.", es: "Tiene un plan gratis con límites. En ese plan, Google puede usar lo que escribas para mejorar sus productos." } },
  openrouter: { name: "OpenRouter", model: "openrouter/free", keys: "https://openrouter.ai/settings/keys", free: true, note: { en: "It picks a free model for you. About 50 questions a day.", es: "Elige un modelo gratis por ti. Unas 50 preguntas al día." } },
  openai: { name: "OpenAI", model: "gpt-6-luna", keys: "https://platform.openai.com/api-keys", note: { en: "Paid. This whole lesson costs less than one cent.", es: "De pago. Esta lección entera cuesta menos de un centavo de dólar." } },
  anthropic: { name: "Anthropic", model: "claude-haiku-5-5", keys: "https://platform.claude.com/keys/api-keys", note: { en: "Paid, with a first top-up of at least $5. This whole lesson costs less than one cent.", es: "De pago, con una primera carga de al menos 5 dólares. Esta lección entera cuesta menos de un centavo." } },
};

export function parseModel(raw: string | null): Model | null {
  try {
    const m: unknown = JSON.parse(raw ?? "null");
    return isObj(m) && isStr(m.provider) && Object.hasOwn(PROVIDERS, m.provider) && isStr(m.model) && isStr(m.key) && m.model && m.key ? { provider: m.provider as Provider, model: m.model, key: m.key } : null;
  } catch { return null; }
}

let now: Model | null | undefined; // undefined: not read yet
let spent = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
const listen = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

function current(): Model | null {
  if (now === undefined) { now = null; try { now = parseModel(sessionStorage.getItem(LLM_KEY)) ?? parseModel(localStorage.getItem(LLM_KEY)); } catch { /* storage blocked */ } }
  return now;
}
/** Uses this model from now on; `remember` keeps the key on the device after the tab closes. */
export function connectModel(m: Model, remember: boolean) {
  forgetModel();
  now = m;
  try { (remember ? localStorage : sessionStorage).setItem(LLM_KEY, JSON.stringify(m)); } catch { /* storage blocked: it lasts as long as this page */ }
  tell();
}
export function forgetModel() {
  now = null;
  try { sessionStorage.removeItem(LLM_KEY); localStorage.removeItem(LLM_KEY); } catch { /* storage blocked */ }
  tell();
}
export const useModel = () => useSyncExternalStore(listen, current, () => null);
/** Tokens sent and received since the page opened. */
export const useSpent = () => useSyncExternalStore(listen, () => spent, () => 0);
export const addSpent = (n: number) => { if (n) { spent += n; tell(); } };
