import type { Metadata } from "next";
import type { Locale } from "@/lib/types";
import { pageMeta } from "@/lib/meta";
import { LegalPage } from "@/components/Legal";

type P = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  return locale === "es"
    ? pageMeta(locale, "/privacy/", "Privacidad", "Qué guarda levelup, dónde, y cómo descargarlo o borrarlo. Sin analítica ni publicidad.")
    : pageMeta(locale, "/privacy/", "Privacy", "What levelup stores, where, and how to download or delete it. No analytics, no ads.");
}

const A = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export default async function Privacy({ params }: P) {
  const { locale } = await params;
  if (locale === "es") return (
    <LegalPage locale={locale} title="Privacidad" lead="Puedes estudiar sin cuenta. No usamos analítica, publicidad ni cookies de seguimiento, y no vendemos datos.">
      <h2>Sin cuenta</h2>
      <p>Todo se queda en tu navegador: progreso, código, borradores, historias STAR, plan, rol objetivo y qué escenas de Recado viste. No recibimos nada de eso. Si borras los datos del navegador, se pierde; por eso existe el respaldo en Perfil.</p>
      <p>Para usar levelup sin conexión, tu navegador también guarda copias de las páginas que visitas.</p>
      <h2>Con cuenta (opcional)</h2>
      <p>Entras con la misma cuenta de <A href="https://certs.skillrealm.dev">get-certified</A>. Tu correo y tu contraseña los administra Amazon Cognito. Los servidores están en Estados Unidos (AWS, us-east-1).</p>
      <p>Para que tu progreso aparezca en todos tus dispositivos, se guarda en la nube solo esto:</p>
      <ul>
        <li>conceptos estudiados, tarjetas de repaso y actividad por día;</li>
        <li>resultados del Gimnasio;</li>
        <li>qué problemas resolviste y cuándo toca repetirlos;</li>
        <li>qué etapas de entrevista ensayaste y cuándo.</li>
      </ul>
      <p>Tu código, tus borradores, tus historias, tu plan y lo que viste de Recado no se sincronizan: nunca salen de tu dispositivo.</p>
      <h2>Voz y código</h2>
      <p>Si grabas una respuesta, el audio queda en la memoria de tu navegador y desaparece al salir. El código Python corre en tu dispositivo.</p>
      <h2>Tu API key (opcional)</h2>
      <p>En algunos ejercicios puedes conectar un modelo con tu propia API key de Gemini, OpenRouter, OpenAI o Anthropic. La key se guarda solo en este navegador: hasta que cierres la pestaña o, si marcas «Recordarla», hasta que te desconectes. No se sincroniza ni entra en el respaldo.</p>
      <p>Lo que envías en esos ejercicios va directo de tu navegador al proveedor que elegiste. Nosotros no lo recibimos. El proveedor lo trata según sus propias condiciones, así que no escribas datos privados.</p>
      <h2>Quién más recibe algo</h2>
      <p>El sitio se entrega con Amazon Web Services, que procesa tu dirección IP para mostrarte la página, como cualquier alojamiento web. No guardamos registros de visitas. La lista de espera de Pro, cuando esté abierta, es un formulario externo: recibe solo lo que escribas ahí.</p>
      <h2>Descargar o borrar tus datos</h2>
      <ul>
        <li><strong>Descargar:</strong> Perfil → Respaldo y reinicio → Descargar respaldo.</li>
        <li><strong>Borrar todo:</strong> en el mismo lugar, «Borrar todo». Si entraste con tu cuenta, borra también la copia en la nube.</li>
        <li><strong>Borrar solo la copia en la nube:</strong> menú de tu cuenta → Borrar datos en la nube.</li>
        <li><strong>Borrar la cuenta:</strong> primero borra los datos en la nube aquí; después, en <A href="https://certs.skillrealm.dev">get-certified</A>, menú de la cuenta → Your data. La cuenta sirve para los dos sitios.</li>
      </ul>
      <h2>Cambios</h2>
      <p>Si cambia lo que guardamos, cambia esta página y su fecha.</p>
    </LegalPage>
  );
  return (
    <LegalPage locale={locale} title="Privacy" lead="You can study without an account. No analytics, no ads, no tracking cookies, and we don't sell data.">
      <h2>Without an account</h2>
      <p>Everything stays in your browser: progress, code, drafts, STAR stories, plan, target role and which scenes of Recado you have seen. We receive none of it. Clearing your browser&apos;s data loses it, which is why Profile has a backup.</p>
      <p>To work offline, your browser also keeps copies of the pages you visit.</p>
      <h2>With an account (optional)</h2>
      <p>You sign in with the same account as <A href="https://certs.skillrealm.dev">get-certified</A>. Amazon Cognito manages your email and password. The servers are in the United States (AWS, us-east-1).</p>
      <p>So your progress shows up on all your devices, only this is stored in the cloud:</p>
      <ul>
        <li>concepts studied, review cards and activity per day;</li>
        <li>Gym results;</li>
        <li>which problems you solved and when they come back;</li>
        <li>which interview stages you rehearsed, and when.</li>
      </ul>
      <p>Your code, drafts, stories, plan and what you have seen of Recado are not synced: they never leave your device.</p>
      <h2>Voice and code</h2>
      <p>If you record an answer, the audio stays in your browser&apos;s memory and is gone when you leave. Python code runs on your device.</p>
      <h2>Your API key (optional)</h2>
      <p>In some exercises you can connect a model with your own API key from Gemini, OpenRouter, OpenAI or Anthropic. The key is stored only in this browser: until you close the tab or, if you tick &ldquo;Remember it&rdquo;, until you disconnect. It is not synced and not part of the backup.</p>
      <p>What you send in those exercises goes straight from your browser to the provider you chose. We don&apos;t receive it. The provider handles it under its own terms, so don&apos;t write private data.</p>
      <h2>Who else receives anything</h2>
      <p>The site is delivered by Amazon Web Services, which processes your IP address to show you the page, like any web host. We keep no visit logs. The Pro waitlist, when it opens, is an external form: it receives only what you type there.</p>
      <h2>Download or delete your data</h2>
      <ul>
        <li><strong>Download:</strong> Profile → Backup and reset → Download backup.</li>
        <li><strong>Erase everything:</strong> same place, “Erase everything”. If you are signed in, it erases the cloud copy too.</li>
        <li><strong>Erase only the cloud copy:</strong> account menu → Delete cloud data.</li>
        <li><strong>Delete the account:</strong> first delete the cloud data here; then, in <A href="https://certs.skillrealm.dev">get-certified</A>, account menu → Your data. The account works on both sites.</li>
      </ul>
      <h2>Changes</h2>
      <p>If what we store changes, this page and its date change.</p>
    </LegalPage>
  );
}
