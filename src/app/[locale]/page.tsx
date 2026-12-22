import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { m, t } from "@/lib/i18n";
import { allConcepts, getConcept, getPath, getProblems, getRoles } from "@/lib/content";
import { Today, type PathStop } from "@/components/Today";
import { Emoji } from "@/components/Visual";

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
  const order: PathStop[] = path.flatMap((ph, p) => ph.modules.flatMap((mod) => mod.concepts.map((id) => ({ id, t: t(getConcept(id)!.title, locale), m: t(mod.title, locale), p }))));
  // "Fase 2 · Construir y operar a escala" → "Construir": a short name fits under an island.
  const phases = path.map((ph) => (t(ph.title, locale).split(" · ").pop() ?? "").split(/ (?:y|and) /)[0]);
  const pitch = (
    <div key="pitch" className="hero-pitch">
      <p className="pitch-title">{es ? <>Prepara tu entrevista Staff y AI Architect, <em>un concepto a la vez.</em></> : <>Get ready for Staff and AI Architect interviews, <em>one concept at a time.</em></>}</p>
      <p className="hero-sub">{es
        ? `${allConcepts().length} conceptos y ${getProblems().length} problemas en una ruta. Una misión corta al día.`
        : `${allConcepts().length} concepts and ${getProblems().length} problems in one path. One short mission a day.`}</p>
    </div>
  );
  return (
    <main className="page today-page">
      <h1 className="sr-only">{es ? "Inicio" : "Home"}</h1>
      <Today order={order} phases={phases} locale={locale} pitch={pitch} roles={getRoles().map((r) => ({ id: r.id, t: t(r.title, locale), art: <Emoji key={r.id} name={r.art} size={26} /> }))} />
    </main>
  );
}
