import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { episodeCards, getConcept, getPath, lineOfModule, projectOfPhase, stationOf } from "@/lib/content";
import { PathView, type PathPhaseView } from "@/components/PathView";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta(locale, "/path/", locale === "es" ? "Aprender" : "Learn",
    locale === "es" ? "Por dónde empezar y en qué orden: 3 fases, de los fundamentos al nivel Staff." : "Where to start and in what order: 3 phases, from foundations to Staff level.");
}

export default async function PathPage({ params }: P) {
  const { locale } = await params;
  const es = locale === "es", episodes = episodeCards(locale);
  const phases: PathPhaseView[] = getPath().map((p) => {
    const pj = projectOfPhase(p.id);
    return {
    id: p.id, t: t(p.title, locale), goal: t(p.goal, locale),
    project: pj ? { id: pj.id, t: t(pj.title, locale), n: pj.milestones.length } : undefined,
    modules: p.modules.map((m) => ({
      id: m.id, t: t(m.title, locale), line: lineOfModule(m), ep: episodes[m.id],
      concepts: m.concepts.map((id) => ({ id, t: t(getConcept(id)!.title, locale), ...stationOf(id) })),
    })),
    };
  });
  return (
    <main className="page path-page">
      <header className="page-head plain">
        <div>
          <h1>{es ? "Aprender" : "Learn"}</h1>
          <p className="page-sub">{es ? "Todo el temario, en orden. «Continuar» te lleva al siguiente concepto; o abre cualquier módulo." : "The whole syllabus, in order. “Continue” takes you to the next concept, or open any module."}</p>
        </div>
      </header>
      <PathView phases={phases} locale={locale} />
    </main>
  );
}
