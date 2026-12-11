import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { DRILL_KIND, t } from "@/lib/i18n";
import { getDrills } from "@/lib/content";
import { DRILL_KINDS } from "@/lib/drills";
import { Icon } from "@/components/Icon";
import { DrillBest } from "@/components/practice/DrillBest";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  const es = locale === "es";
  return pageMeta(locale, "/practice/drills/", es ? "Hablar y escribir" : "Talk and write",
    es ? "Las etapas del loop que no son código: deep dive de un proyecto, descomposición, revisar un design doc, take-home, respuestas escritas y mensajes async." : "The loop stages that aren't code: project deep dive, decomposition, design-doc review, take-home, written answers and async messages.");
}

export default async function DrillsIndex({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  const drills = getDrills();
  const groups = DRILL_KINDS.map((k) => ({ k, list: drills.filter((d) => d.kind === k) })).filter((g) => g.list.length);
  return (
    <main className="page code-page drills-page">
      <p className="crumbs-line"><Link href={`/${locale}/interview/`}><Icon name="left" size={14} /> {es ? "Simulacros" : "Mocks"}</Link></p>
      <header className="page-head plain">
        <div>
          <h1>{es ? "Hablar y escribir" : "Talk and write"}</h1>
          <p className="page-sub">{es
            ? "Las etapas del loop que no son código. Cada drill tiene reloj, te presiona como un entrevistador, y termina con una rúbrica y una respuesta de referencia. Pegar está desactivado: son tus palabras."
            : "The loop stages that aren't code. Each drill is timed, pushes back like an interviewer, and ends with a rubric and a reference answer. Pasting is off: these are your words."}</p>
        </div>
      </header>
      {groups.map(({ k, list }) => (
        <section key={k} id={k} className="code-group code-format">
          <h2><Icon name={DRILL_KIND[k].icon} size={20} /> {DRILL_KIND[k][locale].t}</h2>
          <p className="code-format-sub">{DRILL_KIND[k][locale].sub}</p>
          <ul className="code-list">
            {list.map((d) => (
              <li key={d.id}>
                <Link href={`/${locale}/practice/drills/${d.id}/`}>
                  <span className="cl-title">{t(d.title, locale)}</span>
                  <span className="cl-min">{d.minutes} min</span>
                  <DrillBest id={d.id} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
