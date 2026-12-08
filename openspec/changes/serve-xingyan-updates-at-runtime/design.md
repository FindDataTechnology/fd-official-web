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
