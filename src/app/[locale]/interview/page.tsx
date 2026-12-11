import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { getPractices } from "@/lib/content";
import { Icon } from "@/components/Icon";
import { YourLoop } from "@/components/Role";
import { Back } from "@/components/Bits";

// Simulacros: your target role's loop in order (Tu loop), then every kind of round levelup can
// rehearse, grouped (docs/specs/roles.md). Each practice is one card; the list is content/practices.json.
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/interview/", "Simulacros de entrevista", "Cada etapa de un loop real con su práctica: coding, debugging, revisar código de IA, system design, deep dive, take-home y más.")
    : pageMeta(locale, "/interview/", "Mock interviews", "Every stage of a real loop with its practice: coding, debugging, reviewing AI code, system design, deep dive, take-home and more.");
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
  return (
    <main className="page interview">
      <Back href={`/${locale}/practice/`}>{locale === "es" ? "Practicar" : "Practice"}</Back>
      <header className="page-head plain">
        <div>
          <h1>{es ? "Simulacros" : "Mock interviews"}</h1>
          <p className="page-sub">{es ? "Cada etapa de un loop real, con su práctica. Empieza por tu loop." : "Every stage of a real loop, with its practice. Start with your loop."}</p>
        </div>
      </header>
      <YourLoop locale={locale} />
      {GROUPS.map((g) => (
        <section key={g.id} className="role-sec" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="section-label">{es ? g.es : g.en}</h2>
          <div className="hub">
            {g.ids.map((id) => practices.get(id)).filter((p) => !!p).map((p) => (
              <Link key={p.id} className="pc" href={`/${locale}/${p.route}`}>
                <span className="pc-icon"><Icon name={p.icon} size={22} /></span>
                <div className="pc-text"><h2>{t(p.title, locale)}</h2><p>{t(p.sub, locale)}</p></div>
                <Icon name="right" size={18} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
