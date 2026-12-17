#!/usr/bin/env bash
# Alle lokalen Tests für den Worker v7: je Fall eine eigene lokale Datenbank und ein eigener "wrangler dev".
# Nur lokal (--local, --persist-to in einem Temp-Ordner), nie --remote, kein Login nötig.
# Aufruf im Ordner server:  bash test/run-local.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost
TMP=$(mktemp -d)
cleanup() { pkill -f -- "--persist-to $TMP" 2>/dev/null || true; rm -rf "$TMP"; }
trap cleanup EXIT
# Aufbau der Datenbank wie bei 6.2.3 (vor der Migration)
git show 53ef6f0:server/schema.sql > "$TMP/old-schema.sql"

start() { # Port, Ordner
  npx wrangler dev --local --port "$1" --inspector-port $(($1 + 1000)) --persist-to "$2" --test-scheduled --show-interactive-dev-session=false \
    --var TEST_CLOCK:1 --var STATS_KEY:testkey --var CG_JWKS_URL:http://127.0.0.1:8788/jwks.json > "$2.$1.log" 2>&1 &
  for _ in $(seq 1 60); do sleep 1; curl -s -o /dev/null "http://127.0.0.1:$1/" && return 0; done
  echo "wrangler dev startet nicht: $2.$1.log"; exit 1
}
fail=0
# Fehlerfälle ohne wrangler (nachgemachte Datenbank)
node test/v7.unit.mjs || fail=1
run() { # Modus, SQL-Dateien...
  local mode=$1 dir="$TMP/$1"; shift
  for f in "$@"; do npx wrangler d1 execute shred-park-lb --local --persist-to "$dir" --file="$f" > /dev/null 2>&1; done
  start 8787 "$dir"
  [ "$mode" = race2 ] && start 8789 "$dir"
  SCHEMA_OUT="$TMP/schema-$mode.json" node test/v7.test.mjs "$mode" || fail=1
  pkill -f -- "--persist-to $dir" || true
  sleep 1
}
run fresh schema.sql
run migrated "$TMP/old-schema.sql" test/legacy-sample.sql migrate-v7.sql
run legacy "$TMP/old-schema.sql" test/legacy-sample.sql
run race2 schema.sql
# frische Datenbank und migrierte alte Datenbank müssen gleich aufgebaut sein
if cmp -s "$TMP/schema-fresh.json" "$TMP/schema-migrated.json"; then echo "schema.sql = alte Datenbank + migrate-v7.sql: gleich"; else echo "FAIL Aufbau unterschiedlich"; diff "$TMP/schema-fresh.json" "$TMP/schema-migrated.json" | head -20; fail=1; fi
npx tsc --noEmit -p . && echo "tsc: ok" || fail=1
exit $fail
