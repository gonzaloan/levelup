import type { MetadataRoute } from "next";
import { allConcepts, getDomains, getDrills, getLabs, getProblems, getPath, getProjects, getRoles } from "@/lib/content";
import { LOCALES } from "@/lib/i18n";

export const dynamic = "force-static";
const ORIGIN = "https://levelup.skillrealm.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "path/", "story/", ...getPath().flatMap((p) => p.modules).map((m) => `story/${m.id}/`), "map/", "cheatsheet/", "interview/", "questions/", "practice/", "labs/", "graph/",
    ...getLabs().map((l) => `labs/${l.id}/`), "plan/", "gym/", "pro/", "privacy/", "terms/", "me/", "library/", "numbers/", "practice/code/", "practice/code/mock/", "practice/code/review/", ...getProblems().map((p) => `practice/code/${p.id}/`), "practice/design/", "interview/stories/",
    "roles/", ...getRoles().map((r) => `roles/${r.id}/`), "practice/drills/", ...getDrills().map((d) => `practice/drills/${d.id}/`), ...getProjects().map((p) => `projects/${p.id}/`),
    ...getDomains().map((d) => `d/${d.id}/`), ...allConcepts().map((c) => `c/${c.id}/`)];
  return LOCALES.flatMap((l) => paths.map((p) => ({ url: `${ORIGIN}/${l}/${p}` })));
}
