#!/usr/bin/env bash
# Rebuild every neighborhood's saved results on a local run, then push them to Netlify Blobs.
# Usage: start `npx next dev -p 3123`, then run: scripts/refresh-areas.sh
set -euo pipefail
cd "$(dirname "$0")/.."
for a in east-village les williamsburg astoria; do
  curl -s -m 900 "http://localhost:3123/api/search?area=$a&refresh=1" -o /dev/null -w "$a %{http_code} %{time_total}s\n"
done
for store in areas search zsearch listings buildings places; do
  [ -d ".cache/$store" ] || continue
  for f in .cache/$store/*.json; do
    npx netlify blobs:set "$store" "$(basename "$f" .json)" --input "$f" --force >/dev/null
  done
  echo "pushed $store"
done
