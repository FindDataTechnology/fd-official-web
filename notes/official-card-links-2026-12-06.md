# 官网领域卡链接结构与 facet CTA（2026-12-06）

## 前提更正

`fix-official-domain-card-links` 的 proposal 描述的是 `DomainGrid.astro:91-111` 的嵌套 `<a>` 与重复 facet 链接。逐行核对后：

- `origin/main` `b333521` 的 `DomainGrid.astro` 只有 1 个合法锚点 `<a class="card-inner" href={d.href}>`，没有 facet CTA，也没有嵌套。
- 提案命中的 `:94/:108-110` 结构实际在本地分支 `fd-knowledge-entry@3f46d40`（`feat: add facet solution channel CTA`）。该分支未发布、与 main 分叉 35 个文件；不整体合并。
- 本分支只从该提交移植「facet CTA」功能，并按合法结构重写：卡片内容改为 `div.card-inner`，详情链接放在 `.meta` 内，facet 链接作为 `li` 的同级 `a`。

## 结果

- 每卡 2 个合法锚点：本地详情 + facet 频道；无嵌套、同 href 不重复。
- `src/i18n.ts` 新增 `domains.facetLink`（en: Open in Facet / zh: 在谦面查看）。
- `scripts/test-domains-render.mjs` 新增 `--check` / `--self-test` 结构断言，并挂进 `node --test`。

## 证据

- 旧 main 结构审计：`anchors: 1, facetHrefs: 0, issues: ['expected 2 anchors, found 1', 'expected 1 facet anchor, found 0']`。
- 新结构审计：`anchors: 2, facetHrefs: 1, localHrefs: 1, issues: []`。
- `node scripts/test-domains-render.mjs --self-test` → 3/3 rc=0。
- `node --test scripts/test-domains-render.mjs` → 7 tests / 7 pass。
- `npm run content:check` → rc=0（content-integrity / line-blurb / solution-parity / domains render）。
- `npx astro build` → rc=0；`dist/client/{,zh/}domains/index.html` 各 16 张卡，每卡 2 anchors、facet 1、无嵌套。

- 浏览器截图：`notes/official-card-links-2026-12-06-en.png`、`notes/official-card-links-2026-12-06-zh.png`（headless Chrome，1280×2000，本地 `dist/client` 静态服务）。中英列表均显示卡片等高、`.meta` 贴底，`Read the solution →` / `看完整方案 →` 与 `Open in Facet ↗` / `在谦面查看 ↗` 分开两个可点目标。

## 未做

- 键盘 Tab：CDP 从 `.domain-card .open` 触发 Tab，`document.activeElement` 落到同卡 `.facet-cta`，`focusVisible=true`，`outline: solid 2px rgb(56,225,200)`；截图 `notes/official-card-links-2026-12-06-tab.png`。
- 未 bump 部署 tag，未出片。
