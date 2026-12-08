# Tasks

## 1. 决定读权限路线（先定，影响其余）

- [x] 1.1 选 **(b)**：边缘 `content-proxy`/反代用服务端 `STRAPI_READ_TOKEN`（Strapi 匿名仍全禁）。理由、代价、回滚与跨仓前置已记入 `design.md`「Decision（2026-12-06，已授权）」（沿用 proposal.md:20 的 b 默认倾向）。证据：`design.md:3-30`；取证命令 `git show origin/main:src/lib/cms-live.ts`（服务端匿名直连 Strapi、失败回落 `getCollection` 快照）。
- [ ] 1.2 **BLOCKED_EXTERNAL**（跨仓前置，本仓不可独立完成）：在 fd-strapi 造一个只读、仅 `updates`+`research-articles` 的 API token；把 token 放 secret（边缘 `STRAPI_READ_TOKEN`），不进仓。**解除条件**：① fd-strapi 仓产出只读 token（权限面仅两个类型、无写）；② token 写入 edge/SSR 运行时 secret（不进仓、不进镜像层）；③ 边缘 `/content` 反代按 Caddyfile 注释位启用 `header_up Authorization "Bearer {env.STRAPI_READ_TOKEN}"`。现状（2026-12-08）：cheap1 `/opt/fd-strapi/.read-token` 与 `fd-web-build.env`/SSR env 已备 `STRAPI_READ_TOKEN`，但改前代码路径不发 Authorization、token POST 仍 403，权限面待收口。
  - **2026-12-08 下午场复验（阻塞三行：缺什么 / 谁能给 / 给了之后一条命令怎么验）**：
    - 缺：只读 API token 落到 edge/SSR 运行时 secret，并在边缘 `/content` 反代启用服务端 bearer 注入（仓内注入行仍是注释）。
    - 谁给：fd-strapi 维护者 + infra 运维（跨仓前置）。
    - 验：`cd /tmp/fdin-main-wt && bash tools/edge_caddyfile.sh apply && curl -g -sS -D - "https://www.finddatatech.cloud/content/api/updates?pagination[pageSize]=2"` 回源 200 且响应头/body 无任何 token，匿名直连仍被拒。
- [ ] 1.3 **BLOCKED_EXTERNAL**（路线 b 收尾项，fd-strapi 仓）：撤回 public 角色对 `updates` / `research-articles` / `briefings` / `courses` 四个编辑类型的匿名 `find/findOne` 读权限，回到「public 全禁」姿态。**解除条件**：1.2 的只读 token 上线并经真机验证 `/content` 经代理可读后，再撤 public 读；撤权后由分片 D 复测匿名直连 `cms.finddatatech.cloud/api/…` 应 401/403。**注意**：当前线上四个类型匿名 GET 仍 200（a-ish 过渡态），在 1.2/1.3 完成前不得记作已全禁。
  - **2026-12-08 下午场复验（阻塞三行）**：
    - 缺：撤回 public 角色对 `updates/research-articles/briefings/courses` 四个编辑类型的匿名 `find/findOne`，回到 public 全禁。
    - 谁给：fd-strapi 维护者（1.2 只读 token 上线并验证 `/content` 可读后再撤）。
    - 验：`for c in updates research-articles courses briefings; do curl -g -sS -o /dev/null -w "%{http_code} /api/$c\n" "https://cms.finddatatech.cloud/api/$c"; done` 全 401/403。

## 2. 边缘内容反代

> **进度（2026-12-08 分片 C）**：worktree 代码/配置已备，待部署出片；真机验收（2.3）与 token 注入依赖 1.2 的 edge secret，未到前不勾。

- [ ] 2.1 **worktree 配置已备，待部署出片**：`fd-infra-deploy/edge/Caddyfile` apex/www 块 `handle /content/*`：剥前缀 `/content` → 反代 Strapi `100.64.0.11:1337`，白名单路径 `/api/updates*`、`/api/research-articles*`（查询参数保留）。证据：`/tmp/fdin-main-wt/edge/Caddyfile:1020-1039`；`caddy adapt` 通过，适配 JSON 确认 strip prefix + 白名单 matcher + 上游 dial。bearer 注入位以注释预留，待 1.2 secret 落位启用。**未勾**：边缘配置尚未部署到 cheap1，线上仍是旧块。
  - **2026-12-08 下午场漂移核对（证据 `recheck-edge-matrix.txt` A.1）**：仓 main 新块已合并（infra 仓 `edge/Caddyfile` blob `f66611cdf266f7871e6bd8c4208d1c6d90de5ec8`），但 cheap1 主机 `/etc/caddy/Caddyfile` 仍是旧块——纯 `reverse_proxy` 到 Strapi，无白名单 matcher（`@allowed`）、无白名单外 GET/HEAD 的 403 分支、无写方法 405 分支；`bash /tmp/fdin-main-wt/tools/edge_caddyfile.sh check` 退出码 **1（DRIFTED）**；`edge/routes/` 片段集一致（无片段漂移）。新块待 `tools/edge_caddyfile.sh apply` 后复验。
- [ ] 2.2 **worktree 配置已备，待部署出片**：`/content/*` 只放 GET/HEAD；其余方法 → 405；白名单外路径 → 403；保留 `Cache-Control: public, max-age=45`；写方法不透传。证据：同上 Caddyfile 块；`caddy adapt` JSON 中 `@allowed` matcher `method: [GET, HEAD]` + 两条路径，403/405 两个拒绝分支状态码数值正确（本地修正了 `respond` body/status 参数顺序）。**未勾**：未上线，线上方法/路径收口待真机复验。
  - **2026-12-08 下午场真机矩阵（旧块现状，证据 `recheck-edge-matrix.txt` A.2 / `-raw.txt` / `-summary.tsv`）**：`POST /content/api/updates` **403**（95B，Strapi Forbidden，MISS，via 1.1 Caddy）；`PUT` **405**、`DELETE` **405**、`PATCH` **405**（18B text/plain，MISS）。旧块下这些 403/405 来自 Strapi 自身或上游路由，**不是**边缘 matcher 收口。新块预期（白名单外 GET/HEAD → 403；其余方法 → 405）标注「**待主机配置 `tools/edge_caddyfile.sh apply` 后复验**」，本轮不下结论。
- [ ] 2.3 **部分线上已证，worktree 新配置待部署后复验**。现状（2026-12-08 分片 D 实测，`web-negative-cases.txt` / `web-DIGEST.txt`）：当前线上边缘 `GET /content/api/updates?pagination[pageSize]=2` → **200 JSON（1741B，2 条）**，`cache-control: public, max-age=45`；HEAD 200。但这是**旧边缘块**（直连、无白名单 matcher）的表现；worktree 新白名单（`/api/updates*`、`/api/research-articles*`）+ 405/403 收口尚未部署出片，上线后需在真机复验白名单路径 200、越界路径 403、写方法 405，故保持 `[ ]`。
  - **2026-12-08 下午场真机矩阵（公网 `https://www.finddatatech.cloud`，05:41–05:42 UTC，证据 `recheck-edge-matrix.txt`）**：
    - `GET /content/api/updates?pagination[pageSize]=2` **200** / 1741B **HIT**；HEAD **200** **HIT**；`cache-control: public, max-age=45`，无 ETag。
    - `GET /content/api/research-articles` **200** / 38610B **HIT**；`/content/api/courses` **200** / 112932B **HIT**；`/content/api/briefings` **200** / 10131B **HIT**；`/content/api/products` **404**；`/content/updates`（无 `/api`）**404**。
    - 主机直连 `100.64.0.11:1337/api/courses` **200** / 112932B，与公网同尺寸 → 公网 200 是**匿名公开读透传**，非边缘按白名单放行。courses body 里 `Bearer/Authorization` 字样均为课程正文示例占位（`<调用键>`/`$BOOT`/`<person-token>`），无真实 token；响应头无 `Authorization`/`X-Strapi-*`。
    - 新块预期行为（白名单外 GET/HEAD 403、其余方法 405）标「**待 apply 后复验**」。

## 3. 前端运行时取数 + 快照兜底

- [x] 3.1 `updates.astro` / `research.astro`：保留当前**构建期快照**为初始 HTML（首屏不空、SEO/无 JS 可读）。证据：`src/pages/updates.astro:2,15-19`（`prerender=false`，`liveUpdates() ?? getCollection('updates')`）、`src/pages/research.astro:2`；`STRAPI_URL= npx astro build` 成功；`curl http://127.0.0.1:4322/updates/` → **200 / 19,181 bytes**（静态首屏 **6 个 `<li class="log-entry">`**）、`/research/` → **200 / 26,006 bytes**，无 JS 首屏含完整快照。
- [x] 3.2 内联脚本运行时 `fetch('/content/updates?locale=…&pageSize=…')`，成功则替换/追加列表；失败或 3s 超时 → **保留快照**，显一条「内容暂时拉不到，显示的是最近快照」。证据：`b92ee31`；`src/pages/updates.astro:107-109,160-245`、`src/pages/zh/updates.astro:103-105,155-233`（`AbortController` + `setTimeout(...,3000)`；成功 `log.innerHTML` 后 `hideFallback()`；`catch`/空响应 `showFallback()`）；`src/i18n.ts:225,574`。浏览器实测：`/updates/` 对 mock `/content` 404 → 文案「Live content is temporarily unavailable — showing the most recent snapshot.」（`fallbackHidden=false`）；5s 慢响应 → 3.6s 后同一兜底；`/zh/updates/` 同样显示「内容暂时拉不到，显示的是最近快照。」；成功 mock 返回 `2026-12-06` 时首条变为「Runtime content check / 运行时内容检查」，`fallbackHidden=true`。
- [x] 3.3 分页/筛选沿用现有交互；语言按页面 locale 取。证据：`src/pages/updates.astro:143-155`、`src/pages/zh/updates.astro:138-150`（现有 `?line=` + chip 逻辑，重渲染后 `apply()` 重新查询 DOM）；浏览器实测 `/updates/?line=facet` 重渲染后可见项仅 `['Runtime content check']`、`hiddenMonths=0`；`/zh/updates/` 全中文文案。
- [x] 3.4 数据形状映射：Strapi v5 `{data:[{documentId, attributes/fields…}]}` → 现有卡片形状（title/summary/date/line/kind/version/url）。证据：`b92ee31`；`src/lib/cms-live.ts:18-36` 新增 `fieldsOf` 统一 `attributes`/扁平行；`src/pages/updates.astro:201-207` 客户端同形归一；mock 返回 `{data:[{attributes:{date,line,kind,title_en,...}}]}` 后卡片正确渲染（标题/摘要/线/日期），`fallbackHidden=true`。

## 4. feed/机器面不丢

- [x] 4.1 Xingyan 页脚提到的 `briefings.json`/RSS：要么继续静态生成（构建期快照），要么由 `/content` 派生；二者都要在产物里可访问且相互指认（`check-discoverable` 绿）。证据（2026-12-06 11:30，worktree 基线 `origin/main 8c0a081`，本条走「继续静态生成」）：源在 `src/pages/briefings.json.ts`、`src/pages/academy.json.ts`、`src/pages/research.json.ts`、`src/pages/research/feed.xml.ts`；`STRAPI_URL= npx astro build` → `[build] Complete!`；`npm run discoverable:check` → 「✓ 可发现面机检通过（robots / llms.txt / sitemap / 三个 feed 均在产物中且相互指认）」；产物 `dist/client/briefings.json`(23345B, 4 条) / `academy.json`(232151B, 14 门) / `research.json`(90206B, 5 篇) / `research/feed.xml`(18258B, RSS 2.0) / `llms.txt`(2830B)，`llms.txt:7-10` 同时列三 feed + `research/feed.xml`；Xingyan 页脚 `src/components/XingyanResearch.astro:228` 仍 `href="/briefings.json"`；线上 `GET /briefings.json /academy.json /research.json /research/feed.xml /llms.txt` 全 **200**（24339 / 268032 / 98407 / 18258 / 2830 B）。

## 5. 验收

- [ ] 5.1 **BLOCKED：内容层通过；部署隔离层在当前生产不成立（2026-12-08 下午场复验，归因已修正）**。改一条 update（CMS）→ 不跑整站 build → 刷新 `/updates/` 即见新条目；`git` 无内容提交、无 rsync。
  - **内容层通过**（证据 `web-cms-runtime.txt` + `recheck-5.1-isolation.txt`；截图 `web-updates-live.png`/`web-updates-zh-live.png`、`recheck-5.1-en.png`/`recheck-5.1-zh.png`）：两轮验收条目经运行时 `/content` 取数在中英页面置顶可见，兜底节点 `hidden=true` 未误显；REST 旁证可归因。本分片无 git 提交、未执行 commit/push/rsync。
    - 上一轮 A：documentId `u2h4prh0578fh47iak2bii89`，slug `runtime-content-check-serve-xingyan-20261208`，publishedAt `2026-12-08T04:43:41.878Z`。
    - 本轮 B：documentId `rchog6iocnva8em4bpz4lomv`，slug `runtime-isolation-recheck-20261208-b`，publishedAt `2026-12-08T05:44:46.961Z`；en `/updates/`、zh `/zh/updates/` DOM 置顶第二；兜底 `hidden=true`；重启后复刷仍在。
  - **部署隔离层不成立（如实记录，未勾）**：cheap1 docker 容器 `fd-web-ssr` 前后对照——
    - 写入前基线 05:40:03：StartedAt `2026-12-08T04:46:00.304059566Z`，PID `768473`，RestartCount `0`。
    - 写入后即核 05:44:30：同上未变。
    - 整站重建完成后 05:47:39：StartedAt `2026-12-08T05:47:37.261355252Z`，PID `811534`，RestartCount `0`。
  - **触发链（修正上一轮「另一 lane 并发构建」的笼统归因）**：Strapi `entry.publish` → `/opt/fd-strapi/webhook-receiver.py`（`100.64.0.11:8125`，校验 `X-Deploy-Token`）→ `fd-web-deploy.sh`（flock）→ 整站 `npm run build` → rsync dist → 重启 `fd-web-ssr`。webhook 日志 13:44:47 两次 accepted trigger（源 `192.168.48.3`），与发布时刻差 <1s；不在 6h cron `:17` 点；构建源 HEAD `9103063`。即一次 publish 经**既有 publish webhook 链**触发整站重建并重启 SSR；上一轮把重启归为「另一 lane 并发构建」，本轮按 webhook 日志与部署链时间线修正：触发源是本仓既有发布 webhook 链，与本次 change 无关，但它意味着「CMS 改完零重建即可见」在部署层未被满足。
  - **解除条件**：断开/旁路该 publish webhook（或在无 webhook、无 cron 的窗口复测），再观察容器 StartedAt/PID 不变；或改造部署链使 publish 不再触发整站重建。worktree HEAD `c15ae444…` 未变、本分片无新提交。
  - **回退/善后**：两条验收条目（A `u2h4prh0578fh47iak2bii89`、B `rchog6iocnva8em4bpz4lomv`）验收后按 `web-cms-runtime.txt` 第 4 节 / `recheck-5.1-isolation.txt` 第 B.6 节 Unpublish，确认不再需要后 Delete；证据未落任何密码/token。
- [x] 5.2 回落快照：Strapi 停机/`/content` 500 → 页面回落构建期快照且显提示（不空、不白屏、不 500）。**线上真机证据（2026-12-08 分片 D，`web-fallback.txt`；截图 `web-fallback-en.png` mock 500、`web-fallback-zh.png` mock 超时 abort）**：en `/updates/` mock HTTP 500、zh `/zh/updates/` fetch 挂起至 3s `AbortController` abort，两语快照 **7 条 `.log-entry`** 保留未被清空，兜底文案逐字可见——en「Live content is temporarily unavailable — showing the most recent snapshot.」/ zh「内容暂时拉不到，显示的是最近快照。」；`readyState: complete`、控制台 `errs: []` 0 异常、文档 200 不抛整页 500，`/content/` 请求未真实出站。本地负例旁证（`web-local-negative.txt` C1/C2）：上游拒连与上游 401+错误 bearer 两种情形，SSR `/updates/`、`/zh/updates/` 均 **200 / 19181B / 快照条目在位**。**备注**：生产 Strapi 健康、未真实停机；500/超时为浏览器侧 mock，覆盖的是同一 `catch`/`AbortController` 回落路径（`src/pages/updates.astro:190-245`、`src/pages/zh/updates.astro:179-231`）。
- [ ] 5.3 **BLOCKED 依赖 1.3 撤权；当前线上真实状态不得写成 403**。设计预期（路线 b 完成后）：匿名直连 `https://cms.finddatatech.cloud/api/updates` 应 401/403；`/content` 不泄露 token、不透传写方法。
  - **边缘 `/content/*` 实测（2026-12-08 分片 D，`web-negative-cases.txt` + `web-negative-raw.txt`）**：`GET /content/api/updates?pagination[pageSize]=2` **200** JSON（1741B）、`HEAD` **200**、`POST` **403**、`PUT` **405**、`DELETE` **405**、无 `/api` 前缀 `/content/updates` **404**；响应头与 body 扫描无 `Authorization`/`Bearer`/`X-Strapi-*`/`api-token`/`secret` 命中，token 不下发浏览器。
  - **CMS 匿名直连实测（路线 a 残留偏差，未转红）**：`/api/updates`、`/api/research-articles`、`/api/courses`、`/api/briefings` 仍 **200**，`/api/products` **404**，`POST /api/updates` **403**。四个集合匿名读未收回，与 design 路线 b「public 全禁」不符；在 1.3 撤权完成前不得记为匿名全禁。**当前四集合匿名 GET 仍 200，不得写成 403。**
  - **2026-12-08 下午场复验（阻塞三行，依赖 1.3 撤权）**：
    - 缺：匿名直连 CMS 的 401/403 负例转红（依赖 1.3 撤权）；当前四集合匿名 GET 仍 200，不得写成 403。
    - 谁给：同 1.3（fd-strapi 维护者）。
    - 验：撤权后复跑直连循环 `for c in updates research-articles courses briefings; do curl -g -sS -o /dev/null -w "%{http_code} /api/$c\n" "https://cms.finddatatech.cloud/api/$c"; done`，并 `curl -g -sS -D - "https://www.finddatatech.cloud/content/api/updates"` 复核边缘响应头/body 无 `Authorization`/`Bearer`/`X-Strapi-*`。
  - 本地旁证（`web-local-negative.txt` A/B）：代理白名单外 GET → 403、POST → 405，且 403/405 请求不打到上游；bearer 只由服务端注入，响应 HTML 与 `dist/client` 均无 token 命中。匿名全禁负例须等 1.3 撤权后由分片 D 复测。
- [ ] 5.4 **部分通过：45s 内命中已证；MISS 仍未抓到，判定依据写全**。缓存：45s 内重复点命中缓存（不每点都打 Strapi）；刷新过期后取新。证据 `web-cache.txt`/`web-cache-raw.txt` + `recheck-5.4-cache.txt`/`recheck-5.4-cache-raw.txt`（2026-12-08 下午场，`/content/api/updates?pagination[pageSize]=2`）：
  - 12 次采样（同 URL×7、变体键 `sort[0]=date:desc`×2、>45s 后×3）`eo-cache-status` **全部 HIT**；全程**无 ETag**；200 响应无 `via`。
  - Age 在对象生命周期内爬升 `3→30`；间隔 >45s 后重置（空 → `4` → `8`），仅能**间接推断**曾回源，不能等同于观测到 MISS。
  - **无法区分 HIT 来源**（EdgeOne 节点 / 浏览器 / 回源）：curl 拿不到 `transferSize`/`fromCache`；`_=<随机串>` 被 Strapi 400 拒为无效 key；变体键首次即 HIT（可能已被其他流量预热）。
  - **缺口清单**：① Strapi 侧访问日志（采样窗口内是否被边缘回源命中）；② EdgeOne 控制台缓存命中统计 / 节点缓存命中率与 TTL 配置；③ 浏览器 DevTools Network/Performance 条目（`transferSize`、`fromCache`）。源站 Strapi 自身不发 `Cache-Control`/`ETag`，45s 头由主机 Caddy 注入；节点 TTL 是否遵循 origin `max-age=45` 本轮无法核实。
  - **解除条件**：抓到一次 MISS（或在 Strapi 侧访问日志核对过期后回源），或核对 EdgeOne 节点 TTL 遵循 origin max-age=45。
- [x] 5.5 回归：`/products`、`/domains`、`/repos` 等静态面不受影响；`check-discoverable` 绿。证据（2026-12-06 11:30–11:34，同上基线 `8c0a081`）：`STRAPI_URL= npx astro build` 0 error；`npm run content:check` 绿（content-integrity 245 files 0 hits / line-blurb 5×en-zh / solution-parity ok / domains:render:test 5 passed）；三页仍在产物内且独立可访 —— `dist/client/{products 16241B, domains 24498B, repos 30597B}/index.html`（`<h1>` 分别为 Products / Domain solutions / Open-source projects），本地 `node dist/server/entry.mjs` 后 `curl /products/ /domains/ /repos/ /zh/products/` 均 **200**（16241 / 24498 / 30597 / 15752 B）；`dist/client/sitemap.xml` 含六个 loc（en/zh × products/domains/repos）；线上 `/products/`、`/domains/`、`/repos/` 均 **200**（首测 `/products/` 遇 EdgeOne 限速 403+15671B HTML，退避 4s 后连续三次 200，非路由缺失）；本 change 三个提交 `b92ee31`/`1d4219b`/`8c0a081` 只改 `src/i18n.ts`、`src/lib/cms-live.ts`、`src/pages/updates.astro`、`src/pages/zh/updates.astro` 与本 tasks.md，未触及三静态面源码。
  - **2026-12-08 分片 C 本地复跑**（worktree `/tmp/fdweb-main-wt`，base `8939823`，证据 `.scratch/change-digest-2026-12-08/evidence/infra-web/web-local-build.txt`）：`STRAPI_URL= npx astro build` → `Complete!` exit 0；`npm run content:check` 绿（content-integrity 248 files 0 hits / line-blurb 5×en-zh / solution-parity ok / domains:render:test 7 passed）；`npm run discoverable:check` → 「✓ 可发现面机检通过」；本地 SSR 冒烟 `/products/` 200/16241B（h1 Products）、`/domains/` 200（h1 Domain solutions，23 张领域卡）、`/repos/` 200/30597B（h1 Open-source projects，73 条 li）、`/zh/products/` 200/15752B、`/updates/` 200/19181B、`/zh/updates/` 200/19226B、`/research/` 200/26006B；feed 产物 `briefings.json` 23345B / `academy.json` 232151B / `research.json` 90206B / `research/feed.xml` 18258B / `llms.txt` 2830B 均在；bundle 泄漏扫描 `dist/client` 无 `STRAPI_READ_TOKEN`、无 `cms-live`/`liveUpdates` 命中。

## 备注（2026-12-08 下午场归因口径）

- 本轮边缘/CMS/页面探测中**未观测到** `WORKSPACE_SERVICE_TOKEN` / `FD_WORKSPACE_SECRET` 相关 401。
- 口径留存：若后续见到 workspace / platform 相关 401（`WORKSPACE_SERVICE_TOKEN`、`FD_WORKSPACE_SECRET`），归因于 platform/agent-runner-c 生产已切 `valueFrom`（此前 live 明文、与仓冲突导致整 app apply 失败），**不算本 web change 缺陷**。
