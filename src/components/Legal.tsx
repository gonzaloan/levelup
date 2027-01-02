import Link from "next/link";
import type { Locale } from "@/lib/types";
import { Back } from "./Bits";

// Privacy and terms in plain words. Every claim here is about what the code does today (src/lib/sync.ts,
// src/lib/practice/llm.ts, src/lib/backup.ts, public/sw.js): change one, change the other, and move the date.
export const LEGAL_DATE = { en: "January 2, 2027", es: "2 de enero de 2027" };
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";
const ISSUES = "https://github.com/gonzaloan/levelup/issues";

export function LegalLinks({ locale }: { locale: Locale }) {
  return (
    <p className="legal-links">
      <Link href={`/${locale}/privacy/`}>{locale === "es" ? "Privacidad" : "Privacy"}</Link>
      <Link href={`/${locale}/terms/`}>{locale === "es" ? "Términos" : "Terms"}</Link>
    </p>
  );
}

export function LegalPage({ locale, title, lead, children }: { locale: Locale; title: string; lead: string; children: React.ReactNode }) {
  const es = locale === "es";
  return (
    <main className="page legal-page">
      <Back href={`/${locale}/me/`}>{es ? "Perfil" : "Profile"}</Back>
      <header className="page-head plain"><div><h1>{title}</h1><p className="page-sub">{lead}</p></div></header>
      <div className="prose">
        {children}
        <h2>{es ? "Contacto" : "Contact"}</h2>
        <p>
          {EMAIL && <>{es ? "Escribe a " : "Write to "}<a href={`mailto:${EMAIL}`}>{EMAIL}</a>. </>}
          {es ? "Para errores del contenido o de la app, abre un " : "For mistakes in the content or the app, open an "}
          <a href={ISSUES} target="_blank" rel="noopener noreferrer">{es ? "issue en GitHub" : "issue on GitHub"}</a>
          {es ? ". Es público: no pongas ahí datos personales." : ". It is public: don't put personal data there."}
        </p>
      </div>
      <p className="legal-date">{es ? "Última actualización: " : "Last updated: "}{LEGAL_DATE[locale]}</p>
      <LegalLinks locale={locale} />
    </main>
  );
}
