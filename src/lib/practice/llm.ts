"use client";
// The reader's own model for the cells that talk to one: which provider, which model and their API
// key. The key lives in this page's memory and nowhere else: never in localStorage, sessionStorage,
// the sync or a backup (OWASP: no credentials in browser storage). Reloading forgets it; the browser's
// password manager can keep it. It goes only from the Python worker to the provider (public/py/llm.mjs).
import { useSyncExternalStore } from "react";
import type { I18n } from "@/lib/types";
import { killPython } from "./python";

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

let now: Model | null = null;
let spent = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
const listen = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export function connectModel(m: Model) { now = m; tell(); }
/** Forgets the key, in the Python worker too. */
export function forgetModel() { now = null; killPython(); tell(); }
export const useModel = () => useSyncExternalStore(listen, () => now, () => null);
/** Tokens sent and received since the page opened. */
export const useSpent = () => useSyncExternalStore(listen, () => spent, () => 0);
export const addSpent = (n: number) => { if (n) { spent += n; tell(); } };
