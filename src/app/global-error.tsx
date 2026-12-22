"use client";
import "./globals.css";
import { ErrorView } from "@/components/Recover";

// The last resort, when the layout itself breaks: it replaces the whole document, so it brings its
// own <html>. The language comes from the address.
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  const en = typeof location !== "undefined" && location.pathname.startsWith("/en");
  return <html lang={en ? "en" : "es"} data-theme="dark"><body><ErrorView error={error} reset={reset} locale={en ? "en" : "es"} /></body></html>;
}
