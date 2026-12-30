# 寻数科技对外宣传主线 · 总纲 v0.1

> 状态：本地草案（2026-12-30）。本文件是官网、GitHub、视频、宣传物料与星研共同的叙事源；任何单一渠道不得另起一套产品口径。
> 对外发布仍遵守人工确认门：本地构建与门禁通过 → 用户确认 → 才推送/部署/发布。

## 1. 一句话定位

**让每个组织，拥有自己的智能体体系。**

下一代软件不是让人去操作的工具，而是人拥有的一套智能体体系。寻数科技提供这套体系所需的基础设施、方法与领域解决方案：先由千面 FACET 把能力、任务与证据统一起来，再由各专业 pack 与领域方案把智能体体系落到真实业务。

## 2. 产品与内容架构（对外统一口径）

| 层级 | 对外名称 | 定位 | 对外表达要点 |
| --- | --- | --- | --- |
| 组织 | 寻数科技 / FindData | 公司主体 | 只作为组织名出现；对外分享统一用“星研 / 星研院 / 寻数星研” |
| 核心基础设施 | 千面 FACET | Multi-Harness 与多智能体协同基础设施，也是 AI-native 领域解决方案底座；负责统一任务派发、治理、门禁与证据 | 不把 FACET 等同于某个单一应用；它是能力与任务的内核 |
| 编程旗舰 | 潮汐 Tide | 跑在千面 FACET 上的核心 Coding 旗舰：Multi-Harness × BDD Coding | 是 FACET 上的一个 pack/方案，不是 FACET 全部 |
| 执行底座 | 壹座 Base | 开源的执行底座，让用户构建自己的 Harness（本地优先、可自托管） | 强调可自托管、可构建自己的智能体团队 |
| 云端平台 | 万星 Constellation | Agent 云端部署、运行与交互平台，统一租约、配额、计量与观测 | 强调让 Agent 上线成为可调用服务 |
| 研究内容线 | 星研 / 星研院 / 寻数星研 | 对外内容与知识线：学院（academy）、内参（briefings）、研究（research） | 以可溯源、双语成对、AI 可读的内容为产品提供方法与证据 |
| 领域方案 | 17 个领域方案 | 按业务问题而非内部产品线组织，统一八段式：价值→问题→AI-native 方法→可运行入口→可验证证据→开源与代码→状态与边界→相关方案 | 方案页统一“N 项领域能力项 · M 个能力域”；静态能力清单与千面实时注册表分开标注口径 |

命名纪律：中文简体、禁用退役旧名与繁体；千面统一写作“千面 FACET”，万星统一写作“万星 Constellation”，潮汐统一写作“潮汐 Tide”。生成内容（如 GitHub 仓库 README）进入官网前同样过旧名归一化与展示门禁。

## 3. 渠道矩阵与当前基线

| 渠道 | 当前基线 | 主线要求 | 下一步 |
| --- | --- | --- | --- |
| 官网 `fd-official-web` | `origin/main` 已上线 Tide 落地页与双语 README 刷新；本地宣传主线分支已合入第一批对外展示迭代与 Tide 工作流 4 个包（17 方案宣传口径、22 条星研导读、星研术语清理、运行时视觉巡检、跨面门禁、生成仓库页旧名归一化） | 与总纲口径一致；构建、展示门禁、跨面门禁与视觉巡检可重复执行 | 本地预览与截图确认后按发布流程上线；将 `/facet-api` 生产反代纳入上线确认单 |
| GitHub 组织主页与仓库 | `FindDataTechnology/.github` 主页已列 壹座/千面/Tide/万星四支柱与领域方案，但缺星研模块，仓库描述仍是旧“five product lines index”，主页 URL 为空 | 与官网同叙事：四支柱 + 星研 + 领域方案；仓库描述、topics、主页链接统一指向官网对应页面 | 产出 `.github/profile/README.md` 与仓库元数据更新草案，确认后推送 |
| 视频 | 潮汐 Tide 45 秒竖屏主宣传片 v3（cancan 音色）已交付；已有 Brand Pack `finddata-tide@0.1.0` 与内容生产岗位/技能 | 对外视频/物料走 content-production-roles / fleet + doubao ACP；先交定位卡、3 个 3 秒去品牌名钩子、样板帧、≥2 音色试听与复杂产品 animatic；审片过定位闸 + 8 维审美闸；不得使用通用视频技能替代生产流程 | 基于本总纲起草下一支视频（优先“深度教程/星研导读”方向）的定位卡与钩子，进入确认门 |
| 宣传物料 | `marketing/all-products` 有早期 all-products 视频/PPT/PDF/海报/落地页资产，口径早于当前产品体系 | 物料从同一总纲取词；按角色/场景拆成一页纸与演示稿；每个数字可溯源 | 盘点旧物料缺口，重做一版与总纲一致的 1 页纸/演示稿骨架 |
| 星研模块 | 星研 canonical 源在 `fd-xingyan`（briefings/academy/research，双语成对、脱敏、AI 可读、claim 机检）；官网首页接入星研最新内容，17 个方案 LP 已挂 22 条星研导读 | 星研模块同时服务人读、搜索与 AI 读取；课程、内参、研究三栏与官网 feed/llms.txt 同源 | 推进星研内容更新与运行时供给（已有 `serve-xingyan-updates-at-runtime` 变更待收口），持续补充方案导读 |

## 4. 审阅与门禁

- 官网构建与展示门禁：`bash scripts/tide-verify.sh`（`npx astro build` + `npm run presentation:check`），当前本地结果：17 个方案 LP · 33 项领域能力 · 16 个能力域 · 方案宣传口径 17 个 · 星研导读 22 条 · 旧名/繁体检查 0 处命中。
- 跨面检查：`FACET_REPO=<千面仓库> npm run presentation:check`（校验官网与千面命名/能力口径一致）。
- 视觉巡检：`npm run presentation:runtime-check`（19 页面 × 1440/390 视口真实预览）。
- 内容门：星研条目在 `fd-xingyan` 过 `sanitize_check.py` 与 `ai_readable_check.py --changed`；官网侧过 `content:check` / `discoverable:check` / `presentation:check`。
- 确认门：`内容/品牌资产与风格/物料样板` 确认后才进入发布；视频过定位闸与 8 维审美闸；不自动 push / deploy。

## 5. 本轮已完成（本地）

- 官网宣传主线分支 `feat/promotion-mainline-20261230`（从最新 `origin/main` 出发）合入旧 `feat/external-presentation-20261229` 与 Tide 工作流 `ext-presentation-v1` 4 个已完成包。
- 修复生成仓库页（来自 GitHub README）仍带退役旧名导致展示门禁 39 处命中的问题：新增 `scripts/public-names.mjs` 归一化并在 `fetch-repos.mjs` 构建期应用；展示门禁、代理契约与 11 项跨面门禁单测全部通过。
- 本地验证：`bash scripts/tide-verify.sh` exit 0。

## 6. 未完成 / 待确认

- 官网宣传主线分支尚未 push、未部署；需用户确认本地预览/截图后按发布流程上线。
- GitHub 组织主页与仓库元数据更新尚待起草与确认。
- 下一支视频与新版宣传物料尚待按确认门产出定位卡/样板。
- 星研运行时供给变更与内容更新待继续推进。
