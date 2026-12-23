import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { allConcepts, getDomains } from "@/lib/content";
import { Network } from "@/components/Network";
import { NetworkMap } from "@/components/NetworkMap";
import { Bullet } from "@/components/Station";
import { Back } from "@/components/Bits";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta(locale, "/graph/", locale === "es" ? "Mapa de conceptos" : "Concept map", locale === "es" ? "Todos los conceptos en un mapa de metro: cada tema es una línea y cada cruce une dos ideas relacionadas." : "Every concept on a metro map: each topic is a line and each change joins two related ideas.");
}

export default async function GraphPage({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  const domains = getDomains();
  return (
    <main className="page graph-page">
      <Back href={`/${locale}/library/`}>{es ? "Biblioteca" : "Library"}</Back>
      <header className="page-head plain">
        <div>
          <h1>{es ? "Mapa de conceptos" : "Concept map"}</h1>
          <p className="page-sub">{es
            ? `Cada tema es una línea y cada concepto, una estación: ${allConcepts().length} en total. Donde dos líneas se cruzan hay dos ideas que conviene estudiar juntas.`
            : `Each topic is a line and each concept a station: ${allConcepts().length} in all. Where two lines meet, two ideas are worth studying together.`}</p>
        </div>
      </header>
      <NetworkMap locale={locale}><Network locale={locale} /></NetworkMap>
      <ul className="graph-legend">
        {domains.map((d) => (
          <li key={d.id}><Link href={`/${locale}/d/${d.id}/`}><Bullet line={d.id} />{t(d.title, locale)}</Link></li>
        ))}
      </ul>
    </main>
  );
}
