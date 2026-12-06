# Tasks

## 1. 决定读权限路线（先定，影响其余）

- [x] 1.1 选 **(b)**：边缘 `content-proxy`/反代用服务端 `STRAPI_READ_TOKEN`（Strapi 匿名仍全禁）。理由、代价、回滚与跨仓前置已记入 `design.md`「Decision（2026-12-06，已授权）」（沿用 proposal.md:20 的 b 默认倾向）。证据：`design.md:3-30`；取证命令 `git show origin/main:src/lib/cms-live.ts`（服务端匿名直连 Strapi、失败回落 `getCollection` 快照）。
- [ ] 1.2 若 (b)：在 fd-strapi 造一个只读、仅 `updates`+`research` 的 API token；把 token 放 secret（边缘 `STRAPI_READ_TOKEN`），不进仓。**阻塞（跨仓前置，本仓不可独立完成）**：依赖 `fd-strapi` 仓造 token + `fd-infra-deploy` edge secret 落位；fd-official-web 侧无文件可改，故不勾。

## 2. 边缘内容反代

> **阻塞（跨仓）**：本节全部在 `fd-infra-deploy/edge` 落地，依赖 1.2 的只读 token 与 edge secret；fd-official-web 仓内不做，先不勾。

- [ ] 2.1 `fd-infra-deploy/edge/Caddyfile` apex/www 块加 `handle /content/*`：剥前缀 → 反代 Strapi `GET /api/updates|research`（`?populate=&pagination=&locale=`），(a) 直连 (b) 经 content-proxy 注 token。
- [ ] 2.2 `/content/*` 只放 GET/HEAD；`Cache-Control: public, max-age=45`；不得把写方法透传。
- [ ] 2.3 真机：`curl https://www.finddatatech.cloud/content/updates?locale=en` → 200 JSON。

## 3. 前端运行时取数 + 快照兜底

- [x] 3.1 `updates.astro` / `research.astro`：保留当前**构建期快照**为初始 HTML（首屏不空、SEO/无 JS 可读）。证据：`src/pages/updates.astro:2,15-19`（`prerender=false`，`liveUpdates() ?? getCollection('updates')`）、`src/pages/research.astro:2`；`STRAPI_URL= npx astro build` 成功；`curl http://127.0.0.1:4322/updates/` → **200 / 19,181 bytes**（静态首屏 **6 个 `<li class="log-entry">`**）、`/research/` → **200 / 26,006 bytes**，无 JS 首屏含完整快照。
- [x] 3.2 内联脚本运行时 `fetch('/content/updates?locale=…&pageSize=…')`，成功则替换/追加列表；失败或 3s 超时 → **保留快照**，显一条「内容暂时拉不到，显示的是最近快照」。证据：`b92ee31`；`src/pages/updates.astro:107-109,160-245`、`src/pages/zh/updates.astro:103-105,155-233`（`AbortController` + `setTimeout(...,3000)`；成功 `log.innerHTML` 后 `hideFallback()`；`catch`/空响应 `showFallback()`）；`src/i18n.ts:225,574`。浏览器实测：`/updates/` 对 mock `/content` 404 → 文案「Live content is temporarily unavailable — showing the most recent snapshot.」（`fallbackHidden=false`）；5s 慢响应 → 3.6s 后同一兜底；`/zh/updates/` 同样显示「内容暂时拉不到，显示的是最近快照。」；成功 mock 返回 `2026-12-06` 时首条变为「Runtime content check / 运行时内容检查」，`fallbackHidden=true`。
- [x] 3.3 分页/筛选沿用现有交互；语言按页面 locale 取。证据：`src/pages/updates.astro:143-155`、`src/pages/zh/updates.astro:138-150`（现有 `?line=` + chip 逻辑，重渲染后 `apply()` 重新查询 DOM）；浏览器实测 `/updates/?line=facet` 重渲染后可见项仅 `['Runtime content check']`、`hiddenMonths=0`；`/zh/updates/` 全中文文案。
- [x] 3.4 数据形状映射：Strapi v5 `{data:[{documentId, attributes/fields…}]}` → 现有卡片形状（title/summary/date/line/kind/version/url）。证据：`b92ee31`；`src/lib/cms-live.ts:18-36` 新增 `fieldsOf` 统一 `attributes`/扁平行；`src/pages/updates.astro:201-207` 客户端同形归一；mock 返回 `{data:[{attributes:{date,line,kind,title_en,...}}]}` 后卡片正确渲染（标题/摘要/线/日期），`fallbackHidden=true`。

## 4. feed/机器面不丢

- [ ] 4.1 Xingyan 页脚提到的 `briefings.json`/RSS：要么继续静态生成（构建期快照），要么由 `/content` 派生；二者都要在产物里可访问且相互指认（`check-discoverable` 绿）。

## 5. 验收

- [ ] 5.1 改一条 update（CMS）→ 不跑整站 build → 刷新 `/updates/` 即见新条目；`git` 无内容提交、无 rsync。
- [ ] 5.2 Strapi 停机/`/content` 500 → 页面回落构建期快照且显提示（不空、不白屏、不 500）。
- [ ] 5.3 负例：匿名直连 `https://cms.finddatatech.cloud/api/updates` 仍 403（不因本 change 把 Strapi 整个开公）；`/content` 不泄露 token、不透传 POST。
- [ ] 5.4 缓存：45s 内重复点命中缓存（不每点都打 Strapi）；刷新过期后取新。
- [ ] 5.5 回归：`/products`、`/domains`、`/repos` 等静态面不受影响；`check-discoverable` 绿。
