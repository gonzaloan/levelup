"use client";
// The levels of a "coding that grows" problem, beside its runner: unlocked levels show what they
// add (rendered on the server and passed in), locked ones only their title, as in a leveled OA.
import { useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/types";
import { LEVELS_EVENT, loadLevel } from "@/lib/practice/levels";
import { Icon } from "../Icon";

export function LevelSteps({ id, locale, steps }: { id: string; locale: Locale; steps: { title: string; body: ReactNode }[] }) {
  const es = locale === "es";
  const [unlocked, setUnlocked] = useState(1);
  useEffect(() => {
    const sync = () => setUnlocked(Math.min(steps.length, loadLevel(id)));
    sync();
    window.addEventListener(LEVELS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(LEVELS_EVENT, sync); window.removeEventListener("storage", sync); };
  }, [id, steps.length]);
  return (
    <ol className="level-steps">
      {steps.map((s, i) => {
        const k = i + 1;
        const open = k <= unlocked;
        return (
          <li key={k} className={`ls ${open ? "open" : "locked"} ${k === unlocked ? "now" : ""}`} aria-current={k === unlocked ? "step" : undefined}>
            <div className="ls-head">
              <span className="ls-n">{k}</span>
              <strong>{s.title}</strong>
              {!open && <span className="ls-lock"><Icon name="lock" size={14} /> {es ? `Supera el nivel ${k - 1}` : `Pass level ${k - 1}`}</span>}
            </div>
            {open && <div className="ls-body">{s.body}</div>}
          </li>
        );
      })}
    </ol>
  );
}
