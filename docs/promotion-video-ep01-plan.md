# 下一支视频 · 深度教程 EP01 方案 v0.1（已确认）

> 状态：用户已于 2026-12-30 确认「内容 / 品牌资产与风格 / 物料样板」三项（回复「我接受你的推荐，我觉得你推荐的这个模式挺好的。」）；3 张样板帧、4 段音色试听与 v2 47s 六场景定位版 cancan animatic 已产出，下一步进入 EP01 完整版制作。
> 本方案从宣传主线总纲取词，不另起产品口径。

## 0. 物料登记

| 字段 | 值 |
| --- | --- |
| material_id | `video-tide-tutorial-ep01-20261230` |
| material_type | `video` |
| solution_id | `facet`（方案目录未单列 Tide；按品牌级内容绑定最贴近的核心方案；目录 generatedAt `2026-12-29T00:43:16+00:00`） |
| campaign_key | `solution-facet-tide-tutorial-20261230` |
| channel / placement | `douyin` / `feed`（另出官网与星研内嵌的横屏切条） |
| landing_url | `https://www.finddatatech.cloud/zh/products/tide/?utm_source=douyin&utm_medium=video&utm_campaign=solution-facet-tide-tutorial-20261230&utm_content=video-tide-tutorial-ep01-20261230` |
| brandPack | `finddata-tide@0.1.0` |
| evidence_ledger_ref | `output/evidence-ledger.json` + 本文件「断言与来源」表 |
| 方案状态 | 已确认（2026-12-30）；确认记录 `tide-video-preproduction/output/ep01-sample/confirmation-record.json`；v2 47s 六场景定位版 cancan animatic 已产出 |

## 1. 定位卡

- **品牌/产品层级**：寻数科技 / FindData（公司）→ 千面 FACET（平台/基础设施层）→ 潮汐 Tide（FACET 上的企业级 Multi-Harness × BDD Coding 方案）。不得把 Tide 说成千面 FACET 或寻数科技全部。
- **受众**：
  1. 已经让多个 Coding Agent 并行、但交付靠人工兜底的开发者；
  2. 需要跨 Harness 治理、可审查验收证据的技术负责人 / 研发效能团队；
  3. 想先看真实工作流、再决定是否引入团队的谨慎型技术决策者。
- **旧方案 / 替代方案**：单 Harness 工具 + 个人逐提示词协作；BDD 规范停留在文档里；Agent 自述“做完了”，没有机器判据与证据闭环。
- **单一主张**：**把多 Harness 写代码从“各自说完成”，变成“按 BDD 判据收口、由确定性门禁和台账证明”。**
- **≤4 根支柱与证据**：

| 支柱 | 视频里怎么说 | 证据来源 |
| --- | --- | --- |
| BDD 验收判据先行 | 先把 change 落成带 Given/When/Then 判据的任务卡，再派给 Harness | `facet-tide` README；`docs/tide-landing-page.md` 工作原理 |
| Multi-Harness 波次协同 | 控制面派发、临时沙箱执行、能力与记忆沉淀为持久资产 | Brand Pack `finddata-tide@0.1.0` 四根支柱；Tide LP 架构段 |
| 确定性 gate + 只增台账 | 文件白名单、CI 判定、验收判据、`openspec validate --strict` 四项全同意才 pass；`unknown` 不算通过；`task_events` 只增不改 | Tide LP 证据段；`facet-tide` README 台账/gate 说明 |

- **禁用表述**：把 Tide 说成千面 FACET/寻数科技全部；内部口径「18 槽位」；无来源客户/性能/排名数据；「全球第一」；通用开场「AI 很会回答问题，但靠什么把事做完？」；旧名/繁体。

## 2. 三个 3 秒钩子（去品牌名）

| 候选 | 3 秒口播 | 字数/节奏 | 画面 | 判定 |
| --- | --- | --- | --- | --- |
| A（推荐） | **三个 Harness 说完成，证据呢？** | 约 12 音节，3.0 秒内 | 深墨控制面里三条 Harness 光轨同时亮起“完成”，汇聚处停在一个空白证据槽 | 直接点出多 Harness + 证据缺口，不泛化 |
| B | **AI 说做完了，你敢直接合并吗？** | 约 14 字，约 3.1 秒，需 1.05× 语速 | 代码合并按钮悬停，旁边红字“无证据” | 冲突强，但偏单 Agent，Multi-Harness 识别弱 |
| C | **多 Harness 写代码，最后谁来收口？** | 约 15 字，约 3.3 秒 | 多条任务线交叉、缺少汇合点 | 差异清楚，但“收口”略抽象 |

**选用**：A。它在前 3 秒同时立住“多 Harness 并行”和“缺证据闭环”两个品类冲突，不用品牌名也成立。

## 3. 视频结构（完整版约 150 秒；另切 45 秒导览）

| 时间 | 段落 | 口播/字幕要点 | 画面与视觉形式 | 证据/备注 |
| --- | --- | --- | --- | --- |
| 00:00–00:03 | 钩子 | 三个 Harness 说完成，证据呢？ | 深墨控制面 + 三条 Harness 光轨汇聚到空白证据槽；片尾才出字标 | 不出现品牌名 |
| 00:03–00:18 | 旧方式 | 单 Harness 逐条提示词；BDD 写在文档；Agent 自述完成，最后靠人兜底 | 浅色蓝图背景，三张痛点卡错峰上浮 | 对应 Brand Pack「旧方案」 |
| 00:18–00:30 | 定位 | 潮汐 Tide，跑在千面 FACET 上的企业级 Multi-Harness × BDD Coding 方案 | 产品层级三行：寻数科技 → 千面 FACET → 潮汐 Tide；字标 + 三波纹 | 必须保留层级边界 |
| 00:30–00:55 | 步骤 1 · 规格先行 | OpenSpec change 落成 `run-card/1` 任务卡；Given/When/Then 判据指向真实文件、退出码、产物或浏览器步骤 | 终端/任务卡实拍或录屏；关键判据放大 | 真实本地运行优先；示意处标「示意」 |
| 00:55–01:25 | 步骤 2 · 多 Harness 波次 | 控制面派发波次、任务卡与租约；Harness 在临时沙箱执行；能力与记忆留在持久资产 | 流程动画：控制面 → 波次 → Harness → 沙箱；连线描边生长 | 控制面/运行时/资产分层来自 Brand Pack |
| 01:25–01:55 | 步骤 3 · 四道门禁收口 | 文件白名单、CI 判定、验收判据、`openspec validate --strict` 四项全同意才 pass；判不出不算过 | 四行 gate 清单逐项点亮；“unknown”一栏保持灰色不点亮 | 证据：Tide LP 证据段 / README |
| 01:55–02:10 | 台账证据 | `task_events` 只增不改；回合 `end_turn` 但工作区无交付物不算完成，同一 attempt 继续 | 时间轴式台账滚动，事件逐条落盘 | 证据：README 台账与收敛判定 |
| 02:10–02:25 | 边界 + CTA | Tide 是 FACET 上的 Coding 方案，不是 FACET 全部；GitHub 看 `facet-tide`，官网看完整工作流 | 收口在 Brand Pack 字标与 GitHub/官网双 CTA | 口播不说长 query；置顶评论用带 UTM 的 landing_url |

## 4. 口播与声音方向

- **主音色**：`multi_female_cancan_v3_uranus_bigtts`（知性灿灿 3.0 / cancan；用户已在 45 秒主宣传片选定并确认）。
- **备选试听音色**：`multi_male_cixingjieshuonan_v3_uranus_bigtts`（磁性解说男声 3.0）或 `multi_male_m191_v3_uranus_bigtts`（云舟 3.0）。
- **语气**：像把一套真实工程机制讲给正在评估交付可靠性的技术负责人；清晰、稳、不喊口号、不播音腔、不营销煽动。
- **下一制作步**：用同一段 3–5 句文案生成至少 2 个音色试听，并保留至少 1 组“无 instructions vs instructions”A/B；按实测 duration_ms 倒排时间线。

## 5. 品牌资产复用与新增

**复用（`finddata-tide@0.1.0`）**

- 浅色工程蓝图背景 `#F4F9FF` + 细网格、卡片 `#FFFFFF`、墨蓝字 `#0F1E3A`、主蓝 `#2563EB`、控制面深墨 `#14213D`、沉淀青绿 `#0FB5A6`、协作紫 `#7C5CFF`。
- 字体：PingFang SC / Noto Sans SC / Helvetica Neue；等宽 SF Mono / Menlo / JetBrains Mono。
- 竖屏 1080×1920，左右安全留白 88px；字幕每屏 1–2 行、每行 ≤16 字、48px。
- 字标：`潮汐 Tide` + 三波纹占位（官方 Logo 未取得，不伪造）。

**新增（待样板帧/制作阶段登记）**

- 教程章节 lower-third（步骤 1/2/3）
- Gate 四行清单卡
- 台账时间轴组件
- 真实终端录屏窗框与“示意”角标组件

## 6. 断言与来源

| 断言 | 来源 |
| --- | --- |
| Tide 是企业级 Multi-Harness × BDD Coding 方案，是千面 FACET 上的方案而非 FACET 全部 | Brand Pack `finddata-tide@0.1.0`；`docs/tide-landing-page.md` |
| 控制面负责调度/权限/门禁/上下文接力/预算/审批；运行时临时、能力与记忆持久 | Brand Pack；Tide LP |
| 四项确定性 gate 全同意才 pass；`unknown` 不算通过 | Tide LP 证据段；`facet-tide` README |
| `task_events` 只增不改；回合无交付物不算完成 | `facet-tide` README；Tide LP |
| 当前产品能力与方案事实 | `src/data/solution-catalog.json`（generatedAt `2026-12-29T00:43:16+00:00`） |

## 7. 确认门结果（2026-12-30）

- 用户确认：「内容 / 品牌资产与风格 / 物料样板」三项通过，接受推荐模式。
- 绑定 Brand Pack：`finddata-tide@0.1.0`；主音色：`multi_female_cancan_v3_uranus_bigtts`（doubao-seed-tts-3.0，1.05×）。
- 档案件：`tide-video-preproduction/output/ep01-sample/confirmation-record.json`（含样板 hash 与 animatic hash）。
- 已产出 ≥15 秒 animatic：`output/ep01-animatic/ep01-animatic-v2-cancan.mp4`（47.0s / 1080×1920 / 30fps，HyperFrames 逐帧动效 + cancan 五段配音；v2 定位版，含六场景）。

## 8. 已产出样板（2026-12-30，已确认）

样板位于 `tide-video-preproduction/output/ep01-sample/`，均绑定 `finddata-tide@0.1.0` 色板/字体/安全区：

| 样板 | 文件 | 说明 |
| --- | --- | --- |
| 钩子帧 | `frame-01-hook.png`（1080×1920） | 去品牌名的 3 秒钩子：三个 Harness 光轨汇聚到空白证据槽 |
| 机制帧 | `frame-02-mechanism.png`（1080×1920） | 规格 → 任务卡 → Harness 波次 → 四项 Gate → PostgreSQL 台账 |
| 证据帧 | `frame-03-gates.png`（1080×1920） | 四项确定性 gate 全同意才 pass；unknown 不算通过；标「机制示意」 |
| 主音色试听（带 instructions） | `audio/ep01-cancan-instructions.mp3` | cancan，16.44s，推荐 |
| 主音色 A/B 基准（无 instructions） | `audio/ep01-cancan-plain.mp3` | cancan，16.82s |
| 备选音色试听（带 instructions） | `audio/ep01-cixing-instructions.mp3` | 磁性解说男声 3.0，20.23s |
| 备选音色 A/B 基准（无 instructions） | `audio/ep01-cixing-plain.mp3` | 磁性解说男声 3.0，19.10s |

元数据见 `output/ep01-sample/audio/ep01-audition.json`；试听文案：三个 Harness 都说自己完成了，证据呢？潮汐 Tide 把规格变成可检查的验收判据，让多 Harness 按波次执行、按门禁收口。四道门禁全部同意才算通过，判不出，永远不算过。

Animatic v2 定位版（47.0s，已产出）：`output/ep01-animatic/ep01-animatic-v2-cancan.mp4`（sha256 `e48958bd2539125d6199acf7b254688062b4118d072aac88140f01638275edee`）。按用户反馈「没讲清潮汐到底是干嘛的、解决什么问题、优势在哪、甚至不知道是 FACET 的 coding 解决方案」重做为六场景：

1. 00:00–00:04.20 钩子：三个 Harness 说完成，证据呢？
2. 00:04.20–00:13.25 潮汐是什么：大字「潮汐 Tide / 千面 FACET 上的 Coding 解决方案」，层级「寻数科技 → 千面 FACET → 潮汐 Tide」，对比「不是再做一个 Coding Agent，而是多 Harness 的交付收口层」，三条价值条「按同一套规格交付 / 多个 Coding Agent·Harness 按波次执行 / 用证据收口」。
3. 00:13.25–00:22.45 要解决什么问题：多 Harness 各写各的、完成靠自述、验收靠人，最后人工核对 → 人工合并 → 人工兜底。
4. 00:22.45–00:34.15 三条优势：优势 01 规格先行（OpenSpec change → run-card/1 任务卡，Given/When/Then 判据）；优势 02 多 Harness 波次协同（控制面统一派发、Harness 在沙箱执行）；优势 03 证据收口（四道确定性门禁 + PostgreSQL 台账）。
5. 00:34.15–00:44.00 为什么可信：四道门禁全同意才通过，判不出永远不算过；波次·任务·租约·事件写入同一份 PostgreSQL 台账，`task_events` 只增不改，随时可查。
6. 00:44.00–00:47.00 CTA：潮汐 Tide + 千面 FACET 上的 Coding 解决方案；GitHub 搜 `facet-tide`；官网看完整工作流。

v2 使用 HyperFrames 逐帧 HTML/CSS/JS 真动效（光轨描边、卡片逐张入场、门禁逐项点亮、unknown 压轴、PostgreSQL 台账条），非静态关键帧拼片。五段 cancan 配音实测 3.696s / 8.472s / 8.664s / 11.112s / 9.192s，总 41.136s，起始 0.35 / 4.45 / 13.45 / 22.65 / 34.35s；CTA 场景无配音。源码位于 `output/ep01-animatic/motion/`，渲染入口 `output/ep01-animatic/build.py`；旧 19s 版 `ep01-animatic-v1-cancan.mp4` 仅作历史版本。

下一步：按 150s 完整版分段补齐配音与分镜，同步产出 45s 导览切条；完整版制作前继续沿用已确认样板与 Brand Pack，不另造品牌样式。