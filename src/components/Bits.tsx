import Link from "next/link";
import type { Concept, Level, Locale } from "@/lib/types";
import { m, t } from "@/lib/i18n";
import { getDomain, stationOf } from "@/lib/content";
import { MasteredDot } from "./Mastered";
import { Bullet, Station } from "./Station";
import { Icon } from "./Icon";

/** "‹ Parent" above the title: every screen below the four tabs says where it lives and goes back
 *  in one tap (the tab bar only marks the section). */
export function Back({ href, children }: { href: string; children: React.ReactNode }) {
  return <p className="crumbs-line"><Link href={href}><Icon name="left" size={16} /> {children}</Link></p>;
}

export function LevelBadge({ level, locale }: { level: Level; locale: Locale }) {
  return <span className={`lvl lvl-${level}`}>{m(`level_${level}`, locale)}</span>;
}

/** A topic by name: its line's plate, then the name. */
export function DomainChip({ id, locale, link = true }: { id: string; locale: Locale; link?: boolean }) {
  const d = getDomain(id);
  if (!d) return null;
  const body = <><Bullet line={id} />{t(d.title, locale)}</>;
  return link ? <Link href={`/${locale}/d/${id}/`} className="chip" data-line={id}>{body}</Link> : <span className="chip" data-line={id}>{body}</span>;
}

/** A concept as a stop on its topic's line: number, title, one-liner, level. */
export function ConceptCard({ c, locale }: { c: Concept; locale: Locale }) {
  return (
    <Link href={`/${locale}/c/${c.id}/`} className="concept-card" data-line={c.domain}>
      <Station {...stationOf(c.id)} />
      <div className="cc-top">
        <span className="cc-title">{t(c.title, locale)}</span>
        <MasteredDot id={c.id} />
      </div>
      <p className="cc-tldr">{t(c.tldr, locale)}</p>
      <div className="cc-foot">
        <LevelBadge level={c.level} locale={locale} />
        {c.diagram && <span className="cc-has"><Icon name="network" size={14} /> {m("diagram", locale)}</span>}
        {c.code && <span className="cc-has"><Icon name="code" size={14} /> {m("code", locale)}</span>}
      </div>
    </Link>
  );
}
