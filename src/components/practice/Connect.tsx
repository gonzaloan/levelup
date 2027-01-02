"use client";
// Connect your own model, for the cells that talk to one (src/lib/practice/llm.ts). Optional: without
// it every cell shows an example answer, and says so.
import { useId, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { connectModel, forgetModel, PROVIDERS, useModel, useSpent, type Provider, type Refusal } from "@/lib/practice/llm";
import { tryModel } from "@/lib/practice/python";
import { Mark } from "../labs/ui";
import s from "./trace.module.css";

/** Why there was no answer, and what to do about it. */
export const REFUSED: Record<Locale, Record<Refusal, (name: string) => string>> = {
  en: {
    key: (n) => `${n} doesn't accept that key. Copy it again, in full.`, credit: (n) => `Your ${n} account has no credit left.`, busy: (n) => `${n} asks you to wait: you reached its limit for now. Try again in a minute.`,
    model: (n) => `${n} doesn't have that model for your account. Connect again with another one.`, down: (n) => `${n} is having problems right now. Try again in a while.`, net: (n) => `Couldn't reach ${n}. Check your connection.`,
    other: (n) => `${n} refused the call. Open "See what went out" to read why.`, many: () => "That's 12 calls in one run. We stop there so a loop doesn't spend your credit.",
  },
  es: {
    key: (n) => `${n} no acepta esa key. Cópiala de nuevo, completa.`, credit: (n) => `Tu cuenta de ${n} no tiene saldo.`, busy: (n) => `${n} pide que esperes: llegaste a su límite por ahora. Prueba de nuevo en un minuto.`,
    model: (n) => `${n} no tiene ese modelo para tu cuenta. Conéctate de nuevo con otro.`, down: (n) => `${n} tiene problemas en este momento. Prueba en un rato.`, net: (n) => `No se pudo llegar a ${n}. Revisa tu conexión.`,
    other: (n) => `${n} rechazó la llamada. Abre "Ver lo que se envió" para leer por qué.`, many: () => "Van 12 llamadas en una corrida. Paramos ahí para que un ciclo no se gaste tu saldo.",
  },
};

const T = {
  en: { title: "Talk to a real model", off: "For now you'll see example answers. Connect your own API key and a real model answers each time you run.", open: "Connect a model", who: "Which one?", free: "free", get: (n: string) => `Get a key from ${n}`, paste: "Paste your API key", other: "Use another model", model: "Model name",
    forget: "We don't save it: reloading or closing this page forgets it. Your password manager can keep it for you.", tip: "Make a key just for this, with a spending limit, and delete it when you finish.", go: "Connect", trying: "Trying it…", safe: (n: string) => `Your key goes straight from this browser to ${n}. levelup never receives it.`, care: "Don't write private data, or your customers'.", more: "Privacy", cancel: "Not now", on: (m: string, n: string) => `Connected to ${m}, from ${n}`, spent: (n: string) => `${n} tokens since you opened this page.`, out: "Disconnect" },
  es: { title: "Habla con un modelo de verdad", off: "Por ahora verás respuestas de ejemplo. Conecta tu propia API key y te responde un modelo real cada vez que corras.", open: "Conectar un modelo", who: "¿Con cuál?", free: "gratis", get: (n: string) => `Conseguir una key de ${n}`, paste: "Pega tu API key", other: "Usar otro modelo", model: "Nombre del modelo",
    forget: "No la guardamos: se olvida al recargar o cerrar esta página. Tu gestor de contraseñas puede guardarla por ti.", tip: "Crea una key solo para esto, con un límite de gasto, y bórrala cuando termines.", go: "Conectar", trying: "Probándola…", safe: (n: string) => `Tu key va directo de este navegador a ${n}. levelup nunca la recibe.`, care: "No escribas datos privados ni de tus clientes.", more: "Privacidad", cancel: "Ahora no", on: (m: string, n: string) => `Conectado a ${m}, de ${n}`, spent: (n: string) => `${n} tokens desde que abriste esta página.`, out: "Desconectar" },
};

export function Connect({ locale }: { locale: Locale }) {
  const t = T[locale], id = useId(), model = useModel(), spent = useSpent();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<Provider>("gemini");
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [no, setNo] = useState("");
  const p = PROVIDERS[who];
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = { provider: who, model: name.trim() || p.model, key: key.trim() };
    if (!m.key || busy) return;
    if (!/^[!-~]+$/.test(m.key)) { setNo(REFUSED[locale].key(p.name)); return; } // a header takes nothing else
    setBusy(true); setNo("");
    const r = await tryModel(m);
    setBusy(false);
    if (r.error) { setNo(r.error === "other" && r.detail ? `${p.name}: ${r.detail}` : REFUSED[locale][r.error](p.name)); return; }
    connectModel(m); setKey(""); setOpen(false);
  };
  return (
    <section id="model" className={`${s.box} ${s.model}`} aria-label={t.title}>
      {model ? (
        <>
          <p className={s.ask}><Mark ok />{t.on(model.model, PROVIDERS[model.provider].name)}</p>
          {spent > 0 && <p className={s.small}>{t.spent(spent.toLocaleString(locale))}</p>}
          <div className={s.acts}><button type="button" className="btn" onClick={forgetModel}>{t.out}</button></div>
        </>
      ) : (
        <>
          <p className={s.ask}>{t.title}</p>
          <p className={s.say}>{t.off}</p>
          {!open ? <div className={s.acts}><button type="button" className="btn" onClick={() => setOpen(true)}>{t.open}</button></div> : (
            <form onSubmit={(e) => void go(e)} className={s.form}>
              <p id={`${id}w`} className={s.ask}>{t.who}</p>
              <div className={s.acts} role="group" aria-labelledby={`${id}w`}>
                {(Object.keys(PROVIDERS) as Provider[]).map((k) => <button key={k} type="button" className="btn" aria-pressed={k === who} onClick={() => { setWho(k); setName(""); setNo(""); }}>{PROVIDERS[k].name}{PROVIDERS[k].free && <small>{t.free}</small>}</button>)}
              </div>
              <p className={s.small}>{p.note[locale]}</p>
              <p><a href={p.keys} target="_blank" rel="noopener noreferrer">{t.get(p.name)}</a></p>
              <p className={s.small}>{t.tip}</p>
              <input type="text" name="username" autoComplete="username" value={`levelup · ${p.name}`} readOnly hidden />
              <label>{t.paste}<input type="password" name="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="current-password" autoCapitalize="off" spellCheck={false} required /></label>
              <details><summary>{t.other}</summary><label>{t.model}<input type="text" value={name} placeholder={p.model} onChange={(e) => setName(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label></details>
              {no && <p role="alert" className={s.bad}>{no}</p>}
              <div className={s.acts}><button type="submit" className="btn btn-primary" disabled={busy || !key.trim()}>{busy ? t.trying : t.go}</button><button type="button" className="btn" onClick={() => { setOpen(false); setKey(""); setNo(""); }}>{t.cancel}</button></div>
              <p className={s.small}>{t.safe(p.name)} {t.forget} {t.care} <Link href={`/${locale}/privacy/`}>{t.more}</Link></p>
            </form>
          )}
        </>
      )}
    </section>
  );
}
