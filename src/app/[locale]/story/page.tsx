import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { t } from "@/lib/i18n";
import { albumSeasons, getSeries } from "@/lib/content";
import { Back } from "@/components/Bits";
import { Face } from "@/components/series/Art";
import { Album } from "@/components/series/Album";
import c from "@/components/series/series.module.css";

// The story of Recado (docs/specs/story.md): the album, a season per phase, and who is who.
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/story/", "La historia de Recado", "Una panadería, una app hecha en un fin de semana y una paloma que habla de más: la historia que acompaña cada módulo.")
    : pageMeta(locale, "/story/", "The story of Recado", "A bakery, an app built in a weekend and a pigeon that talks too much: the story that goes with every module.");
}

export default async function StoryPage({ params }: P) {
  const { locale } = await params;
  const es = locale === "es", series = getSeries();
  return (
    <main className="page path-page">
      <Back href={`/${locale}/path/`}>{es ? "Aprender" : "Learn"}</Back>
      <header className="page-head plain"><div>
        <h1>{es ? "La historia de Recado" : "The story of Recado"}</h1>
        <p className="page-sub">{t(series.company.about, locale)}</p>
      </div></header>
      <Album seasons={albumSeasons(locale)} locale={locale} />
      <section className={c.seasonBox}>
        <h2>{es ? "Quién es quién" : "Who is who"}</h2>
        <ul className={c.team}>
          {series.cast.map((x) => (
            <li key={x.id}><Face who={x.id} size={84} /><div><strong>{x.name}</strong><small>{t(x.role, locale)}</small><q>{es ? `«${t(x.line, locale)}»` : `“${t(x.line, locale)}”`}</q></div></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
