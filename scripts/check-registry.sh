#!/usr/bin/env bash
# Checks that every registry item can be installed into a new shadcn/ui app,
# and that the app passes the type check and the build.
#
# Items depend on each other with GitHub addresses (abehironao/floating-label-ui/...),
# which point to the main branch. They are changed to the local JSON files,
# so this check uses the code of the current commit, not main.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
SHADCN="$ROOT/node_modules/.bin/shadcn"

echo "1. Build the registry"
"$SHADCN" build "$ROOT/registry.json" --cwd "$ROOT" --output "$WORK/r"

echo "2. Point the dependencies between items to the local files"
sed -i.bak -E "s#\"abehironao/floating-label-ui/([a-z-]+)\"#\"$WORK/r/\1.json\"#g" "$WORK"/r/*.json
rm "$WORK"/r/*.bak

echo "3. Create a new app"
(cd "$WORK" && "$SHADCN" init --template vite --base radix --preset nova --no-monorepo --name app --yes)

echo "4. Add all items"
ITEMS=()
for file in "$WORK"/r/*.json; do
  [ "$(basename "$file")" = registry.json ] || ITEMS+=("$file")
done
(cd "$WORK/app" && "$SHADCN" add "${ITEMS[@]}" --yes)

echo "5. Check that every file was added"
# shadcn may stop at a question (e.g. "overwrite?") and still exit with 0
node -e '
  const { existsSync } = require("node:fs");
  const registry = require(process.argv[1]);
  const missing = registry.items
    .flatMap((item) => item.files.map((file) => "src/" + file.target))
    .filter((path) => !existsSync(path));
  if (missing.length) {
    console.error("Missing files:\n" + missing.join("\n"));
    process.exit(1);
  }
  console.log(`All ${registry.items.length} items are installed.`);
' "$ROOT/registry.json"

echo "6. Type check and build the app"
(cd "$WORK/app" && pnpm exec tsc -b && pnpm exec vite build)
