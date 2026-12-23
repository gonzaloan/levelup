import { Header } from "@/components/Header";
import { GoLink } from "@/components/Go";
import type { Locale } from "@/lib/types";

// A missing page is still the product: the header and tabs, a sign that says the line ends here and
// one way back. The static 404 can't know the URL at build time, so both languages render and the
// root layout's boot script (it sets <html lang> from the path before paint) shows the right one.
const T: Record<Locale, { eyebrow: string; title: string; sub: string; go: string; goSub: string }> = {
  es: { eyebrow: "Error 404", title: "Esta página no está en la ruta", sub: "Quizás cambió de lugar. Tu misión de hoy sigue donde la dejaste.", go: "Volver al inicio", goSub: "Tu misión de hoy" },
  en: { eyebrow: "Error 404", title: "This page isn't on the path", sub: "It may have moved. Today's mission is where you left it.", go: "Back home", goSub: "Today's mission" },
};

function Body({ locale }: { locale: Locale }) {
  const t = T[locale];
  return (
    <div className={`nf-${locale}`}>
      <Header locale={locale} />
      <main className="page today-page">
        <section className="sign sign-bleed nf-sign">
          <span className="ht-eyebrow">{t.eyebrow}</span>
          <h1 className="ht-title">{t.title}</h1>
          <p className="hero-sub">{t.sub}</p>
          {/* The line stops at a buffer: nothing was built past this point. */}
          <span className="nf-line" aria-hidden="true"><i /><i /><i /></span>
          <GoLink className="today-go" href={`/${locale}/`} title={t.go} sub={t.goSub} />
        </section>
      </main>
    </div>
  );
}

export default function NotFound() {
  return <><Body locale="es" /><Body locale="en" /></>;
}
