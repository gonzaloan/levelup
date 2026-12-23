import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { getRoles, linesOfRole } from "@/lib/content";
import { Bullet } from "@/components/Station";
import { Icon } from "@/components/Icon";
import { RoleBadge } from "@/components/Role";
import { Back } from "@/components/Bits";

// Roles: pick the job you are preparing for. Each page says what it asks for, how its loop runs
// and how ready you are (docs/specs/roles.md). Reached from Perfil, search and the Library.
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/roles/", "Roles", "Qué piden los roles de IA, Staff y Principal, cómo son sus entrevistas y cuánto te falta, desde avisos reales con fecha.")
    : pageMeta(locale, "/roles/", "Roles", "What AI, Staff and Principal roles ask for, how their interviews run and how far you are, from dated real postings.");
}

export default async function Roles({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  const roles = getRoles();
  const postings = roles.reduce((n, r) => n + r.examples.length, 0);
  return (
    <main className="page roles-page">
      <Back href={`/${locale}/me/`}>{locale === "es" ? "Perfil" : "Profile"}</Back>
      <header className="page-head plain">
        <div>
          <h1>Roles</h1>
          <p className="page-sub">{es
            ? "Elige el trabajo que buscas. Cada rol dice qué piden los avisos reales, cómo es su loop de entrevistas y cuánto te falta."
            : "Pick the job you are after. Each role says what real postings ask for, how its interview loop runs and how far you are."}</p>
        </div>
      </header>
      <div className="hub">
        {roles.map((r) => (
          <Link key={r.id} className="pc role-card" href={`/${locale}/roles/${r.id}/`}>
            <div className="pc-text">
              <h2>{t(r.title, locale)}</h2>
              <p>{t(r.summary, locale)}</p>
              <span className="ask-lines" aria-hidden="true">{linesOfRole(r).map((l) => <Bullet key={l} line={l} />)}</span>
              <RoleBadge id={r.id} locale={locale} />
            </div>
            <Icon name="right" size={18} />
          </Link>
        ))}
      </div>
      <p className="roles-note">{es
        ? `Basado en avisos y procesos de entrevista revisados en diciembre de 2026 (${postings} avisos citados, con fecha). Cada dato dice si viene de la empresa, de una guía de preparación o de candidatos.`
        : `Based on postings and interview processes checked in December 2026 (${postings} postings cited, with dates). Every fact says whether it comes from the company, a prep guide or candidates.`}</p>
    </main>
  );
}
