#!/usr/bin/env bash
# ============================================================
# Write .env.production.local with the login/sync settings read from the get-certified stack
# (same Cognito user pool → same accounts). Run it before `npm run build`.
#
#   STACK=aws-study-guide REGION=us-east-1 ./deploy/sync-config.sh
#
# Needs the get-certified stack deployed WITH deploy/get-certified/levelup-sync.diff, which adds
# the levelup app client, identity pool and fixed-capacity table. Without its outputs the script
# writes nothing and the site builds local-only (login hidden), exactly as before.
# ============================================================
set -euo pipefail
STACK="${STACK:-aws-study-guide}"
REGION="${REGION:-us-east-1}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

out() { aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
  --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue | [0]" --output text 2>/dev/null | tr -d '\r'; }

CLIENT="$(out LevelupClientId)"
DOMAIN="$(out CognitoHostedUiDomain)"
POOL="$(out CognitoUserPoolId)"
IDENTITY_POOL="$(out LevelupIdentityPoolId)"
TABLE="$(out LevelupSyncTableName)"

if [[ -z "$CLIENT" || "$CLIENT" == "None" ]]; then
  echo "✗ $STACK has no LevelupClientId output: apply deploy/get-certified/levelup-sync.diff and deploy that stack first." >&2
  echo "  Building without login (local-only progress) is still fine." >&2
  exit 1
fi

# The Pro waitlist link (docs/business/stage-1.md) lives in the same file: keep it across rewrites,
# or set it with PRO_FORM_URL=https://... ./deploy/sync-config.sh
PRO_LINE="$(grep -E '^NEXT_PUBLIC_PRO_FORM_URL=' "$ROOT/.env.production.local" 2>/dev/null || true)"
[[ -n "${PRO_FORM_URL:-}" ]] && PRO_LINE="NEXT_PUBLIC_PRO_FORM_URL=$PRO_FORM_URL"
# The public contact address (/privacy, /terms), kept the same way: CONTACT_EMAIL=... to set it.
MAIL_LINE="$(grep -E '^NEXT_PUBLIC_CONTACT_EMAIL=' "$ROOT/.env.production.local" 2>/dev/null || true)"
[[ -n "${CONTACT_EMAIL:-}" ]] && MAIL_LINE="NEXT_PUBLIC_CONTACT_EMAIL=$CONTACT_EMAIL"

cat > "$ROOT/.env.production.local" <<ENV
NEXT_PUBLIC_COGNITO_DOMAIN=$DOMAIN
NEXT_PUBLIC_COGNITO_CLIENT_ID=$CLIENT
NEXT_PUBLIC_COGNITO_USER_POOL_ID=$POOL
NEXT_PUBLIC_IDENTITY_POOL_ID=$IDENTITY_POOL
NEXT_PUBLIC_SYNC_TABLE=$TABLE
${PRO_LINE}
${MAIL_LINE}
ENV
echo "✓ wrote .env.production.local (client $CLIENT, table $TABLE). Now: npm run build && cd deploy && ./deploy.sh"
