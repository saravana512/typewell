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
git diff --name-only --diff-filter=ACMRT -z "$base" -- |
  xargs -0 -r ./UI/node_modules/.bin/prettier --check --ignore-unknown --
