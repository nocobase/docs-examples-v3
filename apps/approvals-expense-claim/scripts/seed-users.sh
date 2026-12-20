#!/bin/sh
# Creates the four fictional demo people through the application's API.
# Usage: APP_URL=http://127.0.0.1:13000 ADMIN_EMAIL=... ADMIN_PASSWORD=... sh scripts/seed-users.sh
set -eu
: "${APP_URL:?set APP_URL, for example http://127.0.0.1:13000}"
: "${ADMIN_EMAIL:?set ADMIN_EMAIL to the initial administrator's email}"
: "${ADMIN_PASSWORD:?set ADMIN_PASSWORD to the initial administrator's password}"
DEMO_PASSWORD="${DEMO_PASSWORD:-Demo12345!}"
ORIGIN=$(printf '%s' "$APP_URL" | sed -E 's#^(https?://[^/]+).*#\1#')
API="$APP_URL/main/api"
JAR=$(mktemp)
trap 'rm -f "$JAR"' EXIT
curl -sf -c "$JAR" -X POST "$API/auth/sign-in/email" -H 'content-type: application/json' -H "origin: $ORIGIN" \
  -d "$(printf '{"email":"%s","password":"%s"}' "$ADMIN_EMAIL" "$ADMIN_PASSWORD")" >/dev/null
for entry in "Alice Chen:alice" "Mike Brown:mike" "Fiona Garcia:fiona" "Carol Davis:carol"; do
  name=${entry%%:*}; username=${entry##*:}
  key="$(node -e 'process.stdout.write(Date.now() + "." + crypto.randomUUID())')"
  curl -sf -b "$JAR" -X POST "$API/users" -H 'content-type: application/json' -H "idempotency-key: $key" -H "origin: $ORIGIN" \
    -d "$(printf '{"name":"%s","username":"%s","email":"%s@example.com","password":"%s","roleScopes":{"app":["member"]}}' "$name" "$username" "$username" "$DEMO_PASSWORD")" >/dev/null
  echo "created $username"
done
