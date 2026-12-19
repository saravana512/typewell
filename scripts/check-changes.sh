#!/usr/bin/env bash
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
base=${1:-HEAD}
if [[ "$base" =~ ^0+$ ]]; then
  base=$(git hash-object -t tree /dev/null)
else
  base=$(git rev-parse --verify --end-of-options "${base}^{tree}")
fi

git diff --check "$base" --
prettier_files=()
while IFS= read -r -d '' file; do
  case "$file" in
    *.cjs|*.css|*.html|*.js|*.json|*.jsonc|*.jsx|*.md|*.mdx|*.mjs|*.scss|*.ts|*.tsx|*.yaml|*.yml)
      prettier_files+=("$file")
      ;;
  esac
done < <(git diff --name-only --diff-filter=ACMRT -z "$base" --)

if ((${#prettier_files[@]})); then
  ./UI/node_modules/.bin/prettier --check -- "${prettier_files[@]}"
fi
