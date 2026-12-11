import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LOCALES, t } from "@/lib/i18n";
import { getConcept, getPractices, getRole, getRoles } from "@/lib/content";
import { Emoji } from "@/components/Visual";
import { RoleLoop, RoleSkills, RoleTarget, type SkillRow, type StageRow } from "@/components/Role";
import { LEVEL_NAME } from "@/lib/roles";

// One role: the job, how ready you are, what postings ask for (with counts), the interview loop with
// a practice per stage, what changes by level, and the real postings and sources behind it all.
type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getRoles().map((r) => ({ locale, id: r.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const r = getRole(id);
  return r ? pageMeta(locale, `/roles/${id}/`, t(r.title, locale), t(r.summary, locale)) : {};
}

const STRENGTH: Record<Locale, Record<string, string>> = {
  en: { official: "Official", guide: "Prep guide", reported: "Candidate-reported", typical: "Typical, no published loop" },
  es: { official: "Oficial", guide: "Guía de preparación", reported: "Según candidatos", typical: "Típico, sin loop publicado" },
};
const AI: Record<Locale, Record<string, string>> = {
  en: { allowed: "AI allowed in some rounds", banned: "No AI unless told", "assisted-round": "An AI-assisted round", unknown: "" },
  es: { allowed: "IA permitida en algunas rondas", banned: "Sin IA salvo que lo indiquen", "assisted-round": "Una ronda con IA", unknown: "" },
};

export default async function RolePage({ params }: P) {
  const { locale, id } = await params;
  const r = getRole(id);
  if (!r) notFound();
  const es = locale === "es";
  const practices = new Map(getPractices().map((p) => [p.id, p]));
  const title = (c: string) => t(getConcept(c)?.title ?? { en: c, es: c }, locale);
  const skills: SkillRow[] = [...r.skills].sort((a, b) => Number(b.weight === "core") - Number(a.weight === "core")).map((s) => ({
    id: s.id, t: t(s.title, locale), core: s.weight === "core", ev: t(s.evidence, locale),
    concepts: s.concepts.filter((c) => getConcept(c)).map((c) => ({ id: c, t: title(c) })),
  }));
  const stages: StageRow[] = r.loop.map((st, i) => ({
    n: i + 1, stage: st.stage, t: t(st.title, locale), fmt: t(st.format, locale), graded: t(st.graded, locale),
    practice: st.practice, route: st.case ? `practice/design/${st.case}/` : practices.get(st.practice)!.route,
    from: st.from, strength: st.strength, strengthLabel: STRENGTH[locale][st.strength],
    practiceT: st.case ? `${t(practices.get(st.practice)!.title, locale)}: ${title(st.case)}` : t(practices.get(st.practice)!.title, locale),
  }));
  const others = Object.fromEntries(getRoles().map((x) => [x.id, t(x.title, locale)]));
  const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  return (
    <main className="page role-page">
      <header className="concept-head">
        <div className="crumbs"><Link className="path-pos" href={`/${locale}/roles/`}>Roles</Link></div>
        <div className="title-row">
          <Emoji name={r.art} size={56} className="head-ill" />
          <h1>{t(r.title, locale)}</h1>
        </div>
      </header>
      <section className="tldr">
        <div className="tldr-label">{es ? "El trabajo" : "The job"}</div>
        <p className="tldr-text">{t(r.summary, locale)}</p>
      </section>

      <RoleTarget id={r.id} title={t(r.title, locale)} otherTitles={others} locale={locale} />

      <section className="role-sec" aria-labelledby="skills">
        <h2 id="skills" className="section-label">{es ? "Qué piden" : "What they ask for"}</h2>
        <RoleSkills skills={skills} locale={locale} />
      </section>

      <section className="role-sec" aria-labelledby="loop">
        <h2 id="loop" className="section-label">{es ? "El loop de entrevistas" : "The interview loop"}</h2>
        <p className="role-lead">{es
          ? "Las etapas en orden, cómo las evalúan y la práctica de levelup que ensaya cada una. Las marcadas «Desde Staff» se suman en niveles altos."
          : "The stages in order, how they are graded and the levelup practice that rehearses each one. Stages marked “From Staff” are added at higher levels."}</p>
        <RoleLoop id={r.id} stages={stages} locale={locale} />
      </section>

      <section className="role-sec" aria-labelledby="levels">
        <h2 id="levels" className="section-label">{es ? "Qué cambia con el nivel" : "What changes with the level"}</h2>
        <div className="module-group role-levels">
          {(["senior", "staff", "principal"] as const).map((l) => (
            <div key={l} className="module-row"><strong>{LEVEL_NAME[locale][l]}</strong><p>{t(r.levels[l], locale)}</p></div>
          ))}
        </div>
      </section>

      <section className="deeper" aria-label={es ? "Evidencia" : "Evidence"}>
        <div className="fold-group">
          <details className="fold">
            <summary>{es ? "Avisos reales" : "Real postings"} <small>{r.examples.length}</small></summary>
            <ul className="role-examples">
              {r.examples.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer"><strong>{x.company}</strong> · {x.title}</a>
                  <p>{t(x.note, locale)}</p>
                  <small>
                    {x.source === "company" ? (es ? "Página de la empresa" : "Company page") : (es ? "Copia en otro sitio" : "Mirror")} · {es ? "revisado" : "checked"} {fmt(x.checked)}
                    {x.ai && AI[locale][x.ai] ? <> · <b>{AI[locale][x.ai]}</b></> : null}
                  </small>
                </li>
              ))}
            </ul>
          </details>
          <details className="fold">
            <summary>{es ? "Fuentes" : "Sources"} <small>{r.sources.length}</small></summary>
            <ul className="sources">
              {r.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> <small>· {fmt(s.checked)}</small></li>)}
            </ul>
          </details>
        </div>
      </section>
    </main>
  );
}
