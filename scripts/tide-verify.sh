#!/bin/sh
# Tide worktree 的统一验证入口：补依赖软链 -> astro build -> presentation:check。
# 只做只读构建与检查，不改写 src/data 噪声数据文件，不 push、不 deploy。
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SHARED_NODE_MODULES="${WEBSITE_NODE_MODULES:-/Users/chengsishi/finddata/fd-official-web-extpres/node_modules}"
if [ ! -e "$ROOT/node_modules" ] && [ -d "$SHARED_NODE_MODULES" ]; then
  ln -s "$SHARED_NODE_MODULES" "$ROOT/node_modules"
  echo "linked node_modules -> $SHARED_NODE_MODULES"
fi

if [ ! -e "$ROOT/node_modules" ]; then
  echo "node_modules missing: set WEBSITE_NODE_MODULES to an installed node_modules directory" >&2
  exit 2
fi

cd "$ROOT"
npx astro build
npm run presentation:check