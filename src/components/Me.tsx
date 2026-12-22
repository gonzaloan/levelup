"use client";
// Tú: your progress in one place (level, streak, activity), your interview date, and the backup
// tools. Everything here is read from this browser (and synced, if signed in).
import { useEffect, useMemo, useRef, useState } from "react";
import { eraseLocal, makeBackup, restoreBackup } from "@/lib/backup";
import { downloadJson } from "@/lib/download";
import { deleteSynced, isLoggedIn } from "@/lib/sync";
import Link from "next/link";
import type { Locale } from "@/lib/types";
import { dayKey, levelOf, streakOf, totalXp } from "@/lib/practice/store";
import { useStudyState } from "./practice/usePractice";
import { Heatmap } from "./practice/Hub";
import { Icon } from "./Icon";

const DONE = "fg.restored"; // session only: says "restored" after the reload

const T = {
  en: { level: "Level", xp: "XP", next: (n: number, l: string) => `${n.toLocaleString()} XP to ${l}`, streak: "Streak", forgive: "One missed day a week is forgiven.",
    read: "Concepts", readSub: "studied on your path", activity: "Activity", start: "Finish your first mission on Home to start earning XP and a streak.", plan: "Your interview", planSet: (d: string) => `Interview on ${d}: see today's plan`, planNone: "Set your interview date: get a day-by-day plan",
    backupT: "Backup and reset", exportB: "Download backup", importB: "Restore backup", backupSub: "Progress, code, drafts, stories and plan in one file.", restored: "Backup restored.", badFile: "That file isn't a levelup backup. Nothing changed.", reset: "Erase everything", resetQ: "Erase your progress, code, drafts, stories and plan from this device? This can't be undone.", resetCloud: "Erase your progress, code, drafts, stories and plan from this device, and your synced copy? This can't be undone.", cloudFail: "The synced copy could not be erased, so nothing was. Check your connection and try again." },
  es: { level: "Nivel", xp: "XP", next: (n: number, l: string) => `${n.toLocaleString()} XP para ${l}`, streak: "Racha", forgive: "Se perdona un día sin estudiar por semana.",
    read: "Conceptos", readSub: "estudiados de tu ruta", activity: "Actividad", start: "Completa tu primera misión en Inicio para empezar a sumar XP y racha.", plan: "Tu entrevista", planSet: (d: string) => `Entrevista el ${d}: mira el plan de hoy`, planNone: "Pon la fecha de tu entrevista y te armo un plan día a día",
    backupT: "Respaldo y reinicio", exportB: "Descargar respaldo", importB: "Restaurar respaldo", backupSub: "Progreso, código, borradores, historias y plan en un archivo.", restored: "Respaldo restaurado.", badFile: "Ese archivo no es un respaldo de levelup. No cambió nada.", reset: "Borrar todo", resetQ: "¿Borrar tu progreso, código, borradores, historias y plan de este dispositivo? No se puede deshacer.", resetCloud: "¿Borrar tu progreso, código, borradores, historias y plan de este dispositivo, y tu copia sincronizada? No se puede deshacer.", cloudFail: "No se pudo borrar la copia sincronizada, así que no se borró nada. Revisa tu conexión e inténtalo de nuevo." },
};

export function MeStats({ locale, total }: { locale: Locale; total: number }) {
  const t = T[locale];
  const [s] = useStudyState();
  const now = useMemo(() => new Date(), []);
  const [planDate, setPlanDate] = useState<string | null>(null);
  useEffect(() => { try { setPlanDate(JSON.parse(localStorage.getItem("fg.plan.v1") ?? "null")?.date || null); } catch { /* ignore */ } }, []);
  if (!s) return <div className="me-card skeleton" aria-busy="true" />;
  const xp = totalXp(s), lvl = levelOf(xp), streak = streakOf(s, now).days;
  const read = new Set([...Object.keys(s.read), ...Object.keys(s.cards).map((k) => k.slice(0, k.indexOf(".")))]).size;
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "long" });
  return (
    <>
      <section className="me-card me-level">
        <span className="hub-label">{t.level} {lvl.index + 1}</span>
        <strong className="me-big">{locale === "es" ? lvl.es : lvl.en}</strong>
        <span className="today-bar" aria-hidden="true"><span style={{ width: `${Math.round(lvl.progress * 100)}%` }} /></span>
        <small>{xp ? `${xp.toLocaleString()} ${t.xp}${lvl.next ? ` · ${t.next(lvl.next.xp - xp, locale === "es" ? lvl.next.es : lvl.next.en)}` : ""}` : t.start}</small>
      </section>
      {/* No zero stats: streak and activity appear with the first XP. */}
      {xp > 0 && <>
      <div className="me-pair">
        <section className="me-card"><span className="hub-label">{t.streak}</span><strong className="me-big me-streak"><Icon name="flame" size={24} /> {streak}</strong><small>{t.forgive}</small></section>
        <section className="me-card"><span className="hub-label">{t.read}</span><strong className="me-big">{read}<small>/{total}</small></strong><small>{t.readSub}</small></section>
      </div>
      <section className="me-card">
        <span className="hub-label">{t.activity}</span>
        <Heatmap state={s} now={now} />
      </section>
      </>}
      <Link className="me-card me-link" href={`/${locale}/plan/`}>
        <span className="hub-label">{t.plan}</span>
        <strong>{planDate ? t.planSet(fmt(planDate)) : t.planNone}</strong>
        <Icon name="right" size={16} />
      </Link>
    </>
  );
}

/** Backup and reset, inside Perfil's settings. */
export function MeBackup({ locale }: { locale: Locale }) {
  const t = T[locale];
  const file = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  // Restoring or erasing touches every screen's state: a full load draws it from scratch.
  const [restored, setRestored] = useState(false);
  useEffect(() => { try { if (sessionStorage.getItem(DONE)) { sessionStorage.removeItem(DONE); setRestored(true); } } catch { /* ignore */ } }, []);
  const restore = async (f: File) => {
    if (!restoreBackup(await f.text().catch(() => ""))) { setNote(t.badFile); return; }
    try { sessionStorage.setItem(DONE, "1"); } catch { /* the note is only a courtesy */ }
    location.reload();
  };
  const erase = async () => {
    const cloud = isLoggedIn();
    if (!confirm(cloud ? t.resetCloud : t.resetQ)) return;
    // The synced copy goes first: with it alive, the next sync would bring everything back.
    if (cloud && !(await deleteSynced())) { setNote(t.cloudFail); return; }
    eraseLocal();
    location.reload();
  };
  return (
    <details className="me-fold" open={restored || undefined}>
      <summary>{t.backupT}</summary>
      <div className="me-backup">
        <button type="button" className="btn" onClick={() => downloadJson(`levelup-${dayKey(new Date())}.json`, makeBackup())}>{t.exportB}</button>
        <button type="button" className="btn" onClick={() => file.current?.click()}>{t.importB}</button>
        <input ref={file} type="file" accept="application/json,.json" aria-label={t.importB} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void restore(f); }} />
        <button type="button" className="link-btn" onClick={() => void erase()}>{t.reset}</button>
      </div>
      <p className="me-note" role="status">{note || (restored ? t.restored : t.backupSub)}</p>
    </details>
  );
}
