import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LOCALES, t } from "@/lib/i18n";
import { episodeCards, episodeScenes, getConcept, getPath } from "@/lib/content";
import { Back } from "@/components/Bits";
import { Episode } from "@/components/series/Episode";
import { EP } from "@/components/series/Art";

type P = { params: Promise<{ locale: Locale; id: string }> };
const modules = () => getPath().flatMap((p) => p.modules);
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => modules().map((x) => ({ locale, id: x.id })));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, id } = await params;
  const e = episodeCards(locale)[id];
  return e ? pageMeta(locale, `/story/${id}/`, `${e.t} · ${EP(locale, e.no)}`, e.hook.say) : {};
}

export default async function EpisodePage({ params }: P) {
  const { locale, id } = await params;
  const all = modules(), i = all.findIndex((x) => x.id === id), cards = episodeCards(locale), scenes = episodeScenes(id, locale);
  if (i < 0 || !scenes) notFound();
  const mod = all[i], card = cards[id];
  return (
    <main className="page path-page episode-page" data-line={card.line}>
      <Back href={`/${locale}/story/`}>{locale === "es" ? "La historia" : "The story"}</Back>
      <header className="page-head plain"><div>
        <h1>{card.t}</h1>
        <p className="page-sub">{EP(locale, card.no)} · {t(mod.title, locale)}</p>
      </div></header>
      <Episode locale={locale} ep={{ ...card, ...scenes, concepts: mod.concepts.map((x) => ({ id: x, t: t(getConcept(x)!.title, locale) })),
        next: all[i + 1] ? cards[all[i + 1].id] : null, modules: all.map((x) => x.concepts) }} />
    </main>
  );
}
