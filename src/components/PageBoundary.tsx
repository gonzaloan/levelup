"use client";
// Catches a page that breaks and shows a way out, keeping the header and the tabs. It is a component
// in the layout and not Next's error.tsx on purpose: that file travels in its own chunk, and when the
// chunk arrives after the page (any real network) React fails to hydrate and redraws everything.
import { Component, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";
import { ErrorView } from "./Recover";

class Boundary extends Component<{ locale: Locale; children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    // Next steers with thrown values too (redirect, not found): those are its own to handle.
    if (typeof (error as { digest?: unknown } | null)?.digest === "string" && /^NEXT_/.test((error as { digest: string }).digest)) throw error;
    return { error: error ?? new Error("unknown") };
  }
  render() {
    return this.state.error ? <ErrorView error={this.state.error} reset={() => this.setState({ error: null })} locale={this.props.locale} /> : this.props.children;
  }
}

/** A new page starts clean: the key drops the error when the address changes. */
export function PageBoundary({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <Boundary key={usePathname()} locale={locale}>{children}</Boundary>;
}
