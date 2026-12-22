#!/usr/bin/env bash
# ============================================================
# Adds security headers to every response of levelup.skillrealm.dev by attaching AWS's managed
# "SecurityHeadersPolicy" to the CloudFront distribution: HSTS (1 year), X-Content-Type-Options,
# X-Frame-Options SAMEORIGIN, Referrer-Policy. The page's own CSP is a <meta> in src/app/layout.tsx.
#
# Cost: $0. The Free flat-rate plan includes MANAGED response headers policies (custom ones start at
# Business), checked 2026-12-22 in the CloudFront developer guide.
#
#   ./security-headers.sh          -> print what would change, change nothing
#   APPLY=1 ./security-headers.sh  -> change it (takes a few minutes to reach every edge)
#
# To undo: OFF=1 APPLY=1 ./security-headers.sh
# ============================================================
set -euo pipefail
DIST_ID="${SITE_DIST_ID:-EKDH4IJNSZLJQ}"
POLICY="67f7725c-6f97-4210-82d7-5512b31e9d03" # Managed-SecurityHeadersPolicy
[[ "${OFF:-0}" == "1" ]] && POLICY=""

DIR="$(mktemp -d)"; trap 'rm -rf "$DIR"' EXIT
aws cloudfront get-distribution-config --id "$DIST_ID" --output json > "$DIR/current.json"

# stdin/stdout, not paths: node and the AWS CLI on Windows need native ones.
POLICY="$POLICY" node -e '
  const { DistributionConfig: c, ETag } = JSON.parse(require("fs").readFileSync(0, "utf8"));
  const want = process.env.POLICY, all = [c.DefaultCacheBehavior, ...(c.CacheBehaviors?.Items ?? [])];
  const has = all.map((b) => b.ResponseHeadersPolicyId || "(none)");
  for (const b of all) { if (want) b.ResponseHeadersPolicyId = want; else delete b.ResponseHeadersPolicyId; }
  console.error(`▶ response headers policy: ${has.join(", ")} -> ${want || "(none)"}`);
  console.log(JSON.stringify({ etag: ETag, same: has.every((h) => h === (want || "(none)")), config: c }));
' < "$DIR/current.json" > "$DIR/next.json"

if grep -q '"same":true' "$DIR/next.json"; then echo "✓ already set, nothing to do"; exit 0; fi
if [[ "${APPLY:-0}" != "1" ]]; then echo "Nothing changed. Run it again with APPLY=1 to apply."; exit 0; fi

ETAG="$(node -p 'JSON.parse(require("fs").readFileSync(0,"utf8")).etag' < "$DIR/next.json" | tr -d '\r')"
CONFIG="$(node -p 'JSON.stringify(JSON.parse(require("fs").readFileSync(0,"utf8")).config)' < "$DIR/next.json")"
aws cloudfront update-distribution --id "$DIST_ID" --if-match "$ETAG" --distribution-config "$CONFIG" >/dev/null
echo "✅ Applied. In a few minutes: curl -sI https://levelup.skillrealm.dev/es/ | grep -i strict-transport"
