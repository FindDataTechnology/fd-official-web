# 寻数科技 · 对外宣传一页纸 v0.1（排版前文案骨架）

> 状态：文案骨架，待按 Brand Pack 排版并出实际样板；尚未对外发布。
> 绑定：`brandPack: finddata-tide@0.1.0` · `solution_id: facet` · `campaign_key: solution-facet-brand-onepager-20261230` · `material_id: doc-brand-onepager-20261230` · `material_type: onepager` · `channel: website` · `catalog_generated_at: 2026-12-29T00:43:16+00:00`
> `landing_url`: `https://www.finddatatech.cloud/zh/domains/facet/?utm_source=website&utm_medium=onepager&utm_campaign=solution-facet-brand-onepager-20261230&utm_content=doc-brand-onepager-20261230`

## 首屏

**寻数科技 / FindData**

# 让每个组织，拥有自己的智能体体系。

下一代软件不是让人去操作的工具，而是人拥有的一套智能体体系。寻数科技提供这套体系所需的基础设施、方法与领域解决方案。

CTA：`了解千面 FACET` → 官网对应方案页；`查看潮汐 Tide` → `/zh/products/tide/`；`星研 / 星研院` → `/zh/research/`

## 一套体系，五个层次

| 层次 | 名称 | 一句话 |
| --- | --- | --- |
| 核心基础设施 | 千面 FACET | 统一任务派发、治理、门禁与证据的 Multi-Harness 与多智能体协同基础设施 |
| 编程旗舰 | 潮汐 Tide | 跑在千面 FACET 上的企业级 Multi-Harness × BDD Coding 方案 |
| 执行底座 | 壹座 Base | 开源、可自托管的执行底座，让用户构建自己的 Harness |
| 云端平台 | 万星 Constellation | Agent 云端部署、运行与交互平台，统一租约、配额、计量与观测 |
| 研究内容线 | 星研 / 星研院 / 寻数星研 | 学院、内参、研究三线；可溯源、双语成对、AI 可读 |

边界：潮汐 Tide 是千面 FACET 之上的 Coding 方案，不是千面 FACET 的全部。

## 为什么不是“又一个 AI 工具”

- **规格先于提示词**：OpenSpec change 落成带 Given/When/Then 验收判据的 `run-card/1` 任务卡，再交给 Harness。
- **多 Harness 收口**：控制面负责调度、权限、门禁、上下文接力、预算与审批；运行时临时，能力与记忆沉淀为持久资产。
- **证据而非自述**：文件白名单、CI 判定、验收判据、`openspec validate --strict` 四项机器判据全部同意才 `pass`；`unknown` 不算通过。
- **台账只增不改**：波次、任务卡、领取、租约与事件写入同一份台账；回合结束但工作区无交付物不算完成。

## 领域解决方案

- 17 个领域方案，按真实业务问题组织，而不是按内部产品线导览。
- 当前静态口径：33 项领域能力 · 16 个能力域（截至 2026-12-30 构建门禁）。
- 每个方案统一八段式：价值 → 问题 → AI-native 方法 → 可运行入口 → 可验证证据 → 开源与代码 → 状态与边界 → 相关方案。

## 星研 · 给产品提供方法与证据

- **学院 Academy**：体系化教程与工程方法。
- **内参 Briefings**：持续跟踪与判断。
- **研究 Research**：可复核的研究与案例。
- 内容原则：可溯源、双语成对、脱敏、AI 可读；方案页挂接对应导读，形成“方案 → 方法 → 证据”的阅读闭环。

## 证据与来源

- Tide 定位与门禁口径：`docs/tide-landing-page.md`、`facet-tide` README、Brand Pack `finddata-tide@0.1.0`
- 产品与方案目录：`src/data/solution-catalog.json`（generatedAt `2026-12-29T00:43:16+00:00`）
- 星研内容源：`fd-xingyan`（briefings / academy / research）
- 展示门禁：`bash scripts/tide-verify.sh`（17 个方案 LP · 33 项领域能力 · 16 个能力域 · 方案宣传口径 17 个 · 星研导读 22 条 · 旧名/繁体检查 0 处命中）

## 下一步

1. 按 Brand Pack 输出 2–3 页实际排版样板（封面 / 体系页 / 证据页）并导出预览图。
2. 交用户确认「内容 / 品牌资产与风格 / 物料样板」后再制作完整一页纸/演示稿。