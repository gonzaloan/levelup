import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LOCALES, t } from "@/lib/i18n";
import { Bullet } from "@/components/Station";
import { getConcept, getPath, getProject, getProjects, getRole, linesOfProject } from "@/lib/content";
import { Icon } from "@/components/Icon";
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
      <header className="page-head plain">
        <div>
          <p className="crumbs crumbs-line">
            {role
              ? <Link href={`/${locale}/roles/${role.id}/`}><Icon name="left" size={16} /> {es ? `Proyecto · ${t(role.title, locale)}` : `Project · ${t(role.title, locale)}`}</Link>
              : <Link href={`/${locale}/path/#${p.phase}`}><Icon name="left" size={16} /> {es ? `Proyecto · Fase ${phaseNo}` : `Project · Phase ${phaseNo}`}</Link>}
          </p>
          <span className="ask-lines" aria-hidden="true">{linesOfProject(p).map((l) => <Bullet key={l} line={l} />)}</span>
          <h1>{t(p.title, locale)}</h1>
          <p className="page-sub">{t(p.pitch, locale)}</p>
        </div>
      </header>
      <p className="analogy"><span>{es ? "Por qué importa" : "Why it matters"}:</span> {t(p.why, locale)}</p>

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
