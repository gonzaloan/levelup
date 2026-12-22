import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { checkSite } from "../tools/check-site.mjs";

it("finds missing pages and anchors, and accepts good links", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lu-site-"));
  const page = (p: string, html: string) => { fs.mkdirSync(path.join(root, p), { recursive: true }); fs.writeFileSync(path.join(root, p, "index.html"), html); };
  page("es", '<a href="/es/b/?x=1&amp;y=2#ok">1</a><a href="/es/b/#no">2</a><a href="/es/gone/">3</a><a href="https://x.y/">4</a><script>"<a href=\\"/zzz/\\">"</script>');
  page("es/b", '<h2 id="ok">b</h2><a href="#ok">up</a>');
  const r = checkSite(root);
  fs.rmSync(root, { recursive: true });
  expect(r.pages).toBe(2);
  expect(r.bad).toEqual([{ from: "/es/", to: "/es/b/#no", why: "no such anchor" }, { from: "/es/", to: "/es/gone/", why: "no such page" }]);
});
