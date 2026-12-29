# 17 个领域方案：宣传口径与星研导读清单

> 数据源：`src/data/solution-marketing.json`（schema `solution-marketing/1`，updatedAt 2026-12-30）。
> `/zh/lp/<id>/` 落地页直接读取同一份数据渲染「一句话定位 / 适用对象」与「方案导读 · 星研延伸阅读」区块；
> `scripts/check-external-presentation.mjs` 第 8 节校验本清单与数据、LP 构建产物及星研内容源（`/academy.json`、`/briefings.json`、`/research.json`）一致。

- 覆盖：17 个领域方案 / 8 个业务族 / 22 条星研导读（22 个星研内容，标题与目标全局唯一）。
- 校验：`node scripts/check-external-presentation.mjs`（含在 `npm run presentation:check` 与 `bash scripts/tide-verify.sh` 内）。

## 一句话定位与封面

| # | 方案 | 业务族 | 一句话定位 | 适用对象 | 封面路径 |
| --- | --- | --- | --- | --- | --- |
| 1 | `serious-text` · 严肃文本（识律/时论） | 法律与政务 | 按文书口径检索法律与政务文本，每条结果都带可引用的出处。 | 律师、研究人员，以及需要按文书口径取数而非通用聊天的人 | `/domain-covers/serious-text.svg` |
| 2 | `law-workbench` · 知验台（法律事项工作台） | 法律与政务 | 把法律事项的材料、审查表、引证核验与 Word 修订稿收进一个工作台。 | 律师与企业法务团队，需要批量合同审查与合规自查；也可通过 JSON API 接入事项、材料、运行与导出的 AI agent | `/domain-covers/law-workbench.svg` |
| 3 | `data-ontology` · 数据本体（ontology / legal KG） | 数据流与数据资产 | 把领域实体、关系与法律 KG 声明成可机读本体，让数据可直接建图、可查引证。 | 知识图谱团队，以及要把领域实体、关系与法律 KG 接入 MCP 工具面的工程团队 | `/domain-covers/data-ontology.svg` |
| 4 | `serious-social` · 严肃社交（智语） | 协同与社交 | 让智能体分身与你同场开会、在 IM 群接话、在网站接待访客——同一场对话，单一授权读面。 | 需要人与智能体同场开会的团队，以及在 IM 群或网站接待里让分身代为在场的人 | `/domain-covers/serious-social.svg` |
| 5 | `bench` · 基准（知验台 / bench） | 法律与政务 | 把法律、政务、数据本体三域的评测批次聚到一张表，按领域单元下钻。 | 评测与研究者，以及需要把三域评测批次与覆盖放在一张表里看的团队 | `/domain-covers/bench.svg` |
| 6 | `investment-research` · 投研与商业分析（数据/看板/MCP） | 交易与投研 | 数据系列、告警、看板收进一条 MCP 面，一句话问到带来源的数据行。 | 需要可引用数据行与告警的研究/投研团队，以及要把数据系列接进 agent 的分析师 | `/domain-covers/investment-research.svg` |
| 7 | `securities-trading` · 证券交易（模拟盘/量化） | 交易与投研 | 可注册的模拟盘加 52 个带计算证据的确定性量化工具，放心验证下单→成交→持仓与计算口径。 | 想验证下单→成交→持仓链路的团队，以及要可复核量化计算口径的开发者 | `/domain-covers/securities-trading.svg` |
| 8 | `gov-politics` · 政务/政法 | 法律与政务 | 来源级水位、实时源健康、政体指标与实体档案放在同一个政务工具面。 | 政务信息流分析师，以及需要实时来源健康与政体指标的政务域团队 | `/domain-covers/gov-politics.svg` |
| 9 | `marketing` · 营销（信号 → 线索 → 战役） | 营销与增长 | 信号→线索→战役一条链路跑通，境外采购招标信号经自建出口层真实取回。 | 营销运营团队，以及要把信号、线索与战役放到一条链路上的增长负责人 | `/domain-covers/marketing.svg` |
| 10 | `education` · 教育（启材 · 教与学工作台） | 教育与内容创作 | 许可素材目录接上智能体学习闭环：208 个知识点图谱、先修门控与 FSRS 复习。 | 学生与自学者、教师与教研团队，以及需要许可素材目录与学习闭环的教育机构 | `/domain-covers/education.svg` |
| 11 | `facet` · 千面（FACET · 方案与能力目录） | 平台入口 | 匿名可浏览的智能体市场：37 个公开 pack 按物种与分类筛选，可订阅安装进壹座或 CLI。 | 找套装的功能集使用者与 pack 发布者，以及希望匿名浏览智能体市场的团队 | `/domain-covers/facet.svg` |
| 12 | `commitment-market` · 承诺市场（求职/招聘 · 双边可裁） | 协同与社交 | 把岗位打包变成可裁承诺：边界、判据、期限与在险额写进一份可复跑的凭证。 | 需要可核履约凭证的招聘方与候选人，以及要按冻结判据复跑裁定的第三方或仲裁者 | `/domain-covers/commitment-market.svg` |
| 13 | `video-creation` · 视频创作 | 教育与内容创作 | 剧本→分镜→提示词→真实出图→图生视频一条链路打通，每步产物带 asset_id 与 file_path 可核。 | 内容创作者与视频制作团队，以及需要从剧本走到成片的营销与宣传物料负责人 | `/domain-covers/video-creation.svg` |
| 14 | `wanxing` · 万星（Constellation · Agent 云端平台） | 平台入口 | 把 AI 的线上运行做成一个平面：一次声明即上线，租约、配额、计量与观测统一口径。 | 把 AI 能力上线运行的团队，以及需要统一租约、配额、计量与观测的 Agent 平台负责人 | `/domain-covers/wanxing.svg` |
| 15 | `yizuo-platform` · 壹座（Base · 开源执行底座） | 平台入口 | 开源的执行底座：按角色装配 workspace、实例化智能体团队值守，构建你自己的 Harness。 | 内部智能体团队，以及想基于开源执行底座构建自己 Harness 的团队（内部试用） | `/domain-covers/yizuo-platform.svg` |
| 16 | `erp` · ERP（店面/订单/账本） | ERP 与企业运营 | 行业无关的复式账本内核加跨境/餐饮/仓配模板，订单、收款、库存三方同口径对账。 | 有订单、收款、库存对账需求的财务与运营团队，以及按行业模板落地复式账本的实施方 | `/domain-covers/erp.svg` |
| 17 | `ecommerce` · 电商（店面） | ERP 与企业运营 | 匿名可读、按租户隔离、商品价格库存同源并可下单的自有店面。 | 店面目录开发者，以及需要匿名可读自有店面、商品价格库存同源并可直接下单的运营团队 | `/domain-covers/ecommerce.svg` |

## 星研导读映射

| # | 方案 | 类型 | 星研内容标题 | 链接 | 导读语 |
| --- | --- | --- | --- | --- | --- |
| 1 | `serious-text` · 严肃文本（识律/时论） | 研究 | 自建检索评测：一条能比较的基线，和它抓出的两个真实缺陷 | `/zh/research/articles/retrieval-eval-notes/` | 看我们如何为法律与政务检索自建评测基线，并用它抓出融合排序与精确命中的两个真实缺陷。 |
| 2 | `law-workbench` · 知验台（法律事项工作台） | 内参 | 微调到底解决什么问题：从法律合同的起草与审查说起 | `/zh/research/briefings/2026-10-15-finetuning-explained/` | 先厘清微调改变的是格式、口径与输出稳定性——这正是合同起草与审查最需要稳定的部分。 |
| 2 | `law-workbench` · 知验台（法律事项工作台） | 研究 | 法律领域的 LoRA 微调：从「答得像」到「对得齐」——方法与部署工程 | `/zh/research/articles/legal-lora-finetuning/` | 27B 级开源底座加 LoRA 的法律领域微调实践：起草 chrF 从 19.5 到 51.0，4 比特量化把显存压到 18.5GB。 |
| 3 | `data-ontology` · 数据本体（ontology / legal KG） | 研究 | 一套内核，三张生产面：本体发布链的机器纪律 | `/zh/research/articles/ontology-kernel-and-publication-chain/` | 本体发布链如何把领域知识变成按版本发布、可审计的资产：共享内核的四条不变量与一致性闸。 |
| 3 | `data-ontology` · 数据本体（ontology / legal KG） | 学院课程 | 本体建设团队：让一支五岗舰队把你的数据表读成业务本体 | `/zh/research/academy/ontology-fleet-data-to-ontology/` | 跟着五岗舰队把数据表读成业务本体，走完一次「提案—确认—落库」闭环。 |
| 4 | `serious-social` · 严肃社交（智语） | 学院课程 | AI 分身：把你的知识变成一个可以直接聊的人 | `/zh/research/academy/ai-twin-your-knowledge-to-chat/` | 装一个能力包、聊几句，做出替你接待访客、答不了自动转给你的 AI 分身。 |
| 5 | `bench` · 基准（知验台 / bench） | 研究 | law-bench：让合同起草的质量可度量、可迭代、可回归 | `/zh/research/articles/law-bench-evaluation-loop/` | 以「全部评审项通过」的二值聚合度量合同起草质量，看条款级自愈如何驱动可回归的评测闭环。 |
| 6 | `investment-research` · 投研与商业分析（数据/看板/MCP） | 学院课程 | 免密钥连上数据：在 WorkBuddy 里装功能集并接通 | `/zh/research/academy/facet-keyless-connect/` | 在 WorkBuddy 里装功能集、用一条命令接通数据连接，不手抄密钥也能把数据源接进工作流。 |
| 7 | `securities-trading` · 证券交易（模拟盘/量化） | 内参 | 为什么我们自建评测，而不是套用公开基准 | `/zh/research/briefings/2026-10-15-why-we-built-our-own-eval/` | 回测本身就是一套评测：看我们为什么自建评测而不是套用公开基准，以及上线当天得到的两条教训。 |
| 8 | `gov-politics` · 政务/政法 | 学院课程 | 壹座工厂集群：让一支集群看护你的集群与基础设施 | `/zh/research/academy/yizuo-factory-fleet-ops/` | 把「来源停更、水位异常」当作定时巡检项：看三岗集群如何扫出逐条可计数的异常清单并转成配置提案。 |
| 9 | `marketing` · 营销（信号 → 线索 → 战役） | 内参 | 组织用不好 AI，瓶颈通常不是模型 | `/zh/research/briefings/2026-10-15-human-ai-collaboration-discipline/` | 组织用不好 AI，瓶颈通常不是模型；四条协作纪律，配一个已经跑起来的例子。 |
| 10 | `education` · 教育（启材 · 教与学工作台） | 研究 | 知识复利引擎：四类知识资产与一条可审计的生产线 | `/zh/research/articles/knowledge-compounding-engine/` | 四类知识资产共用一套内核：从知识点图谱到许可素材，看知识如何沉淀为一条可审计的生产线。 |
| 11 | `facet` · 千面（FACET · 方案与能力目录） | 学院课程 | 装上第一个能力包 | `/zh/research/academy/yizuo-install-pack/` | 从连接市场、订阅能力包到装进运行时：亲手装上第一个能力包，理解千面市场的交付路径。 |
| 12 | `commitment-market` · 承诺市场（求职/招聘 · 双边可裁） | 学院课程 | 让智能体替你判断：委托状的三个旋钮 | `/zh/research/academy/yizuo-mandate-disclosure/` | 把边界与额度写进委托：给代理配置自主程度、额度与信息范围，再对着证据决定要不要放行。 |
| 13 | `video-creation` · 视频创作 | 学院课程 | 壹座蓝图构造间图解：把一句话变成一支可上架的智能体团队 | `/zh/research/academy/yizuo-blueprint-studio-tour/` | 把一句话变成一支可上架的智能体团队：从蓝图、试跑到双钥匙验收——模型判据只是证据，你的签字才是终审。 |
| 14 | `wanxing` · 万星（Constellation · Agent 云端平台） | 学院课程 | 万星与千面协作入门：搭起你的第一个个人工作流 | `/zh/research/academy/wanxing-facet-workflow/` | 把技能与 MCP 组装成个人工作流，发布并部署到万星成为可被程序调用的服务。 |
| 14 | `wanxing` · 万星（Constellation · Agent 云端平台） | 学院课程 | 部署与管理你的机器：一台真电脑，云上管 | `/zh/research/academy/yizuo-machines-deploy-manage/` | 部署与管理的另一面：把真实电脑接入统一控制台，理解「本地永远优先」的收敛规则。 |
| 15 | `yizuo-platform` · 壹座（Base · 开源执行底座） | 学院课程 | 壹座上手：第一次登录该做的那件事 | `/zh/research/academy/yizuo-first-run-setup/` | 从刚拿到账号到让它替你干完第一件活：首配、派活、资料库与成果、自动化与改主意的入口。 |
| 15 | `yizuo-platform` · 壹座（Base · 开源执行底座） | 学院课程 | 壹座集群编排：从单助手到一个会协作的集群 | `/zh/research/academy/yizuo-fleet-orchestration/` | 从单助手到会协作的集群：用自然语言声明派活、流水线、并行裁决与外部事件唤醒。 |
| 15 | `yizuo-platform` · 壹座（Base · 开源执行底座） | 学院课程 | 壹座集群驾驶舱图解：看懂每个区块与每个词 | `/zh/research/academy/yizuo-fleet-cockpit-tour/` | 逐区块读懂集群驾驶舱：健康块五种状态、岗位卡、执行时间线与审批队列。 |
| 16 | `erp` · ERP（店面/订单/账本） | 内参 | 数据质量不靠抽查，靠声明式规则 | `/zh/research/briefings/2026-10-15-declarative-data-quality/` | 复式账本的借贷平衡由数据库约束强制、过账规则可配置——与「规则声明化、上线即真求值、可审计」同一套工程思路。 |
| 17 | `ecommerce` · 电商（店面） | 学院课程 | 壹座上手：从零完成第一个可交付任务 | `/zh/research/academy/yizuo-getting-started/` | 从零完成第一个可交付任务，最后交出一条匿名可读的分享链接——匿名可读的交付面从这里起步。 |

## 维护约定

1. 新增或调整方案宣传口径时，只改 `src/data/solution-marketing.json`（`positioning` / `audience` / `cover` / `guides`），并同步更新本清单；门禁会校验两者逐项一致。
2. 星研导读只写 `zone`（`academy` / `briefings` / `research`）+ `slug` + `note`，标题与链接由落地页在构建期从星研内容源解析，不手抄标题。
3. 导读标题与目标在 17 个方案的全量映射中保持唯一；同一方案内不得重复，`note` 说明「为什么这条方案值得读」。
4. 新增星研内容后，可从 `dist/client/academy.json`、`dist/client/briefings.json`、`dist/client/research.json` 核对可用的 zh 路由再建立映射。
