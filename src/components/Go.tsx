// The one "go" on a screen (docs/specs/look.md rule 3): a gold, tactile button with a dark disc,
// a title and an optional line under it. Hoy, Ruta, Práctica, the Gym and a concept's end use it;
// in-page actions use a plain button instead.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

type Common = { title: ReactNode; sub?: ReactNode; icon?: string; className?: string };

function Body({ title, sub, icon = "play" }: Common) {
  return (
    <>
      <span className="go-disc" aria-hidden="true"><Icon name={icon} size={16} /></span>
      <span className="go-text"><strong>{title}</strong>{sub && <small>{sub}</small>}</span>
    </>
  );
}

/** A link; `reload` makes it a full page load (to land at the top with fresh counts). */
export function GoLink({ href, reload, ...c }: Common & { href: string; reload?: boolean }) {
  const cls = `btn btn-primary go${c.className ? ` ${c.className}` : ""}`;
  return reload ? <a className={cls} href={href}><Body {...c} /></a> : <Link className={cls} href={href}><Body {...c} /></Link>;
}

export function GoButton({ onClick, ...c }: Common & { onClick: () => void }) {
  return <button type="button" className={`btn btn-primary go${c.className ? ` ${c.className}` : ""}`} onClick={onClick}><Body {...c} /></button>;
}
