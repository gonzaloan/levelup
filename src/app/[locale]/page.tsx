import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { m, t } from "@/lib/i18n";
import { allConcepts, getConcept, getPath, getProblems, getRoles, lineOfModule, linesOfRole, stationOf } from "@/lib/content";
import { Network } from "@/components/Network";
import { Today, type PathStation, type PathStop } from "@/components/Today";

// Hoy: one next step (docs/specs/simplify.md). A reader with no target role is asked for it first
// (RoleAsk); then a first-time reader sees two lines of pitch above
// the mission; a returning one (data-returning, set before paint by the root layout) only the mission.
// The page's h1 is for screen readers: the tab already says where you are.
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta(locale, "/", m("brand", locale), m("heroSub", locale), { absolute: true });
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const es = locale === "es";
  const path = getPath();
  const modules: PathStation[] = path.flatMap((ph, p) => ph.modules.map((mod) => ({ id: mod.id, t: t(mod.title, locale), p, line: lineOfModule(mod) })));
  const order: PathStop[] = path.flatMap((ph) => ph.modules).flatMap((mod, k) => mod.concepts.map((id) => { const s = stationOf(id); return { id, t: t(getConcept(id)!.title, locale), k, l: s.line, n: s.no }; }));
  // "Fase 2 · Construir y operar a escala" → "Construir": a short name fits under a level of the route.
  const phases = path.map((ph) => (t(ph.title, locale).split(" · ").pop() ?? "").split(/ (?:y|and) /)[0]);
  const headline = es ? "Prepara tu entrevista Staff y AI Architect, un concepto a la vez." : "Get ready for Staff and AI Architect interviews, one concept at a time.";
  const sub = es
    ? `${allConcepts().length} conceptos y ${getProblems().length} problemas en una ruta. Una misión corta al día.`
    : `${allConcepts().length} concepts and ${getProblems().length} problems in one path. One short mission a day.`;
  const pitch = <div key="pitch" className="hero-pitch"><p className="pitch-title">{headline}</p><p className="hero-sub">{sub}</p></div>;
  const network = <section key="network" className="home-net"><h2>{headline}</h2><p>{sub}</p><Network locale={locale} art /></section>;
  return (
    <main className="page today-page">
      <h1 className="sr-only">{es ? "Inicio" : "Home"}</h1>
      <Today order={order} modules={modules} phases={phases} locale={locale} pitch={pitch} network={network}
        roles={getRoles().map((r) => ({ id: r.id, t: t(r.title, locale), lines: linesOfRole(r) }))} />
    </main>
  );
}
