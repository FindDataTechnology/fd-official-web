# 对外展示长期迭代：项目长期记忆

> 这份文件是 `external-presentation-long-term-v1` 的**人类审阅快照 / 离线兜底**，不是跨机器记忆的权威源。
> 长期记忆工作必须调用平台 ability：**永忆（fd-memory）**保存/召回逐轮记忆（开工 `memory_query` / `memory_recent`，`ci_green` 后 `memory_write_page`），**知库（fd-knowledge）**检索稳定知识（写入为 draft，需人工审核）。
> 它只记录稳定决策、已验证事实、已知坑和证据索引，不记录逐轮流水账；逐轮事实由 FACET Goal Loop 的 rounds/events 持久化保存。
> 若本快照与当前工作区、可复现证据或永忆/知库记录冲突：以当前证据与 FACET 台账为准，并在本轮事件中写明冲突，然后回写修订本文件。

## 1. 目标与不可违背约束

- 管理方式：对外展示长期迭代由 **FACET Goal Loop** 管理，goal id `external-presentation-long-term-v1`，space `external-presentation`；契约源文件 `docs/external-presentation-goal.json`。
- **本地优先 + 人工上线门**：先在 `fd-official-web-extpres` 本地迭代、验证、截图；未经用户明确确认，不 push、不部署、不发布，不自动改远端。
- 当前工作分支（宣传主线）：`feat/promotion-mainline-20261230`；旧分支 `feat/external-presentation-20261229` 保留作历史；工作目录 `/Users/chengsishi/finddata/fd-official-web-extpres`；本地预览 `http://127.0.0.1:8767/`（服务 `dist/client`）。
- 命名口径：寻数 → FACET → 潮汐 Tide（英文 Tide；企业级 Multi-Harness × BDD Coding 解决方案，不是 FACET 全部）；千面 FACET、壹座 Base、万星 Constellation；对外分享统一“星研 / 星研院 / 寻数星研”。
- 中文对外内容不使用繁体字，不使用退役旧名（机器校验列表见 `scripts/check-external-presentation.mjs` 的 retired names，不在正文重复列举旧名）。
- 静态 `solution-catalog.json` 的领域能力清单与千面实时已发布版本化 Ability 是两套口径，不混为同一个统计。

## 2. 当前已验证状态（2026-12-30 第 1–2 轮）

- 目标状态：active；第 1 轮 round `external-presentation-long-term-v1:r1` 候选 `ep-batch-v1-local-20261229`、第 2 轮 `external-presentation-long-term-v1:r2` 候选 `ep-facet-api-proxy-local` 均已 verified（`local_green` + `ci_green`）。
- 队列：6 个候选，2 个 verified，4 个 eligible；剩余 4 个候选已交给 Tide Workstream `ext-presentation-v1`（fast-sprint，4 包并行 ACP）处理，Goal Loop 不重复开轮；Tide 在隔离仓 `/Users/chengsishi/finddata/fd-official-web-tide`（remote `gitee` 指向本地 bare `fd-official-web-tide-remote.git`）运行，不 push 外网、不部署。
- 本地基线提交（未 push 远端/未部署）：`c449a1a`（第 1 批 + `/facet-api` 反代契约）、`9e7073a`（Tide fast-sprint 资产与 `product-blueprints/external-presentation.yaml` 4 条故事）。
- 第一批本地改动（已验证，未推送/未部署）：
  - 17 个领域 LP（`src/pages/zh/lp/[id].astro`）统一为“N 项领域能力 · M 个能力域”；空清单显示“领域能力清单整理中 / 能力域整理中”，不出现“0 项领域能力”。
  - `DomainDetail.astro`、`DomainGrid.astro` 的中文 TOC/空态/计数标签同步为“领域能力项”。
  - `solution-catalog.json` 中 10 个 0-Ability 方案的 layer summary 改为“已发布的版本化 Ability 以千面实时注册表为准 / 能力域清单整理中”。
  - 首页 `HomePage.astro` 星研模块接入 `loadXingyanSurface()`，实时读取最新课程/内参/研究（当前 14 门课程、4 期内参、5 篇研究；最新标题：〈让智能体替你判断：委托状的三个旋钮〉〈数据质量不靠抽查，靠声明式规则〉〈知识复利引擎：四类知识资产与一条可审计的生产线〉）。
  - `/solution/` 移除与首页重复的“我们怎么看待下一代软件”，替换为“三分钟看懂一个领域方案”三步阅读入口；卡片标签为“N 项领域能力项”，共 17 张。
  - 新增 `scripts/check-external-presentation.mjs` 并挂入 `package.json` 的 `presentation:check` 与 `build` 末尾。
- FACET 侧模式文档：`/Users/chengsishi/finddata/paas-ciyuan-infra-wt/docs/goal-modes/external-presentation.md`。
- 第 2 轮 `/facet-api` 反代与 Ability 实时链路（已验证，未 apply 生产/未部署）：
  - `scripts/preview-with-facet-proxy.mjs`：本地预览（默认 8767）同源反代 `/facet-api/abilities` → `FACET_API_ORIGIN/api/abilities`（默认 `http://127.0.0.1:3155`），只放开 GET/HEAD `/api/abilities`，其余路径 403、其他方法 405、`no-store`。
  - `scripts/sync-abilities-snapshot.mjs`：从实时注册表刷新 `src/data/abilities-snapshot.json`（当前 13 项，`syncedAt` 2026-12-29T16:46:44.899Z）；`src/components/Layout.astro` 实时刷新失败时回退快照。
  - `scripts/verify-facet-proxy.mjs`：桩上游验证反代/白名单/405/502，并接入 `npm run presentation:check`。
  - 生产源文件：`fd-infra-deploy/edge/Caddyfile` 的 www 站点块新增 `handle /facet-api/*`（`uri replace /facet-api/ /api/`，只放 GET/HEAD `/api/abilities`，上游 `127.0.0.1:3001`）；`deploy/nginx/www.finddatatech.cloud` 同步精确 location。两处均未 apply 到生产。
- 本地验证（第 2 轮）：`npx astro build` + `npm run presentation:check` 通过；8767 预览 + Playwright 验证 `window.__fdAbilities.count=13`；用 www 站点 Caddy 块本地起 8770 实测 GET/HEAD 200、POST 405、`/facet-api/other` 403、页面实时计数 13；上游失败时保留快照 13。
- 已声明目标可在本地验证：`node facet/cli/facet.js goal show --goal external-presentation-long-term-v1 --json`；HTTP `curl -s http://127.0.0.1:3155/api/goal/loops`；Work Narrative id `goal:external-presentation-long-term-v1`。

### 2026-12-30 宣传主线本地集成（未 push / 未部署）

- 从最新 `origin/main`（`c8c31fd`，含 Tide 落地页与双语 README 刷新）新建 `feat/promotion-mainline-20261230`，合入旧 `feat/external-presentation-20261229` 与 Tide 工作流 `ext-presentation-v1` 已在本地 bare 仓集成完毕的 4 个包：星研术语清理、跨面门禁、运行时视觉巡检（38/38 通过）、17 个方案宣传口径与 22 条星研导读。
- 新增 `scripts/public-names.mjs` 并在 `scripts/fetch-repos.mjs` 构建期归一化 GitHub README 中残留的退役旧名（谦面→千面、萬星→万星），修复展示门禁 39 处命中；新增 `scripts/test-public-names.mjs`。
- 新增总纲 `docs/promotion-mainline.md`（对外宣传主线 v0.1，统一官网 / GitHub / 视频 / 宣传物料 / 星研口径）。
- 本地验证：`bash scripts/tide-verify.sh` exit 0；展示门禁输出 17 个方案 LP · 33 项领域能力 · 16 个能力域 · 方案宣传口径 17 个 · 星研导读 22 条 · 旧名/繁体检查 0 处命中；`presentation:gate-test` 11/11 通过。
- GitHub 组织主页更新另在本地仓 `/Users/chengsishi/finddata/fd-github-org-profile` 的 `feat/promotion-mainline-20261230` 分支（补星研模块、统一“潮汐 · Tide”命名），未 push；仓库 metadata 更新待确认。

## 3. 证据索引与真实验证输出

- `npm run build`：通过（含 `content:check`、`discoverable:check`、`presentation:check`）。
- `npm run presentation:check` 真实输出：
  `17 个方案 LP · 33 项领域能力 · 16 个能力域 · 首页星研最新：让智能体替你判断：委托状的三个旋钮 / 数据质量不靠抽查，靠声明式规则 / 知识复利引擎：四类知识资产与一条可审计的生产线`
- 分类事实：17 个方案 / 8 个 families / 16 个 capabilityDomains；静态 abilities 合计 33；仅 7 个方案有能力项（serious-text 8、investment-research 13、securities-trading 3、gov-politics 2、education 3、video-creation 3、erp 1），其余 0；`commitment-market`、`yizuo-platform` 无能力域。
- 本地截图证据（已由用户侧查看/交付）：星研区块完整页、`/solution/` 去重首屏、ERP LP 能力域、bench LP 空态；桌面 1440 与移动 390 已烟测无横向溢出。
- 自动改写噪声：`public/data/calibers.json`、`src/data/calibers.json`、`constellation-status.json`、`data-modules.json`、`repos.json`、`showcase-details/`、`showcase.json`、`solution-numbers.json` 会在 build 后变化；不要把它们当作本轮改动提交，必要时 `git checkout --` 还原。

## 4. 已知坑与限制

- **长期记忆走平台 ability，不依赖会话**：每轮控制面从 Goal Loop PG 取合同/候选/轮次事件，并在工作卡中注入永忆、知库的能力召回结果与此前轮次摘要；`ci_green` 后自动把已验证轮次摘要写入永忆。换 harness、新会话或换机器时，靠永忆/知库端点与凭据恢复，不靠 ACP 会话 `goal:<goalId>` 的隐式对话记忆。
- **2026-12-29 实测更正**：`facet collab-memory writeback --narrative-id goal:external-presentation-long-term-v1 --kind digest --tenant default --targets memory` 已成功，写入永忆 `steward/notes/87840a2f.md`（digest `dig:141671c0247c083b`）；knowledge 侧曾因本地 PG 文档库桩与 2.5s 超时失败，现已切到知库 HTTP ability，并成功写入知库草稿 `facet-collab-memory/目标-对外展示长期迭代-官网-领域-lp-星研-千面一致性-摘要`（draft / unverified）。
- **能力记忆凭据与端点**：永忆本机 `http://127.0.0.1:49375/mcp`（多机用 `FACET_MEMORY_MCP_URL` + token，默认取 `~/.yongyi/credentials.json` 的绑定身份）；知库本机 `http://127.0.0.1:3030`（多机用 `FACET_KNOWLEDGE_URL`，可选 `FACET_KNOWLEDGE_TOKEN`）。不要把 token 写进本文件或日志。
- **Playwright 访问 3155 observability 页**容易在 `networkidle/domcontentloaded` 超时；API `curl` 正常时不要误判服务挂了。
- **生产反代待上线确认**：`/facet-api/*` 反代已写入 `fd-infra-deploy/edge/Caddyfile` 与 `deploy/nginx/www.finddatatech.cloud` 源文件，但尚未 apply 到 cheap1 生产、未 push、未部署；上线前必须确认 Caddyfile 的 `uri replace` 语义与 127.0.0.1:3001 上游可达。
- **Tide 并行执行（本地隔离）**：剩余 4 个候选由 Workstream `ext-presentation-v1` 的 4 个 ACP 工作包并行处理（星研术语、跨面门禁、运行时视觉巡检、方案宣传/星研导读），工作树在 Tide 隔离 worktree；所有集成只落到本地 bare 仓，之后审核确认再合回主工作树并统一上线。
- **星研内容旧名/繁体、全量视觉巡检、跨面门禁、方案宣传与星研导读**：已派给 Tide Workstream `ext-presentation-v1`（蓝图 `product-blueprints/external-presentation.yaml` 4 条 ready 故事），在结果合入前不要当作已完成。
- Goal 的状态与 rounds 以 PG 为准；修改契约源文件 `docs/external-presentation-goal.json` 后，已声明的 live goal 不会自动同步，需要明确同步（例如补写 metadata）并复核 `goal show`。

## 5. 每轮开工/收尾规则

开工前：

1. 读目标合同（`goal show` / `docs/external-presentation-goal.json`）与本快照；
2. 读控制面自动注入的永忆/知库能力召回结果与此前轮次摘要；若控制面未预取，在会话内调用永忆 `memory_query` / `memory_recent` 与知库 `search_knowledge` / `search_library`；
3. 读当前 candidate 的 evidence 与允许改动范围；有冲突以证据为准。

收尾时：

- `ci_green` 后由控制面自动调用永忆 `memory_write_page` 写入本轮已验证摘要（`metadata.kind=goal-round-summary`、`goal_id`、`round_id`、`candidate_id`、`verified_at`）；若控制面写回降级，执行者要显式调用永忆写回并记录路径；
- 稳定知识写知库草稿（draft）并等待人工审核，不把草稿冒充正式知识；
- 把本轮**稳定的**命名/架构决策、已验证命令与真实结果、踩坑和解除条件同步到本快照或对应文档；
- 不写整段聊天记录、未验证猜测、临时草稿、密钥/凭据、一遍即弃的命令流水；
- 新发现的缺口写成带 evidence 的 candidate 追加到 Goal Loop 队列，不靠口头提醒。

## 6. 检索方式

- 控制面权威记录：`node facet/cli/facet.js goal show --goal external-presentation-long-term-v1 --json`（含 rounds/events/decision/execution）与 `goal status --goal ... --json`（nextAction、计数器）。
- 永忆（逐轮记忆）：`memory_query` / `memory_recent`（MCP；`memory_recent` 可按 `metadata.kind=goal-round-summary` 与 `goal_id` 过滤）；`ci_green` 后 `memory_write_page` 写入。第 1 轮真实写入：`default/notes/ba0852a2.md`；第 2 轮真实写入：`default/notes/6f277d71.md`。
- 知库（稳定知识）：`search_knowledge` / `search_library` 或 `GET /api/knowledge/search?q=...`；本项目 digest 已写入本地知库草稿（draft / unverified，需人工审核）。
- Work Narrative 事件：`node facet/cli/facet.js narrative show --id goal:external-presentation-long-term-v1 --json`；上下文包：`facet narrative context --id goal:external-presentation-long-term-v1 --role worker --format md`。
- HTTP 只读管理面：`http://127.0.0.1:3155/api/goal/loops`。
- 本仓库快照：仅供人直接阅读与离线兜底，按章节关键词或路径检索；不得作为多机记忆的唯一来源。