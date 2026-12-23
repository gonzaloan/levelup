// The one "go" on a screen (docs/specs/look.md): a plate with the yellow arrow, a title and an
// optional line under it. Inicio, Aprender, the review, the Gym and a concept's end use it;
// in-page actions use a plain button instead.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

type Common = { title: ReactNode; sub?: ReactNode; icon?: string; className?: string };

function Body({ title, sub, icon = "right" }: Common) {
  return (
    <>
      <span className="go-disc" aria-hidden="true"><Icon name={icon} size={22} /></span>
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
