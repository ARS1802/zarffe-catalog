#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
node_path="$(command -v node)"
cd -- "$project_dir"

if ! command -v sudo >/dev/null 2>&1; then
  echo "Instale sudo para autorizar a inicialização do servidor." >&2
  exit 1
fi

exec sudo -- "$node_path" "$project_dir/model/server/Server.js"
