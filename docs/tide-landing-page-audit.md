# Tide Landing Page 运行时视觉验收报告

- 日期：2026-12-30（Asia/Shanghai）
- 范围：潮汐 Tide 独立产品 Landing Page 英文 `/products/tide/` 与中文 `/zh/products/tide/`
- 结论：**PASS**（4 组视口全部通过）
- 部署状态：**已上线**（2026-12-30；提交 `ef9753f` 已推送 GitHub/Gitee main，并经 cheap1 构建发布到 `/opt/fd/web/dist`；公网双语路由 HTTP 200）
- Brand Pack：`finddata-tide@0.1.0`（2026-12-30 已确认 / approved；官方 Logo 未取得，使用文字字标 + 三波纹占位；控制面示意图已标「示意」，不代表真实控制台截图）

## 验收结果

| URL | 视口 | h1 | 溢出 | 控制台错误 | 主 CTA | 语言切换 | 截图路径 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/products/tide/` | 1440×1000 | `Enterprise Multi-Harness × BDD Coding`（唯一、可见） | 0px | 0 | 可见，`https://github.com/FindDataTechnology/facet-tide` | 可见，`/zh/products/tide/` | `docs/tide-landing-page/en-1440.png` |
| `/zh/products/tide/` | 1440×1000 | `企业级 Multi-Harness × BDD Coding 方案`（唯一、可见） | 0px | 0 | 可见，`https://github.com/FindDataTechnology/facet-tide` | 可见，`/products/tide/` | `docs/tide-landing-page/zh-1440.png` |
| `/products/tide/` | 390×844 | `Enterprise Multi-Harness × BDD Coding`（唯一、可见） | 0px | 0 | 可见，`https://github.com/FindDataTechnology/facet-tide` | 可见，`/zh/products/tide/` | `docs/tide-landing-page/en-390.png` |
| `/zh/products/tide/` | 390×844 | `企业级 Multi-Harness × BDD Coding 方案`（唯一、可见） | 0px | 0 | 可见，`https://github.com/FindDataTechnology/facet-tide` | 可见，`/products/tide/` | `docs/tide-landing-page/zh-390.png` |

补充检查：4 组均 HTTP 200、无 pageerror、唯一非空且可见 h1、无横向溢出、主 CTA 与语言切换可见且 href 非空、截图非空 PNG。机器可读结果见 `docs/tide-landing-page/runtime-check.json`。

## 公网验收（2026-12-30）

- 公网路由 `https://www.finddatatech.cloud/products/tide/`、`https://www.finddatatech.cloud/zh/products/tide/` 与官网 FACET 页的 Tide 入口均已上线。
- 公网浏览器检查 `en-1440` / `zh-1440` / `zh-390`：全部 `status=200`、`h1=1`、`overflow=0px`、`pageerror=0`、组织名「寻数科技」可见；结果见 `docs/tide-landing-page-live/live-check.json`，截图见同目录。
- 源站直连检查 10/10 返回 200；公网 EdgeOne 对未缓存路径回源偶发 522（既有站点同样存在），缓存预热后的正常页面 URL 连续 200。

## 实际执行命令与结果

```bash
node scripts/check-tide-landing.mjs --positioning-only
# exit 0；brandPack = finddata-tide@0.1.0；locales.en/zh 均含 9 个区块、4 根支柱；无禁用词

bash scripts/tide-verify.sh
# exit 0；Astro 构建成功；presentation:check 通过（17 个方案 LP · 33 项领域能力 · 16 个能力域 · 旧名/繁体 0 处命中 · Ability 快照 13 项）；11 项 gate-test 全通过

node scripts/check-tide-landing.mjs --dist
# exit 0；dist/client/products/tide/index.html 与 dist/client/zh/products/tide/index.html 存在；各唯一 h1、语言 alternate、GitHub 链接、主主张、4 根支柱标题、7 个区块锚点齐全；无禁用词

node scripts/tide-landing-runtime-check.mjs
# exit 0；Runtime check verdict: PASS (local only; not deployed)
```

运行时检查说明：

- 脚本自行启动本地静态服务（`dist/client`），不依赖已有 dev server。
- 浏览器依赖：`playwright-core` `/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright-core`；Chrome headless shell `/Users/chengsishi/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`；可用 `PLAYWRIGHT_CORE_PATH` / `CHROME_HEADLESS_PATH` 覆盖；缺失时明确 `[BLOCKED]` 并退出非 0，不伪造通过。
- 本地静态预览无 FACET 反向代理：`/facet-api/abilities` 由检查服务返回 `src/data/abilities-snapshot.json` 快照，避免全站 Layout 的实时 Ability 计数脚本在本地产生 404 噪声；不涉及生产行为修改。
- 全站 Layout 会加载第三方万星 copilot 组件；其生产 CORS 白名单不含随机 localhost 端口，本地检查仅对该外部脚本做 200 空脚本替身，以隔离第三方噪声；Tide 页面自身脚本与资源零控制台错误。

## 页面实现清单

- 数据单一真源：`src/data/tide-landing.json`（`brandPack: finddata-tide@0.1.0`，`routes.en = /products/tide/`，`routes.zh = /zh/products/tide/`）
- 共用组件：`src/components/TideLanding.astro`
- 双语路由：`src/pages/products/tide.astro`、`src/pages/zh/products/tide.astro`
- 目录页入口：`src/components/ProductCatalog.astro`、`src/i18n.ts`
- 定位与 IA 文档：`docs/tide-landing-page.md`
- 验收脚本：`scripts/check-tide-landing.mjs`、`scripts/tide-landing-runtime-check.mjs`

## 发现与处置

1. **语言切换缺失（已修复）**：原组件只生成 `<link rel="alternate">`，未渲染可见语言切换链接；已在导航栏新增 `data-testid="tide-lang-switch"`，双语标签来自 JSON `languageSwitch`。
2. **本地 404 `/facet-api/abilities`（已处置，仅测试夹具）**：静态服务返回构建快照，运行时控制台错误归零。
3. **第三方 copilot CORS（已隔离，仅测试夹具）**：本地检查替身外部脚本，不修改全站脚本，不伪造通过。

## 边界

- 本报告覆盖本地构建与运行时验证，以及上线后的公网路由/视口验收；线上构建产物对应提交 `ef9753f`。
- Brand Pack `finddata-tide@0.1.0` 已于 2026-12-30 确认；官方 Logo 源文件、FACET 正式定义与音乐样板仍是后续制作位待补物料。
- 官网 main 上 README 文档提交 `257297d` 仅为仓库文档变更，不改变线上构建产物。