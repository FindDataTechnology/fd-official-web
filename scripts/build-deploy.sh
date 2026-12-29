#!/usr/bin/env bash
# Domestic build + deploy for fd-official-web (runs on the build box, e.g. 一台构建节点).
#
# Builds the full site inside node:22-alpine (the box needs only docker — no
# host Node), then rsyncs dist/ to the web box's static root, which nginx
# serves directly. Deploying is file replacement only; a failed run leaves the
# live site untouched. Rollback = re-run an older checkout or restore the
# dist.prev copy on the web box.
#
# Env (from /opt/fd/fd-web-build.env, chmod 600 — never commit):
#   FD_WEB_DEPLOY_HOST   default cheap1 (the edge box serving
#                        www.finddatatech.cloud from /opt/fd/web/dist, see
#                        cheap1:/etc/caddy/Caddyfile). The old default,
#                        124.220.7.175, is the chengsi box that has been
#                        offline since 2026-11-26 — the site moved to the edge.
#   FD_WEB_DEPLOY_USER   default root
#   FD_WEB_DEPLOY_PASS   SSH password for the deploy user (unused when the
#                        caller already has a key; rsync over ssh is enough)
#   GITHUB_TOKEN         optional — lifts the anonymous 60/h GitHub API cap
#   FD_INDICATORS_MCP_TOKEN   MCP bearer for the indicator export
#   FD_INDICATORS_MCP_URL     default https://www.finddatatech.cloud/mcp
#   FD_CALIBERS_MCP_TOKEN     business-mcp service-lane bearer (FDBIZ_INTERNAL_TOKEN)
#   FD_CALIBERS_MCP_URL       default <calibers-mcp-endpoint> (business-mcp service lane)
#   STRAPI_URL                Strapi base for editorial content pull (empty = skip,
#                             falls back to committed snapshots). The CMS runs on
#                             this box; default is the loopback origin.
#   STRAPI_READ_TOKEN         Strapi read-only API token (Bearer)
set -euo pipefail

CLONE_URL="${CLONE_URL:-https://github.com/FindDataTechnology/fd-official-web.git}"
WORK="${WORK:-/opt/fd/build/fd-official-web}"
ENVF="${ENVF:-/opt/fd/fd-web-build.env}"
[ -f "$ENVF" ] && . "$ENVF"

# Credential self-check (repos-fetch-resilience D6). Required = no safe
# degradation when absent: GITHUB_TOKEN missing means the fetch runs anonymous
# and a partial repo surface can ship silently (real incident 2026-10-18: the
# key was dropped by an env edit, 12 /repos pages vanished, build still exit 0).
# Optional = has a committed-snapshot fallback, so warn only.
REQUIRED_KEYS="GITHUB_TOKEN FD_WEB_DEPLOY_PASS STRAPI_URL STRAPI_READ_TOKEN"
OPTIONAL_KEYS="FD_INDICATORS_MCP_TOKEN FD_CALIBERS_MCP_TOKEN"
missing=""
for k in $REQUIRED_KEYS; do
  [ -n "${!k:-}" ] || missing="$missing $k"
done
if [ -n "$missing" ]; then
  echo "✗ 构建环境缺少必需键（$ENVF）：$missing" >&2
  echo "  这些键缺失时没有安全降级路径：GITHUB_TOKEN 缺失会让仓库抓取走匿名请求，" >&2
  echo "  额度耗尽时 /repos 详情页会静默变少而构建仍成功。请补齐后重跑。" >&2
  exit 1
fi
for k in $OPTIONAL_KEYS; do
  [ -n "${!k:-}" ] || echo "! 可选键 $k 未设置——使用仓内快照（有安全降级，不阻断构建）" >&2
done

# Base image; docker.io is unreachable from the CN build box, so fall back to
# a working mirror and retag when the canonical name is missing.
NODE_IMAGE="${NODE_IMAGE:-node:22-alpine}"
NODE_MIRROR="${NODE_MIRROR:-dockerproxy.net/library/node:22-alpine}"
if ! docker image inspect "$NODE_IMAGE" >/dev/null 2>&1    && ! docker pull "$NODE_IMAGE" >/dev/null 2>&1; then
  docker pull "$NODE_MIRROR" >/dev/null
  docker tag "$NODE_MIRROR" "$NODE_IMAGE"
fi

# FD_WEB_DEPLOY_PASS is already asserted by the required-key self-check above.
DEPLOY_HOST="${FD_WEB_DEPLOY_HOST:-cheap1}"
DEPLOY_USER="${FD_WEB_DEPLOY_USER:-root}"
DEPLOY_PATH="${FD_WEB_DEPLOY_PATH:-/opt/fd/web/dist}"

echo "== $(date -u +%FT%TZ) build start =="
# The outer bootstrap (fd-web-deploy.sh) owns source sync: it fetches from gitee
# with a deploy key and resets the checkout before calling us. Re-syncing here
# would drag HEAD back to the stale github mirror (real incident 2026-10-17:
# origin/main was 9 commits behind gitee/main, so every deploy rebuilt old code).
# Only clone when the checkout is missing entirely.
if [ ! -d "$WORK/.git" ]; then
  git clone "$CLONE_URL" "$WORK"
fi
echo "building $(git -C "$WORK" rev-parse --short=8 HEAD) @ origin/main"

docker run --rm \
  -e GITHUB_TOKEN="${GITHUB_TOKEN:-}" \
  -e FD_INDICATORS_MCP_TOKEN="${FD_INDICATORS_MCP_TOKEN:-}" \
  -e FD_INDICATORS_MCP_URL="${FD_INDICATORS_MCP_URL:-https://www.finddatatech.cloud/mcp}" \
  -e FD_CALIBERS_MCP_TOKEN="${FD_CALIBERS_MCP_TOKEN:-}" \
  -e FD_CALIBERS_MCP_URL="${FD_CALIBERS_MCP_URL:-<calibers-mcp-endpoint>}" \
  -e STRAPI_URL="${STRAPI_URL:-}" \
  -e STRAPI_READ_TOKEN="${STRAPI_READ_TOKEN:-}" \
  -v "$WORK":/app -w /app "$NODE_IMAGE" \
  sh -c 'npm ci --no-audit --no-fund --registry=https://registry.npmmirror.com && npm run build'

echo "== deploy: rsync -> $DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH =="
# Keep previous _astro/* fingerprinted assets: HTML is cached at the edge
# (max-age 120s, and some CDN PoPs hold it longer), so deleting old hashed
# CSS/JS while cached HTML still references them produces unstyled pages.
# Sync everything else with --delete (excluded _astro/ is protected), then
# overlay the new _astro files without deleting the old hashes.
if [ "$DEPLOY_HOST" = "127.0.0.1" ] || [ "$DEPLOY_HOST" = "localhost" ] || [ "$DEPLOY_HOST" = "$(hostname)" ] || [ "$DEPLOY_HOST" = "$(hostname -s)" ]; then
  DEPLOY_DIR="$(dirname "$DEPLOY_PATH")"
  rm -rf "$DEPLOY_DIR/dist.prev" && cp -r "$DEPLOY_PATH" "$DEPLOY_DIR/dist.prev"
  rsync -a --delete --exclude '_astro/' "$WORK/dist/client/" "$DEPLOY_PATH/"
  mkdir -p "$DEPLOY_PATH/_astro"
  rsync -a "$WORK/dist/client/_astro/" "$DEPLOY_PATH/_astro/"
else
  sshpass -p "$FD_WEB_DEPLOY_PASS" ssh -o StrictHostKeyChecking=no "$DEPLOY_USER@$DEPLOY_HOST" \
    'rm -rf '"$(dirname "$DEPLOY_PATH")"'/dist.prev && cp -r '"$DEPLOY_PATH"' '"$(dirname "$DEPLOY_PATH")"'/dist.prev'
  sshpass -p "$FD_WEB_DEPLOY_PASS" rsync -a --delete --exclude '_astro/' -e "ssh -o StrictHostKeyChecking=no" \
    "$WORK/dist/client/" "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
  sshpass -p "$FD_WEB_DEPLOY_PASS" rsync -a -e "ssh -o StrictHostKeyChecking=no" \
    "$WORK/dist/client/_astro/" "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/_astro/"
fi

# ── SSR service (serve-*-at-runtime) ────────────────────────────────────────
# The CMS-driven routes (updates, research/*) are prerender=false, so dist/
# splits into client/ (static) + server/ (an on-demand Node app). Static files
# stay served by Caddy from dist/client; the CMS routes reverse-proxy to this
# long-lived server. Restart it here so a deploy also ships new server code.
SSR_NAME="fd-web-ssr"
SSR_PORT="${SSR_PORT:-8899}"
SSR_DIR="$WORK/dist/server"
if [ -f "$SSR_DIR/entry.mjs" ]; then
  echo "== SSR service: $SSR_NAME on 127.0.0.1:$SSR_PORT =="
  docker rm -f "$SSR_NAME" >/dev/null 2>&1 || true
  docker run -d --name "$SSR_NAME" --restart unless-stopped --network host \
    -e HOST=127.0.0.1 -e PORT="$SSR_PORT" \
    -e STRAPI_URL="${STRAPI_URL:-}" -e STRAPI_READ_TOKEN="${STRAPI_READ_TOKEN:-}" \
    -e NODE_ENV=production \
    -v "$WORK":/app:ro -w /app "$NODE_IMAGE" node dist/server/entry.mjs >/dev/null
  sleep 2
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "http://127.0.0.1:$SSR_PORT/updates/" || echo 000)
  echo "   SSR /updates/ -> $code"
  [ "$code" = "200" ] || { echo "SSR service did not come up (see: docker logs $SSR_NAME)" >&2; exit 1; }
fi
echo "== $(date -u +%FT%TZ) deploy done: $(git -C "$WORK" rev-parse --short=8 HEAD) =="
# 裸域 finddatatech.cloud 打不开是另一个独立问题（证书不含裸域），与发版无关：
# 见 finddata/docs/runbooks/official-site-apex-domain.md
