#!/usr/bin/env bash
set -euo pipefail

if [ ! -f .env ]; then
  cp examples/replit-starter/.env.replit.example .env
  echo "Created .env from examples/replit-starter/.env.replit.example"
fi

set -a
# shellcheck disable=SC1091
. ./.env
set +a

if ! command -v redis-server >/dev/null 2>&1; then
  echo "redis-server is missing. Replit should install it from replit.nix." >&2
  exit 1
fi

if ! redis-cli -h "${REDIS_URL:-127.0.0.1}" -p "${REDIS_PORT:-6379}" ping >/dev/null 2>&1; then
  redis-server --daemonize yes --save "" --appendonly no
fi

if [ ! -d node_modules ]; then
  npm run replit:install
fi

npm start
