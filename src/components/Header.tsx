import Link from "next/link";
import type { Locale } from "@/lib/types";
import { m } from "@/lib/i18n";
import { SearchButton } from "./SearchButton";
import { LangSwitch } from "./LangSwitch";
import { MainNav, TabBar, type NavItem } from "./Nav";

// Four places, nothing else (docs/specs/simplify.md): Today, Path, Interview, You. Each also owns
// the routes reached from it, so the right tab stays lit (Interview covers the Gym and practice,
// You covers the Library and the reference pages). Settings and the account live in You; only
// search and the language switch (it keeps the page you're on) stay in the header.
export function Header({ locale }: { locale: Locale }) {
  const L = (k: Parameters<typeof m>[0]) => m(k, locale);
  const home = `/${locale}/`;
  const p = (x: string) => `/${locale}/${x}/`;
  const items: NavItem[] = [
    { href: home, icon: "home", label: L("navToday") },
    { href: p("path"), icon: "compass", label: L("navPath"), match: [p("path"), `/${locale}/c/`, `/${locale}/d/`, p("projects")] },
    { href: p("interview"), icon: "mic", label: L("navPractice"), match: [p("interview"), p("practice"), p("gym")] },
    { href: p("me"), icon: "user", label: L("navMe"), match: ["me", "library", "plan", "roles", "map", "cheatsheet", "questions", "labs", "graph", "numbers", "pro", "privacy", "terms"].map(p) },
  ];
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link href={home} className="brand" title={L("brand")}>
            {/* The route in small: a line that climbs a level at a time and ends in a station. */}
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26"><path d="M2.5 19.5h4.5l5.5-5.5h2.5l3-3" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" /><circle cx="18.6" cy="7.2" r="3.6" fill="#fff" stroke="currentColor" strokeWidth="2.8" /></svg>
            </span>
            <span className="brand-name">levelup</span>
          </Link>
          <MainNav items={items} home={home} />
          <div className="header-tools">
            <SearchButton label={L("search")} placeholder={L("searchPlaceholder")} />
            <LangSwitch locale={locale} label={L("language")} />
          </div>
        </div>
      </header>
      <TabBar items={items} home={home} />
    </>
  );
}
