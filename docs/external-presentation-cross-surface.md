# 对外展示跨面门禁：官网 × 千面（FACET_REPO）

> 对应故事：`us-ext-cross-surface-gate`（对外展示门禁覆盖官网与千面口径）。
> 官网自身门禁仍在 `scripts/check-external-presentation.mjs`；跨面部分在 `scripts/cross-surface-gate.mjs`，
> 由同一条命令在 `FACET_REPO` 可用时追加执行。

## 一条命令

```bash
# 官网构建产物 + 千面本地源码一起检查（发布前）
FACET_REPO=/Users/chengsishi/finddata/paas-ciyuan-infra-wt node scripts/check-external-presentation.mjs
# 或（默认指向本机 paas-ciyuan-infra-wt，可用 FACET_REPO 覆盖）
npm run presentation:cross-surface
```

- `presentation:check` / `npm run build` 默认**不**设置 `FACET_REPO`：离线独立运行，不强制依赖 FACET 仓库。
- 未设置 `FACET_REPO`：输出 `- 跨面检查 skipped：FACET_REPO 未设置（仅执行官网检查，未校验千面口径）`，官网检查照常执行。
- `FACET_REPO` 指向的目录不存在：输出 `- 跨面检查 skipped：FACET_REPO 指向的目录不存在：<path>`，官网检查照常执行。
- `FACET_REPO` 可用：输出 `✓ 千面跨面检查通过（官网 17 个方案 ↔ 千面 17 个领域 / 17 个方案 / 8 个业务族 / 16 个能力域 · 5 个 locale 产品命名一致 · 退役旧名 0 处（扫描 N 个文件））`；
  任一跨面项失败则退出码 1，错误列表形如 `- [千面跨面] <文件>:<行号>: <原因>`。

## 跨面检查项（FACET_REPO 内）

1. **退役旧产品名**：扫描 `facet/web/src`、`facet/web/public`、`web/src`、`web/public` 以及 `facet/web/index.html`、`web/index.html` 的对外文本（HTML 注释不算对外文案），命中 `谦面`、`謙面`、`萬星`、`萬星词元`、`萬星詞元` 时给出 `文件:行号`。
2. **能力统计口径**：`facet/web/src/DomainsView.tsx` 必须保留领域统计总览与卡片计数标记（`data-testid="domains-summary"`、`fetch("/api/abilities"`、`已发布 Ability（实时）`、`个能力域`、`项领域能力清单`、`data-testid="domain-card-counts"`、`项能力清单`），缺失时按 `文件:行号` 报错；`web/src/locales/zh-CN/common.json` 的 `facetDomains.subtitle` 必须说明「已发布 / Ability / 实时统计 / 领域能力清单」两套口径。
3. **产品命名一致性**：`web/src/locales/{zh-CN,en,es,fr,ja}/common.json` 的 `facetFooter.lines` 必须分别是
   `{ base: 壹座 Base, facet: 千面 FACET, tide: 潮汐 Tide, constellation: 万星 Constellation }`（zh-CN）与
   `{ base: Base, facet: FACET, tide: Tide, constellation: Constellation }`（其余 locale）；`assistant.brand` 与 zh-CN 的 `facetIntro.title`、`facetFooter.copyright` 同步校验；`domains.json` 的 `lines` 中 `facet/constellation/base` 线名一致。
4. **领域 / 方案目录对齐**：`facet/web/public/domains.json`、`facet/web/public/solution-catalog.json`、`facet/web/public/solution-families.json` 与官网 `src/data/solution-catalog.json` 逐项比对：
   17 个方案/领域 id、中英文名称、8 个业务族 id 与名称及方案归属、`summary` 统计（solutions/families/abilities/solutionsWithAbilities/capabilityDomains/usedCapabilityDomains）、`capabilities` 数量（16）、以及 `facet/web/public/domain-covers/<id>.svg` 与 `web/public/domain-covers/<id>.svg` 17 张封面。

## 测试与接线

- 单测：`npm run presentation:gate-test`（`node --test scripts/test-cross-surface-gate.mjs`，11 个用例覆盖干净 fixture、旧名注入、能力统计口径缺失、产品命名不一致、领域/方案/业务族/封面不一致及 `FACET_REPO` 跳过语义）；已挂入 `presentation:check` 末尾。
- `package.json`：新增 `presentation:cross-surface`（发布前一键命令）与 `presentation:gate-test`。
- 文档：`docs/external-presentation-goal.md` 的自动门禁一节已同步登记跨面检查与 skipped 语义。

## 验证记录（2026-12-30，本地 worktree）

- `node --test scripts/test-cross-surface-gate.mjs`：11 pass / 0 fail。
- `FACET_REPO=/Users/chengsishi/finddata/paas-ciyuan-infra-wt node scripts/check-external-presentation.mjs`：退出码 0；输出包含官网 17 个方案统计与千面跨面结果（17 个领域 / 17 个方案 / 8 个业务族 / 16 个能力域 · 5 个 locale 产品命名一致 · 退役旧名 0 处，扫描 602 个文件）。
- 未设置 `FACET_REPO` 的 `node scripts/check-external-presentation.mjs`：退出码 0，输出 `跨面检查 skipped：FACET_REPO 未设置...`，官网检查如实执行。
- `FACET_REPO=/tmp/__no_such_facet_repo__`：退出码 0，输出 `跨面检查 skipped：FACET_REPO 指向的目录不存在...`。
- 负向探针（临时 FACET fixture 通过 `FACET_REPO` 指向）：旧名、缺统计口径、命名不一致均退出码 1 并打印具体 `文件:行号`（见单测与验证摘要）。
- `bash scripts/tide-verify.sh`：退出码 0（astro build + presentation:check）。