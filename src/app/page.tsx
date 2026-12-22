import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: "/es/", languages: { en: "/en/", es: "/es/", "x-default": "/en/" } } };

// "/" has no content of its own: send the reader to the language they chose before (the switch
// remembers it), else Spanish unless the browser is English.
const GO = `(function(){var l=null;try{l=localStorage.getItem('fg.lang')}catch(e){}if(l!=='en'&&l!=='es')l=(navigator.language||'es').toLowerCase().indexOf('en')===0?'en':'es';location.replace('/'+l+'/')})();`;

export default function Root() {
  return (
    <main className="redirect">
      <script dangerouslySetInnerHTML={{ __html: GO }} />
      <noscript><meta httpEquiv="refresh" content="0; url=/es/" /></noscript>
      <p><Link href="/es/">Español</Link> · <Link href="/en/">English</Link></p>
    </main>
  );
}
