# Design

## Decision（2026-12-06，已授权）

**选定路线 (b)**：保持 Strapi public 角色全禁；由边缘 `/content` 反代（或薄 `content-proxy`）在**服务端**注入只读 `STRAPI_READ_TOKEN` 读 Strapi REST，浏览器只见同源 `/content/*`，不直连 CMS、不暴露 token。

- **沿用默认**：proposal.md「Strapi 公开读的取舍」已写明「(b) 更安全，倾向它」（proposal.md:20），本决定沿用该默认，未另起路线。
- **取证前提（origin/main `bc39aec`，2026-12-06 只读核对）**：
  - `/updates`、`/research/*` 页面已是 SSR（`prerender = false`），不是纯构建期静态 HTML。
  - 运行时读面在 `src/lib/cms-live.ts`：服务端 `fetch(`${STRAPI_URL}/api/…`)`，**匿名、不带 Bearer**，4s 超时；非 2xx / 异常返回 `null`，页面回落构建期快照（`getCollection(...)`）。
  - 构建期兜底：`scripts/fetch-strapi.mjs` 拉 Strapi → markdown 快照，离线/降级可读。
  - 边缘现状：`fd-infra-deploy/edge/Caddyfile` 与 `edge/routes/` 尚无 `/content/*` 同源反代；浏览器不直连 Strapi。
- **选 b 的理据**：
  1. **攻击面最小**：public 角色不授任何 `find/findOne`，匿名直连 `cms.finddatatech.cloud/api/…` 仍 403（对应负例 5.3）；token 只存在于服务端（边缘 secret / 代理进程环境），不进前端 bundle、不进仓、不下发浏览器。
  2. **权限漂移可控**：路线 a 一旦给 public 授权，配置误扩（带上其它内容类型、误开写面）会被匿名面直接放大；b 不动 Strapi 角色权限面，只读能力收敛在一个受限 token 上。
  3. **与现有安全姿态一致**：`fd-strapi` 生产 public 本就全禁（proposal.md:9），b 只是补一条服务端受控读通道，不改既有授权模型。
- **b 的代价**：上线链更长——需先在 fd-strapi 造只读 token（仅 `updates`+`research`）、token 入边缘 secret、再落边缘 `/content` 反代/代理；三仓联动（edge Caddy / fd-strapi / 前端）。
- **回滚**：撤边缘 `/content/*` 路由并删 secret 中的 `STRAPI_READ_TOKEN` 即可；前端维持现有快照回落路径，页面降级到构建期快照；Strapi public 角色全程未改动，无需回滚权限。
- **跨仓前置（本决定属依赖标注，不在 fd-official-web 仓内落地）**：
  - fd-strapi：造只读、仅 `updates`+`research` 的 API token（对应 tasks 1.2）。
  - fd-infra-deploy edge：`/content/*` 同源反代 + 服务端注 token（对应 tasks 2.1–2.2）；token 存 secret，不进仓。
  - 前端（本仓）：运行时改打同源 `/content/*` + 快照兜底（tasks 3.x），必须排在上述前置之后联调。

### 路线 a 备查（不采用）

给 public 角色授 `api::updates`/`api::research` 的 `find/findOne`（只读、仅这两个类型）。优点是省去代理层与 token 管理；缺点是匿名面可直接拉 CMS、授权粒度误扩风险高，且与「public 全禁」既有姿态冲突。仅在 b 的跨仓前置被证明不可行时再回退评估。

## 路线偏差实况（2026-12-08，分片 C 本地核对 + 分片 D 线上实测）

设计选定 **(b)**，但线上当前**尚未走到 b**，处于 **(a)-ish 过渡态**，如实记录、不做假勾：

- **线上实况（2026-12-08 分片 D 实测）**：public 角色对 `updates` / `research-articles` / `briefings` / `courses` 四个编辑类型匿名 GET 200；边缘 `/content/*` 直连 Strapi（`100.64.0.11:1337`），不带 Bearer；`POST /api/updates` 403。匿名 `https://cms.finddatatech.cloud/api/updates`、`/api/research-articles`、`/api/courses`、`/api/briefings` 均 200，`/api/products` 404。
- **token 已备未用**：只读 token 已在 cheap1 `/opt/fd-strapi/.read-token`；`/opt/fd/fd-web-build.env` 与 SSR 容器环境均已设 `STRAPI_READ_TOKEN`，但改前代码路径不发 Authorization（POST 带 token 仍 403，token 权限面待 1.2 收口）。
- **本分片已备的代码/配置（worktree，待部署出片）**：
  - `src/lib/cms-live.ts`：服务端 `api()` 读取 `process.env.STRAPI_READ_TOKEN`，存在时带 `Authorization: Bearer <token>`；token 仅服务端使用，不进浏览器 bundle、不序列化进页面数据（本地构建后 `dist/client` 无 `STRAPI_READ_TOKEN`/`cms-live`/`liveUpdates` 命中）。无 token 时保持匿名回落——即上述过渡态行为。
  - 边缘 `edge/Caddyfile` `/content/*` 块：仅放行 GET/HEAD + 路径白名单 `/api/updates*`、`/api/research-articles*`；其余方法 405、其余路径 403；保留 `Cache-Control: public, max-age=45`。bearer 注入位以注释预留（`header_up Authorization "Bearer {env.STRAPI_READ_TOKEN}"`），待 1.2 secret 落位后启用。
  - `server/content-proxy.mjs`：本地联调用薄代理（仿 `server/demo-proxy.mjs`），服务端注 bearer、同样的方法/路径收口；**不接入生产部署脚本**。
- **切到 b 的前置（BLOCKED_EXTERNAL，见 tasks 1.2 / 1.3）**：fd-strapi 造只读 token（仅 `updates`+`research-articles`）、token 落 edge secret；随后撤回 public 角色对四个编辑类型的匿名读。在该前置完成前，**不得**把线上匿名 GET 描述成「已 403/已全禁」；5.3 负例以当时真实线上状态为准回填。
- **已知本地构建口径**：SSR 产物在 build 时把 `STRAPI_URL` 烘进 server bundle（`import.meta.env.STRAPI_URL` 静态替换）；运行时容器改 `STRAPI_URL` env 不会覆盖已烘空的 BASE。`STRAPI_READ_TOKEN` 仍在运行时从 `process.env` 读取，不烘进 bundle。此口径属既有部署链行为，本分片未改。

## 2026-12-08 下午场复验

取证窗口 05:40–05:52 UTC（本地 13:40–13:52 CST），证据目录 `evidence/infra-web/`（`recheck-DIGEST.txt`、`recheck-edge-matrix.txt`、`recheck-5.1-isolation.txt`、`recheck-5.4-cache.txt`）。只读复验：未 apply/reload/restart Caddy，未部署/rsync，未改两个 worktree，未删验收条目。

- **主机旧块漂移**：仓 main 新块已合并（infra 仓 `edge/Caddyfile` blob `f66611cdf266f7871e6bd8c4208d1c6d90de5ec8`），但 cheap1 主机 `/etc/caddy/Caddyfile` 仍是旧块——纯 `reverse_proxy` 到 Strapi，无白名单 matcher、无白名单外 GET/HEAD 的 403 分支、无写方法 405 分支；`tools/edge_caddyfile.sh check` 退出码 1（DRIFTED）。真机矩阵：`GET /content/api/updates` 200/1741B HIT、HEAD 200 HIT（`public, max-age=45`，无 ETag）；POST 403（95B，Strapi Forbidden，MISS），PUT/DELETE/PATCH 405（18B text/plain，MISS）；`research-articles` 38610B / `courses` 112932B / `briefings` 10131B 均 200 HIT，`products` 与无 `/api` 前缀路径 404。主机直连 Strapi `/api/courses` 同尺寸 112932B → 公网 200 是匿名公开读透传，非边缘放行。新块预期（白名单外 GET/HEAD 403、其余方法 405）待 `tools/edge_caddyfile.sh apply` 后复验。
- **publish webhook 链导致的重建偏差（归因修正）**：5.1 内容层成立（新条目经运行时 `/content` 取数中英可见、兜底未误显）；**部署隔离层在当前生产不成立**。容器对照：写入前基线 StartedAt `2026-12-08T04:46:00.304059566Z` / PID `768473`；整站重建完成后 StartedAt `2026-12-08T05:47:37.261355252Z` / PID `811534`。触发链为既有 Strapi `entry.publish` → `/opt/fd-strapi/webhook-receiver.py`（`100.64.0.11:8125`，校验 `X-Deploy-Token`）→ `fd-web-deploy.sh`（flock）→ 整站 `npm run build` → rsync dist → 重启 `fd-web-ssr`；webhook 日志 13:44:47 两次 accepted trigger（源 `192.168.48.3`），与发布时刻差 <1s，不在 6h cron `:17` 点，构建源 HEAD `9103063`。上一轮把 SSR 重启归为「另一 lane 并发构建」，本轮按 webhook 日志与部署链时间线修正：触发源是既有 publish webhook 链。解除条件：断开/旁路该 webhook（或在无 webhook、无 cron 窗口复测）观察 StartedAt/PID 不变；或改造部署链使 publish 不再触发整站重建。
- **缓存 MISS 缺口**：12 次采样（同 URL×7、变体键 sort×2、>45s 后×3）`eo-cache-status` 全部 HIT，未抓到 MISS；无 ETag；Age 生命周期内爬升 3→30，间隔 >45s 后重置（空→4→8），仅间接推断曾回源。无法区分 HIT 来自 EdgeOne 节点 / 浏览器 / 回源：curl 拿不到 `transferSize`/`fromCache`；`_=<随机串>` 被 Strapi 400 拒为无效 key；变体键首次即 HIT（可能被预热）。缺口：Strapi 访问日志、EdgeOne 控制台命中统计/节点 TTL、浏览器 DevTools Network 条目；节点 TTL 是否遵循 origin `max-age=45` 本轮无法核实。
- **workspace 401 归因口径**：本轮未观测到 `WORKSPACE_SERVICE_TOKEN` / `FD_WORKSPACE_SECRET` 相关 401。若后续见到 workspace/platform 相关 401，归因 platform/agent-runner-c 生产已切 `valueFrom`（此前 live 明文、与仓冲突导致整 app apply 失败），**不算本 web change 缺陷**。

## 2026-12-08 14:10 主机 apply 后复验（第三轮）

取证窗口 14:10–14:29 CST（06:10–06:29 UTC）。边缘 Caddy 新块由 MainAgent 于 14:10 在 cheap1 执行 `tools/edge_caddyfile.sh apply`（`✓ applied and reloaded (no downtime)`，`check` rc=0 匹配；备份 `/root/Caddyfile.bak-20261208-1410`，回滚命令见 `evidence/edge-caddy/edge-apply-and-verify-1410.md` §回滚）。本轮未再 apply/reload/restart Caddy，未部署/rsync。

- **边缘 2.1/2.2/2.3 真机通过**：`GET /content/api/updates` 200/6980B、`GET /content/api/research-articles` 200/38610B；白名单外 `GET /content/api/courses`、`/content/api/products` **403**/9B；`HEAD updates` 200；`POST`/`DELETE` updates **405**；页面 `/updates` 200/20930B、`/zh/updates` 200/20963B；响应头 `cache-control: public, max-age=45`、`age: 25`、`server: TencentEdgeOne`。bearer 注入行仍为注释，待 1.2 secret 落位启用。
- **5.1 旁路隔离口径成立，生产常态链改造为遗留项**：旁路 `fd-strapi-webhook.service` 与 6h cron 后发布条目 C（`levrcoibplc7f71ctxgv652o`，slug `runtime-bypass-isolation-20261208-c`，publishedAt `2026-12-08T06:27:01.622Z`），边缘 JSON 与中英页面可见；`fd-web-ssr` PID `811534` / StartedAt `2026-12-08T05:47:37.261355252Z` / RestartCount `0` 基线→旁路中→恢复后三次一致，无新 build/rsync 进程、无新部署日志段、无新 webhook trigger。边界如实保留：该实验不证明生产常态「改完零重建」——既有 publish webhook 链在常态下仍会触发整站重建（见上节 B.5 归因）；生产常态闭环仍需部署链改造（webhook 按内容类型分流 / 增量 SSR 数据更新 / 受控旁路发布窗口流程），本 lane 未实现改造。
- **5.4 Age 差成对旁证**：同 URL 两次 GET（14:14:59 / 14:15:09，无 cache-bust），均 HIT、无 ETag/`via`、body 1741B md5 一致；第一次 `age` 缺失、第二次 `age: 7`，头 diff 仅 `date`/`age`/`eo-log-uuid`，支持命中同一缓存对象、两次间未回源；仍未抓到可区分 MISS，EdgeOne 命中率/节点 TTL、Strapi 访问日志、浏览器 DevTools 条目三项缺口不变。
- **1.2 / 1.3 / 5.3 维持 BLOCKED_EXTERNAL**：只读 token 落 edge/SSR secret 并启用 bearer 注入、public 四集合匿名读撤回、匿名直连 401/403 负例转红，均依赖跨仓前置；三行阻塞说明沿用上一轮落盘版本，本轮未复测匿名直连/撤权。
