# Proposal

## Why

官网 Xingyan（`/research/`）与 Updates（`/updates/`）的内容是**构建期烘死的静态 HTML**：CMS（Strapi `cms.finddatatech.cloud`）→ `scripts/fetch-strapi.mjs` 拉成 markdown → `astro build` 出静态页 → rsync 到边缘 `/opt/fd/web/dist`。**改一条更新/一篇课程 = 重新 build 整站 + rsync + 等 CDN 过期**，无法快速迭代——这正是用户判定的核心问题。

真机事实（2026-12-05）：
- `https://www.finddatatech.cloud/updates/` 页脚写「Refreshed on every build」，但**所有条目都停在 10-08**（约两个月未动）——因为没人为了改一条动态去跑整站发布。
- Strapi 有 REST API（`https://cms.finddatatech.cloud/api/updates`）但**公开读被拒**：`403 ForbiddenError`。`fd-strapi/src/index.ts` 的 public `find/findOne` 授权**只在 `DEV_SEED` 时**补，生产 public 角色没有内容权限 → 前端不能直接运行时读。

后果：内容运营被绑死在「改 → 重建 → 重铺」的慢循环上；Xingyan/Updates 这类高频内容面永远滞后。

## What Changes

把 Xingyan/Updates 的**列表读面**改成**运行时取数**（内容在 Strapi 里改完即生效，无需整站重发）；静态构建只保留兜底快照。

1. **一个同源内容 API**：在边缘 Caddy（apex/www 站点块，与 `/demo-api` 同法）加 `/content/*` 反代到 Strapi 的只读 REST（或一个薄 `content-proxy`，服务端注入 Strapi token/或用受限 public 读）。浏览器只打同源 `/content/updates?lang=&page=`，**不直连 cms、不暴露 Strapi**。
2. **Strapi 公开读的取舍**：二选一——
   - (a) 给 public 角色授予 `api::updates.find/findOne`、`api::research.find/findOne`（只这两个高频内容类型，不给写、不给其它类型）；**或**
   - (b) 保持 public 全禁，`/content` 代理用**服务端 API token**（`STRAPI_READ_TOKEN`）读，浏览器只见代理。**(b) 更安全，倾向它。**
3. **前端改客户端取数**：`updates.astro` / `research.astro` 静态骨架先渲染（首屏不空），再由内联脚本 `fetch('/content/updates?lang=…')` 填充列表；失败/超时则回落到**构建期快照**（`src/content/*` 仍在，兜底离线可读）。三态：有数据/快照兜底/两者皆无（显式「暂时拉不到，稍后重试」）。
4. **缓存与刷新**：`/content` 反代给 30–60s `Cache-Control`（内容不需秒级），避免每次点都打 Strapi；分页沿用 Strapi 的 pagination（列表别一次拉全）。
5. **可发现面**：`/updates` 的机器可读 feed（`briefings.json`/RSS，Xingyan 页脚已提）保持由静态构建或 `/content` 生成，别让动态化把 feed 弄丢。

## Impact

- 能力：官网内容面（Xingyan/Updates）、边缘代理、Strapi 读权限。
- 文件：`fd-infra-deploy/edge/Caddyfile`（`/content/*` 反代）、可能新增薄 `content-proxy`（读 `STRAPI_READ_TOKEN`）、`fd-official-web/src/pages/{updates,research}.astro` + 客户端取数脚本、`fd-official-web/scripts/fetch-strapi.mjs`（保留为快照生成 + 兜底）、`fd-strapi`（若选 a：public 权限；选 b：造一个只读 token）。
- 真源：Strapi 仍是内容真源；`src/content/*` 降为**构建期兜底快照**（不再是唯一读源）。
- 风险：中—高——改变内容读路径 + 涉 Strapi 读权限/代理。要回归：改一条 update → 不重建整站，刷新 `/updates/` 即见；Strapi 挂时页面回落快照（不空、不 500）；`/content` 不泄露 Strapi token、不暴露写面；feed/JSON 仍在。
- 负例自证：Strapi 直连匿名仍 403（public 未开写/未开读若选 b）；`/content/updates` 返 200+JSON；断开 Strapi → 页面回落快照并显「暂时拉不到」。

## Non-goals

- 不把整站变 SPA；只是把两个高频内容列表的**读**改成运行时。产品页/领域页等低频内容仍静态构建。
- 不改 Strapi 写工作流（编辑仍在 CMS）。
