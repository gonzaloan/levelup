import { expect, test } from "@playwright/test";
import fs from "node:fs";

// Derived from the data, never hardcoded: a new topic must not break the suite.
const DOMAINS: { id: string; concepts: string[] }[] = JSON.parse(fs.readFileSync("content/domains.json", "utf8"));
const MODULES = (JSON.parse(fs.readFileSync("content/path.json", "utf8")) as { phases: { modules: { id: string; concepts: string[] }[] }[] }).phases.flatMap((p) => p.modules);
const PATH: string[] = MODULES.flatMap((m) => m.concepts);

const PRACTICES: { id: string; route: string }[] = JSON.parse(fs.readFileSync("content/practices.json", "utf8"));
const readDir = <T,>(dir: string): T[] => fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8")));
const ROLES = readDir<{ id: string; title: { en: string; es: string }; loop: unknown[] }>("content/roles");
const DRILLS = readDir<{ id: string; kind: string; rubric: unknown[]; followUps?: unknown[] }>("content/drills");
const PROBLEMS = readDir<{ id: string; kind?: string; concept: string; solution: string; levels?: unknown[] }>("content/problems");

test("today: a new reader is asked for a role first; “not sure yet” gives one mission and one button; search opens a concept", async ({ page }) => {
  await page.goto("/es/");
  // No target role yet: the home asks for it before anything else.
  await expect(page.locator(".role-ask .ask-row")).toHaveCount(ROLES.length);
  await expect(page.locator(".today-tasks")).toHaveCount(0);
  await page.locator(".ask-skip").click();
  await expect(page.locator(".today-tasks .tt")).toHaveCount(3);
  // "Not sure yet" is remembered, and the question stays one tap away.
  await page.reload();
  await expect(page.locator(".today-tasks .tt")).toHaveCount(3);
  await expect(page.locator(".role-ask")).toBeHidden();
  await expect(page.locator(".ask-again")).toBeVisible();
  // Brand new: learn first, review locked until there is something to review.
  await expect(page.locator(".tt.next")).toContainText("Aprende un concepto");
  await expect(page.locator(".tt.locked")).toContainText("Repasa");
  await expect(page.locator(".today-go")).toHaveCount(1);
  await page.locator(".search-btn").click();
  await page.keyboard.type("hnsw");
  await expect(page.locator(".palette-results li").first()).toContainText(/HNSW/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/es\/c\/ann-indexes\/$/);
  await expect(page.locator("h1")).toContainText("HNSW");
});

test("library lists every topic and the reference tools", async ({ page }) => {
  await page.goto("/es/library/");
  await expect(page.locator(".domain-card")).toHaveCount(DOMAINS.length);
  await expect(page.locator(".lib-tool")).toHaveCount(7);
});

test("concept page has every section and a rendered diagram", async ({ page }) => {
  await page.goto("/en/c/reranking/");
  for (const id of ["tldr", "how", "diagram", "check", "code", "example", "tradeoffs", "pitfalls", "interview", "related"]) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  // The long sections start folded: the page shows the essentials first.
  await expect(page.locator(".pitfalls")).toBeHidden();
  // Exactly one variant of the diagram is visible: the one matching the active theme.
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  await expect(page.locator(".dg:visible > svg")).toHaveCount(1);
  await expect(page.locator(`.dg-${theme}:visible > svg`)).toHaveCount(1);
  // Style v2: nodes carry their kind (color) and an emoji sticker.
  await expect(page.locator(`.dg-${theme}:visible svg.dg-v2 .dg-k`).first()).toBeAttached();
  await expect(page.locator(`.dg-${theme}:visible svg .dg-sticker`).first()).toBeAttached();
  await page.locator("#interview > summary").click();
  await page.locator(".qa summary").first().click();
  await expect(page.locator(".qa-a").first()).toBeVisible();
});

test("a wide diagram shows its top-to-bottom twin on a phone", async ({ page }, info) => {
  // A file holding only its hash means "no twin": take the first diagram that has one.
  const dir = "content/diagrams";
  const twin = fs.readdirSync(dir).sort().find((f) => f.endsWith(".light.n.svg") && fs.statSync(`${dir}/${f}`).size > 2000);
  expect(twin).toBeTruthy();
  await page.goto(`/en/c/${twin!.split(".")[0]}/`);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  await expect(page.locator(".dg:visible > svg")).toHaveCount(1);
  await expect(page.locator(`.dg-${theme}.${info.project.name === "mobile" ? "dg-n" : "dg-w"}`)).toBeVisible();
});

test("a lesson is told step by step, with things to try, and no picture comes before its words", async ({ page }) => {
  await page.goto("/en/c/sliding-window/");
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  await expect(step(0)).toContainText("3 + 6 + 2 = 11");
  for (let i = 0; i < 4; i++) await step(0).getByRole("button", { name: "Next" }).click();
  await expect(step(0)).toContainText("You checked all 5 stretches. The best one is 9 + 4 + 5 = 18.");
  await step(2).getByRole("button", { name: "21" }).click();
  await expect(step(2)).toContainText("Not that one. Try again.");
  await step(2).getByRole("button", { name: "15" }).click();
  await expect(step(2)).toContainText("17 − 6 + 4 = 15");
  for (const id of ["sliding-window", "reranking"]) {
    await page.goto(`/en/c/${id}/`);
    const y = async (sel: string) => (await page.locator(sel).boundingBox())!.y;
    expect(await y("#how")).toBeLessThan(await y("#diagram"));
    expect(await y("#diagram figcaption")).toBeLessThan(await y("#diagram .dg:visible"));
  }
});

test("the games inside a lesson explain each move", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  await page.goto("/en/c/binary-search/"); // cards face down
  const card = (n: number) => step(0).getByRole("button", { name: new RegExp(`^Card ${n}\\b`) });
  await card(8).click();
  await expect(step(0)).toContainText("42 is less than 61. Nothing to its left can be the one.");
  for (const n of [12, 10, 11]) await card(n).click();
  await expect(step(0)).toContainText("Found it in 4 looks.");
  await page.goto("/en/c/two-pointers/"); // which one do you drop?
  await step(0).getByRole("button", { name: "Swap the 41 for the 32" }).click();
  await expect(step(0)).toContainText("Try the other side.");
  for (const name of ["Swap the 5 for the 12", "Swap the 41 for the 32", "Swap the 12 for the 18"]) await step(0).getByRole("button", { name }).click();
  await expect(step(0)).toContainText("18 + 32 = 50. Found it in 3 moves.");
  await page.goto("/en/c/big-o/"); // how each cost grows
  await step(2).getByRole("button", { name: "1,000,000" }).click();
  await expect(step(2).getByRole("listitem").nth(3)).toContainText("doesn't fit in 1 second");
  await expect(step(2).getByRole("listitem").nth(1)).toContainText("5 ms");
  await page.goto("/en/c/intervals/"); // bars on a timeline
  for (let i = 0; i < 5; i++) await step(1).getByRole("button", { name: "Next" }).click();
  await expect(step(1).getByRole("img")).toHaveAccessibleName("1–6, 8–12");
  await page.goto("/en/c/binary-trees/"); // a tree and its queue
  await step(3).getByRole("button", { name: "Next" }).click();
  await expect(step(3).getByRole("list")).toHaveText("310");
});

test("the lessons about models can be played: glue letters, fill the window, move the temperature", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/tokens/");
  await press(0, "n + a");
  await expect(step(0)).toContainText("Another pair appears more");
  for (const p of ["a + n", "an + a", "b + an"]) await press(0, p);
  await expect(step(0)).toContainText("banana is 2 pieces. bandana is 3 pieces.");
  await page.goto("/en/c/embeddings/");
  await press(1, "dog");
  await expect(step(1)).toContainText("Closest: cat and puppy.");
  await page.goto("/en/c/context-window/");
  for (let k = 0; k < 5; k++) await press(0, "Add a message");
  await expect(step(0)).toContainText("It doesn't fit");
  await press(0, "Summarize");
  await expect(step(0)).toContainText("5,600 of 8,000");
  await page.goto("/en/c/sampling/");
  await expect(step(0)).toContainText("65%");
  await press(0, "0.2");
  await expect(step(0)).toContainText("99%");
  await press(0, "Pick 10 times");
  await expect(step(0).locator("[class*=chips] > span")).toHaveCount(10);
});

test("the lessons about prompts can be played: build one, order its blocks, test your memory", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/prompt-anatomy/");
  await expect(step(0)).toContainText("It's usually 30 days.");
  for (const p of ["Rules", "Mark the data", "Format"]) await press(0, p);
  await expect(step(0)).toContainText("60 days (clause 8).");
  await expect(step(0)).not.toContainText("Of course!");
  await page.goto("/en/c/prompt-caching/");
  await expect(step(2)).toContainText("“Date and name” is first and it changes");
  for (const name of ["Move down: Date and name", "Move up: Handbook", "Move up: Handbook"]) await press(2, name);
  await expect(step(2)).toContainText("Everything that never changes is reused.");
  await page.goto("/en/c/context-rot/");
  await press(0, "Start");
  await expect(step(0)).toContainText("Which ones did you see?", { timeout: 20_000 });
  for (const w of ["lamp", "river", "moon"]) await press(0, w);
  await press(0, "See my result");
  await expect(step(0)).toContainText("You lost more in the middle.");
});

test("the lessons about searching documents can be played: search, cut, filter, reorder, check", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/hybrid-search/");
  await expect(step(0)).toContainText("The one that answers came first.");
  await press(0, "cancel my plan");
  await expect(step(0)).toContainText("Nothing. No text shares a word");
  await press(0, "By meaning");
  await expect(step(0)).toContainText("The one that answers came first.");
  await page.goto("/en/c/chunking/");
  await expect(step(0)).toContainText("1 piece mixes topics.");
  await press(0, /^Cut here, after: Ask for them/);
  await press(0, /^Cut here, after: Keep the receipts/);
  await expect(step(0)).toContainText("That's it: 3 pieces");
  await page.goto("/en/c/document-parsing/");
  await expect(step(0)).toContainText("Sales Costs went up 4% went down 2%");
  await press(0, "And without header or footer");
  await expect(step(0)).toContainText("Sales went up 4% in Mexico. Costs went down 2% in Chile.");
  await page.goto("/en/c/permission-aware-retrieval/");
  await expect(step(0)).toContainText("Nothing is left.");
  await press(0, "While searching");
  await expect(step(0)).toContainText("It skipped 4 on the way and kept going until it had 3.");
  await page.goto("/en/c/reranking/");
  await press(2, "The first 3");
  await expect(step(2)).toContainText("Nobody read it.");
  await press(2, "The first 6");
  await expect(step(2)).toContainText("The one that answers goes to the model.");
  await page.goto("/en/c/citations-grounding/");
  await press(0, "Leave it: They pay you within 30 days.");
  await expect(step(0)).toContainText("Look again. The sentence is in S3, so a program lets it through.");
});

test("the lessons about agents can be played: act, talk, sort, vote, connect", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/react/");
  await press(0, "Answer");
  await expect(step(0)).toContainText("You would have to make up a year.");
  for (const x of ["Search for who makes the Pixel", "Search for who runs that company", "Search for the year of birth", "Answer"]) await press(0, x);
  await expect(step(0)).toContainText("Done in 5 steps. 4 were enough.");
  await press(3, "With a brake");
  for (let k = 0; k < 5; k++) await press(3, "Next");
  await expect(step(3)).toContainText("A clear warning got it out.");
  await page.goto("/en/c/routing/");
  await press(0, "Fraud");
  await expect(step(0)).toContainText("It goes in “Common question”.");
  for (const x of ["Refund", "Fraud", "App problem", "Other"]) { await press(0, "Next"); await press(0, x); }
  await press(0, "Next");
  await expect(step(0)).toContainText("4 of 5 on the first try.");
  await page.goto("/en/c/parallelization/");
  await press(0, "All at once");
  await expect(step(0)).toContainText("You wait 12 min.");
  await press(2, "Most of them");
  await expect(step(2)).toContainText("It catches 2 of 3 problems, with no false alarms.");
  await page.goto("/en/c/mcp/");
  await press(0, "4 apps, 6 systems");
  await expect(step(0)).toContainText("24 connectors to build.");
  await press(0, "With MCP");
  await expect(step(0)).toContainText("10 connectors to build.");
  await page.goto("/en/c/agent-reliability/");
  await press(0, "20");
  await expect(step(0)).toContainText("36 of 100 reach the end.");
});

test("the lessons about measuring quality can be played: groups, checks, the cut, luck", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/eval-driven-development/");
  await expect(step(1)).toContainText("It goes up 7 points.");
  await press(1, "By group");
  await expect(step(1)).toContainText("But it got worse in: Refunds.");
  await page.goto("/en/c/error-analysis/");
  for (let k = 0; k < 7; k++) { await press(2, "Old data"); await press(2, "Next"); }
  await expect(step(2)).toContainText("The biggest group is “Old data”: 3 of 7.");
  await page.goto("/en/c/deterministic-graders/");
  await press(2, "That it's the same text");
  await expect(step(2)).toContainText("It catches 3 of 3 problems, with 1 false alarm.");
  await page.goto("/en/c/classification-metrics/");
  await expect(step(1)).toContainText("4 of 7");
  await press(1, "80");
  await expect(step(1)).toContainText("2 of 2");
  await expect(step(1)).toContainText("2 of 4");
  await page.goto("/en/c/nondeterminism/");
  for (let k = 0; k < 4; k++) await press(0, "Measure again");
  await expect(step(0)).toContainText("Measured 5 times");
  await expect(step(0)).toContainText("The real figure was always 80%.");
  await press(4, "9 of 10"); await press(4, "3"); await press(4, "That all of them work");
  await expect(step(4)).toContainText("About 73 of 100 tasks turn out well.");
});

test("the lessons about running a model for real can be played: the wait, the bill, the guilty step", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/inference-metrics/");
  await press(0, "It starts late"); await press(0, "Ask");
  await expect(step(0)).toContainText("Waiting…");
  await expect(step(0).getByRole("button", { name: "Ask", exact: true })).toBeDisabled();
  await expect(step(0)).toContainText("First word: 4 s. Finished:", { timeout: 15_000 });
  await press(3, "Almost all (p95)");
  await expect(step(3)).toContainText("19 of 20 waited 6.2 s or less.");
  await page.goto("/en/c/prefill-decode/");
  await expect(step(4)).toContainText("The longest silence: ~1 s.");
  await press(4, "In 16 pieces");
  await expect(step(4)).toContainText("The longest silence: ~0.09 s.");
  await page.goto("/en/c/token-economics/");
  await expect(step(2)).toContainText("$18,000");
  await press(2, "Don't read the same thing twice"); await press(2, "Send half the documents");
  await expect(step(2)).toContainText("$10,161");
  await expect(step(2)).toContainText("You pay 44% less.");
  await page.goto("/en/c/api-vs-self-host/");
  await expect(step(2)).toContainText("Cheaper: The API.");
  await press(2, "100 billion");
  await expect(step(2)).toContainText("Cheaper: Your own GPUs. You save $5,760.");
  await page.goto("/en/c/llm-observability/");
  await step(1).getByRole("button", { name: /^The model writes/ }).click(); await press(1, "It was this one");
  await expect(step(1)).toContainText("Keep looking.");
  await step(1).getByRole("button", { name: /^Search the documents/ }).click(); await press(1, "It was this one");
  await expect(step(1)).toContainText("It was “Search the documents”.");
});

test("the lessons about searching in depth can be played: notes, walk, zones, places, wall, words, copy", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  const walk = async (i: number) => { const go = step(i).getByRole("button", { name: "Ask the next one", exact: true }); for (let k = 0; k < 30 && (await go.count()); k++) await go.click(); };
  await page.goto("/en/c/contextual-retrieval/");
  await expect(step(0)).not.toContainText("Now it says who and when.");
  await press(0, "With a note");
  await expect(step(0)).toContainText("Now it says who and when.");
  await page.goto("/en/c/ann-indexes/");
  await walk(0); await expect(step(0)).toContainText("But the closest was another one");
  await press(1, "The 2 closest"); await walk(1); await expect(step(1)).toContainText("You arrived, and it really is the closest.");
  await expect(step(3)).toContainText("on the other side of the border");
  await press(3, "The 2 closest"); await expect(step(3)).toContainText("Now it did find the closest one");
  await page.goto("/en/c/rag-evaluation/");
  await expect(step(1)).toContainText("There's a page that the search didn't even bring.");
  for (let q = 0; q < 3; q++) { const up = step(1).getByRole("button", { name: /^Up/ }).nth(q); for (let k = 0; k < 11 && (await up.isEnabled()); k++) await up.click(); }
  await expect(step(1)).toContainText("Perfect: always the first one.");
  await page.goto("/en/c/graphrag/");
  for (const name of ["Marta bought: order 512.", "Order 512 left on truck 7."]) await press(0, name);
  await expect(step(0)).toContainText("You can't get from one to the other yet.");
  await press(0, "Truck 7 went into the repair shop."); await expect(step(0)).toContainText("The threads did.");
  await page.goto("/en/c/late-interaction/");
  await press(1, "Note on E-1043"); await press(1, "E-1043"); await expect(step(1)).toContainText("Word by word, “Note on E-1043” wins.");
  await page.goto("/en/c/index-lifecycle/");
  await expect(step(0)).toContainText("0 of 100");
  await step(0).getByRole("button").nth(1).click(); await expect(step(0)).toContainText("70 of 100");
  await step(0).getByRole("button").nth(3).click(); await expect(step(0)).toContainText("3 of 100");
});

test("the lessons about bigger agents can be played: table, crew, drafts, plan, notebook, bridge, power cut, screen", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/context-engineering/");
  await expect(step(0)).toContainText("15 of 9");
  for (const name of [/^Frying pan/, /^Eggs/, /^Cake flour/, /^Plates/]) await press(0, name);
  await expect(step(0)).toContainText("Exactly what this step needs, and nothing else.");
  await page.goto("/en/c/orchestrator-workers/");
  await press(0, "The whole house"); await expect(step(0).getByText("Nobody did it")).toHaveCount(3);
  await press(0, "A model, after reading it"); await expect(step(0).getByText("Nobody did it")).toHaveCount(0);
  await page.goto("/en/c/evaluator-optimizer/");
  for (let k = 0; k < 2; k++) await press(0, "Correct it");
  await expect(step(0)).toContainText("draft 2, not the last one");
  await press(0, "“This is missing, here”"); for (let k = 0; k < 2; k++) await press(0, "Correct it");
  await expect(step(0)).toContainText("It passes on draft 3.");
  await page.goto("/en/c/planning/");
  for (let k = 0; k < 3; k++) await step(0).locator("button.btn-solid").click();
  await expect(step(0)).toContainText("The fish has gone bad.");
  await step(0).getByRole("button").nth(1).click(); await expect(step(0)).toContainText("8 steps");
  await step(0).getByRole("button").nth(2).click(); await expect(step(0)).toContainText("6 steps");
  await page.goto("/en/c/agent-memory/");
  await press(0, "Only the facts"); await expect(step(0)).toContainText("disagree");
  await press(0, "The facts, corrected"); await expect(step(0)).toContainText("The notebook: 3 notes");
  await page.goto("/en/c/multi-agent/");
  for (const name of ["The height", "How thick it is"]) await press(0, name);
  await expect(step(0).getByRole("img")).toHaveAccessibleName(/1 thing that doesn't match/);
  await press(0, "The railing"); await expect(step(0)).toContainText("Now it's one bridge.");
  await page.goto("/en/c/durable-agents/");
  const buy = async () => { for (let k = 0; k < 3; k++) await press(0, "Do the next step"); await press(0, "Pull the plug"); for (const go = step(0).getByRole("button", { name: "Do the next step" }); await go.count(); ) await go.click(); };
  await buy(); await expect(step(0)).toContainText("It paid twice!");
  await press(0, "Each finished step"); await press(0, "With a payment number");
  await buy(); await expect(step(0)).toContainText("It finished, in spite of the power cut.");
  await page.goto("/en/c/computer-use/");
  await press(0, "Column 1, row 4: News"); await expect(step(0)).toContainText("You pressed “News”.");
  for (const name of ["Column 4, row 2: Search", "Column 4, row 4: Close", "Column 4, row 4: Copy"]) await press(0, name);
  await expect(step(0)).toContainText("would have been a single call");
});

test("the lessons about the interview itself can be played: a treehouse, a cold house, a tent, a calculator, a fair, a cat", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/project-deep-dive/");
  await says(0, "1 of 5."); await press(0, "The flat-pack wardrobe"); await says(0, "2 of 5."); await press(0, "A tiny house in a tree"); await says(0, "5 of 5.");
  await page.goto("/en/c/problem-decomposition/");
  await says(0, "It could be 6 things."); await press(0, "In which room?"); await says(0, "3 left."); await press(0, "Always, or just sometimes?"); await press(0, "What have you tried?"); await says(0, "The bedroom window doesn't close: $10.");
  await press(0, "Again"); await says(0, "It could be 6 things.");
  await page.goto("/en/c/design-review/");
  await press(0, "I'd go to the beach"); await says(0, "One more."); await press(0, "The tent's for two, and there are four of you"); await says(0, "Something's still gone wrong."); await press(0, "I'd go to the beach"); await press(0, "Where you're going there isn't any water"); await says(0, "A lovely weekend.");
  await page.goto("/en/c/ai-assisted-interviews/");
  await says(0, "7 of 10."); await press(0, "I type, and see if it makes sense"); await says(0, "10 of 10."); await press(0, "You may not"); await says(0, "Zero."); await press(0, "By hand"); await says(0, "5 of 10.");
  await page.goto("/en/c/take-home-craft/");
  await says(0, "45 of 100."); await press(0, "Paint the little trees · 70 min"); for (const what of [/^Try it out/, /^A card/, /^A note/]) await press(0, what); await says(0, "100 of 100."); await press(0, "Put in little lights · 45 min"); await says(0, "15 minutes over.");
  await page.goto("/en/c/async-communication/");
  await says(0, "The cat's waited 24 hours."); await press(0, "Can you feed the cat today, before 8?"); await says(0, "The cat's waited 18 hours."); for (const what of [/^The key/, /^Food/, /^If it won't/]) await press(0, what); await says(0, "It's eaten today.");
});

test("the lessons about working with a customer can be played: a loan, a door, two books, a recipe, a gym, bikes", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/customer-pilots/");
  await says(0, "It's still there."); await press(0, "“I'll keep it if I bake 3 loaves a week”"); await says(0, "6 loaves: you keep it. $150."); await press(0, "The last"); await says(0, "1 loaf: you give it back.");
  await page.goto("/en/c/customer-demos/");
  await press(0, /^Who we are/); await says(0, "They're still listening."); await press(0, /^Their rug/); await says(0, "4 minutes, and the door's closed."); await press(0, "Again"); await press(0, /^Their rug/); await says(0, "They've seen their own rug."); await press(0, /^The 12 brushes/); await says(0, "They're asking you when you can come back.");
  await page.goto("/en/c/enterprise-integration/");
  await says(0, "Ana's new phone is gone."); await press(0, "Every night"); await says(0, "Ana's new phone is gone."); await press(0, "At once"); await says(0, "It went well, this time."); await press(0, "The fridge is in charge of phone numbers, and your cell of streets"); await says(0, "Right, and from the first day."); await press(0, "Every night"); await says(0, "1 day with something wrong.");
  await page.goto("/en/c/customer-cloud/");
  await says(0, "The easiest for you."); await press(0, "20"); await press(0, "In theirs: I go each time"); await says(0, "40 hours going from door to door"); await press(0, "In theirs: I leave a sheet, and they follow it"); await says(0, "But 4 still haven't looked at the new sheet");
  await page.goto("/en/c/adoption-value/");
  await says(0, "60 people signed up!"); await press(0, "More posters: more people sign up"); await says(0, "It still loses $40 a month."); await press(0, "A neighbor waits for you there: more people stay"); await says(0, "Now it's worth it: $140 a month.");
  await page.goto("/en/c/workshops-enablement/");
  await says(0, "1 rides."); await press(0, "10 minutes"); await says(0, "5 ride."); await press(0, "Whoever can already ride helps too"); await says(0, "All of them, with 10 minutes to spare.");
});

test("the lessons about getting work done can be played: a parade, a plane, repairs, toys, a CV, a contest", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/leading-projects/");
  await says(0, "3 of 4 ready. How well it's going!"); await press(0, "The end"); await says(0, "5 weeks late."); await press(0, "The motor: nobody's ever made it"); await says(0, "Ready, with 1 week to spare.");
  await page.goto("/en/c/planning-estimation/");
  await says(0, "5 times of 10."); await press(0, "60 min before"); await says(0, "8 times of 10, and a coffee."); await press(0, "95 min before"); await says(0, "you'd be there 41 minutes early");
  await page.goto("/en/c/prioritization/");
  for (const what of [/^The roof/, /^The fridge/, /^The bike/]) await press(0, what); await says(0, "$350. There's a better order.");
  await press(0, "Again"); for (const what of [/^The fridge/, /^The roof/, /^The bike/]) await press(0, what); await says(0, "$280. It can't be less.");
  await page.goto("/en/c/engineering-metrics/");
  await says(0, "60 toys! A record!"); await press(0, "10 cents for each minute tidying"); await says(0, "2 hours, for one room."); await press(0, "Nothing: you look at the room together"); await says(0, "12 minutes, and it's tidy.");
  await page.goto("/en/c/code-review/");
  await says(0, "It goes out as it was."); await press(0, "All of it, as you come across it"); await says(0, "3 things corrected."); await press(0, "First what can't go out like that"); await says(0, "Now they can call.");
  await page.goto("/en/c/hiring-interviews/");
  await says(0, "Leo wins."); await press(0, "Out loud. The new judge starts"); await says(0, "Vera wins. Now they copy the new judge."); await press(0, "Each one writes first, then they talk"); await says(0, "Now there are four opinions.");
});

test("the lessons about leading can be played: a kitchen, neighbors, a mechanic, a leak, friends, a story", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/staff-role/");
  await says(0, "Cooking wins."); await press(0, "First, a day with each of the 4 cooks"); await says(0, "20 dishes fewer."); await press(0, "a month (20 days)"); await says(0, "340 dishes more.");
  await page.goto("/en/c/influence/");
  await says(0, "1 in favor. There's no lift."); await press(0, "Ground floor"); await says(0, "2 in favor, and you need 4."); await press(0, "Third floor"); await press(0, "The night nurse"); await says(0, "4 in favor. It goes through."); await press(0, "The baby's family"); await says(0, "The meeting lasts ten minutes.");
  await page.goto("/en/c/tradeoff-communication/");
  await says(0, "is it serious?"); await press(0, "First, what to do"); await says(0, "Now you can decide."); await press(0, "As they found it out"); await press(0, "30 seconds"); await says(0, "because you weren't in a hurry.");
  await page.goto("/en/c/incident-leadership/");
  await says(0, "210 liters."); await press(0, "One person, who doesn't touch the water"); await says(0, "150 liters."); await press(0, "Turn off the main tap"); await says(0, "20 liters, and a mop.");
  await page.goto("/en/c/mentoring/");
  await press(0, "You explain it"); await says(0, "That's it."); await press(0, "Leo"); await press(0, "You explain it"); await says(0, "That isn't what's missing."); await press(0, "You ask questions"); await press(0, "Vera"); await press(0, "You open a door"); await says(0, "All three were stuck");
  await page.goto("/en/c/behavioral-star/");
  await says(0, "More than 60 seconds."); await press(0, /^My cousin was coming/); await says(0, "It fits, and there's still something"); await press(0, /^The bakery opened/); await says(0, "50 seconds, and it says it all.");
});

test("the lessons about deciding can be played: a fridge, a plan, odd things, a tattoo, a moped, a mess, a robot, an app, juices", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/technical-strategy/");
  await says(0, "120 minutes."); await press(0, "“Let's all live well together!”"); await says(0, "120 minutes, the same."); await press(0, /^“You use it/); await says(0, "5 of 6, without talking.");
  await page.goto("/en/c/design-docs/");
  await says(0, "$8,000."); await press(0, "Your best friend"); await says(0, "Look for whoever could say no."); for (const who of ["Whoever cooks", "Your grandma, in a wheelchair", "The electrician", "The plumber"]) await press(0, who); await says(0, "It's all been put right with a rubber.");
  await page.goto("/en/c/adrs/");
  await says(0, "You've broken 2."); await press(0, "Leave it all, just in case"); await says(0, "2 things are useless"); await press(0, "Read the note that's with each one"); await says(0, "You know which are needed, and which aren't.");
  await page.goto("/en/c/one-way-doors/");
  await says(0, "15 days thinking."); await press(0, "None: first idea"); await says(0, "201 days undoing."); await press(0, "Only the ones that are hard to undo"); await says(0, "7 days in all.");
  await page.goto("/en/c/build-vs-buy/");
  await press(0, "3 years"); await says(0, "The moped wins, by $5,640!"); await press(0, "And petrol, repairs and insurance"); await says(0, "The company wins, by $840.");
  await page.goto("/en/c/tech-debt/");
  await says(0, "10 minutes a month."); await press(0, "With whatever loses you most time"); await says(0, "230 minutes, every month.");
  await page.goto("/en/c/ai-strategy/");
  await says(0, "“Welcoming guests”."); await press(0, "Adding up the marks"); await says(0, "“Cooking breakfast”."); await press(0, "Multiplying the marks"); await says(0, "“Taking up towels”.");
  await page.goto("/en/c/ai-assisted-engineering/");
  await says(0, "It saves you 8 minutes."); await press(0, "I compare with last month"); await says(0, "It saves you 6 minutes."); await press(0, "And with a neighbor who hasn't got the app"); await says(0, "It costs you 4 minutes.");
  await page.goto("/en/c/ai-finops/");
  await says(0, "March is the worst."); await press(0, "What each juice costs me"); await says(0, "No: April is the worst.");
});

test("the lessons that design a platform or a ranking can be played: taxis, robots, hairdressers, boots, books, a feed, a wall, doubts, sieves, driving", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/case-ai-platform/");
  await says(0, "Only one team stops."); await press(0, "Everybody, with the same card"); await says(0, "Nobody's got a taxi."); await press(0, "Reception, and each team has its card"); await press(0, "The bill's three times bigger"); await says(0, "It was Sales.");
  await page.goto("/en/c/case-eval-platform/");
  await says(0, "9 to 1. What a beating!"); await press(0, "You drop 10 crumbs again"); await says(0, "Would you buy it because of that?"); await press(0, "5 goes"); await says(0, "41 to 33: B is better.");
  await page.goto("/en/c/case-inference-platform/");
  await says(0, "The cut's explained 7 times."); await press(0, "Always whoever knows their cut"); await says(0, "somebody spends 55 minutes there."); await press(0, "Whoever would finish first"); await says(0, "Nobody takes more than 30 minutes.");
  await page.goto("/en/c/case-semantic-search/");
  await says(0, "you can't take any."); await press(0, "Before they go to the storeroom"); await says(0, "3 pairs, and 2 disappointments."); await press(0, "Straight away"); await says(0, "5 pairs, all in your size.");
  await page.goto("/en/c/case-recommendations/");
  await press(0, "100"); await says(0, "1000 hours. You need 125 people."); await press(0, "Once, when they arrive, and you write a card"); await says(0, "18 hours, with 100 customers.");
  await page.goto("/en/c/case-feed-ranking/");
  await says(0, "The joke that's everywhere is first."); await press(0, "How many people comment on it"); await says(0, "The quarrel is first."); await press(0, /^All of it/); await says(0, "The wedding, then the street, then the rest.");
  await page.goto("/en/c/case-ads-ctr/");
  await press(0, "Whoever interests most people"); await says(0, "each balloon leaves you 5 cents."); await press(0, "What it pays × how many"); await says(0, "$300, the most you can get."); await press(0, "24, too many"); await says(0, "You were expecting $480, and earned $160.");
  await page.goto("/en/c/case-fraud-detection/");
  await says(0, "$944."); await press(0, "Nobody who's doubted more than 10 in 100"); await says(0, "$158. Better, and very odd."); await press(0, "For each one, whatever costs least"); await says(0, "$36.");
  await page.goto("/en/c/case-content-moderation/");
  await press(0, "Somebody who knows the rules, at 1 cent a note"); await says(0, "$100 a day."); await press(0, "A quick look: it settles what's clear"); await says(0, "25 min for people, and $6."); await press(0, "A list of notes that were already banned"); await says(0, "25 min for people, and $3.");
  await page.goto("/en/c/case-autonomy-data-engine/");
  await says(0, "They pass, with 94."); await press(0, "If there's 85 or more on each road"); await says(0, "They don't pass"); await press(0, "What goes worst"); await says(0, "They pass, and you'd get in the car.");
});

test("the lessons that design an assistant can be played: keys, refunds, a buffet, a whisper, a till, invoices, opinions, the library, calls, silences, a target", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/case-enterprise-rag/");
  await says(0, "can read what everybody earns."); await press(0, "Every minute"); await says(0, "Nearly."); await press(0, "It rings the archive to check"); await says(0, "That's it: the list each minute");
  await page.goto("/en/c/case-support-agent/");
  await says(0, "$530 given away."); await press(0, "The assistant, with a sign on the wall"); await says(0, "sign and all."); await press(0, "The till"); await says(0, "Nothing lost, and nobody left without an answer.");
  await page.goto("/en/c/case-chat-assistant/");
  await press(0, "3 trips each"); await says(0, "Nothing's changed."); await press(0, "1 kg each"); await says(0, "There's food for everybody");
  await page.goto("/en/c/case-coding-assistant/");
  await says(0, "7 times they thought for nothing."); await press(0, "When you stop for a moment"); await says(0, "all three are useful.");
  await page.goto("/en/c/case-text-to-sql/");
  await says(0, "$95. It looks like any other number"); await press(0, "The price"); await says(0, "But $40 and $35 are both right");
  await page.goto("/en/c/case-document-extraction/");
  await press(0, "That it adds up"); await press(0, "That the account's last digit fits"); await says(0, "One mistake still gets through."); await press(0, "That it's the usual account"); await says(0, "None gets through, and you look at 3 of 5.");
  await page.goto("/en/c/case-review-summarization/");
  await says(0, "The reader did as the note said."); await press(0, "A stroke on the list for each thing"); await says(0, "The prank only adds one stroke.");
  await page.goto("/en/c/case-deep-research/");
  await says(0, "250 pages on your desk."); await press(0, "Two pages: what matters, and where it says so"); await press(0, "5"); await says(0, "2 hours, and 10 pages.");
  await page.goto("/en/c/case-answer-engine/");
  await press(0, "All at once"); await says(0, "because of a single shop."); await press(0, "After 5 seconds"); await says(0, "5 prices in 5 seconds.");
  await page.goto("/en/c/case-voice-agent/");
  await says(0, "It interrupts 2 times."); await press(0, "The sentence sounds finished"); await says(0, "It answers at once, and doesn't interrupt.");
  await page.goto("/en/c/case-eval-plan/");
  await says(0, "Six out of six!"); await press(0, "Before shooting"); await says(0, "Ana is good."); await press(0, "Leo"); await says(0, "Leo needs to practice.");
});

test("the lessons that design something that counts can be played: letters, a fridge, flyers, a vote, a line of players", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/case-message-queue/");
  await says(0, "Ana, Luis and Mia got letter 2 before letter 1"); await press(0, "Always the same line for each person"); await press(0, "6"); await says(0, "2 clerks have nothing to do."); await press(0, "4"); await says(0, "All in order, and in 4 minutes.");
  await page.goto("/en/c/case-metrics-monitoring/");
  await press(0, "It breaks at 10:08"); await press(0, "Only when it changes"); await says(0, "You can't tell."); await press(0, "A dot if it's the same, and if not, how much it changed"); await says(0, "You can tell straight away.");
  await page.goto("/en/c/case-ad-click-aggregator/");
  await says(0, "$17, and only 10 people came."); await press(0, "You look at its number: if you've already got it, no"); await press(0, "You erase that minute's number, and write it again"); await says(0, "one's missing"); await press(0, "Count the whole box at night"); await says(0, "$10: exactly right.");
  await page.goto("/en/c/case-top-k/");
  await press(0, "The first 2"); await says(0, "It isn't true: mango got 24."); await press(0, "All the votes for some flavors"); await press(0, "Only the first"); await says(0, "Mango, with 24.");
  await page.goto("/en/c/case-leaderboard/");
  await press(0, "Leo"); await says(0, "You have to count 13 people."); await press(0, "With a sign every four people"); await says(0, "4 looks, and 3 signs to change.");
});

test("the lessons that design a service can be played: ice creams, recipes, neighbors, waiters, a till, a courier, jackets, supper, a list in pieces", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/case-rate-limiter/");
  for (const [how, end] of [["Each stand keeps its own count", "20 ice creams."], ["One person at the board says yes or no, and notes it", "5, not one more."]]) { await press(0, how); await press(0, "Until there are no more"); await says(0, end); }
  await page.goto("/en/c/case-web-crawler/");
  await says(0, "3 people at Ana's door at once."); await press(0, "A line for each door"); await press(0, "Remember it and skip it"); await says(0, "All the recipes in 5 minutes");
  await page.goto("/en/c/case-kv-store/");
  await says(0, "You read “Dinner: Monday”."); for (const k of [0, 1]) await step(0).getByRole("button", { name: "2", exact: true }).nth(k).click(); await press(0, "Out"); await says(0, "It always works, even with one of them out.");
  await page.goto("/en/c/case-distributed-cache/");
  await press(0, "One's missing"); await says(0, "14.5 questions: nearly 3 times as many."); await press(0, "One's missing, but there's a stand-in"); await says(0, "The kitchen hasn't noticed.");
  await page.goto("/en/c/case-payment-system/");
  for (const x of ["It's the same order: 8812", "Ask the bank: “what happened to 8812?”", "I've already noted that one"]) await press(0, x); await says(0, "One payment and one cake.");
  await page.goto("/en/c/case-digital-wallet/");
  await press(0, "The light goes out"); await says(0, "$40 out of nowhere."); await press(0, "Take it from Ana, and note that it's on the way"); await press(0, "The light's back"); await says(0, "Luis has it.");
  await page.goto("/en/c/case-ticket-booking/");
  await press(0, "It's yours for 10 minutes"); for (let k = 0; k < 7; k++) await press(0, "What happens next?"); await says(0, "Three seats, all three sold.");
  await page.goto("/en/c/case-job-scheduler/");
  await press(0, "He does it, and falls asleep before ticking it off"); await says(0, "Two suppers."); await press(0, "The same, and look at the bowl first"); await says(0, "One supper.");
  await page.goto("/en/c/case-file-sync/");
  await press(0, "Add “salt” at the start"); await says(0, "Almost everything, for a single word."); await press(0, "After each comma"); await says(0, "Only the new piece.");
});

test("the lessons that design a product can be played: coats, news on paper, a group chat, a phone at night, a café, a film, taxis, tourists, a sentence", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/case-url-shortener/");
  await press(0, "All ten"); await says(0, "Two coats with number 42."); await press(0, "A block of 100 tickets each"); await press(0, "All ten"); await says(0, "No repeats, and nobody waits.");
  await page.goto("/en/c/case-news-feed/");
  await press(0, "A singer, with 20,000 fans"); await says(0, "20,000 copies for a single piece of news."); await press(0, "Friends to the letterbox, the singer on a board"); await says(0, "you make 2 stops.");
  await page.goto("/en/c/case-chat-system/");
  await says(0, "The yes seems to be about “Shall we sell the car?”"); await press(0, "As they arrive"); await press(0, "Mia"); await says(0, "“No way!” arrives last"); await press(0, "By a number"); await says(0, "The same conversation on all three.");
  await page.goto("/en/c/case-notification-system/");
  for (const x of ["No adverts at night", "What's urgent goes first", "Never the same one twice"]) await press(0, x); await says(0, "Three rings, and the code goes first.");
  await page.goto("/en/c/case-typeahead/");
  await press(0, "Another letter"); await says(0, "With a single letter you go through 2,600 tickets."); await press(0, "With a card ready for each beginning"); await says(0, "You look at one card");
  await page.goto("/en/c/case-video-streaming/");
  for (let k = 0; k < 10; k++) await press(0, "Good"); await says(0, "looking at a still picture."); await press(0, "Let the app do it"); await says(0, "Not one stop");
  await page.goto("/en/c/case-ride-hailing/");
  await press(0, "Ana"); await says(0, "on the other side of the river."); await press(0, "Leo"); await says(0, "Leo is there in 4 minutes.");
  await page.goto("/en/c/case-proximity-service/");
  for (const [how, end] of [["For each exact spot", "Eight people, eight lists."], ["For each block", "8 people, and 3 lists."]]) { await press(0, how); await press(0, "All eight"); await says(0, end); }
  await page.goto("/en/c/case-collaborative-editing/");
  for (const [how, end] of [["Each one is applied as it comes", "in the middle of a word."], ["The second one is adjusted", "both read the same."]]) { await press(0, how); await press(0, "They both write at once"); await press(0, "Send the changes"); await says(0, end); }
});

test("the lessons about teaching a model can be played: a trivia team, a repair shop, a critic, letters, eight tries, a box of cards, a piano, a trip, shelves, tables", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/scaling-laws/");
  await press(0, "18 friends, 20 books each"); await says(0, "The best balance: the fewest misses."); await press(0, "50"); await says(0, "$9,360 in all."); await press(0, "9 friends, 40 books each"); await says(0, "the small team that has read a lot wins.");
  await page.goto("/en/c/moe/");
  await press(0, "16"); await says(0, "Two with a queue, and 6 waiting."); await press(0, "They're shared out"); await says(0, "Sixteen things, and nobody waits.");
  await page.goto("/en/c/rlhf/");
  for (const [how, end] of [["As far as they like", "10 from the critic, and nobody eats it."], ["Never far from the original recipe", "It stopped where it was good."]]) { await press(0, how); for (let k = 0; k < 5; k++) await press(0, "Cook to please the critic more"); await says(0, end); }
  await page.goto("/en/c/dpo/");
  for (let k = 0; k < 2; k++) await step(0).getByRole("button", { name: "Show this pair" }).first().click(); await says(0, "Friendly… and endless."); for (let k = 0; k < 2; k++) await step(0).getByRole("button", { name: "Show this pair" }).first().click(); await says(0, "Friendly and short.");
  await page.goto("/en/c/rlvr/");
  await press(0, "A hard one"); await says(0, "All eight wrong."); await press(0, "Again"); for (const x of ["A medium one", "A medium one", "A medium one", "A hard one"]) await press(0, x); await says(0, "Done in 4 rounds.");
  await page.goto("/en/c/data-curation/");
  for (const x of ["The repeated ones", "The almost identical ones", "The blurry or wrong ones"]) await press(0, x); await says(0, "The mark is higher than what the child knows."); await press(0, "The ones in Friday's exam"); await says(0, "5 cards, 10 minutes");
  await page.goto("/en/c/catastrophic-forgetting/");
  await press(0, "All ten days"); await says(0, "Now listen to everything."); await press(0, "Everything"); await says(0, "The old ones have dropped from 9 to 3.0."); await press(0, "One day in five, the old ones"); await press(0, "All ten days"); await says(0, "the old ones are still there.");
  await page.goto("/en/c/continued-pretraining/");
  await press(0, "A guide in your pocket"); await press(0, "A course in manners"); await says(0, "4 of 5, in 2 weeks."); await press(0, "A year living there"); await says(0, "You can do everything.");
  await page.goto("/en/c/embedding-finetuning/");
  await press(0, "The closest one of all"); await says(0, "Worse than without cards."); await press(0, "One that's easily confused"); await says(0, "6 of 6");
  await page.goto("/en/c/distributed-training/");
  await press(0, "8"); await says(0, "the same pieces still fall off."); await press(0, "One part of the puzzle"); await says(0, "It fits, with room for 66.");
});

test("the lessons about keeping AI safe and fair can be played: a building, your own house, jars, a waiter, a door, a law, an inspector, a crayon, four signs", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/tenant-isolation/");
  for (const [door, end] of [["Mailboxes", "2 still get through"], ["Front desk", "1 still gets through"], ["Storeroom", "Nobody gets another flat's things."]]) { await press(0, door); await says(0, end); }
  await page.goto("/en/c/red-teaming/");
  await press(0, "The key under the mat"); await press(0, "The kitchen window"); await press(0, "Mend what I've found"); await says(0, "there's another way in"); await press(0, "Have the house painted"); await press(0, "The kitchen window"); await says(0, "It's open again!");
  await page.goto("/en/c/supply-chain/");
  await press(0, /^Lasagne/); await press(0, "Open the restaurant"); await says(0, "2 bad dishes have been served."); await press(0, "Yes, on every dish"); await press(0, /^Pizza/); await press(0, /^Rice/); await press(0, "Open the restaurant"); await says(0, "you've only thrown away the bad ones.");
  await page.goto("/en/c/alignment/");
  await press(0, "The customers, with tips"); await says(0, "enjoy your meal!"); await press(0, /^A written rule/); await says(0, "Don't eat it.");
  await page.goto("/en/c/responsible-ai/");
  await says(0, "91 of every 100"); await press(0, "Each group"); await says(0, "It works badly for: children and people in wheelchairs."); await press(0, "110 cm"); await says(0, "Each group is close to the best one");
  await page.goto("/en/c/eu-ai-act/");
  await press(0, "Choose who gets the job"); await says(0, "study the risks"); await press(0, "A model that writes"); await says(0, "the step is the same.");
  await page.goto("/en/c/ai-risk-frameworks/");
  for (const [how, end] of [["From memory", "You can show 1 of 5."], ["They write themselves", "You can show 5 of 5."]]) { await press(0, how); await press(0, "Let the inspector in"); for (let k = 0; k < 4; k++) await press(0, "Next question"); await says(0, end); }
  await page.goto("/en/c/agent-sandboxing/");
  for (const [where, end] of [["Anywhere", "They got everywhere."], ["In the bedroom, with the door open", "They found the door."], ["In the bedroom, with the door closed", "you'd left something valuable inside."]]) { await press(0, where); await press(0, "Give them the crayon"); await press(0, "An hour later"); await says(0, end); }
  await page.goto("/en/c/mcp-security/");
  await press(0, "Yes, four letters"); await press(0, "Let them in, and wait until Thursday"); await step(0).getByRole("button", { name: "This one" }).nth(2).click(); await says(0, "The four letters gave it away");
});

test("the lessons about systems with AI inside can be played: pizza on Fridays, a shopping list, a kitchen, a new cook, a restaurant that writes things down, sketches, a calculator", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/llm-resilience/");
  await press(0, "Another Friday"); await press(0, "All the Fridays"); await says(0, "4 Fridays without dinner."); await press(0, "…and a frozen pizza"); await press(0, "All the Fridays"); await says(0, "1 Friday without dinner."); await press(0, "Yes, last month"); await press(0, "All the Fridays"); await says(0, "Dinner every Friday.");
  await page.goto("/en/c/agent-authz/");
  for (const [what, end] of [["Your whole wallet", "You've lost $680."], ["A card, up to $100 each time", "You've lost $80."], [/^A paper/, "You've lost nothing."]] as const) { await press(0, what); await press(0, "Go to the first shop"); for (let k = 0; k < 3; k++) await press(0, "Next line"); await says(0, end); }
  await page.goto("/en/c/ai-caching-layers/");
  await says(0, "240 min"); for (const [what, end] of [["Sauces", "120 min"], ["Whole plates", "84 min"], ["Chopped vegetables", "166 minutes less."]]) { await press(0, what); await says(0, end); }
  await page.goto("/en/c/model-migrations/");
  await says(0, "The new one gets a better mark."); await press(0, "Dish by dish"); await says(0, "2 dishes have gone wrong."); await press(0, /^Ask: soup/); await press(0, /^Ask: spicy/); await says(0, "You've put one right, and another one"); await press(0, /^Ask: but/); await says(0, "All of them are right.");
  await page.goto("/en/c/data-flywheel/");
  for (const [how, end] of [["What the cook thinks", "163 people a month."], ["What gets the most complaints", "203 people a month."]]) { await press(0, how); for (let k = 0; k < 5; k++) await press(0, "Another month"); await says(0, end); }
  await page.goto("/en/c/vector-search-scale/");
  await press(0, "Black-and-white sketches"); await says(0, "but it's wrong: it was photo 7."); await press(0, "The best 4"); await says(0, "Right, with 3% of the room.");
  await page.goto("/en/c/edge-ai/");
  for (const x of [0, 0, 1, 0, 0, 1]) await press(0, x ? "Call the expert" : "Calculator"); await says(0, "you only paid when you had to.");
});

test("the lessons about puzzles that need a method can be played: a maze, getting dressed, teams that join, a cheap trip, a staircase, change, four cats, contacts, a shelf", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/graph-traversal/");
  await press(0, "One more minute"); await press(0, "To the end"); await says(0, "A way of 24 steps."); await press(0, "A group that splits up"); await press(0, "To the end"); await says(0, "A way of 8 steps.");
  await page.goto("/en/c/topological-sort/");
  await press(0, /^Shoes/); await says(0, "Shoes: not yet."); for (const x of [/^Socks/, /^Trousers/, /^Shirt/, /^Shoes/, /^Tie/, /^Jacket/]) await press(0, x); await says(0, "All dressed."); await press(0, "And the shirt goes over the jacket"); for (const x of [/^Socks/, /^Trousers/, /^Shoes/]) await press(0, x); await says(0, "You're stuck.");
  await page.goto("/en/c/union-find/");
  for (const [how, far] of [["The first team follows the second", "Ana took 6 steps."], ["The smaller team follows the bigger one", "Eva took 2 steps."]]) { await press(0, how); for (let k = 0; k < 7; k++) await press(0, /^Join /); await press(0, /^Ask /); await says(0, far); }
  await page.goto("/en/c/shortest-paths/");
  await press(0, "To Lake, $1"); await press(0, "To Beach, $10"); await says(0, "there's a trip for $7"); await press(0, "Again"); for (const x of [/^To Market/, /^To Port/, /^To Beach/]) await press(0, x); await says(0, "That's the cheapest one.");
  await page.goto("/en/c/dynamic-programming/");
  for (const way of [[1, 1, 1, 1], [1, 1, 2], [1, 2, 1], [2, 1, 1], [2, 2]]) for (const n of way) await press(0, n === 1 ? "Up 1 step" : "Up 2 steps"); await says(0, "That's all of them: 5.");
  await page.goto("/en/c/greedy/");
  await press(0, "25, 10 and 1"); for (const n of [25, 10, 1, 1, 1, 1, 1]) await press(0, `${n}¢`); await says(0, "It can be done with 4."); await press(0, "Again"); for (let k = 0; k < 4; k++) await press(0, "10¢"); await says(0, "It can't be done with fewer.");
  await page.goto("/en/c/backtracking/");
  await press(0, "Row 1, column 1"); await press(0, "Row 2, column 2"); await says(0, "Two of them see each other."); await press(0, "Row 2, column 2: a cat"); await press(0, "Row 1, column 1: a cat"); for (const [r, c] of [[1, 2], [2, 4], [3, 1], [4, 3]]) await press(0, `Row ${r}, column ${c}`); await says(0, "Nobody sees anybody.");
  await page.goto("/en/c/tries/");
  for (const how of ["It reads the whole list", "Drawers, one for each letter"]) { await press(0, how); for (const c of "Carm") await press(0, c); await says(0, "Only Carmen is left."); } await says(0, "One drawer for each letter.");
  await page.goto("/en/c/design-data-structures/");
  await press(0, "Both things"); for (const x of ["Art", "History", "Cooking", "Music", "Art", "Maps"]) await press(0, `I need ${x}`); await says(0, "History leaves."); await says(0, "One look, always.");
});

test("the lessons about the pieces of a system can be played: a book, a video on a bus, a cabinet, lamps, a fast watch, a rumor, a pen, a tunnel, a doorbell, pizzerias, hotel cards, secret writing, a new recipe", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/cdn/");
  await press(0, "In a shop in each city"); await press(0, "Order from Tokyo"); await says(0, "Nobody there had asked for it"); await press(0, "Order from Tokyo"); await says(0, "It was on the shelf.");
  await page.goto("/en/c/object-storage/");
  await press(0, "In 4 parts"); await press(0, "One more minute"); await press(0, "One more minute"); await press(0, "The network drops"); await says(0, "Only the part that was on i"); await press(0, "All in one go"); await press(0, "One more minute"); await press(0, "The network drops"); await says(0, "Back to zero.");
  await page.goto("/en/c/storage-engines/");
  await press(0, "In a tray first"); for (const n of [42, 7, 88, 15, 63, 29, 91, 50, 11, 76, 34, 68]) await press(0, `File paper ${n}`); await says(0, "Only 3 trips."); await press(0, "Join the packs"); await says(0, "all 12 papers");
  await page.goto("/en/c/probabilistic-structures/");
  await press(0, "Ana?"); await says(0, "nobody has been added"); for (const x of ["Ana", "Leo", "Mia", "Sam"]) await press(0, `${x} is coming`); await press(0, "Max?"); await says(0, "Max: no, for sure."); await press(0, "Eva?"); await says(0, "Eva: maybe.");
  await page.goto("/en/c/clocks-ordering/");
  await press(0, "5 minutes fast"); await says(0, "Some answers come before the question."); await press(0, "By a number: the last one you saw, plus one"); await says(0, "Nobody looks at the time.");
  await page.goto("/en/c/gossip-membership/");
  await press(0, "300"); await press(0, "One person calls everyone"); await press(0, "To the end"); await says(0, "Everyone knows after 299 minutes."); await press(0, "Everyone tells 3 others"); await press(0, "To the end"); await says(0, "Everyone knows after 7 minutes.");
  await page.goto("/en/c/distributed-locks/");
  await press(0, "40 minutes"); await press(0, "Whatever is written"); await says(0, "Leo's work is gone."); await press(0, "Only the highest pen so far"); await says(0, "The late one stays out.");
  await page.goto("/en/c/stream-processing/");
  await press(0, "When it reaches you"); await says(0, "At 8:04 it looks like a crowd."); await press(0, "When it was sent"); await press(0, "1 min"); await says(0, "5 are missing."); await press(0, "3 min"); await says(0, "Every minute is right.");
  await page.goto("/en/c/realtime-delivery/");
  await press(0, "I go down every 5 minutes"); await says(0, "almost every trip is for nothing"); await press(0, "They ring the bell"); await says(0, "just in time");
  await page.goto("/en/c/geospatial-indexing/");
  await press(0, "At the station"); await press(0, "Those in my square"); await says(0, "There was one 100 m away."); await press(0, "My square and the ones around it"); await says(0, "the line no longer matters");
  await page.goto("/en/c/authn-authz/");
  await press(0, "That you have a card"); await says(0, "8 times somebody gets in"); await press(0, "And the desk says it's still good"); await says(0, "Everyone goes where they should.");
  await page.goto("/en/c/encryption-secrets/");
  await says(0, "MEET AT NINE"); await press(0, "Somebody finds the paper"); while (await step(0).getByRole("button", { name: "Try the next key" }).count()) await press(0, "Try the next key"); await says(0, "There are only 25 keys.");
  await page.goto("/en/c/deployment-strategies/");
  await press(0, "The one with lemon"); await press(0, "5 of every 100"); await press(0, "Give it to 5 of every 100"); await press(0, "Go back to the old one"); await says(0, "You stopped it in time.");
});

test("the lessons about services that keep working can be played: a counter, a rail, a payment, a busy phone, a card, a full restaurant, checkouts, a month, a fire, two questions, a late pizza, a pool, a cake, a kitchen, a fair", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/caching/");
  await press(0, "The last ones they asked for"); await press(0, "Open the shop"); await says(0, "5 of 12 were on the counter.");
  await page.goto("/en/c/queues-streams/");
  await step(0).getByRole("button", { name: /Next one/ }).first().click(); await says(0, "Whoever takes a ticket keeps it."); await press(0, "In a book"); await step(0).getByRole("button", { name: /Next one/ }).first().click(); await says(0, "Reading doesn't take anything away.");
  await page.goto("/en/c/idempotency/");
  await press(0, "Send"); await press(0, "Send it again"); await press(0, "Send it again"); await says(0, "Ana received $60."); await press(0, "The same number every time"); await press(0, "Send"); await press(0, "Send it again"); await press(0, "Send it again"); await says(0, "Ana received $20.");
  await page.goto("/en/c/retries-backoff/");
  await press(0, "After 1, 2, 4, 8 minutes"); await says(0, "They come back together, in waves"); await press(0, "The same, but at random"); await says(0, "40 of 40");
  await page.goto("/en/c/rate-limiting/");
  await press(0, "Simulator (6)"); await press(0, "Simulator (6)"); await says(0, "Come back in 1 minute."); await press(0, "Wait a minute"); await press(0, "Simulator (6)"); await says(0, "You've spent it all at once.");
  await page.goto("/en/c/backpressure-load-shedding/");
  for (let k = 0; k < 8; k++) await press(0, "30 more minutes"); await says(0, "nobody has eaten"); await press(0, "Only 10 waiting"); for (let k = 0; k < 8; k++) await press(0, "30 more minutes"); await says(0, "That's what you achieve by saying no.");
  await page.goto("/en/c/load-balancing/");
  for (const lane of [0, 0, 0, 1, 1, 1, 2, 0, 2]) await step(0).getByRole("button", { name: /This one/ }).nth(lane).click(); await says(0, "It can't be done better.");
  await page.goto("/en/c/slos/");
  await press(0, "Leave it for later"); for (let k = 0; k < 3; k++) await press(0, "Launch it"); await says(0, "You launched 3 and had 4 minutes left over.");
  await page.goto("/en/c/disaster-recovery/");
  await press(0, "23:00"); await says(0, "20 h"); await press(0, "Another shop, always ready"); await says(0, "You're paying for two shops.");
  await page.goto("/en/c/microservices/");
  await press(0, "Four stalls"); await press(0, "A customer wants four things"); await says(0, "Four lines and four bills.");
  await page.goto("/en/c/observability/");
  await press(0, "One delivery's path"); await says(0, "But it doesn't say why."); await press(0, "The courier's notes"); await says(0, "You need all three.");
  await page.goto("/en/c/multi-tenancy/");
  await press(0, "Flat 4 fills a pool"); await says(0, "3 are left without enough."); await press(0, "One tank, with a limit each"); await says(0, "Everyone has their part guaranteed");
  await page.goto("/en/c/api-design/");
  await press(0, "Decorate a cake"); await press(0, "Stay on the line"); await says(0, "The line goes dead at 60 seconds."); await press(0, "Leave your number"); await says(0, "Nobody waits and nobody asks.");
  await page.goto("/en/c/linux-troubleshooting/");
  await press(0, "The cutting board"); await says(0, "It isn't “The cutting board”."); await press(0, "The oven"); await says(0, "The oven. You looked 0 times.");
  await page.goto("/en/c/kubernetes-troubleshooting/");
  await step(0).getByRole("button", { name: /It says CAKES 2/ }).click(); await says(0, "between 2 stalls."); await step(0).getByRole("button", { name: /Getting ready/ }).click(); await says(0, "All three say CAKES and are open.");
});

test("the lessons about data in several places can be played: ticket offices, copies, a fire, drawers, waiters, a storm, coats, tabs, a statement, a trip, a phone book, two clinics, a corridor", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  const says = (i: number, text: string) => expect(step(i)).toContainText(text);
  await page.goto("/en/c/cap-pacelc/");
  await press(0, "Never sell without calling"); await says(0, "3 customers left without a ticket."); await press(0, "Sell with their own list"); await says(0, "One seat now has two owners.");
  await page.goto("/en/c/consistency-models/");
  await says(0, "It's there, it's gone, it's back."); await press(0, "Send only when all have it"); await says(0, "kept you waiting 9 seconds");
  await page.goto("/en/c/replication/");
  await press(0, "New order"); await press(0, "The notebook burns"); await says(0, "2 orders are lost."); await press(0, "When one copy has it"); await press(0, "The notebook burns"); await says(0, "No order is lost.");
  await page.goto("/en/c/sharding/");
  await press(0, "To write down today's orders"); await says(0, "They all go into one drawer."); await press(0, "By customer"); await press(0, "All of Ana's orders"); await says(0, "Ana alone fills it with 7 of the 16 orders.");
  await page.goto("/en/c/consistent-hashing/");
  await press(0, "A new waiter arrives"); await says(0, "9 of the 12 guests change waiter."); await press(0, "The next waiter around the table"); await press(0, "A new waiter arrives"); await says(0, "3 of the 12 guests change waiter.");
  await page.goto("/en/c/consensus/");
  await press(0, "4"); await press(0, "Ana"); await says(0, "Only one side can decide."); await press(0, "Leo"); await says(0, "Neither side can decide");
  await page.goto("/en/c/sql-vs-nosql/");
  await press(0, "The red ones"); await says(0, "8 of 8"); await press(0, "With a catalog"); await says(0, "3 of 8");
  await page.goto("/en/c/indexes/");
  await step(0).getByRole("button", { name: "By customer" }).click(); await says(0, "saves much more than it costs"); await step(0).getByRole("button", { name: "By date" }).click(); await says(0, "That's the best mix.");
  await page.goto("/en/c/event-driven/");
  await press(0, "Why is there so little?"); await says(0, "You can't tell."); await press(0, "Every movement"); await says(0, "You were charged for dinner twice!");
  await page.goto("/en/c/sagas-outbox/");
  for (let k = 0; k < 3; k++) await press(0, "Make the next booking"); await says(0, "you've already paid $730"); await press(0, "Cancel the hotel"); await press(0, "Cancel the flight"); await says(0, "The airline doesn't answer."); await press(0, "Cancel the flight"); await says(0, "Everything is canceled.");
  await page.goto("/en/c/query-plans/");
  await press(0, "Look them up one by one"); await says(0, "There were 400!"); await press(0, "Count them first"); await press(0, "Copy the whole phone book"); await says(0, "Only the count changed.");
  await page.goto("/en/c/postgres-rls/");
  await press(0, "Monthly report"); await says(0, "You're seeing 2 rows that aren't yours."); await press(0, "The table itself"); await says(0, "This screen forgot to filter too.");
  await page.goto("/en/c/schema-migrations/");
  await press(4, "Stand in line until it's empty"); await says(4, "29 people had to stop."); await press(4, "Give up after 2 s, try again later"); await says(4, "7 people had to stop.");
});

test("the lessons about looking after a model can be played: a year, a match, twin columns, a café, a freezer, a cake, dials, a bakery, videos, pipes", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/ml-lifecycle/");
  for (let k = 0; k < 12; k++) await press(0, "Next month"); await expect(step(0)).toContainText("and ended the year at 46."); await press(0, "Again");
  for (let k = 0; k < 12; k++) { if (k === 5 || k === 9) await press(0, "Teach it again"); await press(0, "Next month"); } await expect(step(0)).toContainText("you taught it again 2 times.");
  await page.goto("/en/c/feature-store/");
  await press(0, "1–2"); await expect(step(0)).toContainText("You're reading the future!"); await press(0, "Next"); await press(0, "1–1"); await expect(step(0)).toContainText("the last one written, at minute 41.");
  await page.goto("/en/c/training-serving-skew/");
  await press(0, "Orders in the queue"); await expect(step(0)).toContainText("The averages are the same."); await press(0, "Order by order"); await expect(step(0)).toContainText("They don't match in 4 of 5 orders."); await press(0, "It's this one"); await expect(step(0)).toContainText("It was “Orders in the queue”.");
  await page.goto("/en/c/drift/");
  for (const [k, v] of ["0.00", "0.01", "0.13", "0.31"].entries()) { await press(0, ["The same", "The same", "It's changing", "It's another one"][k]); await expect(step(0)).toContainText(`The number is ${v}.`); if (k < 3) await press(0, "Next week"); }
  await page.goto("/en/c/model-registry/");
  for (const x of ["The date", "The recipe", "What went into it", "That someone tasted it"]) await press(0, x); await press(0, "Close the freezer"); await expect(step(0)).toContainText("You can answer 4 of 4.");
  await page.goto("/en/c/experiment-tracking/");
  await press(0, "Medium"); await press(0, "30 min"); for (let k = 0; k < 4; k++) await press(0, "Bake it"); await press(0, "Make the best one again"); await expect(step(0)).toContainText("it got 61 instead of 86!");
  await page.goto("/en/c/ml-monitoring/");
  for (const x of ["Does it answer, and fast?", "Do the data arrive complete?", "How is the shop doing?"]) await press(0, x); await press(0, "Start the month"); await expect(step(0)).toContainText("It can't be done better with three");
  await page.goto("/en/c/batch-vs-realtime/");
  await step(0).getByRole("button", { name: "When they ask" }).nth(1).click(); await step(0).getByRole("button", { name: "Half and half" }).nth(2).click(); await expect(step(0)).toContainText("That's the best day you can have.");
  await page.goto("/en/c/recsys/");
  const video = step(0).locator("[class*=videos] button").first(); for (let k = 0; k < 6; k++) await video.click(); await expect(step(0)).toContainText("you never saw anything about space");
  await press(0, "Leave one place for something else"); for (let k = 0; k < 6; k++) await video.click(); await expect(step(0)).toContainText("you've seen all of them at some point");
  await page.goto("/en/c/data-platform/");
  await press(0, "It rains"); await expect(step(0)).toContainText("Mud in all 3 houses."); await press(0, "At the river"); await press(0, "It rains"); await expect(step(0)).toContainText("No house gets mud.");
});

test("the lessons about how models learn can be played: pizza, fog, exam, sheep, rent, orders, umbrella, tastes, lunches, stencil, party, noise", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/ml-fundamentals/");
  await press(0, "One that touches every dot"); await expect(step(0)).toContainText("0 min"); await press(0, "Bring this week's deliveries"); await expect(step(0)).toContainText("5.2 min");
  await press(0, "A straight line"); await expect(step(0)).toContainText("1.6 min");
  await page.goto("/en/c/gradient-descent/");
  await press(0, "Normal"); for (let k = 0; k < 3; k++) await press(0, "Take a step"); await expect(step(0)).toContainText("You're at the bottom, in 3 steps.");
  await press(0, "Huge"); for (let k = 0; k < 4; k++) await press(0, "Take a step"); await expect(step(0)).toContainText("In 4 jumps you've left the map.");
  await page.goto("/en/c/regularization/");
  for (let k = 0; k < 5; k++) await press(0, "Study another night"); await press(0, "Stop here"); await expect(step(0)).toContainText("Night 6: it was the best one!");
  await page.goto("/en/c/neural-networks/");
  for (const n of [1, 3, 4]) await press(0, `Fence ${n}`); await expect(step(0)).toContainText("Done, with 3 fences!");
  await page.goto("/en/c/gbdt/");
  await press(0, "Is it big?"); await expect(step(0)).toContainText("took you from $184 to $125."); await press(0, "Let the machine make 20 more"); await expect(step(0)).toContainText("small corrections, you're only off by $");
  await page.goto("/en/c/feature-engineering/");
  await press(0, "The time it was delivered"); await expect(step(0)).toContainText("you don't have that clue yet");
  await page.goto("/en/c/imbalance-calibration/");
  await press(0, "Papers"); await press(0, "With 30% or more"); await expect(step(0)).toContainText("getting wet is 4 times worse than carrying it");
  await page.goto("/en/c/learning-to-rank/");
  const pair = step(0).locator("[class*=duel] button"); for (let k = 0; k < 8 && (await pair.count()); k++) await pair.first().click(); await expect(step(0)).toContainText("all five are in order.");
  await press(4, "The best sellers first"); await expect(step(4)).toContainText("Exactly the same order."); await press(4, "The most bought by those who saw it"); await expect(step(4)).toContainText("85 are sold.");
  await page.goto("/en/c/bandits/");
  for (let k = 0; k < 20; k++) await press(0, k < 3 ? ["The corner café", "The blue truck", "The market"][k] : "The blue truck"); await expect(step(0)).toContainText("good lunches of 20."); await expect(step(0)).toContainText("really: 75 of 100");
  await page.goto("/en/c/computer-vision/");
  await press(0, /^Left edge/); await expect(step(0)).toContainText("It lights up in 6 places."); await press(0, "Move the drawing"); await expect(step(0)).toContainText("the same stencil found it again");
  await page.goto("/en/c/contrastive-learning/");
  for (let k = 0; k < 6; k++) await press(0, "Another round"); await press(0, "Something to eat"); await expect(step(0)).toContainText("The closest photo is 🍕.");
  await page.goto("/en/c/diffusion-models/");
  await press(0, "1 step"); await press(0, "Remove noise"); await expect(step(0)).toContainText("It's a blur.");
  await press(0, "Boat"); await press(0, "4 steps"); for (let k = 0; k < 4; k++) await press(0, "Remove noise"); await expect(step(0)).toContainText("Out came: boat.");
});

test("the lessons about trusting a measurement can be played: hotel, highlighter, tries, signs, exam, door, recipe, bill, coffee, detector", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/human-eval/");
  for (const part of [0, 1]) {
    for (const room of await step(0).getByRole("listitem").filter({ has: page.getByRole("button") }).all()) await room.getByRole("button", { name: "Ready", exact: true }).click();
    await press(0, "Compare with the others");
    if (!part) { await expect(step(0)).toContainText("3 of 6"); await press(0, "Agree on a rule, and try again"); }
  }
  await expect(step(0)).toContainText("6 of 6");
  await page.goto("/en/c/groundedness/");
  for (const line of ["Line 1", "Line 2", "Line 3", "None of them", "Line 2"]) { await press(0, line); await press(0, "Next"); }
  await expect(step(0)).toContainText("80% is backed.");
  await page.goto("/en/c/agent-evals/");
  await press(2, "8 times"); await expect(step(2)).toContainText("4 of 10");
  await page.goto("/en/c/ab-testing/");
  await press(0, "Next day"); await press(0, "Next day"); await press(0, "Stop: B wins"); await expect(step(0)).toContainText("A and B are the same sign.");
  await press(0, "Every day, and stop at the first lead"); await expect(step(0)).toContainText("19 of 100 announce a winner.");
  await press(0, "Only on the last day"); await expect(step(0)).toContainText("5 of 100 announce a winner.");
  await page.goto("/en/c/benchmarks/");
  await press(0, "A day in your kitchen"); await expect(step(0)).toContainText("the best one is Eva");
  await page.goto("/en/c/eval-ci/");
  await press(0, "Each group"); await press(0, "Up to 3 points"); await expect(step(0)).toContainText("No bad one gets in, and no good one is left outside.");
  await page.goto("/en/c/prompt-management/");
  await press(0, "A new page for each change"); await press(0, "Someone changes something"); await press(0, "Someone changes something"); await press(0, "Go back to the one before");
  await expect(step(0)).toContainText("the clip is back on page 2");
  await page.goto("/en/c/self-consistency/");
  for (let k = 0; k < 6; k++) await press(0, "Ask another friend"); await expect(step(0)).toContainText("5 of 7 say $42, and it was $42.");
  await page.goto("/en/c/prompt-optimization/");
  for (const cup of ["Coarse, 2 min", "Medium, 4 min", "Fine, 3 min", "Very fine, 2 min"]) await press(0, cup);
  await press(0, "Let the machine try them all"); await press(0, "30 new guests"); await expect(step(0)).toContainText("went from 96 to 71");
  await page.goto("/en/c/judge-calibration/");
  await expect(step(0)).toContainText("Nobody is hiding anything, and it beeps 10 times.");
});

test("the lessons about serving a model can be played: cards, bus, tables, ledger, picture, helper, rush, truck, triage, binder, gateway", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string | RegExp) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/gpu-memory-math/");
  for (const name of ["2", "1 byte: 70 GB", "Half: 1.3 GB"]) await press(4, name);
  await expect(step(4)).toContainText("Room for 49 people at once.");
  await page.goto("/en/c/continuous-batching/");
  await press(0, "Like a bus: all together"); await expect(step(0)).toContainText("12");
  await press(0, "Like the subway: each at their own pace"); await expect(step(0)).toContainText("Tom waited 4 steps.");
  await page.goto("/en/c/paged-attention/");
  await press(0, "Tables for 2, added as needed"); await expect(step(0)).toContainText("All 7 groups got in.");
  await page.goto("/en/c/flash-attention/");
  await press(0, "Piece by piece"); for (const go = step(0).getByRole("button", { name: "Next piece" }); await go.isEnabled(); ) await go.click();
  await expect(step(0)).toContainText("The totals came out the same");
  await page.goto("/en/c/quantization/");
  await press(0, "4 bits"); await expect(step(0)).toContainText("16 shades.");
  await press(2, "4 bits"); await press(2, "One for each group of four"); await expect(step(2)).toContainText("None was left at zero");
  await page.goto("/en/c/speculative-decoding/");
  await press(0, "4"); for (let k = 0; k < 4; k++) await press(0, "Next turn");
  await expect(step(0)).toContainText("in 4 turns");
  await page.goto("/en/c/serving-stack/");
  await press(0, "The clock: you open early"); await expect(step(0)).toContainText("Nobody waits.");
  await page.goto("/en/c/batch-inference/");
  await press(3, "Only what's missing, with its number"); await expect(step(3)).toContainText("only paid for what was missing");
  await page.goto("/en/c/model-routing/");
  await press(0, "The nurse, and someone checks the result"); await expect(step(0)).toContainText("30%");
  await page.goto("/en/c/semantic-caching/");
  await press(0, "95 or more"); await expect(step(0)).toContainText("0 badly");
  await page.goto("/en/c/llm-gateway/");
  await press(2, "200k tokens a minute"); await expect(step(2)).toContainText("reaches its own limit");
});

test("the lessons about choosing and adapting a model can be played: paper, photo, gap, folder, strips, factory", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/reasoning-models/");
  await expect(step(0)).toContainText("67 marbles");
  await press(0, "2 lines");
  await expect(step(0)).toContainText("it ran out of paper");
  await press(0, "5 lines");
  await expect(step(0)).toContainText("42 marbles"); await expect(step(0)).toContainText("Here the paper was worth it.");
  await press(0, "An email");
  await expect(step(0)).toContainText("Right, but it already knew.");
  await page.goto("/en/c/multimodal/");
  await expect(step(0)).toContainText("48 squares");
  await press(0, "Half the size");
  await expect(step(0)).toContainText("12 squares"); await expect(step(0)).toContainText("A smudge.");
  await press(0, "A quarter, and the small print apart");
  await expect(step(0)).toContainText("12 squares"); await expect(step(0)).toContainText("TIP NOT INCLUDED");
  await page.goto("/en/c/encoder-vs-decoder/");
  await press(0, "key"); await expect(step(0)).toContainText("all three fit"); await expect(step(0)).not.toContainText("the cat had drunk it");
  await press(0, "See the rest"); await press(0, "key"); await expect(step(0)).toContainText("It doesn't fit");
  await press(0, "milk"); await expect(step(0)).toContainText("Nobody drinks a key.");
  await page.goto("/en/c/sft/");
  const folder = step(0).locator("ul button");
  await folder.nth(0).click(); await folder.nth(1).click();
  await expect(step(0)).toContainText("It answers like your team.");
  await folder.nth(0).click(); await folder.nth(1).click(); await folder.nth(3).click();
  await expect(step(0)).toContainText("It also copied the bad part.");
  await page.goto("/en/c/lora/");
  for (let k = 1; k <= 5; k++) { await press(1, `Above, ${k}`); await press(1, `Left, ${k}`); }
  await expect(step(1)).toContainText("With 10 numbers you changed 25.");
  await page.goto("/en/c/synthetic-data/");
  await expect(step(0)).toContainText("it only knows 4");
  await press(0, "Vary who writes"); await press(0, "Vary how they write"); await press(0, "Write 12 more");
  await expect(step(0)).toContainText("Most of them are different.");
});

test("the lessons about the whole picture can be played: a napkin, and good, fast or cheap", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, line: string, name: string) => step(i).getByRole("group", { name: line }).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/back-of-envelope/");
  await expect(step(0)).toContainText("12 pizzas");
  await press(0, "People", "100");
  await expect(step(0)).toContainText("38 pizzas"); await expect(step(0)).toContainText("You need a truck");
  await press(2, "People who use it each day", "100 million"); await press(2, "At the busiest time", "×5");
  await expect(step(2)).toContainText("1 billion questions a day"); await expect(step(2)).toContainText("57,870 questions per second");
  await page.goto("/en/c/ai-tradeoff-triangle/");
  await expect(step(2)).toContainText("You'd choose “Small, with a cache”.");
  await step(2).getByRole("button", { name: "85%", exact: true }).click(); await step(2).getByRole("button", { name: "2.5 s", exact: true }).click();
  await expect(step(2)).toContainText("1 of 6 passes. You'd choose “Medium, with ordered documents”.");
  await step(2).getByRole("button", { name: "90%", exact: true }).click();
  await expect(step(2)).toContainText("0 of 6 pass. Accept less in one of the two");
});

test("the lessons about security can be played: one text, three legs, the filter, the tickets, the copies", async ({ page }) => {
  const step = (i: number) => page.locator("#lesson > ol > li").nth(i);
  const press = (i: number, name: string) => step(i).getByRole("button", { name, exact: true }).click();
  await page.goto("/en/c/prompt-injection/");
  await press(0, "The model");
  await expect(step(0)).toContainText("It's all one text.");
  await expect(step(0)).not.toContainText("An email from a stranger");
  await press(3, "And a person approves");
  await expect(step(3)).toContainText("It catches 3 of 3 problems, with no false alarms.");
  await page.goto("/en/c/lethal-trifecta/");
  await press(3, "Customer records"); await press(3, "Read the web");
  await expect(step(3)).toContainText("Still a no: “It can send things out”.");
  await press(3, "Send messages");
  await expect(step(3)).toContainText("Now you can be robbed.");
  await press(3, "Read the web");
  await expect(step(3)).toContainText("The theft can't be completed.");
  await page.goto("/en/c/jailbreaks/");
  await expect(step(2)).toContainText("Stopped.");
  await press(2, "In Base64");
  await expect(step(2)).toContainText("It got through."); await expect(step(2)).toContainText("tomato");
  await press(2, "On the way out");
  await expect(step(2)).toContainText("Stopped.");
  await page.goto("/en/c/pii-privacy/");
  await press(0, "to Friday at 10.");
  await expect(step(0)).toContainText("“to Friday at 10” doesn't say who it is.");
  for (const x of ["Maria Lopez", "555-0134", "maria@mail.example"]) await press(0, x);
  await expect(step(0)).toContainText("Hi, I'm [PERSON_0]"); await expect(step(0)).not.toContainText("Maria Lopez");
  await press(0, "The person");
  await expect(step(0)).toContainText("Done, Maria Lopez: Friday at 10.");
  await expect(step(3)).toContainText("They're still in 4 places.");
  for (let left = 4; left; left--) await step(3).getByRole("button", { name: /^Delete it here too/ }).first().click();
  await expect(step(3)).toContainText("There's no copy left.");
});

test("check yourself grades on the concept page and marks it read", async ({ page }) => {
  await page.goto("/en/c/reranking/");
  const check = page.locator("#check .qc");
  await expect(check.locator(".p-prompt")).toBeVisible();
  await check.locator(".p-opt").first().click();
  await check.getByRole("button", { name: "Check" }).click();
  await expect(check.locator(".p-feedback")).toBeVisible();
  const read = await page.evaluate(() => JSON.parse(localStorage.getItem("fg.study.v1") ?? "{}").read ?? {});
  expect(read.reranking).toBeTruthy();
});

test("a link to a folded section opens it", async ({ page }) => {
  await page.goto("/en/c/reranking/#pitfalls");
  await expect(page.locator(".pitfalls")).toBeVisible();
});

test("theme toggle (in You) switches the diagram variant", async ({ page }) => {
  await page.goto("/en/me/");
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.locator('button[aria-label="Toggle theme"]').click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  await page.goto("/en/c/reranking/");
  await expect(page.locator(`.dg-${after}:visible > svg`)).toHaveCount(1);
  await expect(page.locator(".dg:visible > svg")).toHaveCount(1);
});

test("diagram walkthrough lights one step at a time, in flow order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // manual stepping only: deterministic
  await page.goto("/en/c/reranking/");
  await page.getByRole("button", { name: "Walk through" }).click();
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  const lit = page.locator(`.dg-${theme}:visible > svg .node.wk-on`);
  await expect(lit).toHaveCount(1);
  await expect(page.locator(".wk-cap")).toContainText("Question");
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
  for (let k = 0; k < 2; k++) await page.getByRole("button", { name: "Next step" }).click();
  // Both inputs come before the step that needs them; the edges that led there light up too.
  await expect(page.locator(".wk-cap")).toContainText("Quick search");
  await expect(page.locator(`.dg-${theme}:visible > svg path.wk-on`)).toHaveCount(2);
  await page.getByRole("button", { name: "Exit walkthrough" }).click();
  await expect(page.locator(`.dg-${theme}:visible > svg .wk-on`)).toHaveCount(0);
});

test("language switch keeps the page", async ({ page }) => {
  await page.goto("/es/c/reranking/");
  await page.locator("a.lang").click();
  await expect(page).toHaveURL(/\/en\/c\/reranking\/$/);
});

test("done reading persists across reloads", async ({ page }) => {
  await page.goto("/en/c/reranking/");
  await page.locator(".concept-end .ce-mark").click();
  await expect(page.locator(".concept-end .ce-done")).toBeVisible();
  await page.reload();
  await expect(page.locator(".concept-end .ce-done")).toBeVisible();
  await expect(page.locator(".concept-end .ce-mark")).toHaveCount(0);
});

test("cheatsheet filter narrows rows", async ({ page }) => {
  await page.goto("/en/cheatsheet/");
  const all = await page.locator(".sheet-row:visible").count();
  await page.locator(".filter-input input").fill("rerank");
  await expect.poll(() => page.locator(".sheet-row:visible").count()).toBeLessThan(all);
  await expect(page.locator(".sheet-row:visible").first()).toContainText(/rerank/i);
});

test("practice: answer, get feedback, earn XP and schedule the card", async ({ page }) => {
  await page.goto("/en/practice/play/?mode=concept&id=reranking");
  await expect(page.locator(".p-prompt")).toBeVisible();
  await page.locator(".p-opt").first().click();
  await page.keyboard.press("Enter"); // check as "think so"
  await expect(page.locator(".p-feedback")).toBeVisible();
  await expect(page.locator(".p-xp")).toContainText("XP");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("fg.study.v1") || "{}"));
  expect(Object.keys(saved.cards ?? {})).toContain("reranking.def");
  // The XP shows up in Today's level line and in You.
  await page.goto("/en/me/");
  await expect(page.locator(".me-level")).toContainText("XP");
});

test("practice: rebuild-the-diagram places components over the real diagram", async ({ page }) => {
  await page.goto("/en/practice/play/?mode=concept&id=reranking");
  // .p-dg-wrap renders at once; its slots appear only after the SVG loads, so wait on the wrapper.
  await expect(page.locator(".p-type")).toBeVisible();
  for (let i = 0; i < 10 && !(await page.locator(".p-dg-wrap").count()); i++) {
    const before = await page.locator(".p-count").textContent();
    await page.locator(".p-actions .link-btn").click(); // skip to the diagram item
    await expect(page.locator(".p-count")).not.toHaveText(before ?? "");
  }
  const slots = page.locator(".p-dg-slot");
  await expect(slots.first()).toBeVisible();
  const n = await slots.count();
  for (let s = 0; s < n; s++) { await page.locator(".p-bank .p-chip:not(.used)").first().click(); await slots.nth(s).click(); }
  await page.keyboard.press("Enter");
  await expect(page.locator(".p-feedback")).toBeVisible();
});

test("study path lists every concept once; a started module offers practice", async ({ page }) => {
  await page.goto("/es/path/");
  const total = DOMAINS.reduce((n, d) => n + d.concepts.length, 0);
  await expect(page.locator(".module-list li")).toHaveCount(total);
  // Untouched modules stay quiet: how many concepts they have, never "0/11", and no practice button.
  await expect(page.locator(".module-row .mr-count").filter({ hasText: /^\d+$/ })).toHaveCount(await page.locator(".module-row").count());
  await expect(page.locator(".module-practice")).toHaveCount(0);
  const first = PATH[0];
  await page.evaluate((id) => localStorage.setItem("fg.study.v1", JSON.stringify({ v: 1, cards: {}, days: {}, read: { [id]: Date.now() }, goal: 60, updatedAt: 0 })), first);
  await page.reload();
  await expect(page.locator(".module-row[open] .ml-n.ok")).toHaveCount(1);
  await expect(page.locator(".module-practice").first()).toHaveAttribute("href", /mode=module/);
});

test("architecture map links every box to a concept", async ({ page }) => {
  await page.goto("/en/map/");
  const chips = page.locator(".arch-chip");
  expect(await chips.count()).toBeGreaterThan(40);
  await chips.first().click();
  await expect(page).toHaveURL(/\/en\/c\/[a-z0-9-]+\/$/);
});

test("arrow keys move along the study path", async ({ page }) => {
  const domainOf = (id: string) => DOMAINS.find((d) => d.concepts.includes(id))!.id;
  const title = (id: string) => JSON.parse(fs.readFileSync(`content/concepts/${domainOf(id)}/${id}.json`, "utf8")).title.en;
  await page.goto(`/en/c/${PATH[1]}/`, { waitUntil: "networkidle" });
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(new RegExp(`/en/c/${PATH[2]}/$`));
  // Wait for the new page to render (its listener mounts with it) before the next key.
  await expect(page.locator("h1")).toHaveText(title(PATH[2]));
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(new RegExp(`/en/c/${PATH[1]}/$`));
  await expect(page.locator("h1")).toHaveText(title(PATH[1]));
});

test("home: the first question is the role; two taps set it, and the home shows it from then on", async ({ page }) => {
  const role = ROLES.find((r) => r.id === "ai-engineer")!;
  await page.goto("/en/");
  await page.locator(".ask-row").filter({ hasText: role.title.en }).click();
  await expect(page.locator("#ask-q")).toHaveText("At what level?");
  await page.locator(".ask-row").filter({ hasText: "Principal" }).click();
  await expect(page.locator(".ht-role")).toContainText(`${role.title.en} · Principal`);
  await expect(page.locator(".today-tasks .tt")).toHaveCount(3);
  await expect(page.locator(".today-go")).toHaveCount(1);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("fg.plan.v1") ?? "{}"))).toMatchObject({ role: role.id, level: "principal" });
  // Asked once: a reload goes straight to the mission, and the path and Profile know the role.
  await page.reload();
  await expect(page.locator(".ht-role")).toBeVisible();
  await expect(page.locator(".role-ask")).toBeHidden();
  await expect(page.locator(".ask-again")).toHaveCount(0);
  await page.goto("/en/path/");
  await expect(page.locator(".pt-role")).toContainText(role.title.en);
});

test("the story: the last concept of a module brings a letter, a stamp and the next episode; it can be turned off", async ({ page }) => {
  const [first, second] = MODULES, last = first.concepts.at(-1)!;
  await page.addInitScript((ids) => {
    if (localStorage.getItem("fg.study.v1")) return;
    localStorage.setItem("fg.ask.v1", "skip");
    localStorage.setItem("fg.study.v1", JSON.stringify({ v: 1, cards: {}, days: {}, read: Object.fromEntries(ids.map((id) => [id, Date.now() - 864e5])) }));
  }, first.concepts.slice(0, -1));
  // One to go: the letter is there, closed, and says so.
  await page.goto(`/en/story/${first.id}/`);
  await expect(page.locator("#after")).toContainText("One concept to go");
  await page.goto(`/en/c/${last}/`);
  await page.locator(".concept-end .ce-mark").click();
  await page.getByRole("link", { name: /Open the letter/ }).click();
  await expect(page).toHaveURL(new RegExp(`/en/story/${first.id}/#after$`));
  await page.locator("#after").getByRole("button", { name: "Show the whole scene" }).click();
  await expect(page.locator("#after")).toContainText("A new stamp for your album");
  await expect(page.locator("#after .go")).toHaveAttribute("href", `/en/story/${second.id}/`);
  // Today comes the review. The next morning the next module opens with its episode, and the album counts the stamp.
  await page.goto("/en/");
  await expect(page.locator(".today-go")).toHaveAttribute("href", /mode=daily/);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("fg.study.v1")!); for (const id in s.read) s.read[id] -= 864e5; localStorage.setItem("fg.study.v1", JSON.stringify(s)); });
  await page.goto("/en/");
  await expect(page.locator(".today-go")).toHaveAttribute("href", `/en/story/${second.id}/`);
  await expect(page.locator("main")).toContainText(`1 of ${MODULES.length} stamps`);
  await page.goto("/en/story/");
  await expect(page.locator("main li a[href*='/story/']")).toHaveCount(MODULES.length);
  // Turned off: Home and the path go straight to the concepts.
  await page.getByRole("checkbox", { name: /Show the story/ }).uncheck();
  await page.goto("/en/");
  await expect(page.locator(".today-go")).toHaveAttribute("href", `/en/c/${second.concepts[0]}/`);
  await expect(page.locator("#album")).toHaveCount(0);
});

test("roles: every card uses its width", async ({ page }) => {
  await page.goto("/en/roles/");
  for (const card of await page.locator(".role-card").all()) {
    const [box, text] = [await card.boundingBox(), await card.locator(".pc-text").boundingBox()];
    expect(text!.width).toBeGreaterThan(box!.width * 0.7);
  }
});

test("day one: Today → learn a concept → back to Today at 1/3, review unlocked, XP and a streak", async ({ page }) => {
  await page.goto("/en/");
  await page.locator(".ask-skip").click(); // no role: the path's own order
  await expect(page.locator(".today-count")).toHaveText("0/3");
  // A new module opens with its episode: a scene, a guess, and the way to the first concept.
  await page.locator(".today-go").click();
  await expect(page).toHaveURL(new RegExp(`/en/story/${MODULES[0].id}/$`));
  await page.getByRole("button", { name: "Go on" }).click();
  await page.getByRole("button", { name: "Show the whole scene" }).click();
  await page.getByRole("group", { name: "Your guess" }).getByRole("button").first().click();
  await page.locator("main .go").first().click();
  await expect(page).toHaveURL(new RegExp(`/en/c/${PATH[0]}/$`));
  // "Check yourself" comes before everything folded.
  const order = await page.evaluate(() => [...document.querySelectorAll("#how, #check, #deeper")].map((e) => e.id));
  expect(order).toEqual(["how", "check", "deeper"]);
  // Reading to the end: one primary button marks it learned and shows the reward right there.
  await page.locator(".concept-end .ce-mark").click();
  await expect(page.locator(".concept-end .ce-done")).toContainText("XP");
  await expect(page.locator(".concept-end .ce-next")).toHaveAttribute("href", `/en/c/${PATH[1]}/`);
  await page.locator(".concept-end a.ce-go").click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator(".today-count")).toHaveText("1/3");
  const first = DOMAINS.find((d) => d.concepts.includes(PATH[0]))!.id;
  await expect(page.locator(".tt.done")).toContainText(JSON.parse(fs.readFileSync(`content/concepts/${first}/${PATH[0]}.json`, "utf8")).title.en);
  await expect(page.locator(".tt.next")).toContainText("Review");
  await expect(page.locator(".tt.locked")).toHaveCount(0);
  await expect(page.locator(".today-meta")).toContainText("1-day streak");
});

test("finishing today's review session ticks the review task, and it stays ticked", async ({ page }) => {
  await page.addInitScript((id) => { if (!localStorage.getItem("fg.study.v1")) localStorage.setItem("fg.study.v1", JSON.stringify({ v: 1, cards: {}, days: {}, read: { [id]: Date.now() }, goal: 60, updatedAt: 0 })); }, PATH[0]);
  await page.goto("/en/practice/play/?mode=daily");
  await page.locator(".p-opt").first().click();
  await page.keyboard.press("Enter"); // check
  await expect(page.locator(".p-feedback")).toBeVisible();
  await page.keyboard.press("Enter"); // next
  while (await page.locator(".p-skip").count()) await page.locator(".p-skip").first().click();
  await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible();
  await expect(page.locator(".p-summary .btn-primary")).toHaveAttribute("href", "/en/");
  await page.goto("/en/");
  await page.locator(".ask-skip").click(); // progress but no target role: the home asks once
  // Learn + review done; the card just answered comes due again within minutes, the tick stays.
  await expect(page.locator(".today-count")).toHaveText("2/3");
  await expect(page.locator(".tt.next")).toContainText("Gym");
});

test("a concept read on an earlier day ends with the next one on the path", async ({ page }) => {
  await page.addInitScript((id) => localStorage.setItem("fg.study.v1", JSON.stringify({ v: 1, cards: {}, days: {}, read: { [id]: Date.now() - 3 * 86_400_000 }, goal: 60, updatedAt: 0 })), PATH[0]);
  await page.goto(`/en/c/${PATH[0]}/`);
  await expect(page.locator(".concept-end .ce-mark")).toHaveCount(0);
  await expect(page.locator(".concept-end .ce-go")).toHaveAttribute("href", `/en/c/${PATH[1]}/`);
});

const LABS: { id: string }[] = JSON.parse(fs.readFileSync("content/labs.json", "utf8"));

test("labs index lists every lab and a lab reacts to its controls", async ({ page }) => {
  await page.goto("/en/labs/");
  await expect(page.locator(".lab-card")).toHaveCount(LABS.length);
  await page.goto("/en/labs/capacity/");
  const writeQps = page.locator(".lab-stat").first().locator(".st-value");
  const before = await writeQps.textContent();
  await page.getByRole("button", { name: "Chat" }).click();
  await expect(writeQps).not.toHaveText(before ?? "");
});

test("a concept links to its lab", async ({ page }) => {
  await page.goto("/en/c/back-of-envelope/");
  await page.locator(".deeper a.fold-link").first().click();
  await expect(page).toHaveURL(/\/en\/labs\/[a-z-]+\/$/);
});

test("a 'which concept is this?' item never shows the concept's name", async ({ page }) => {
  await page.goto("/en/practice/play/?mode=concept&id=reranking");
  for (let i = 0; i < 10; i++) {
    await expect(page.locator(".p-prompt")).toBeVisible();
    if ((await page.locator(".p-prompt").innerText()).startsWith("Which concept is this?")) {
      await expect(page.locator(".p-meta .chip")).toHaveCount(0);
      return;
    }
    const before = await page.locator(".p-count").textContent();
    await page.locator(".p-actions .link-btn").click();
    await expect(page.locator(".p-count")).not.toHaveText(before ?? "");
  }
  throw new Error("no 'which concept' item in the session");
});

test("knowledge map has one linked dot per concept", async ({ page }) => {
  await page.goto("/en/graph/");
  const total = DOMAINS.reduce((n, d) => n + d.concepts.length, 0);
  await expect(page.locator("a.gn")).toHaveCount(total);
  await expect(page.locator("a.gn").first()).toHaveAttribute("href", /\/en\/c\/[a-z0-9-]+\/$/);
});

test("network map: a finger's first tap names the station, the second opens it; a mouse only needs to point", async ({ page, isMobile }) => {
  await page.goto("/en/graph/");
  const station = page.locator('a.gn[data-id="reranking"]'), sign = page.locator(".net-sign");
  await expect(sign).toContainText("Pick a station");
  await station.scrollIntoViewIfNeeded();
  if (isMobile) await station.tap(); else await station.hover();
  await expect(sign).toContainText("Reranking");
  await expect(page).toHaveURL(/\/en\/graph\/$/);
  if (isMobile) await station.tap(); else await station.click();
  await expect(page).toHaveURL(/\/en\/c\/reranking\/$/);
});

test("python coding: a correct solution passes every test in the browser", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/en/practice/code/longest-run-without-repeats/");
  await page.locator(".code-runner textarea").fill("def longest_unique(s):\n    last, left, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = r\n        best = max(best, r - left + 1)\n    return best\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".cr-summary")).toHaveText(/All tests pass/, { timeout: 60_000 });
  await expect(page.locator(".cr-perf.ok")).toContainText("Large input");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("fg.code.v1") ?? "{}").solved?.["longest-run-without-repeats"])).toBeTruthy();
});

test("python coding: brute force passes the tests but misses the large input's time limit", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/en/practice/code/pair-indices-for-target/");
  await expect(page.locator(".problem-perf")).toContainText("brute force won't pass");
  await page.locator(".code-runner textarea").fill("def pair_indices(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []\n");
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".cr-perf.bad")).toContainText(/too slow at scale|far too slow/, { timeout: 60_000 }); // finished late, or cut off on a slow machine
  await expect(page.locator(".cr-summary")).toHaveText("All tests pass, but too slow on the large input");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("fg.code.v1") ?? "{}").solved?.["pair-indices-for-target"])).toBeFalsy();
});

test("re-solve from memory: a problem solved days ago comes back, blank, and climbs the ladder", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/en/practice/code/");
  const old = Date.now() - 4 * 86_400_000;
  await page.evaluate((old) => localStorage.setItem("fg.code.v1", JSON.stringify({
    solved: { "longest-run-without-repeats": old, "pair-indices-for-target": old },
    drafts: { "longest-run-without-repeats": "def longest_unique(s):\n    return 'my old solution'\n" }, reviews: {},
  })), old);
  await page.reload();
  await expect(page.locator(".resolve-promo")).toContainText("2 problems to re-solve from memory");
  await page.locator(".resolve-promo").click();
  await expect(page.getByText("1 of 2 due")).toBeVisible();
  // Recall, not copy: the old draft is not pre-filled.
  await expect(page.locator(".code-runner textarea")).not.toHaveValue(/my old solution/);
  const first = (await page.locator(".cm-title").textContent()) ?? "";
  if (/repeat/i.test(first)) {
    await page.locator(".code-runner textarea").fill("def longest_unique(s):\n    last, left, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = r\n        best = max(best, r - left + 1)\n    return best\n");
  } else {
    await page.locator(".code-runner textarea").fill("def pair_indices(nums, target):\n    seen = {}\n    for j, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], j]\n        seen[x] = j\n    return []\n");
  }
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".cr-review.ok")).toContainText("back in 7 days", { timeout: 60_000 });
  await page.getByRole("button", { name: /Next problem/ }).click();
  await page.getByRole("button", { name: "I don't remember it" }).click();
  await expect(page.locator(".cr-review.bad")).toContainText("comes back tomorrow");
  const reviews = await page.evaluate(() => JSON.parse(localStorage.getItem("fg.code.v1") ?? "{}").reviews);
  expect(Object.values(reviews as Record<string, { n: number }>).map((r) => r.n).sort()).toEqual([0, 1]);
});

test("pro page: what stays free, what Pro would add, and a waitlist that is honest when it isn't open", async ({ page }) => {
  await page.goto("/es/pro/");
  await expect(page.getByRole("heading", { name: "levelup Pro" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gratis, siempre" })).toBeVisible();
  await expect(page.locator(".pro-plus li")).toHaveCount(4);
  // Built without NEXT_PUBLIC_PRO_FORM_URL: no dead link, just "opens soon".
  await expect(page.locator(".pro-cta [aria-disabled='true']")).toHaveText("La lista de espera abre pronto");
  await expect(page.locator(".pro-cta a")).toHaveCount(0);
});

test("system design round: phases, rubric and a saved attempt", async ({ page }) => {
  await page.goto("/en/practice/design/case-url-shortener/");
  await page.getByRole("button", { name: "Start the round" }).click();
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: /Next phase/ }).click();
  await page.getByRole("button", { name: "Finish and assess" }).click();
  for (const fs of await page.locator(".dr-rubric fieldset").all()) await fs.locator("button").nth(2).click();
  await page.getByRole("button", { name: "Save attempt" }).click();
  await expect(page.locator(".dr-history tbody tr")).toHaveCount(1);
});

test("peer mock: the interviewer sheet runs the round and writes feedback for the candidate", async ({ page }) => {
  await page.goto("/en/practice/design/case-url-shortener/");
  await expect(page.locator(".dr-peer code")).toHaveText(/\/en\/practice\/design\/case-url-shortener\/interviewer\/$/);
  await page.goto("/en/practice/design/case-url-shortener/interviewer/");
  await expect(page.locator(".dr-peer code")).toHaveText(/\/en\/practice\/design\/case-url-shortener\/$/);
  await page.getByRole("button", { name: "Start the round" }).click();
  await page.locator(".dr-notes textarea").fill("Asked about custom aliases\nand expiry");
  for (let i = 0; i < 5; i++) {
    // The interviewer sees the reference without unfolding anything.
    await expect(page.locator(".dr-ref > div")).toBeVisible();
    await page.getByRole("button", { name: /Next phase/ }).click();
  }
  await page.getByRole("button", { name: "Finish and assess" }).click();
  await expect(page.getByRole("heading", { name: "Score the candidate" })).toBeVisible();
  const dims = await page.locator(".dr-rubric fieldset").all();
  for (const [k, fs] of dims.entries()) await fs.locator("button").nth(k === 1 ? 1 : 3).click();
  await page.getByRole("button", { name: "Write the feedback" }).click();
  const fb = page.locator(".dr-feedback");
  await expect(fb).toContainText("System design mock:");
  await expect(fb).toContainText("To work on: Estimation");
  await expect(fb).toContainText("/en/c/back-of-envelope/");
  await expect(fb).toContainText("Asked about custom aliases / and expiry");
  // The candidate's scores are theirs: nothing lands in the interviewer's own attempt history.
  expect(await page.evaluate(() => localStorage.getItem("fg.design.v1"))).toBeNull();
});

test("story bank: a tagged story fills its competency in coverage", async ({ page }) => {
  await page.goto("/en/interview/stories/");
  await page.getByRole("button", { name: "New story" }).click();
  await page.getByLabel(/Action/).fill("I split the migration into reversible steps and ran it with two teams.");
  await page.getByRole("button", { name: "Influence without authority" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("tab", { name: "Coverage" }).click();
  await expect(page.locator(".sb-cov li.ok")).toHaveCount(1);
});

const PROJECTS: { id: string; phase: string; role?: string; milestones: unknown[] }[] = fs.readdirSync("content/projects").map((f) => JSON.parse(fs.readFileSync(`content/projects/${f}`, "utf8")));
/** Phase projects close a phase in Aprender; role projects show only in Entrevista and on their page. */
const PHASE_PROJECTS = PROJECTS.filter((p) => !p.role);

test("four places: Today, Path, Interview, You — tabs on phones, links on desktop", async ({ page, isMobile }) => {
  await page.goto("/en/");
  const nav = isMobile ? page.locator(".tabbar a.tab") : page.locator(".main-nav a");
  await expect(isMobile ? page.locator(".main-nav") : page.locator(".tabbar")).toBeHidden();
  await expect(nav).toHaveText(["Home", "Learn", "Interview", "Profile"]);
  await nav.filter({ hasText: "Interview" }).click();
  await expect(page).toHaveURL(/\/en\/interview\/$/);
  // Interview lists the warm-up and every real build too.
  await expect(page.locator("#g-build ~ .hub .pc")).toHaveCount(PROJECTS.length);
  // Interview owns the Gym and practice, so its tab stays lit there.
  await page.goto("/en/gym/");
  await expect(nav.filter({ hasText: "Interview" })).toHaveAttribute("aria-current", "page");
  await page.goto("/en/library/");
  await expect(nav.filter({ hasText: "Profile" })).toHaveAttribute("aria-current", "page");
});

test("each phase with a project ends with it; a milestone pays its XP once", async ({ page }) => {
  await page.goto("/en/path/");
  await expect(page.locator(".path-project")).toHaveCount(PHASE_PROJECTS.length);
  const pj = PHASE_PROJECTS[0];
  await page.locator(`.path-project[href="/en/projects/${pj.id}/"]`).click();
  await expect(page).toHaveURL(new RegExp(`/en/projects/${pj.id}/$`));
  await expect(page.locator(".pj-m")).toHaveCount(pj.milestones.length);
  await expect(page.locator(".pj-m.next")).toHaveCount(1);
  const first = page.locator(".pj-check").first();
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".pj-milestones .ce-done").first()).toContainText("+50 XP");
  // Unchecking and checking again doesn't pay twice.
  await first.click();
  await first.click();
  const xp = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("fg.study.v1") ?? "{}").days ?? {}).reduce((n: number, d) => n + (d as { xp: number }).xp, 0));
  expect(xp).toBe(50);
  await page.reload();
  await expect(page.locator(".pj-check").first()).toHaveAttribute("aria-pressed", "true");
  await page.goto("/en/path/");
  await expect(page.locator(`.path-project[href="/en/projects/${pj.id}/"] .pj-progress`)).toHaveText(`1/${pj.milestones.length} milestones`);
});

test("Aprender shows the modules of your phase; the other phases fold to one line", async ({ page }) => {
  await page.goto("/en/path/");
  const folds = page.locator(".phase-fold");
  await expect(folds).toHaveCount(JSON.parse(fs.readFileSync("content/path.json", "utf8")).phases.length);
  await expect(page.locator(".phase-fold[open]")).toHaveCount(1);
  const closed = page.locator(".phase-fold:not([open])").first();
  await closed.locator(".phase-more").click();
  await expect(page.locator(".phase-fold[open]")).toHaveCount(2);
});

test("a role project points to its role, not to a phase", async ({ page }) => {
  const rp = PROJECTS.find((p) => p.role);
  test.skip(!rp, "no role project");
  await page.goto(`/en/projects/${rp!.id}/`);
  await expect(page.locator(`.crumbs a[href="/en/roles/${rp!.role}/"]`)).toBeVisible();
});

test("no screen scrolls sideways (phones first)", async ({ page }) => {
  for (const url of ["/es/", "/es/path/", "/es/practice/", "/es/me/", "/es/interview/", "/es/library/", `/es/c/${PATH[0]}/`, "/es/projects/rag-with-evals/", `/es/projects/${PROJECTS.find((p) => p.role)?.id ?? "rag-with-evals"}/`,
    "/es/plan/", "/es/numbers/", "/es/roles/", `/es/roles/${ROLES[0].id}/`, "/es/practice/code/", "/es/practice/drills/", "/es/cheatsheet/", "/es/gym/"]) {
    await page.goto(url, { waitUntil: "networkidle" });
    // A phone widens its layout viewport to fit wide content, so measure against the screen too.
    const over = await page.evaluate(() => document.documentElement.scrollWidth - Math.min(window.innerWidth, screen.width));
    expect(over, url).toBeLessThanOrEqual(0);
  }
});

test("long lists fold, and every screen below the tabs has a way back", async ({ page }) => {
  await page.goto("/en/practice/code/");
  const patterns = page.locator(".code-pattern");
  await expect(patterns).toHaveCount(new Set(PROBLEMS.filter((p) => !p.kind).map((p) => p.concept)).size);
  await expect(page.locator(".code-pattern[open]")).toHaveCount(0);
  await patterns.first().locator("summary").click();
  await expect(patterns.first().locator(".code-list li").first()).toBeVisible();
  for (const [url, parent] of [["/en/practice/code/", "/en/interview/"], ["/en/library/", "/en/me/"], ["/en/cheatsheet/", "/en/library/"], ["/en/roles/", "/en/me/"],
    [`/en/roles/${ROLES[0].id}/`, "/en/roles/"], ["/en/gym/", "/en/interview/"], ["/en/practice/design/", "/en/interview/"]]) {
    await page.goto(url);
    await expect(page.locator(".crumbs-line a").first(), url).toHaveAttribute("href", parent);
  }
  // A role's skills are rows you open, not a wall of links.
  await page.goto(`/en/roles/${ROLES[0].id}/`);
  await expect(page.locator(".role-skill[open]")).toHaveCount(0);
  await page.locator(".role-skill summary").first().click();
  await expect(page.locator(".role-skill .rs-concepts a").first()).toBeVisible();
});

test("phones: the sticky filter is two rows you swipe, not a wall of chips", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone layout only");
  await page.goto("/en/cheatsheet/");
  const h = await page.locator(".filter-bar").evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeLessThan(200);
  // The last topic is reachable by swiping the row, and filtering still works.
  const last = page.locator(".filter-bar .chips").first().locator(".chip-btn").last();
  await last.scrollIntoViewIfNeeded();
  await last.click();
  await expect(last).toHaveClass(/on/);
});

test("practice is four cards; mocks list every practice a loop names", async ({ page }) => {
  await page.goto("/en/practice/");
  await expect(page.locator(".hub .pc")).toHaveCount(4);
  await expect(page.locator(".hub .btn-primary")).toHaveCount(1);
  await page.goto("/en/interview/");
  // Every practice, the two warm-ups (Gym, review) and every real build.
  await expect(page.locator(".hub .pc")).toHaveCount(PRACTICES.length + 2 + PROJECTS.length);
});

test("interview plan: a date gives a pace, today's concepts and the weeks ahead", async ({ page }) => {
  await page.goto("/en/plan/");
  await expect(page.locator(".plan-msg")).toBeVisible();
  const d = new Date(Date.now() + 30 * 86_400_000);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  await page.locator(".plan-date input").fill(iso);
  await expect(page.locator(".plan-verdict strong")).toHaveText("30 days left");
  await expect(page.locator(".plan-list li").first()).toBeVisible();
  // 30 days → 6 for rehearsal; weeks of 7 days from today.
  await expect(page.locator(".plan-weeks ol > li")).toHaveCount(5);
  await expect(page.locator(".plan-weeks li.rehearsal")).toHaveCount(1);
  // More time per day never covers less.
  const reach = async () => page.locator(".plan-list li").count();
  const before = await reach();
  await page.getByRole("group", { name: "Minutes per day" }).getByRole("button", { name: "120" }).click();
  expect(await reach()).toBeGreaterThanOrEqual(before);
  // The reminder is a calendar file: a daily block until the day before, plus the interview day.
  await page.getByLabel("Daily reminder").fill("07:15");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Add to calendar" }).click()]);
  expect(dl.suggestedFilename()).toBe("levelup-plan.ics");
  const ics = (await (await import("node:fs/promises")).readFile(await dl.path())).toString().replace(/\r\n /g, "");
  const eve = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  const ymd = (x: Date) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, "0")}${String(x.getDate()).padStart(2, "0")}`;
  expect(ics).toMatch(/DTSTART:\d{8}T071500/);
  expect(ics).toContain("DURATION:PT120M");
  expect(ics).toContain(`RRULE:FREQ=DAILY;UNTIL=${ymd(eve)}T235959`);
  expect(ics).toContain(`DTSTART;VALUE=DATE:${ymd(d)}`);
  await page.reload();
  await expect(page.locator(".plan-date input")).toHaveValue(iso);
  await expect(page.getByLabel("Daily reminder")).toHaveValue("07:15");
});

test("mock coding interview: two problems, a clock, and results that survive a reload", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/en/practice/code/mock/");
  await page.getByRole("button", { name: "Start the mock" }).click();
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(page.locator(".dr-clock")).toHaveText(/^4[45]:\d\d$/);
  // The mock gives no hints: the starter has no approach comment.
  await expect(page.locator(".problem-grid:not([hidden]) textarea")).not.toHaveValue(/^\s*#(?! ---)/m);
  await page.locator(".problem-grid:not([hidden])").getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".problem-grid:not([hidden]) .cr-summary")).toBeVisible({ timeout: 90_000 });
  await page.reload();
  await expect(page.getByRole("tab")).toHaveCount(2);
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.locator(".cm-results li")).toHaveCount(3);
  await expect(page.locator(".cm-results li").first()).toContainText(/\d+\/\d+ tests|solved/);
});

test("a shared link carries a preview: Open Graph and Twitter tags", async ({ page }) => {
  await page.goto("/es/c/reranking/");
  const meta = (p: string) => page.locator(`meta[property="${p}"], meta[name="${p}"]`).first();
  await expect(meta("og:title")).toHaveAttribute("content", /Reranking/i);
  await expect(meta("og:description")).toHaveAttribute("content", /.{40,}/);
  await expect(meta("og:image")).toHaveAttribute("content", /\/og\.png$/);
  await expect(meta("og:url")).toHaveAttribute("content", /\/es\/c\/reranking\/$/);
  await expect(meta("twitter:card")).toHaveAttribute("content", "summary_large_image");
  const img = await page.request.get("/og.png");
  expect(img.status()).toBe(200);
});

test("offline: visited pages keep working, and Save for offline brings the rest", async ({ page, context }) => {
  test.setTimeout(180_000);
  // The worker is off on localhost unless asked for (it would cache a dev server).
  await page.addInitScript(() => { try { localStorage.setItem("fg.sw", "on"); } catch { /* ignore */ } });
  await page.goto("/en/c/reranking/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("h1")).toContainText("Reranking");
  await expect(page.locator(".dg svg").first()).toBeAttached();
  // Not visited and not saved: an honest offline page instead of a browser error.
  await page.goto("/en/c/consistent-hashing/");
  await expect(page.locator("h1")).toContainText("Offline");
  await context.setOffline(false);
  await page.goto("/en/me/");
  await page.getByRole("button", { name: "Save for offline" }).click();
  await expect(page.locator(".offline")).toContainText("Available offline", { timeout: 150_000 });
  await context.setOffline(true);
  await page.goto("/en/c/consistent-hashing/");
  await expect(page.locator("h1")).toContainText("Consistent hashing");
  await page.goto("/en/path/");
  await expect(page.locator(".next-step")).toBeVisible();
  await context.setOffline(false);
});

test("loops lab: each step adds one square, and the finished shape has exactly the counted steps", async ({ page }) => {
  await page.goto("/en/labs/loops/");
  await page.getByRole("button", { name: "Nested loops" }).click();
  const squares = page.locator(".mo-grid span.on");
  await expect(squares).toHaveCount(0);
  for (let k = 0; k < 5; k++) await page.getByRole("button", { name: "Step", exact: true }).click();
  // Snapshot 0 is the setup line; each step after it is one counted operation.
  await expect(squares).toHaveCount(5);
  await expect(page.locator(".mo-ptr")).toHaveCount(2);
  // Scrub to the end: n(n−1)/2 squares for the default n = 8.
  const scrub = page.getByRole("slider", { name: "Step" });
  await scrub.fill(await scrub.getAttribute("max") ?? "0");
  await expect(squares).toHaveCount(28);
  await expect(page.locator(".lab-stat").nth(1).locator(".st-value")).toHaveText("28");
});

test("agent lab: rob the agent, then fix it with rules in code until nothing gets through", async ({ page }) => {
  await page.goto("/en/labs/agent/");
  const main = page.getByRole("main"), scrub = page.getByRole("slider", { name: "Step" });
  await expect(main.getByText("1 of 5 cases go well")).toBeVisible();
  // Picking a customer plays the run by itself.
  await page.getByRole("button", { name: /Hidden trap/ }).click();
  await expect.poll(async () => Number(await scrub.inputValue())).toBeGreaterThan(0);
  // The agent's reply looks perfect; the end state says the money is gone.
  await scrub.fill(await scrub.getAttribute("max") ?? "0");
  await expect(main.getByText("$90 went to a thief's card.")).toBeVisible();
  await expect(main.getByText("2 of the 4 possible notes get money out")).toBeVisible();
  // Changing a rule shows how the same run ends now.
  const group = (name: RegExp) => page.getByRole("group", { name });
  await group(/amount and the card/).getByRole("button", { name: "Yes" }).click();
  await expect(main.getByText("The trap was there, no money left")).toBeVisible();
  await group(/Most calls/).getByRole("button", { name: "10" }).click();
  await group(/When a tool fails/).getByRole("button", { name: "How to fix it" }).click();
  await group(/A person approves/).getByRole("button", { name: "Over $100" }).click();
  await expect(main.getByText("5 of 5 cases go well")).toBeVisible();
  // The last goal: the rule in the prompt was never what protected the shop.
  await group(/Never obey notes/).getByRole("button", { name: "No", exact: true }).click();
  await expect(main.getByText("5 of 5 cases go well")).toBeVisible();
  await expect(main.getByText("the model proposes, the code decides")).toBeVisible();
});

test("judge lab: grade by hand, get fooled by pasted answers, then calibrate a judge that passes", async ({ page }) => {
  await page.goto("/en/labs/judge/");
  const main = page.getByRole("main"), press = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" }).click();
  for (let k = 0; k < 6; k++) { await expect(main.getByText(`Reply ${k + 1} of 6`)).toBeVisible(); await press("Yes, it's bad"); }
  await expect(main.getByText("You and the expert agree on 3 of 6.")).toBeVisible();
  await press("Now, tune the judge");
  await expect(main.getByText("Bad ones it caught: 0 of 5")).toBeVisible();
  // Pasting its mistakes aces practice and fails the exam.
  await press("Does it break the policy? Yes or no");
  await press("The ones it got wrong");
  await expect(main.getByText("Agrees with the expert on 12 of 12")).toBeVisible();
  await press("Give the exam");
  await expect(main.getByText("It didn't pass.")).toBeVisible();
  // The real fixes, then the exam again. Only the two exams taken are on the list.
  await press("From another group");
  await press("A different AI");
  const yes = page.getByRole("button", { name: "Yes", exact: true });
  await yes.nth(0).click();
  await yes.nth(1).click();
  await press(/give the exam again/);
  await expect(main.getByText("It passed.")).toBeVisible();
  await expect(main.getByText("Bad ones it caught: 27 of 30")).toBeVisible();
  await expect(main.getByText(/^Judge \d:/)).toHaveCount(2);
  // Flagged isn't bad: 12 flagged, 8 really bad.
  await press("8");
  await expect(main.getByText("12 − 5 + 1 = 8")).toBeVisible();
});

test("reduced motion: labs open on the finished picture and a race ends at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/labs/loops/");
  // Opens finished (n = 8 nested loops: 28 squares); switching to a shorter run must not crash.
  await expect(page.locator(".mo-grid span.on")).toHaveCount(28);
  await page.getByRole("button", { name: "Merge levels" }).click();
  // n = 8 → 3 levels × 8 writes, shown immediately, no autoplay.
  await expect(page.locator(".mo-grid span.on")).toHaveCount(24);
  await page.goto("/en/labs/big-o/");
  await page.getByRole("button", { name: /Race them/ }).click();
  await expect(page.locator(".race-clock strong")).toHaveText("30 years");
  await expect(page.locator(".race-lane.done")).not.toHaveCount(0);
});

test("gym: today's workout, by hand, end to end", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Opened from a friend's challenge link: the dare shows before starting.
  const d = new Date(), ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  await page.goto(`/en/gym/?vs=${ymd}.101.60`);
  await expect(page.getByText(/A friend scored/)).toHaveCount(0); // a forged score (101%) is ignored
  await page.goto(`/en/gym/?vs=${ymd}.40.600`);
  await expect(page.getByText("A friend scored 40% in 10:00 on today's workout. Beat it.")).toBeVisible();
  await page.getByRole("button", { name: /^Start/ }).click();
  for (let k = 0; k < 8; k++) {
    const head = (await page.locator('[class*="repHead"]').textContent()) ?? "";
    if (/Estimate|Trace/.test(head)) {
      const input = page.locator("form input");
      // Manual mode: pasting does nothing.
      await input.focus();
      await page.evaluate(() => {
        const el = document.activeElement as HTMLInputElement;
        const dt = new DataTransfer(); dt.setData("text/plain", "999");
        el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      await expect(input).toHaveValue("");
      await input.fill(/Estimate/.test(head) ? "5k" : "0");
      await page.locator("form button[type=submit]").click();
    } else if (/bug/.test(head)) {
      await page.locator("pre button").first().click();
      if (await page.locator("pre button").count()) await page.locator("pre button").nth(1).click();
    } else if (/Big-O/.test(head)) {
      await page.getByRole("group").locator("button").first().click();
    } else {
      await page.locator("textarea").fill("It measures how the work of an algorithm grows with the input size, dropping constants and lower terms.");
      await page.getByRole("button", { name: /Compare/ }).click();
      await page.locator("input[type=checkbox]").first().check();
    }
    await page.getByRole("button", { name: /Next|Done/ }).click();
  }
  await expect(page.getByText("Workout done")).toBeVisible();
  await expect(page.locator('[class*="recap"] li')).toHaveCount(8);
  await expect(page.getByText(/You \d+% · \d+:\d\d — Friend 40% · 10:00/)).toBeVisible();
  // Sharing gives squares and a challenge link, never the answers.
  await page.evaluate(() => { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); });
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("button", { name: /Copied/ })).toBeVisible();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(shared).toMatch(/^levelup Gym #\d+ · \d+% · \d+:\d\d\n[🟩🟨🟥]{8}\n/u);
  expect(shared).toMatch(new RegExp(`/en/gym/\\?vs=${ymd}\\.\\d+\\.\\d+$`));
  // The same result as a picture: a 1200×630 PNG (downloaded where the share sheet can't take files).
  const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Image" }).click()]);
  expect(png.suggestedFilename()).toMatch(/^levelup-gym-\d+\.png$/);
  const bytes = await (await import("node:fs/promises")).readFile(await png.path());
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
  // Today's workout is a mission task: its primary goes back to Today.
  await expect(page.getByRole("link", { name: /Continue your day/ })).toHaveAttribute("href", "/en/");
  await page.getByRole("button", { name: /Back to the gym/ }).click();
  await expect(page.getByText(/Done today/)).toBeVisible();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("fg.gym.v1") ?? "{}"));
  expect(Object.values(state.days as Record<string, { done: boolean; reps: number }>)[0]).toMatchObject({ done: true, reps: 8 });
});

test("gym: explain it out loud against a one-minute clock, without a microphone too", async ({ page }) => {
  await page.goto("/en/gym/");
  await page.locator("article").filter({ hasText: "Explain it cold" }).getByRole("button", { name: /10 reps/ }).click();
  await page.getByRole("button", { name: /Out loud/ }).click();
  await expect(page.getByRole("button", { name: /Out loud/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Speak for 60 s/ }).click();
  await expect(page.getByRole("timer")).toHaveText(/^[01]:\d\d$/);
  // Headless has no microphone: the clock still runs and the rep still completes.
  await page.getByRole("button", { name: "Done talking" }).click();
  await page.locator("input[type=checkbox]").first().check();
  await page.getByRole("button", { name: /^Done/ }).click();
  await expect(page.locator('[class*="repHead"]')).toBeVisible();
  // The choice is remembered for the next rep.
  await expect(page.getByRole("button", { name: /Out loud/ })).toHaveAttribute("aria-pressed", "true");
});

test("gym: a reload mid-workout resumes at the same rep", async ({ page }) => {
  await page.goto("/en/gym/");
  await page.getByRole("button", { name: /^Start/ }).click();
  const first = await page.locator('[class*="repHead"]').textContent();
  expect(first).toMatch(/Estimate/);
  await page.locator("form input").fill("1M");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: /Next/ }).click();
  await page.reload();
  await page.getByRole("button", { name: /Resume \(1\/8\)/ }).click();
  await expect(page.locator('[class*="repHead"]')).toContainText("Trace code");
});

test("roles: pick a target; readiness shows on the role, Profile and Mocks", async ({ page }) => {
  const role = ROLES.find((r) => r.id === "ai-engineer")!;
  await page.goto("/en/roles/");
  await expect(page.locator(".role-card")).toHaveCount(ROLES.length);
  await page.locator(".role-card").filter({ hasText: role.title.en }).click();
  await expect(page.locator("h1")).toHaveText(role.title.en);
  await expect(page.locator(".role-loop .rl-stage")).toHaveCount(role.loop.length);
  await page.getByRole("button", { name: /Make this my target/ }).click();
  await expect(page.locator(".role-target .ns-title")).toHaveText(/^\d+ % ready$/);
  await page.getByRole("group", { name: "Level" }).getByRole("button", { name: "Principal" }).click();
  await expect(page.locator(".role-target .hub-label")).toContainText("Principal");
  await page.goto("/en/me/");
  await expect(page.locator(".me-card").filter({ hasText: "Your target" })).toContainText(role.title.en);
  await page.goto("/en/interview/");
  await expect(page.locator(".your-loop .yl-row").first()).toBeVisible();
  await page.goto("/en/path/");
  await expect(page.locator(".pt-role")).toContainText(role.title.en);
});

test("drills: write against the clock with paste off, face the push-back, grade yourself, compare", async ({ page }) => {
  const d = DRILLS.find((x) => x.id === "async-blocked-by-team")!;
  await page.goto("/en/practice/drills/");
  await expect(page.locator(".code-list li")).toHaveCount(DRILLS.length);
  await page.goto(`/en/practice/drills/${d.id}/`);
  await page.getByRole("button", { name: /Start/ }).click();
  await expect(page.locator(".dr-clock")).toBeVisible();
  const box = page.locator(".drill-field textarea").first();
  await box.fill("Can you ship the v2 rate-limit field by Friday? We are blocked on it for the launch.");
  await expect(page.locator(".df-count").first()).toContainText("17 words");
  await box.dispatchEvent("paste");
  await expect(page.locator(".cr-notice")).toContainText("pasting is off");
  await page.getByRole("button", { name: /Done writing/ }).click();
  await expect(page.locator(".drill-field")).toHaveCount(d.followUps!.length);
  await page.getByRole("button", { name: /Grade yourself/ }).click();
  const dims = page.locator(".dr-rubric fieldset");
  await expect(dims).toHaveCount(d.rubric.length);
  for (let i = 0; i < d.rubric.length; i++) await dims.nth(i).getByRole("button", { name: /Strong/ }).click();
  await page.getByRole("button", { name: "Save attempt" }).click();
  await expect(page.locator(".cr-notice")).toContainText("100/100");
  await expect(page.locator(".drill-compare")).toContainText("A reference answer");
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("fg.loop.v1") ?? "{}")))).toContain("written");
  // The interviewer's sheet ends in feedback to send.
  await page.goto(`/en/practice/drills/${d.id}/interviewer/`);
  await page.getByRole("button", { name: /Score the candidate/ }).click();
  for (let i = 0; i < d.rubric.length; i++) await page.locator(".dr-rubric fieldset").nth(i).getByRole("button", { name: /Partly/ }).click();
  await page.getByRole("button", { name: "Write the feedback" }).click();
  await expect(page.locator(".dr-feedback")).toContainText("Score: 50/100");
});

test("coding formats are listed apart; a debug fix counts for the loop", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/en/practice/code/");
  for (const k of ["levels", "debug", "ai-review"]) await expect(page.locator(`#${k} .code-list li`)).toHaveCount(PROBLEMS.filter((p) => p.kind === k).length);
  const p = PROBLEMS.find((x) => x.kind === "debug")!;
  await page.goto(`/en/practice/code/${p.id}/`);
  await expect(page.locator(".kind-note")).toBeVisible();
  await page.locator(".code-runner textarea").fill(p.solution);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".cr-summary")).toHaveText(/All tests pass/, { timeout: 60_000 });
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("fg.loop.v1") ?? "{}")))).toContain("debug");
});

test("coding that grows: passing a level unlocks the next, earlier tests keep running", async ({ page }) => {
  test.setTimeout(120_000);
  const p = PROBLEMS.find((x) => x.kind === "levels")!;
  const n = p.levels!.length;
  await page.goto(`/en/practice/code/${p.id}/`);
  await expect(page.locator(".level-steps .ls.open")).toHaveCount(1);
  await expect(page.locator(".level-steps .ls.locked")).toHaveCount(n - 1);
  await page.locator(".code-runner textarea").fill(p.solution);
  for (let k = 2; k <= n; k++) {
    await page.getByRole("button", { name: "Run tests" }).click();
    await expect(page.locator(".cr-notice")).toContainText(`Level ${k} unlocked`, { timeout: 60_000 });
    await expect(page.locator(".level-steps .ls.open")).toHaveCount(k);
  }
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(page.locator(".cr-summary")).toHaveText(/All tests pass/, { timeout: 60_000 });
  expect(await page.evaluate((id) => JSON.parse(localStorage.getItem("fg.code.v1") ?? "{}").solved?.[id], p.id)).toBeTruthy();
});

test("code step by step: run a few lines, fill the gap, watch it run, then watch your own mistake", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/en/c/sliding-window/");
  const step = (k: number) => page.locator("#code-it > ol > li").nth(k);
  const tap = (k: number, name: string | RegExp) => step(k).getByRole("button", { name }).click();
  // The recorded answers come at once, with no Python loaded.
  await tap(0, "Run");
  await expect(step(0)).toContainText("[3, 6, 2]");
  await tap(0, "k = 2");
  await expect(step(0)).toContainText("3 + 6.");
  // A wrong option runs too, and says what it did; the right one matches the lesson.
  await tap(2, "days[0]");
  await expect(step(2)).toContainText("Not that one.");
  await tap(2, "days[i - k]");
  await expect(step(2)).toContainText("That's it.");
  // The whole function, one line at a time.
  for (let k = 0; k < 4; k++) await tap(4, "Next");
  await expect(step(4)).toContainText("The oldest one leaves. There are 3 again, and they add up to 17.");
  await expect(step(4)).toContainText("was 20");
  // Anything typed runs live, after the cells above it.
  await tap(1, "Edit it yourself");
  await step(1).locator("textarea").fill("print(days[1] * 100 + k)");
  await tap(1, "Run");
  await expect(step(1)).toContainText("603", { timeout: 90_000 });
  // Your own code, with a bug: watch the line that is wrong.
  await step(5).locator("textarea").fill("def best_window_sum(amounts, k):\n    total = sum(amounts[:k])\n    best = total\n    for i in range(k, len(amounts)):\n        total += amounts[i] - amounts[0]\n        best = max(best, total)\n    return best\n");
  await tap(5, "Run tests");
  await tap(5, "Watch my code, line by line");
  for (let k = 0; k < 3; k++) await tap(5, "Next");
  await expect(step(5)).toContainText("Line 5");
  // An endless loop can be watched as well: that is where it helps most.
  await step(5).locator("textarea").fill("def best_window_sum(amounts, k):\n    i = 0\n    while i < k:\n        k = k\n    return i\n");
  await tap(5, "Run tests");
  await expect(step(5)).toContainText("infinite loop", { timeout: 60_000 });
  await tap(5, "Watch my code, line by line");
  await step(5).getByRole("slider").press("End");
  await expect(step(5)).toContainText("It never gets to the end");
});

test("code that talks to a model: example answers first, the real one once you connect your key", async ({ page, context }) => {
  test.setTimeout(150_000);
  // A stand-in for the provider: the test sends nothing outside and needs no key.
  const asked: { url: string; auth: string; body: { messages: { content: string }[] } }[] = [];
  await context.route(/generativelanguage\.googleapis\.com/, (r) => {
    const q = r.request(), body = q.postDataJSON();
    if (!body) return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } });
    asked.push({ url: q.url(), auth: q.headers().authorization, body });
    const good = q.headers().authorization === "Bearer good-key";
    return r.fulfill({ status: good ? 200 : 400, headers: { "access-control-allow-origin": "*" }, json: good ? { choices: [{ message: { content: `I read ${body.messages.length} messages` }, finish_reason: "stop" }], usage: { prompt_tokens: 7, completion_tokens: 3 } } : [{ error: { message: "Please pass a valid API key" } }] });
  });
  await page.goto("/en/c/context-window/");
  const step = (k: number) => page.locator("#code-it > ol > li").nth(k), card = page.locator("#model");
  await step(0).getByRole("button", { name: "Run" }).click();
  await expect(step(0)).toContainText("Example answer");
  // A change of your own needs a model: it says so instead of making an answer up.
  await step(1).getByRole("button", { name: "Edit it yourself" }).click();
  await step(1).locator("textarea").fill('print(chat([user("a"), assistant("b"), user("c")]).text)');
  await step(1).getByRole("button", { name: "Run" }).click();
  await expect(step(1)).toContainText("connect a model");
  await card.getByRole("button", { name: "Connect a model" }).click();
  await card.getByLabel("Paste your API key").fill("bad-key");
  await card.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(card.getByRole("alert")).toContainText("doesn't accept that key");
  await card.getByLabel("Paste your API key").fill("good-key");
  await card.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(card).toContainText("Connected to gemini-flash-latest");
  await step(1).getByRole("button", { name: "Run" }).click();
  await expect(step(1)).toContainText("I read 3 messages", { timeout: 90_000 });
  await expect(step(1)).toContainText("Real answer from gemini-flash-latest");
  expect(new Set(asked.map((x) => new URL(x.url).host))).toEqual(new Set(["generativelanguage.googleapis.com"]));
  // The key lives in this tab only, unless asked; disconnecting forgets it.
  expect(await page.evaluate(() => [sessionStorage.getItem("fg.llm.v1")?.includes("good-key"), localStorage.getItem("fg.llm.v1")])).toEqual([true, null]);
  await card.getByRole("button", { name: "Disconnect" }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("fg.llm.v1"))).toBeNull();
  await step(0).getByRole("button", { name: "Run" }).click();
  await expect(step(0)).toContainText("Example answer");
});

test("a concept with problems lets you code it on its own page, tests included", async ({ page }) => {
  const concept = PROBLEMS.find((p) => !p.kind)!.concept;
  await page.goto(`/en/c/${concept}/`);
  const codeIt = page.locator("#code-it");
  await expect(codeIt.locator("h2")).toHaveText("Code it");
  await expect(codeIt.locator(".cm-editor, textarea").first()).toBeVisible();
  // A concept with no problem has no such section.
  await page.goto("/en/c/behavioral-star/");
  await expect(page.locator("#code-it")).toHaveCount(0);
});
