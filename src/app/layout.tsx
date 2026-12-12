import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://levelup.skillrealm.dev"),
  title: { default: "Staff Engineer & AI Architect Field Guide", template: "%s · levelup" },
  description: "Study guide and interview prep for Staff/Principal engineers and AI architects: coding patterns, system design, distributed systems, AI systems and leadership. Diagrams, code, practice. EN/ES.",
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#0b1a1c" }, { media: "(prefers-color-scheme: light)", color: "#f4f1e9" }],
};

// Runs before paint: theme (stored or system) and <html lang> from the URL, so there is no flash.
// data-returning hides the pitch from a reader with progress; data-target hides the home's role
// question from one who already chose a role or skipped it (src/components/RoleAsk.tsx).
const BOOT = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('fg.theme');if(!t)t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.dataset.theme=t}catch(e){d.dataset.theme='dark'}var l=location.pathname.split('/')[1];if(l==='en'||l==='es')d.lang=l;try{if(localStorage.getItem('fg.study.v1'))d.dataset.returning='1'}catch(e){}try{var p=JSON.parse(localStorage.getItem('fg.plan.v1')||'null');if((p&&p.role)||localStorage.getItem('fg.ask.v1'))d.dataset.target='1'}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
