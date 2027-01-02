import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/sofia-sans/wght.css";
import "@fontsource-variable/sofia-sans/wght-italic.css";
import "./globals.css";
import { display } from "./fonts";
import { SYNC_CONFIG, syncEnabled } from "@/lib/sync";

// What a page may load and talk to. Scripts are Next's own inline bootstraps plus this origin; the
// only other hosts are sign-in and sync, so injected code would have nowhere to send anything.
// Python runs in a worker, which does not inherit this. Only in the export: `next dev` needs eval.
// Framing and HSTS can't be set from the page: deploy/security-headers.sh does that on the CDN.
const REGION = SYNC_CONFIG.userPoolId.split("_")[0];
const CSP = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' blob:",
  "font-src 'self' data:", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
  // The model providers are for the reader's own API key (src/lib/practice/llm.ts). The Python worker lives
  // under this same policy, so code pasted in an editor can't send anything anywhere else.
  `connect-src 'self' https://generativelanguage.googleapis.com https://openrouter.ai https://api.openai.com https://api.anthropic.com${syncEnabled() ? ` ${new URL(SYNC_CONFIG.domain).origin} https://cognito-identity.${REGION}.amazonaws.com https://dynamodb.${REGION}.amazonaws.com` : ""}`,
].join("; ");

export const metadata: Metadata = {
  metadataBase: new URL("https://levelup.skillrealm.dev"),
  title: { default: "Staff Engineer & AI Architect Field Guide", template: "%s · levelup" },
  description: "Study guide and interview prep for Staff/Principal engineers and AI architects: coding patterns, system design, distributed systems, AI systems and leadership. Diagrams, code, practice. EN/ES.",
  // Installable: the manifest and, for iOS (which ignores its icons), a touch icon and a title.
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "levelup", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  // The overhead sign is black in both themes, and so is the bar above it.
  themeColor: "#13213a",
};

// Runs before paint: theme (stored or system) and <html lang> from the URL, so there is no flash.
// data-returning hides the pitch from a reader with progress; data-target hides the home's role
// question from one who already chose a role or skipped it (src/components/RoleAsk.tsx).
const BOOT = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('fg.theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.dataset.theme=t}catch(e){d.dataset.theme='dark'}var l=location.pathname.split('/')[1];if(l==='en'||l==='es')d.lang=l;try{if(localStorage.getItem('fg.study.v1'))d.dataset.returning='1'}catch(e){}try{var p=JSON.parse(localStorage.getItem('fg.plan.v1')||'null');if((p&&p.role)||localStorage.getItem('fg.ask.v1'))d.dataset.target='1'}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="dark" className={display.variable} suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
