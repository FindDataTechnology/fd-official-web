# 潮汐 Tide 独立产品 Landing Page · 定位卡与信息架构

- 状态：**已上线（2026-12-30，提交 `ef9753f`）**；后续视觉/文案微调随官网正常发布流程迭代
- Brand Pack：`finddata-tide@0.1.0`（待用户确认；官方 Logo 源文件未取得，用文字字标 + 三波纹/三水平波形线占位）
- 目标路由：英文 `/products/tide/`，简体中文 `/zh/products/tide/`
- 事实来源：`marketing/brand-packs/finddata-tide/BRAND_PACK.md`、`facet-tide` README（本地已校验版本）

## 1. 定位卡

- **品牌/产品层级**：寻数科技 / FindData（公司）→ FACET（平台/基础设施层）→ 潮汐 Tide（面向 Coding 的解决方案：企业级 Multi-Harness × BDD）。**不得把 Tide 说成 FACET 或寻数科技的全部**；Tide 构建在 FACET 之上，`facet` 是其 peerDependency。
- **目标受众**：
  1. 正在做多智能体编码编排的开发者；
  2. 需要跨 Harness 治理、可审查验收证据的技术负责人 / 平台与研发效能团队；
  3. 想把 Coding 从个人单 Harness 提示词协作升级为团队可治理协作的组织。
- **旧方案 / 替代方案**：单 Harness 编码工具、个人逐提示词协作；规范停留在文档，缺跨 Harness 治理、能力/记忆沉淀，以及“宣称完成”之后的确定性证据闭环。
- **单一主张**：用企业级 Multi-Harness × BDD，把 Coding 从个人单 Harness 工具协作升级为可治理的智能体集群协作。
- **四根支柱与证据**：
  1. **方法论：Multi-Harness × BDD** —— OpenSpec change 落成带 Given/When/Then 验收判据的任务卡，多 harness 按波次收敛；证据：README 工作原理与 `openspec validate --strict` 判据。
  2. **架构：控制面 + 临时沙箱运行时 + 持久能力/记忆资产 + 执行与证据基座** —— 控制面负责调度/权限/门禁/上下文接力/预算/审批；运行时临时、能力与记忆持久；TIDE/CODE/GATE/PROOF 构成执行与证据基座。证据：Brand Pack 定位卡与官网 Tide 能力口径。
  3. **预置内容与预置能力** —— Pack / 角色 / 技能 / 工作流可复用，领域 Pack 化交付。证据：寻数官网领域方案与开源 Pack 生态。
  4. **企业级治理** —— 权限管理与能力管理，门禁与审批落在控制面和确定性 gate 上，而不是靠 agent 自述。证据：Brand Pack 定位卡；README 对 gate 与台账机制的说明。
- **证据点索引**：
  - 台账而非临时文件：波次、任务卡、领取、租约与事件写入同一份 PostgreSQL 台账（官方唯一数据库），`task_events` 只增不改。
  - 确定性 gate 而非绿勾：文件白名单、CI 判定、验收判据、`openspec validate --strict` 四项机器判据全部同意才 `pass`；`unknown` 不算通过。
  - 以收敛判交付：回合 `end_turn` 但工作区无可观察交付物不算完成，同一 attempt 内带续跑提示继续（默认 3 轮）。
  - 真 harness：经 FACET（`facet chat`）或原生 ACP 适配器执行；harness 分层解析。
  - BDD Coding：每个 change 落成 `run-card/1` 任务卡，判据针对真实文件、退出码、产物或浏览器步骤求值。
  - 事实链接：GitHub 仓库 <https://github.com/FindDataTechnology/facet-tide>；官网 <https://www.finddatatech.cloud>。
- **禁用表述**：
  - 用「AI 很会回答问题，但靠什么把事做完？」作为开场；
  - 把 Tide 说成 FACET / 寻数科技全部；
  - 内部口径「18 槽位 / 18 槽」；
  - 无来源的客户、性能、排名数据；把「全球一流」升级为「全球第一」；
  - 编造官方 Logo、编造 FACET 正式定义；
  - 旧名/繁体：`萬星`、`謙面`、`谦面`。

## 2. 品牌资产与视觉方向（复用 Brand Pack v0.1）

- 主题：**浅色工程蓝图 × 深墨控制面**（v4 已确认风格）。
- 色板：背景 `#F4F9FF`（细网格）、卡片 `#FFFFFF`、墨蓝字 `#0F1E3A`、主蓝 `#2563EB`、控制面深墨 `#14213D`、沉淀青绿 `#0FB5A6`、协作紫 `#7C5CFF`。
- 字体：PingFang SC / Noto Sans SC / Helvetica Neue；等宽 SF Mono / Menlo / JetBrains Mono。
- 字标：文字字标 `潮汐 Tide` + 三波纹/三条水平波形线占位（官方 Logo 未取得，不伪造）。
- 动效：卡片 80–120ms 错峰上浮、连线描边生长；拒绝无理由 3D 翻转/粒子/故障风；尊重 `prefers-reduced-motion`。
- 新增资产登记：Landing 首屏、流程示意 figure、四支柱卡片、CTA 区为本次新增页面资产，复用 Brand Pack 色板/字体/字标/浅色蓝图主题；后续待用户确认后回写 Brand Pack 模板清单。

## 3. 信息架构（IA）

| 顺序 | 区块（锚点） | 目标 | 关键内容 |
|---|---|---|---|
| 1 | Hero (`#hero`) | 3 秒内说清品类与差异 | Eyebrow：寻数科技 → FACET → 潮汐 Tide；H1：企业级 Multi-Harness × BDD Coding 方案；主张句；主 CTA「在 GitHub 查看潮汐 Tide」+ 次 CTA「看它如何收口」；右侧/下方控制面与证据闭环示意图（标注「示意」，不冒充真实后台截图） |
| 2 | 旧方式的问题 (`#why`) | 立品类冲突 | 三张痛点卡：agent 宣称完成≠证据；单 Harness 工具孤岛；规范停在文档、缺跨 Harness 收口 |
| 3 | 工作原理 (`#how-it-works`) | 把差异讲成可理解机制 | 五步流程：OpenSpec change → dispatch 波次与任务卡 → Harness 回合（FACET / ACP）→ 四项确定性 gate → 台账留证；突出 converged 判定与 `unknown` 不算通过 |
| 4 | 四根支柱 (`#pillars`) | 单一主张的支撑 | 方法论 / 架构 / 预置能力 / 企业级治理，每根配一句解释 + 证据点 + 来源标签 |
| 5 | 可验证的证据 (`#evidence`) | 让“可审查”有落点 | PostgreSQL 台账与只增不减 `task_events`；四项 gate 清单；`run-card/1` BDD 判据；真 harness；最多 8 条证据项，避免堆砌 |
| 6 | 快速开始 (`#quickstart`) | 让开发者可立即行动 | 前置条件（Node.js ≥ 22、FACET ≥ 0.5.0、harness、含 OpenSpec change 的 git worktree）；安装 `npm i -g @finddatatechnology/facet-tide`；`tide dispatch --changes my-change ...` 命令块；GitHub 仓库链接 |
| 7 | 边界与收口 (`#boundary`) | 防止层级混淆并收口 CTA | Tide 是寻数科技 → FACET → Tide 链路中的 Coding 解决方案，不是 FACET 全部；Tide 构建在 FACET 之上；最终 CTA 回 GitHub 仓库 |

## 4. 双语与可访问性要求

- 英文、简体中文两套页面内容一一对应；顶部提供语言切换链接（`/products/tide/` ↔ `/zh/products/tide/`）。
- 语义化标题层级 `h1` 唯一；流程/架构图配 `alt` 或等价文本说明；CTA 链接可键盘聚焦、可见焦点；正文对比度满足品牌色板下的可读性。
- 移动端 390px 宽度下无横向溢出、命令块可横向滚动不撑破页面、卡片单列。
- 所有数字/能力断言必须来自本地 README 或 Brand Pack，不新增无来源客户/性能/排名数据。

## 5. 验收与部署边界

- 验收：`bash scripts/tide-verify.sh` 通过；双语构建产物存在；桌面 1440 与移动 390 截图/溢出/控制台错误检查报告落盘。
- 部署边界：已通过官方 main 上线；后续修改须重新跑定位检查、本地构建与运行态检查后再按发布流程部署，不删除既有路由。