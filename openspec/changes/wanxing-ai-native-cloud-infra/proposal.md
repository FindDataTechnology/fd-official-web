# Proposal: wanxing-ai-native-cloud-infra

## Why

2026-12-25 用户定位裁定：萬星从「Agent 服务的对外运行与服务平台 / 服务目录」调整为
**AI 原生云端基础设施**——负责 AI 的线上运行，并把其他 AI 原生基础设施的线上运行纳管到
同一个平面（契约纳管、不夺产权）。上游蓝图已在 `paas-tide` 落 v4
（`product-blueprints/wanxing.yaml` v4 / `wanxing-runtime.yaml` v3，change
`wanxing-ai-native-cloud-infra`），本仓（官网主站）的萬星产品页、五线描述、五线简介与
intro 仍是旧口径，需要同步；否则官网这一「五线门面叙事的权威面」与产品蓝图打架。

## What Changes

- `src/content/apps/zh/wanxing.md` + `src/content/apps/en/wanxing.md`：
  - name「萬星服务平台」→「萬星」；kind「Agent 服务平台」→「AI 原生云端基础设施」；
  - tagline 与首段改为新定位（负责 AI 的线上运行 + 纳管其他 AI 原生基础设施的线上运行）；
  - 新增「纳管其他 AI 原生基础设施」一节，明确「正在建设」，并写明边界（不做通用 IaaS、
    模型训练托管、建管编排、市场分发）；其余部署/门面/计费/机群观测节保留（仍准确）。
- `src/i18n.ts`：`line.constellation.desc`（zh/en）与 `line.base.landing.hero.sub`（zh/en）
  的萬星表述改新定位。
- `src/data/line-blurbs.json`：`constellation` 五线简介（zh/en）改新定位。
- `public/intro/index.html`：萬星页的线简介与「萬星服务平台」条目改新定位。

## Non-goals

- 不改站点结构、路由、样式与渲染代码；不改 `src/content.config.ts`。
- 不重写 `src/content/academy/*` 教程（其操作流程仍准确）与历史 `releases/*`。
- **不动 `src/data/domains.json`**：该文件是数据镜像，且另一会话正在同一文件上有未提交
  修改（`fd-knowledge-entry` 分支）；萬星条目另行同步。
- 不改 `docs/adr/0001` 等历史记录。

## 校验

- `node scripts/check-content-integrity.mjs` → clean（248 files, 0 hits）
- `node scripts/check-line-blurbs.mjs` → ok（5 slugs × en/zh）
- `node --test scripts/test-domains-render.mjs` → 7 pass
- `npx astro build` → exit 0，202 个 index.html；产物含新定位、无旧定位串
- `node scripts/check-discoverable.mjs` → ✓ 可发现面机检通过