# 对外展示运行时视觉巡检报告（1440 / 390）

> 由 `npm run presentation:runtime-check` 自动生成；每次执行都会用真实本地预览与浏览器重写本报告，不需要手工维护表格。

## 巡检口径

- 生成时间：2026-12-30 02:26:38 (UTC+8)
- 巡检范围：19 个页面（`/zh/`、`/solution/` 与 17 个 `/zh/lp/<id>/`）× 2 个视口（1440×900、390×844）；本次记录 19 个页面 × 2 个视口 = 38 条。
- 预览服务：`node dist/server/entry.mjs`（http://127.0.0.1:60964）
- 浏览器：Playwright 1.61.0-alpha-1778188671000 · Chromium `/Users/chengsishi/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell`
- 失败判定：HTTP 非 200、横向溢出（`document.documentElement.scrollWidth > clientWidth`）、缺少可见文本的 `h1`、`pageerror`、`console.error`、截图失败；任一命中即退出码 1。
- 环境隔离：巡检上下文把 `/facet-api/abilities` 按 `src/data/abilities-snapshot.json` 返回 200，并拦截所有非本机 origin 请求（外部脚本以空脚本响应），只保留官网自身行为作为巡检信号。
- 截图：整页截图（JPEG quality 80，deviceScaleFactor=1）保存在 `docs/evidence/external-presentation-runtime/`，下表逐条给出相对路径。

## 结论

- **38/38 条记录通过（退出码 0）**：无横向溢出、无空 h1、无 pageerror、无 console.error、无 HTTP 异常。
- 截图文件：38/38 条记录已产出并写入磁盘。

## 巡检记录（19 页面 × 2 视口 = 38 条）

| # | 视口 | 页面 | URL | HTTP | scrollWidth / clientWidth | 溢出(px) | h1 | pageerror | console.error | 截图 | 结果 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 桌面 1440×900 | 中文首页 | `/zh/` | 200 | 1440 / 1440 | 0 | ✓ 让每个组织，拥有自己的智能体体系 | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/home-zh.jpg` | 通过 |
| 2 | 桌面 1440×900 | 解决方案总览 | `/solution/` | 200 | 1440 / 1440 | 0 | ✓ 让每个组织拥有自己的智能体体系。 | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/solution.jpg` | 通过 |
| 3 | 桌面 1440×900 | 领域方案 · 严肃文本（识律/时论） | `/zh/lp/serious-text/` | 200 | 1440 / 1440 | 0 | ✓ 严肃文本（识律/时论） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-serious-text.jpg` | 通过 |
| 4 | 桌面 1440×900 | 领域方案 · 知验台（法律事项工作台） | `/zh/lp/law-workbench/` | 200 | 1440 / 1440 | 0 | ✓ 知验台（法律事项工作台） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-law-workbench.jpg` | 通过 |
| 5 | 桌面 1440×900 | 领域方案 · 数据本体（ontology / legal KG） | `/zh/lp/data-ontology/` | 200 | 1440 / 1440 | 0 | ✓ 数据本体（ontology / legal KG） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-data-ontology.jpg` | 通过 |
| 6 | 桌面 1440×900 | 领域方案 · 严肃社交（智语） | `/zh/lp/serious-social/` | 200 | 1440 / 1440 | 0 | ✓ 严肃社交（智语） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-serious-social.jpg` | 通过 |
| 7 | 桌面 1440×900 | 领域方案 · 基准（知验台 / bench） | `/zh/lp/bench/` | 200 | 1440 / 1440 | 0 | ✓ 基准（知验台 / bench） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-bench.jpg` | 通过 |
| 8 | 桌面 1440×900 | 领域方案 · 投研与商业分析（数据/看板/MCP） | `/zh/lp/investment-research/` | 200 | 1440 / 1440 | 0 | ✓ 投研与商业分析（数据/看板/MCP） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-investment-research.jpg` | 通过 |
| 9 | 桌面 1440×900 | 领域方案 · 证券交易（模拟盘/量化） | `/zh/lp/securities-trading/` | 200 | 1440 / 1440 | 0 | ✓ 证券交易（模拟盘/量化） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-securities-trading.jpg` | 通过 |
| 10 | 桌面 1440×900 | 领域方案 · 政务/政法 | `/zh/lp/gov-politics/` | 200 | 1440 / 1440 | 0 | ✓ 政务/政法 | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-gov-politics.jpg` | 通过 |
| 11 | 桌面 1440×900 | 领域方案 · 营销（信号 → 线索 → 战役） | `/zh/lp/marketing/` | 200 | 1440 / 1440 | 0 | ✓ 营销（信号 → 线索 → 战役） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-marketing.jpg` | 通过 |
| 12 | 桌面 1440×900 | 领域方案 · 教育（启材 · 教与学工作台） | `/zh/lp/education/` | 200 | 1440 / 1440 | 0 | ✓ 教育（启材 · 教与学工作台） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-education.jpg` | 通过 |
| 13 | 桌面 1440×900 | 领域方案 · 千面（FACET · 方案与能力目录） | `/zh/lp/facet/` | 200 | 1440 / 1440 | 0 | ✓ 千面（FACET · 方案与能力目录） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-facet.jpg` | 通过 |
| 14 | 桌面 1440×900 | 领域方案 · 承诺市场（求职/招聘 · 双边可裁） | `/zh/lp/commitment-market/` | 200 | 1440 / 1440 | 0 | ✓ 承诺市场（求职/招聘 · 双边可裁） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-commitment-market.jpg` | 通过 |
| 15 | 桌面 1440×900 | 领域方案 · 视频创作 | `/zh/lp/video-creation/` | 200 | 1440 / 1440 | 0 | ✓ 视频创作 | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-video-creation.jpg` | 通过 |
| 16 | 桌面 1440×900 | 领域方案 · 万星（Constellation · Agent 云端平台） | `/zh/lp/wanxing/` | 200 | 1440 / 1440 | 0 | ✓ 万星（Constellation · Agent 云端… | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-wanxing.jpg` | 通过 |
| 17 | 桌面 1440×900 | 领域方案 · 壹座（Base · 开源执行底座） | `/zh/lp/yizuo-platform/` | 200 | 1440 / 1440 | 0 | ✓ 壹座（Base · 开源执行底座） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-yizuo-platform.jpg` | 通过 |
| 18 | 桌面 1440×900 | 领域方案 · ERP（店面/订单/账本） | `/zh/lp/erp/` | 200 | 1440 / 1440 | 0 | ✓ ERP（店面/订单/账本） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-erp.jpg` | 通过 |
| 19 | 桌面 1440×900 | 领域方案 · 电商（店面） | `/zh/lp/ecommerce/` | 200 | 1440 / 1440 | 0 | ✓ 电商（店面） | 0 | 0 | `docs/evidence/external-presentation-runtime/desktop-1440/lp-ecommerce.jpg` | 通过 |
| 20 | 移动 390×844 | 中文首页 | `/zh/` | 200 | 390 / 390 | 0 | ✓ 让每个组织，拥有自己的智能体体系 | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/home-zh.jpg` | 通过 |
| 21 | 移动 390×844 | 解决方案总览 | `/solution/` | 200 | 390 / 390 | 0 | ✓ 让每个组织拥有自己的智能体体系。 | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/solution.jpg` | 通过 |
| 22 | 移动 390×844 | 领域方案 · 严肃文本（识律/时论） | `/zh/lp/serious-text/` | 200 | 390 / 390 | 0 | ✓ 严肃文本（识律/时论） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-serious-text.jpg` | 通过 |
| 23 | 移动 390×844 | 领域方案 · 知验台（法律事项工作台） | `/zh/lp/law-workbench/` | 200 | 390 / 390 | 0 | ✓ 知验台（法律事项工作台） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-law-workbench.jpg` | 通过 |
| 24 | 移动 390×844 | 领域方案 · 数据本体（ontology / legal KG） | `/zh/lp/data-ontology/` | 200 | 390 / 390 | 0 | ✓ 数据本体（ontology / legal KG） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-data-ontology.jpg` | 通过 |
| 25 | 移动 390×844 | 领域方案 · 严肃社交（智语） | `/zh/lp/serious-social/` | 200 | 390 / 390 | 0 | ✓ 严肃社交（智语） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-serious-social.jpg` | 通过 |
| 26 | 移动 390×844 | 领域方案 · 基准（知验台 / bench） | `/zh/lp/bench/` | 200 | 390 / 390 | 0 | ✓ 基准（知验台 / bench） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-bench.jpg` | 通过 |
| 27 | 移动 390×844 | 领域方案 · 投研与商业分析（数据/看板/MCP） | `/zh/lp/investment-research/` | 200 | 390 / 390 | 0 | ✓ 投研与商业分析（数据/看板/MCP） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-investment-research.jpg` | 通过 |
| 28 | 移动 390×844 | 领域方案 · 证券交易（模拟盘/量化） | `/zh/lp/securities-trading/` | 200 | 390 / 390 | 0 | ✓ 证券交易（模拟盘/量化） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-securities-trading.jpg` | 通过 |
| 29 | 移动 390×844 | 领域方案 · 政务/政法 | `/zh/lp/gov-politics/` | 200 | 390 / 390 | 0 | ✓ 政务/政法 | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-gov-politics.jpg` | 通过 |
| 30 | 移动 390×844 | 领域方案 · 营销（信号 → 线索 → 战役） | `/zh/lp/marketing/` | 200 | 390 / 390 | 0 | ✓ 营销（信号 → 线索 → 战役） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-marketing.jpg` | 通过 |
| 31 | 移动 390×844 | 领域方案 · 教育（启材 · 教与学工作台） | `/zh/lp/education/` | 200 | 390 / 390 | 0 | ✓ 教育（启材 · 教与学工作台） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-education.jpg` | 通过 |
| 32 | 移动 390×844 | 领域方案 · 千面（FACET · 方案与能力目录） | `/zh/lp/facet/` | 200 | 390 / 390 | 0 | ✓ 千面（FACET · 方案与能力目录） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-facet.jpg` | 通过 |
| 33 | 移动 390×844 | 领域方案 · 承诺市场（求职/招聘 · 双边可裁） | `/zh/lp/commitment-market/` | 200 | 390 / 390 | 0 | ✓ 承诺市场（求职/招聘 · 双边可裁） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-commitment-market.jpg` | 通过 |
| 34 | 移动 390×844 | 领域方案 · 视频创作 | `/zh/lp/video-creation/` | 200 | 390 / 390 | 0 | ✓ 视频创作 | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-video-creation.jpg` | 通过 |
| 35 | 移动 390×844 | 领域方案 · 万星（Constellation · Agent 云端平台） | `/zh/lp/wanxing/` | 200 | 390 / 390 | 0 | ✓ 万星（Constellation · Agent 云端… | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-wanxing.jpg` | 通过 |
| 36 | 移动 390×844 | 领域方案 · 壹座（Base · 开源执行底座） | `/zh/lp/yizuo-platform/` | 200 | 390 / 390 | 0 | ✓ 壹座（Base · 开源执行底座） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-yizuo-platform.jpg` | 通过 |
| 37 | 移动 390×844 | 领域方案 · ERP（店面/订单/账本） | `/zh/lp/erp/` | 200 | 390 / 390 | 0 | ✓ ERP（店面/订单/账本） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-erp.jpg` | 通过 |
| 38 | 移动 390×844 | 领域方案 · 电商（店面） | `/zh/lp/ecommerce/` | 200 | 390 / 390 | 0 | ✓ 电商（店面） | 0 | 0 | `docs/evidence/external-presentation-runtime/mobile-390/lp-ecommerce.jpg` | 通过 |

## 发现问题与处置

| 编号 | 问题 | 状态 | 证据 |
| --- | --- | --- | --- |
| ENV-FACET-API-404 | 本地预览（`node dist/server/entry.mjs`）没有 `/facet-api/*` 反代，Layout 的 Ability 实时刷新请求 `/facet-api/abilities` 返回 404，每条记录产生 1 条 console error（`Failed to load resource: the server responded with a status of 404 (Not Found)`）。 | 已修复 | 巡检上下文把 `/facet-api/abilities` 按仓库构建快照 `src/data/abilities-snapshot.json` 返回 200 application/json（与页面构建期回退口径一致），消除本地反代缺口带来的环境噪声；复测 38 条记录 console.error 均为 0（见上表 console.error 列）。 |
| ENV-EXTERNAL-COPILOT-CORS | 离线预览加载外部 `https://wanxing.finddatatech.cloud/copilot.js` 后会请求万星 `visitor-token`，被 CORS 拦截并输出 2 条 console error（CORS policy + `net::ERR_FAILED`）。 | 已修复 | 巡检上下文拦截所有非本机 origin 请求（外部脚本以空 200 脚本响应，不发起跨域 API 调用），隔离第三方环境噪声；复测 38 条记录 console.error 均为 0（见上表 console.error 列）。 |
| — | 页面级缺陷（横向溢出 / 空 h1 / pageerror / console.error / HTTP 异常） | 无 | 本次 38 条记录全部通过，上表逐条给出真实度量；未发现需要修复或标记阻塞的页面问题。 |

## 复现方式

```bash
# 1. 构建并跑既有展示门禁（产出 dist/server/entry.mjs 与 dist/client/）
bash scripts/tide-verify.sh
# 2. 启动本地预览并巡检 19 页面 × 1440/390 视口，重写本报告与截图
npm run presentation:runtime-check
# 3. 巡检脚本自身的单测 + 负向探针（溢出 / 空 h1 / pageerror / console.error 必须非 0）
npm run presentation:runtime-check:test
```
