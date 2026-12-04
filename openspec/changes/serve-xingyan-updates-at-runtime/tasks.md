# Tasks

## 1. 决定读权限路线（先定，影响其余）

- [ ] 1.1 选 (a) public 授予 `api::updates`/`api::research` 的 `find/findOne`（只这两个、只读），或 (b) 边缘 `content-proxy` 用服务端 `STRAPI_READ_TOKEN`（倾向 b，Strapi 匿名仍全禁）。记录理由。
- [ ] 1.2 若 (b)：在 fd-strapi 造一个只读、仅 `updates`+`research` 的 API token；把 token 放 secret（边缘 `STRAPI_READ_TOKEN`），不进仓。

## 2. 边缘内容反代

- [ ] 2.1 `fd-infra-deploy/edge/Caddyfile` apex/www 块加 `handle /content/*`：剥前缀 → 反代 Strapi `GET /api/updates|research`（`?populate=&pagination=&locale=`），(a) 直连 (b) 经 content-proxy 注 token。
- [ ] 2.2 `/content/*` 只放 GET/HEAD；`Cache-Control: public, max-age=45`；不得把写方法透传。
- [ ] 2.3 真机：`curl https://www.finddatatech.cloud/content/updates?locale=en` → 200 JSON。

## 3. 前端运行时取数 + 快照兜底

- [ ] 3.1 `updates.astro` / `research.astro`：保留当前**构建期快照**为初始 HTML（首屏不空、SEO/无 JS 可读）。
- [ ] 3.2 内联脚本运行时 `fetch('/content/updates?locale=…&pageSize=…')`，成功则替换/追加列表；失败或 3s 超时 → **保留快照**，显一条「内容暂时拉不到，显示的是最近快照」。
- [ ] 3.3 分页/筛选沿用现有交互；语言按页面 locale 取。
- [ ] 3.4 数据形状映射：Strapi v5 `{data:[{documentId, attributes/fields…}]}` → 现有卡片形状（title/summary/date/line/kind/version/url）。

## 4. feed/机器面不丢

- [ ] 4.1 Xingyan 页脚提到的 `briefings.json`/RSS：要么继续静态生成（构建期快照），要么由 `/content` 派生；二者都要在产物里可访问且相互指认（`check-discoverable` 绿）。

## 5. 验收

- [ ] 5.1 改一条 update（CMS）→ 不跑整站 build → 刷新 `/updates/` 即见新条目；`git` 无内容提交、无 rsync。
- [ ] 5.2 Strapi 停机/`/content` 500 → 页面回落构建期快照且显提示（不空、不白屏、不 500）。
- [ ] 5.3 负例：匿名直连 `https://cms.finddatatech.cloud/api/updates` 仍 403（不因本 change 把 Strapi 整个开公）；`/content` 不泄露 token、不透传 POST。
- [ ] 5.4 缓存：45s 内重复点命中缓存（不每点都打 Strapi）；刷新过期后取新。
- [ ] 5.5 回归：`/products`、`/domains`、`/repos` 等静态面不受影响；`check-discoverable` 绿。
