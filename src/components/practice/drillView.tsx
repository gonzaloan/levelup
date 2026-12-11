// Server-side: a drill as the props DrillRunner takes, with the brief and the reference rendered
// here (Markdown), so the client only gets HTML.
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import type { Drill } from "@/lib/content";
import { LIVE_KINDS } from "@/lib/drills";
import { Markdown } from "../Markdown";

export function drillProps(d: Drill, locale: Locale) {
  return {
    id: d.id, kind: d.kind, title: t(d.title, locale), minutes: d.minutes, locale, live: LIVE_KINDS.includes(d.kind),
    brief: <Markdown src={t(d.brief, locale)} locale={locale} />,
    reference: <Markdown src={t(d.reference, locale)} locale={locale} />,
    fields: d.fields.map((f) => ({ id: f.id, label: t(f.label, locale), hint: t(f.hint, locale), ...(f.words ? { words: f.words } : {}) })),
    followUps: (d.followUps ?? []).map((q) => t(q, locale)),
    rubric: d.rubric.map((r) => ({ title: t(r.title, locale), strong: t(r.strong, locale), weak: t(r.weak, locale) })),
  };
}
