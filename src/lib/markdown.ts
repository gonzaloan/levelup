// Server-side markdown → HTML for authored content. [[concept-id]] links a concept by its title and
// [[concept-id|words]] by the words that fit the sentence.
import { Marked } from "marked";
import type { Locale } from "./types";
import { getConcept } from "./content";

const marked = new Marked({ gfm: true, breaks: false });
marked.use({
  renderer: {
    // Authored text never carries real HTML: show a stray `<tag>` literally instead of swallowing it.
    html({ text }) {
      return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    },
    // "~" means "approximately" all over this content ("~5 ms ... ~40M"); GFM would turn the
    // span between two of them into strikethrough. Put the tildes back instead.
    del(token) {
      const n = /^~+/.exec(token.raw)?.[0] ?? "~";
      return n + this.parser.parseInline(token.tokens) + n;
    },
    link({ href, text }) {
      const external = /^https?:/.test(href);
      return external
        ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`
        : `<a href="${href}">${text}</a>`;
    },
  },
});

export function md(src: string, locale: Locale, inline = false): string {
  // A cost reads as one word: "O(n log n)" never breaks across two lines.
  const costs = src.replace(/O\([^()\n]*\)/g, (o) => o.replace(/ /g, "\u00a0"));
  const withLinks = costs.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id: string, words?: string) => {
    const c = getConcept(id);
    const label = words ?? (c ? c.title[locale] : id);
    return c ? `[${label}](/${locale}/c/${id}/)` : label;
  });
  return (inline ? marked.parseInline(withLinks) : marked.parse(withLinks)) as string;
}
