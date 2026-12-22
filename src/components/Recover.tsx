"use client";
// What the reader sees when a page breaks. Two causes, two answers: a tab opened before a deploy asks
// for a file that no longer exists (reload once, by itself), or something on this device breaks the
// page (try again, or save a backup and start clean). Nothing is reported anywhere.
import { useEffect } from "react";
import type { Locale } from "@/lib/types";
import { eraseLocal, makeBackup } from "@/lib/backup";
import { downloadJson } from "@/lib/download";
import { dayKey } from "@/lib/practice/store";
import { Icon } from "./Icon";

const T = {
  en: { eyebrow: "Something broke", title: "This page couldn't load.", sub: "Your progress is still saved on this device. Try again; if it keeps failing, download a backup and start clean.", retry: "Try again", home: "Go home", more: "It keeps failing", backup: "Download backup", erase: "Erase this device's data", sure: "Erase the progress, drafts and plan saved on this device? Download a backup first: this can't be undone." },
  es: { eyebrow: "Algo falló", title: "No se pudo cargar esta página.", sub: "Tu progreso sigue guardado en este dispositivo. Inténtalo de nuevo; si sigue fallando, descarga un respaldo y empieza de cero.", retry: "Intentar de nuevo", home: "Ir al inicio", more: "Sigue fallando", backup: "Descargar respaldo", erase: "Borrar los datos de este dispositivo", sure: "¿Borrar el progreso, los borradores y el plan guardados en este dispositivo? Descarga un respaldo antes: no se puede deshacer." },
};

const RELOADED = "fg.reloaded";
const isStale = (e: unknown) => { const x = e as { name?: string; message?: string } | null; return x?.name === "ChunkLoadError" || /Loading (CSS )?chunk|dynamically imported module/i.test(x?.message ?? ""); };

/** Reloads for a missing file, at most once a minute so a real outage can't loop. Returns whether it did. */
function reloadOnce(e: unknown): boolean {
  if (!isStale(e) || !navigator.onLine) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED) ?? 0) < 60_000) return false;
    sessionStorage.setItem(RELOADED, String(Date.now()));
  } catch { return false; } // without storage there is no way to stop a loop
  location.reload();
  return true;
}

/** When React has to redraw the whole document (an error, a failed hydration), <html> goes back to
 *  what the server wrote: dark, Spanish. This puts back what the root layout's boot script had set. */
function restoreLook() {
  const d = document.documentElement;
  let theme: string | null = null;
  try { theme = localStorage.getItem("fg.theme"); } catch { /* storage blocked: follow the system */ }
  if (theme !== "light" && theme !== "dark") theme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  if (d.dataset.theme !== theme) d.dataset.theme = theme;
  const lang = location.pathname.split("/")[1];
  if ((lang === "en" || lang === "es") && d.lang !== lang) d.lang = lang;
}

/** In the layout: a lazy file that fails outside of rendering (an index, a lab) never reaches the
 *  error page, so it is caught here. */
export function StaleTabAgent() {
  useEffect(() => {
    restoreLook();
    const f = (e: PromiseRejectionEvent) => { reloadOnce(e.reason); };
    window.addEventListener("unhandledrejection", f);
    return () => window.removeEventListener("unhandledrejection", f);
  }, []);
  return null;
}

export function ErrorView({ error, reset, locale }: { error: unknown; reset: () => void; locale: Locale }) {
  const t = T[locale];
  useEffect(() => { restoreLook(); reloadOnce(error); }, [error]);
  return (
    <main className="page error-page" role="alert">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.title}</h1>
      <p className="page-sub">{t.sub}</p>
      <div className="error-acts">
        <button type="button" className="btn btn-primary" onClick={reset}><Icon name="cycle" size={16} /> {t.retry}</button>
        {/* A full load, not a client navigation: the app's own state may be what broke. */}
        <a className="btn" href={`/${locale}/`}>{t.home}</a>
      </div>
      <details className="fold-mini"><summary>{t.more}</summary>
        <div className="error-acts">
          <button type="button" className="btn" onClick={() => downloadJson(`levelup-${dayKey(new Date())}.json`, makeBackup())}>{t.backup}</button>
          <button type="button" className="btn btn-danger" onClick={() => { if (confirm(t.sure)) { eraseLocal(); location.assign(`/${locale}/`); } }}>{t.erase}</button>
        </div>
      </details>
    </main>
  );
}
