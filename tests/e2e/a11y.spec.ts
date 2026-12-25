import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Automated accessibility on the key screens, in both themes: no serious or critical WCAG 2.x A/AA
// violation (contrast, names, roles, labels). Automated checks catch ~a third of issues; this is
// the floor, not the ceiling.
const PAGES = ["/es/", "/es/c/reranking/", "/es/c/sliding-window/", "/es/c/big-o/", "/es/c/binary-search/", "/es/c/binary-trees/", "/es/c/intervals/", "/es/c/tokens/", "/es/c/embeddings/", "/es/c/attention/", "/es/c/context-window/", "/es/c/sampling/", "/es/c/prompt-anatomy/", "/es/c/prompt-caching/", "/es/c/hybrid-search/", "/es/c/chunking/", "/es/c/citations-grounding/", "/es/c/permission-aware-retrieval/", "/es/c/react/", "/es/c/routing/", "/es/c/parallelization/", "/es/c/mcp/", "/es/c/agent-reliability/", "/es/c/eval-driven-development/", "/es/c/classification-metrics/", "/es/c/nondeterminism/", "/es/c/inference-metrics/", "/es/c/prefill-decode/", "/es/c/token-economics/", "/es/c/llm-observability/", "/es/c/prompt-injection/", "/es/c/lethal-trifecta/", "/es/c/jailbreaks/", "/es/c/pii-privacy/", "/es/c/back-of-envelope/", "/es/c/ai-tradeoff-triangle/", "/es/c/design-framework/", "/es/c/reasoning-models/", "/es/c/multimodal/", "/es/c/encoder-vs-decoder/", "/es/c/sft/", "/es/c/lora/", "/es/c/synthetic-data/", "/es/c/contextual-retrieval/", "/es/c/ann-indexes/", "/es/c/rag-evaluation/", "/es/c/graphrag/", "/es/c/late-interaction/", "/es/c/index-lifecycle/", "/es/c/context-engineering/", "/es/c/orchestrator-workers/", "/es/c/evaluator-optimizer/", "/es/c/planning/", "/es/c/agent-memory/", "/es/c/multi-agent/", "/es/c/durable-agents/", "/es/c/computer-use/", "/es/c/gpu-memory-math/", "/es/c/continuous-batching/", "/es/c/paged-attention/", "/es/c/flash-attention/", "/es/c/quantization/", "/es/c/speculative-decoding/", "/es/c/serving-stack/", "/es/c/batch-inference/", "/es/c/semantic-caching/", "/es/c/llm-gateway/", "/es/c/human-eval/", "/es/c/groundedness/", "/es/c/agent-evals/", "/es/c/ab-testing/", "/es/c/benchmarks/", "/es/c/eval-ci/", "/es/c/judge-calibration/", "/es/c/prompt-management/", "/es/c/self-consistency/", "/es/c/prompt-optimization/", "/es/c/ml-fundamentals/", "/es/c/gradient-descent/", "/es/c/regularization/", "/es/c/neural-networks/", "/es/c/gbdt/", "/es/c/feature-engineering/", "/es/c/imbalance-calibration/", "/es/c/learning-to-rank/", "/es/c/bandits/", "/es/c/computer-vision/", "/es/c/contrastive-learning/", "/es/c/diffusion-models/", "/es/c/ml-lifecycle/", "/es/c/llmops/", "/es/c/feature-store/", "/es/c/training-serving-skew/", "/es/c/drift/", "/es/c/model-registry/", "/es/c/experiment-tracking/", "/es/c/ml-monitoring/", "/es/c/batch-vs-realtime/", "/es/c/recsys/", "/es/c/data-platform/", "/es/c/cap-pacelc/", "/es/c/consistency-models/", "/es/c/replication/", "/es/c/sharding/", "/es/c/consistent-hashing/", "/es/c/consensus/", "/es/c/sql-vs-nosql/", "/es/c/indexes/", "/es/c/event-driven/", "/es/c/sagas-outbox/", "/es/c/query-plans/", "/es/c/postgres-rls/", "/es/c/schema-migrations/", "/es/c/caching/", "/es/c/queues-streams/", "/es/c/idempotency/", "/es/c/retries-backoff/", "/es/c/rate-limiting/", "/es/c/backpressure-load-shedding/", "/es/c/load-balancing/", "/es/c/slos/", "/es/c/disaster-recovery/", "/es/c/microservices/", "/es/c/observability/", "/es/c/multi-tenancy/", "/es/c/api-design/", "/es/c/linux-troubleshooting/", "/es/c/kubernetes-troubleshooting/", "/es/c/cdn/", "/es/c/object-storage/", "/es/c/storage-engines/", "/es/c/probabilistic-structures/", "/es/c/clocks-ordering/", "/es/c/gossip-membership/", "/es/c/distributed-locks/", "/es/c/stream-processing/", "/es/c/realtime-delivery/", "/es/c/geospatial-indexing/", "/es/c/authn-authz/", "/es/c/encryption-secrets/", "/es/c/deployment-strategies/", "/es/c/graph-traversal/", "/es/c/topological-sort/", "/es/c/union-find/", "/es/c/shortest-paths/", "/es/c/dynamic-programming/", "/es/c/greedy/", "/es/c/backtracking/", "/es/c/tries/", "/es/c/design-data-structures/", "/es/practice/", "/es/practice/code/longest-run-without-repeats/", "/es/gym/", "/es/plan/", "/es/labs/loops/", "/es/labs/agent/", "/es/labs/judge/", "/es/pro/", "/es/path/", "/es/projects/rag-with-evals/", "/es/roles/ai-engineer/", "/es/practice/drills/review-webhook-design/", "/es/practice/code/kv-store-levels/", "/es/interview/", "/es/me/", "/es/privacy/", "/es/terms/"];

for (const theme of ["dark", "light"] as const) {
  for (const path of PAGES) {
    test(`a11y ${theme} ${path}`, async ({ page }, { project }) => {
      // Lessons share their parts, so each one is checked in one theme per size: both themes and both
      // sizes, in half the time. With all four, CI went past its 30 minutes.
      test.skip(path.includes("/c/") && (theme === "dark") !== (project.name === "desktop"), "checked at the other size");
      await page.addInitScript((t) => { try { localStorage.setItem("fg.theme", t); } catch { /* ignore */ } }, theme);
      await page.goto(path);
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.waitForLoadState("networkidle");
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
      // The home first asks for a role (checked above); past the question it is the mission.
      if (path === "/es/") {
        await page.locator(".ask-skip").click();
        await expect(page.locator(".today-tasks")).toBeVisible();
        const again = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(again.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
      }
    });
  }
}
