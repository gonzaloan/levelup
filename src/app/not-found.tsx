import { Header } from "@/components/Header";
import { Trail } from "@/components/Trail";
import { GoLink } from "@/components/Go";
import type { Locale } from "@/lib/types";

// A missing page is still the product: the header and tabs, the journal hero and one way back.
// The static 404 can't know the URL at build time, so both languages render and the root layout's
// boot script (it sets <html lang> from the path before paint) shows the right one.
const T: Record<Locale, { eyebrow: string; title: [string, string]; sub: string; go: string; goSub: string; phases: string[] }> = {
  es: { eyebrow: "Error 404", title: ["Esta página ", "no está en la ruta."], sub: "Quizás cambió de lugar. Tu misión de hoy sigue donde la dejaste.", go: "Volver a Hoy", goSub: "Tu misión de hoy", phases: ["Fundamentos", "Construir", "Nivel Staff"] },
  en: { eyebrow: "Error 404", title: ["This page ", "isn't on the path."], sub: "It may have moved. Today's mission is where you left it.", go: "Back to Today", goSub: "Today's mission", phases: ["Foundations", "Build", "Staff level"] },
};

function Body({ locale }: { locale: Locale }) {
  const t = T[locale];
  return (
    <div className={`nf-${locale}`}>
      <Header locale={locale} />
      <main className="page today-page">
        <section className="hero-trail">
          <div className="ht-copy">
            <span className="ht-eyebrow">{t.eyebrow}</span>
            <h1 className="ht-title">{t.title[0]}<em>{t.title[1]}</em></h1>
            <p className="hero-sub nf-sub">{t.sub}</p>
            <GoLink className="today-go" href={`/${locale}/`} icon="right" title={t.go} sub={t.goSub} />
          </div>
          <Trail phases={t.phases.map((label) => ({ label, done: 0, total: 0 }))} current={0} title={t.eyebrow} />
        </section>
      </main>
    </div>
  );
}

export default function NotFound() {
  return <><Body locale="es" /><Body locale="en" /></>;
}
