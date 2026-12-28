import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { m, t } from "@/lib/i18n";
import { albumSeasons, allConcepts, getConcept, getPath, getProblems, getRoles, getSeries, linesOfRole, stationOf } from "@/lib/content";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Today, type PathStop } from "@/components/Today";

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
  const order: PathStop[] = path.flatMap((ph) => ph.modules).flatMap((mod, k) => mod.concepts.map((id) => { const s = stationOf(id); return { id, t: t(getConcept(id)!.title, locale), k, l: s.line, n: s.no }; }));
  const headline = es ? "Prepara tu entrevista Staff y AI Architect, un concepto a la vez." : "Get ready for Staff and AI Architect interviews, one concept at a time.";
  const sub = es
    ? `${allConcepts().length} conceptos y ${getProblems().length} problemas en una ruta. Una misión corta al día.`
    : `${allConcepts().length} concepts and ${getProblems().length} problems in one path. One short mission a day.`;
  const pitch = <div key="pitch" className="hero-pitch"><p className="pitch-title">{headline}</p><p className="hero-sub">{sub}</p></div>;
  // Under the first question, what the reader is choosing into: the promise and the people of Recado.
  const about = (
    <section key="about" className="home-net">
      <h2>{headline}</h2>
      <p>{sub} {es ? "Y una historia que te acompaña: " : "And a story that goes with you: "}{t(getSeries().seasons[0].about, locale).replace(/^./, (x) => x.toLowerCase())}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG */}
      <img className="cast-photo" src="/art/cast.svg" alt={es ? "Los vecinos y el equipo de Recado frente a la panadería, con Pío, la paloma" : "The neighbors and the Recado team in the street, with Pío the pigeon"} width={1200} height={430} />
      <Link className="more-link" href={`/${locale}/story/`}>{es ? "Conoce la historia" : "Meet the story"} <Icon name="right" size={18} /></Link>
    </section>
  );
  return (
    <main className="page today-page">
      <h1 className="sr-only">{es ? "Inicio" : "Home"}</h1>
      <Today order={order} seasons={albumSeasons(locale)} locale={locale} pitch={pitch} about={about}
        roles={getRoles().map((r) => ({ id: r.id, t: t(r.title, locale), lines: linesOfRole(r) }))} />
    </main>
  );
}
