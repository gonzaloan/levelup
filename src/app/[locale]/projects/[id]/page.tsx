import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LOCALES, t } from "@/lib/i18n";
import { getConcept, getPath, getProject, getProjects, getRole } from "@/lib/content";
import { Emoji } from "@/components/Visual";
import { ProjectChecklist, type MilestoneView } from "@/components/Project";

// A phase project: build something real with what the phase taught. The milestones are the page's
// action (a checklist); the rest is folded, like a concept page.
type P = { params: Promise<{ locale: Locale; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => getProjects().map((p) => ({ locale, id: p.id })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const p = getProject(id);
  return p ? pageMeta(locale, `/projects/${id}/`, t(p.title, locale), t(p.pitch, locale)) : {};
}

export default async function ProjectPage({ params }: P) {
  const { locale, id } = await params;
  const p = getProject(id);
  if (!p) notFound();
  const es = locale === "es";
  const phases = getPath();
  const phaseNo = phases.findIndex((ph) => ph.id === p.phase) + 1;
  const role = p.role ? getRole(p.role) : undefined;
  const milestones: MilestoneView[] = p.milestones.map((m) => ({
    title: t(m.title, locale), done: t(m.done, locale),
    concepts: m.concepts.map((c) => ({ id: c, t: t(getConcept(c)!.title, locale) })),
  }));
  return (
    <main className="page project-page">
      <header className="concept-head">
        <div className="crumbs">
          {role
            ? <Link className="path-pos" href={`/${locale}/roles/${role.id}/`}>{es ? `Proyecto · ${t(role.title, locale)}` : `Project · ${t(role.title, locale)}`}</Link>
            : <Link className="path-pos" href={`/${locale}/path/#${p.phase}`}>{es ? `Proyecto · Fase ${phaseNo}` : `Project · Phase ${phaseNo}`}</Link>}
        </div>
        <div className="title-row">
          <Emoji name={p.art} size={56} className="head-ill" />
          <h1>{t(p.title, locale)}</h1>
        </div>
      </header>
      <section className="tldr">
        <div className="tldr-label">{es ? "Qué vas a construir" : "What you'll build"}</div>
        <p className="tldr-text">{t(p.pitch, locale)}</p>
        <p className="analogy"><span>{es ? "Por qué importa" : "Why it matters"}:</span> {t(p.why, locale)}</p>
      </section>

      <ProjectChecklist id={p.id} locale={locale} milestones={milestones} />

      <section className="deeper" aria-label={es ? "Más" : "More"}>
        <div className="fold-group">
        <details className="fold">
          <summary>{es ? "Qué entregas" : "What you hand in"} <small>{p.deliverables.length}</small></summary>
          <ul className="pitfalls">{p.deliverables.map((x, i) => <li key={i}>{t(x, locale)}</li>)}</ul>
        </details>
        <details className="fold">
          <summary>{es ? "Cómo contarlo en una entrevista" : "How to tell it in an interview"}</summary>
          <p>{t(p.story, locale)}</p>
        </details>
        <details className="fold">
          <summary>{es ? "Si quieres ir más allá" : "If you want to go further"} <small>{p.stretch.length}</small></summary>
          <ul className="pitfalls">{p.stretch.map((x, i) => <li key={i}>{t(x, locale)}</li>)}</ul>
        </details>
        </div>
      </section>
    </main>
  );
}
