import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LegalPage } from "@/components/Legal";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/terms/", "Términos de uso", "Qué puedes esperar de levelup, qué no promete, y el software abierto que usa.")
    : pageMeta(locale, "/terms/", "Terms of use", "What to expect from levelup, what it doesn't promise, and the open source it uses.");
}

/** Licences as each package declares them (package.json); the emoji and logos per their icon sets. */
const CREDITS: [string, string, string][] = [
  ["Pyodide", "MPL-2.0", "https://github.com/pyodide/pyodide"],
  ["Fluent Emoji", "MIT", "https://github.com/microsoft/fluentui-emoji"],
  ["SVG Logos", "CC0-1.0", "https://github.com/gilbarbara/logos"],
  ["Inter", "OFL-1.1", "https://github.com/rsms/inter"],
  ["Sofia Sans", "OFL-1.1", "https://github.com/lettersoup/Sofia-Sans"],
  ["Next.js", "MIT", "https://github.com/vercel/next.js"],
  ["React", "MIT", "https://github.com/facebook/react"],
  ["ts-fsrs", "MIT", "https://github.com/open-spaced-repetition/ts-fsrs"],
  ["Shiki", "MIT", "https://github.com/shikijs/shiki"],
  ["marked", "MIT", "https://github.com/markedjs/marked"],
  ["aws4fetch", "MIT", "https://github.com/mhart/aws4fetch"],
];
const Credits = () => <ul>{CREDITS.map(([n, l, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a> · {l}</li>)}</ul>;

export default async function Terms({ params }: P) {
  const { locale } = await params;
  if (locale === "es") return (
    <LegalPage locale={locale} title="Términos de uso" lead="levelup es material de estudio para entrevistas técnicas. Al usarlo, aceptas lo siguiente.">
      <h2>Qué es y qué no promete</h2>
      <p>Te ayuda a prepararte, pero no garantiza una entrevista ni una oferta. Los niveles y porcentajes de preparación miden tu práctica aquí, no tu probabilidad de pasar.</p>
      <p>El contenido se revisa contra las fuentes que cita, pero precios, versiones y procesos de selección cambian. Confirma lo importante en la fuente antes de decidir algo en tu trabajo.</p>
      <p>levelup se ofrece tal como está, sin garantías, y puede cambiar o interrumpirse.</p>
      <h2>Precio</h2>
      <p>Hoy es gratis. No hay nada que pagar ni una suscripción que se active sola.</p>
      <p>Si conectas tu propia API key de un proveedor de modelos, lo que uses lo cobra ese proveedor, no levelup.</p>
      <h2>Tu trabajo es tuyo</h2>
      <p>El código, las respuestas y las historias que escribes son tuyos. No incluyas información confidencial de tu empleador.</p>
      <h2>El contenido</h2>
      <p>Los textos, diagramas y problemas pertenecen a su autor. Úsalos para tu estudio y comparte enlaces; para copiarlos o revenderlos, pide permiso.</p>
      <p>levelup no está afiliado con las empresas que menciona. Sus nombres y logos son de cada una y aparecen solo como referencia.</p>
      <h2>Uso correcto</h2>
      <p>No intentes entrar a datos de otras personas ni interrumpir el servicio.</p>
      <h2>Software abierto</h2>
      <Credits />
    </LegalPage>
  );
  return (
    <LegalPage locale={locale} title="Terms of use" lead="levelup is study material for technical interviews. By using it, you agree to the following.">
      <h2>What it is and what it doesn&apos;t promise</h2>
      <p>It helps you prepare, but it doesn&apos;t guarantee an interview or an offer. Levels and readiness percentages measure your practice here, not your odds of passing.</p>
      <p>The content is checked against the sources it cites, but prices, versions and hiring processes change. Confirm what matters at the source before deciding anything at work.</p>
      <p>levelup is provided as is, without warranties, and may change or stop.</p>
      <h2>Price</h2>
      <p>Today it is free. There is nothing to pay and no subscription that starts by itself.</p>
      <p>If you connect your own API key from a model provider, that provider charges for what you use, not levelup.</p>
      <h2>Your work is yours</h2>
      <p>The code, answers and stories you write are yours. Leave out your employer&apos;s confidential information.</p>
      <h2>The content</h2>
      <p>The texts, diagrams and problems belong to their author. Use them to study and share links; to copy or resell them, ask first.</p>
      <p>levelup is not affiliated with the companies it mentions. Their names and logos are theirs and appear only as reference.</p>
      <h2>Fair use of the service</h2>
      <p>Don&apos;t try to reach other people&apos;s data or disrupt the service.</p>
      <h2>Open source</h2>
      <Credits />
    </LegalPage>
  );
}
