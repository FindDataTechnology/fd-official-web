# 对外展示长期迭代：FACET Goal Loop 模式

> 适用：官网首页、`/solution/`、17 个领域 Landing Page、星研、千面领域面、对外宣传物料。
> 目标不是“每改一点就发一次版”，而是把对外展示当成一个**长期、可迭代、可实时管理的版本化产品**。

## 管理方式

这件事由 **FACET Goal Loop**（`goal-loop/1`）统一管理，而不是靠对话记忆或手工清单。

- 目标契约：`docs/external-presentation-goal.json`（版本化在仓库里）
- 当前 goal：`external-presentation-long-term-v1`
- space：`external-presentation`（与 `tide` 开发泵隔离，不会被 Tide 自动派发）
- 管理面：`node facet/cli/facet.js goal show --goal external-presentation-long-term-v1 --json`

一份 goal 契约包含：

| 部分 | 作用 |
|---|---|
| `definitionOfDone` | 什么算完成：本地构建通过、展示门禁通过、迭代记录与候选更新、未经确认不部署 |
| `candidates` | 待办缺口队列；每个候选必须带证据、价值/风险降低、成本，按分数排序 |
| `verification.localCommand` | 本地验证命令：`npm run build`（含 `content:check`、`discoverable:check`、`presentation:check`） |
| `verification.ciCommand` | 权威门禁：`npm run presentation:check`（本地可跑，不依赖远端） |
| `autonomy` | `allowPush=false`、`allowDeploy=false`、`allowIrreversible=false`：不自动上线 |
| `rounds`（运行时） | 每轮从队列取最高分候选；`local_green` / `ci_green` 记录证据并标记 verified |

## 每轮怎么走

1. 发现一个可验证的展示缺口 → 写成 candidate（必须带证据），追加到 goal：
   ```bash
   node facet/cli/facet.js goal add-candidate --goal external-presentation-long-term-v1 --file /tmp/candidate.json
   ```
2. 取下一轮：
   ```bash
   node facet/cli/facet.js goal tick --goal external-presentation-long-term-v1 --json
   ```
3. 在本地仓库改动并验证：
   ```bash
   npm run build
   npm run presentation:check
   ```
4. 记录结果：
   ```bash
   node facet/cli/facet.js goal event --goal external-presentation-long-term-v1 --type local_green --note "npm run build 通过"
   node facet/cli/facet.js goal event --goal external-presentation-long-term-v1 --type ci_green --note "npm run presentation:check 通过"
   ```
   （失败则记录 `local_attempt_failed` / `ci_red`；不做假绿。）
5. 需要人工确认的视觉/文案/宣传物料：先给本地预览和截图，等用户确认后再单独执行部署（goal 本身不部署）。
6. 新缺口继续 `add-candidate`；全部 verified 后 goal 可完成，追加新候选会自动恢复 active。

## 长期记忆机制

长期迭代不依赖 ACP 会话的隐式对话记忆，也不把长期记忆只存在一台机器的仓库或本地 PG 里；跨机器/跨会话的记忆工作走平台 ability：

1. **FACET Goal Loop PG（权威台账）**：合同、候选队列、每轮 round/candidate 快照、events、decision、driveContext、Artifact 门禁。用 `facet goal show/status`、`/api/goal/loops` 检索。
2. **永忆 fd-memory（逐轮记忆 ability）**：开工前控制面调用 `memory_query` / `memory_recent` 召回本目标的此前轮次；`ci_green` 后调用 `memory_write_page` 写入本轮已验证摘要（`metadata.kind=goal-round-summary`、`goal_id`），换机器也能检索。
3. **知库 fd-knowledge（稳定知识 ability）**：通过 `search_knowledge` / `search_library` 或 `GET /api/knowledge/search` 检索稳定口径、架构决策与经验；写入为知库草稿（draft / unverified），必须经人工审核才成为正式知识。
4. **Work Narrative 与审阅快照**：`goal:external-presentation-long-term-v1` 记录带 note 的轮次事件；`docs/external-presentation-memory.md` 仅作人类审阅快照与离线兜底，不是跨机器记忆源。

每轮控制面会把永忆/知库的能力召回结果、此前已完成轮次（最近 6 轮）确定性摘要与 `memoryFiles` 快照路径注入工作卡提示词和上下文包（`history` 来自 `view.rounds`），所以新会话/换 harness/换机器不丢长期上下文。多机部署通过 `FACET_MEMORY_MCP_URL` + 永忆 token、`FACET_KNOWLEDGE_URL`（+ 可选 `FACET_KNOWLEDGE_TOKEN`）指向共享服务；本地开发使用永忆 `127.0.0.1:49375/mcp` 与知库 `127.0.0.1:3030`。

## 自动门禁：`npm run presentation:check`

脚本：`scripts/check-external-presentation.mjs`，已挂到 `npm run build` 末尾。

它保证：

- `solution-catalog.json` 的 17 个方案都有 `/zh/lp/<id>/` 与封面缩略图（`/domain-covers/<id>.svg`）
- LP 的 `data-ability-count` / `data-capability-count` 与 catalog 一致
- 有清单显示“N 项领域能力 · M 个能力域”；空清单显示“领域能力清单整理中 / 能力域整理中”，不出现“0 项领域能力”
- 首页中英文星研模块嵌入了从内容源计算出的最新课程 / 内参 / 研究标题
- `/solution/` 不再重复首页“我们怎么看待下一代软件”，改为“三分钟看懂一个领域方案”，卡片数与 catalog 一致
- 首页 / `/solution/` / `/zh/domains/` 中文页面不含 `谦面`、`萬星` 等退役旧名或繁体
- 每个 LP 都带 `data-testid="lp-cover"` 封面图
- 17 个方案宣传口径与星研导读映射（`src/data/solution-marketing.json` → `/zh/lp/<id>/` 的「一句话定位 / 适用对象」与「方案导读 · 星研延伸阅读」区块）：每个方案有非空定位 / 适用对象 / 至少 1 条星研导读；导读目标同时存在于星研内容源（zh + en twin）与构建产物 `/academy.json`、`/briefings.json`、`/research.json`，标题一致、无重复标题、无失效内部链接；`docs/external-presentation-marketing.md` 清单与数据逐项一致
- 设置 `FACET_REPO` 指向 FACET 本地仓库时，同一条门禁追加**千面跨面检查**（`scripts/cross-surface-gate.mjs`）：千面对外展示源码的退役旧名、千面 DomainsView 能力统计口径、5 个 locale 产品命名、领域/方案目录与官网 catalog 的 17 个方案一一对齐；失败时打印具体 `文件:行号`。未设置 `FACET_REPO` 或目录不存在时明确输出「跨面检查 skipped」及原因，不伪造千面检查通过，官网检查照常执行（`presentation:check` 默认仍可离线独立运行）
- 发布前一键跨面门禁：`FACET_REPO=/Users/chengsishi/finddata/paas-ciyuan-infra-wt node scripts/check-external-presentation.mjs` 或 `npm run presentation:cross-surface`（规则与证据见 `docs/external-presentation-cross-surface.md`）

## 运行时视觉巡检：`npm run presentation:runtime-check`

脚本：`scripts/check-external-presentation-runtime.mjs`（独立命令，不挂在 `npm run build` 里；在 `bash scripts/tide-verify.sh` 产出 `dist/` 之后执行）。

它保证：

- 自动启动仓库内本地预览 `node dist/server/entry.mjs`，用 Playwright 检查 `/zh/`、`/solution/` 与 17 个 `/zh/lp/<id>/` 在 1440×900 / 390×844 两个视口的布局（19 页面 × 2 视口 = 38 条记录）；Playwright 默认从仓库 `node_modules` 解析，缺失时从本机已安装目录解析（如 `/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright`），都找不到时输出 `BLOCKED` 并以退出码 2 结束，不伪造通过
- 任一页面 HTTP 非 200、横向溢出（`document.documentElement.scrollWidth > clientWidth`）、缺少可见文本的 `h1`、`pageerror`、`console.error` 或截图失败时退出码 1，并在报告里把失败记录逐条标为「阻塞」附证据
- 每条记录保存整页截图到 `docs/evidence/external-presentation-runtime/<viewport>/<page>.jpg`，并重写 `docs/external-presentation-visual-audit.md`（19 页面 × 2 视口共 38 条真实结果、截图路径与问题处置）
- 离线巡检隔离环境噪声：`/facet-api/abilities` 按仓库构建快照 `src/data/abilities-snapshot.json` 返回 200（与页面构建期回退口径一致），非本机 origin 请求以空响应拦截
- 脚本自测与负向探针：`npm run presentation:runtime-check:test`（溢出 / 空 h1 / pageerror / console.error 四类缺陷必须退出非 0）

## 当前状态（2026-12-29，本地）

- 分支：`feat/external-presentation-20261229`
- 第一批本地迭代已通过 `npm run build` 与 `npm run presentation:check`（17 个方案 LP · 33 项领域能力 · 16 个能力域）
- 本地改动尚未提交、未推送、未部署；等用户确认后再统一上线
- 队列中还有：`ep-facet-api-proxy-local`、`ep-xingyan-terminology-cleanup`、`ep-cross-surface-visual-audit`、`ep-presentation-gate-cross-surface`、`ep-solution-marketing-assets`
- 相关通用模式文档：`/Users/chengsishi/finddata/paas-ciyuan-infra-wt/docs/goal-modes/external-presentation.md`

## 常用管理命令

```bash
cd /Users/chengsishi/finddata/fd-official-web-extpres
npm run presentation:check

cd /Users/chengsishi/finddata/paas-ciyuan-infra-wt
node facet/cli/facet.js goal list --space external-presentation --json
node facet/cli/facet.js goal show --goal external-presentation-long-term-v1 --json
node facet/cli/facet.js goal status --goal external-presentation-long-term-v1 --json
```

本地 FACET HTTP 管理面（broker 在 3155）：

```bash
curl -s http://127.0.0.1:3155/api/goal/loops | python3 -m json.tool
```