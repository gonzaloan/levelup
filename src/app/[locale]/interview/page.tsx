import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { getPractices, getProjects } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { Emoji } from "@/components/Visual";
import { YourLoop } from "@/components/Role";

// Entrevista, one of the four tabs (docs/specs/simplify.md): your target role's loop in order (Tu
// loop), every kind of round levelup can rehearse, grouped (docs/specs/roles.md), then the daily
// warm-up and the real builds. Studying lives in Aprender; this tab is for performing.
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/interview/", "Entrevista", "Simulacros de cada etapa de un loop real: coding, debugging, revisar código de IA, system design, deep dive, take-home, más el calentamiento diario y proyectos reales.")
    : pageMeta(locale, "/interview/", "Interview", "Mocks of every stage of a real loop: coding, debugging, reviewing AI code, system design, deep dive, take-home, plus the daily warm-up and real builds.");
}

const GROUPS: { id: string; en: string; es: string; ids: string[] }[] = [
  { id: "code", en: "Coding", es: "Coding", ids: ["code-mock", "levels", "debug", "ai-review", "code"] },
  { id: "design", en: "Design", es: "Diseño", ids: ["design-round", "design-review"] },
  { id: "talk", en: "Talk and write", es: "Hablar y escribir", ids: ["deep-dive", "decomposition", "take-home", "written", "stories"] },
];

export default async function Interview({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  const practices = new Map(getPractices().map((p) => [p.id, p]));
  const card = (key: string, href: string, icon: Parameters<typeof Icon>[0]["name"], title: string, sub: string) => (
    <Link key={key} className="pc" href={href}>
      <span className="pc-icon"><Icon name={icon} size={22} /></span>
      <div className="pc-text"><h2>{title}</h2><p>{sub}</p></div>
      <Icon name="right" size={18} />
    </Link>
  );
  return (
    <main className="page interview">
      <header className="page-head plain">
        <div>
          <h1>{es ? "Entrevista" : "Interview"}</h1>
          <p className="page-sub">{es ? "Simula cada etapa de un loop real. Empieza por tu loop." : "Rehearse every stage of a real loop. Start with your loop."}</p>
        </div>
      </header>
      <YourLoop locale={locale} />
      {GROUPS.map((g) => (
        <section key={g.id} className="role-sec" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="section-label">{es ? g.es : g.en}</h2>
          <div className="hub">
            {g.ids.map((id) => practices.get(id)).filter((p) => !!p).map((p) => card(p.id, `/${locale}/${p.route}`, p.icon as Parameters<typeof Icon>[0]["name"], t(p.title, locale), t(p.sub, locale)))}
          </div>
        </section>
      ))}
      <section className="role-sec" aria-labelledby="g-warm">
        <h2 id="g-warm" className="section-label">{es ? "Calentamiento" : "Warm-up"}</h2>
        <div className="hub">
          {card("gym", `/${locale}/gym/`, "zap", es ? "Gimnasio" : "Gym", es ? "Cinco minutos al día de lo que la IA hace por ti: estimar, leer código, encontrar el bug." : "Five minutes a day of what AI does for you: estimate, read code, spot the bug.")}
          {card("practice", `/${locale}/practice/`, "cards", es ? "Repaso y progreso" : "Review and progress", es ? "Tus tarjetas de repaso, por módulo o todas." : "Your review cards, by module or all of them.")}
        </div>
      </section>
      <section className="role-sec" aria-labelledby="g-build">
        <h2 id="g-build" className="section-label">{es ? "Construir" : "Build"}</h2>
        <p className="page-sub">{es ? "Un proyecto real por fase, para contarlo en la entrevista." : "One real project per phase, to tell in the interview."}</p>
        <div className="hub">
          {getProjects().map((p) => (
            <Link key={p.id} className="pc" href={`/${locale}/projects/${p.id}/`}>
              <span className="pc-icon"><Emoji name={p.art} size={24} /></span>
              <div className="pc-text"><h2>{t(p.title, locale)}</h2><p>{t(p.pitch, locale)}</p></div>
              <Icon name="right" size={18} />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
