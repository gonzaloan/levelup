import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { m } from "@/lib/i18n";
import { albumSeasons, allConcepts } from "@/lib/content";
import { MeBackup, MeStats } from "@/components/Me";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccountRow } from "@/components/Account";
import { Offline } from "@/components/Offline";
import { Icon } from "@/components/Icon";
import { AlbumCard } from "@/components/series/Album";
import { LegalLinks } from "@/components/Legal";
import { TargetCard } from "@/components/Role";

// Perfil: your target role, progress, your interview date, settings and the Library: everything that isn't "do the next
// thing" lives here, one tap away from every screen (docs/specs/simplify.md).
type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/me/", "Perfil", "Tu rol objetivo, tu progreso, tu fecha de entrevista, tu cuenta y la biblioteca completa.")
    : pageMeta(locale, "/me/", "Profile", "Your target role, your progress, your interview date, your account and the full library.");
}

export default async function Me({ params }: P) {
  const { locale } = await params;
  const es = locale === "es";
  return (
    <main className="page me-page">
      <header className="page-head plain"><div><h1>{es ? "Perfil" : "Profile"}</h1></div></header>
      <TargetCard locale={locale} />
      <MeStats locale={locale} total={allConcepts().length} />
      <AlbumCard seasons={albumSeasons(locale)} locale={locale} />
      <Link className="me-card me-link" href={`/${locale}/library/`}>
        <span className="hub-label">{es ? "Biblioteca" : "Library"}</span>
        <strong>{es ? "Todos los temas, mapa, cheatsheet, preguntas y labs" : "Every topic, map, cheatsheet, questions and labs"}</strong>
        <Icon name="right" size={16} />
      </Link>
      <section className="me-card me-settings">
        <span className="hub-label">{es ? "Ajustes" : "Settings"}</span>
        <div className="me-row"><span>{es ? "Tema" : "Theme"}</span><ThemeToggle label={m("theme", locale)} /></div>
        <AccountRow locale={locale} label={es ? "Cuenta y sincronización" : "Account and sync"} />
        <Offline locale={locale} />
        <MeBackup locale={locale} />
      </section>
      <Link className="me-quiet" href={`/${locale}/pro/`}><span>levelup Pro · {es ? "lista de espera" : "waitlist"}</span><Icon name="right" size={16} /></Link>
      <p className="me-foot">{m("footer", locale)}</p>
      <LegalLinks locale={locale} />
    </main>
  );
}
