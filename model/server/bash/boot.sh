#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
node_path="$(command -v node)"
cd -- "$project_dir"

exec "$node_path" "$project_dir/model/server/Server.js"
