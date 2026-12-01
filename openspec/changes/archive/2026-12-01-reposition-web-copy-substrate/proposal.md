# Proposal — reposition-web-copy-substrate

## Why

工作区定位已反转（`reposition-substrate-to-facet` 已归档）：北极星从「agent 集群平台（归壹座）」改为「可移植应用与能力底座（谦面，开源）」，壹座=单机富形态、萬星=多机服务形态、其余线=能力域。但官网（`fd-official-web`）仍是旧定位：hero 说「agent 集群持续运行平台」、线卡说「五线=集群的供给域」、壹座说「the execution base every project runs on」。公开面与内部口径不一致，且本仓 `product-portal` spec 把这些旧口径写成了 requirement。本变更把官网公开面与新定位对齐。

## What Changes

- **首页 hero（EN/zh）**：从「agent 集群平台」改为「开源、可移植的应用与能力底座」定位句；保留五线阶梯与线卡网格；副题改为谦面=开源执行底座、五线按尺度陈述。
- **五线 why / desc（EN/zh）**：壹座=底座的单机富形态；谦面=开源执行底座（技能/工具面/可移植记忆/能力域收一层）；萬星=多机服务形态；识律、柏讯仍为能力/领域线，措辞由「供给域」改为「能力域/harness 无关的能力层」。
- **阶梯叙事 body**：改为按「尺度/容量」读（单机富形态→能力纵深→底座层→万机铺展），不再说「从执行底座到万星互联」的旧中心读法。
- **壹座落地页**：kicker/hero 改为「底座的单机富形态」，「四动词」保留但落到工作台语义；「壹座建管、萬星上线运行」分工句保留。
- **`product-portal` spec delta**：改写三条锁旧口径的 requirement（首页 hero 定位句 / 线卡与线页供给域框架 / 壹座落地页四动词与萬星分工）。
- 不改 slug、线标、一十百千万阶梯顺序、路由、构建管线。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `product-portal`: 首页 hero 定位句、线卡/线页一句话框架、壹座落地页分工三条 requirement 由「集群平台 + 供给域」口径改为「开源可移植底座 + 单机富形态/多机服务形态/能力域」口径。

## Impact

- `src/i18n.ts`：hero、五线 why/desc、apps.ladder.body、line.base.landing.* 的 EN 与 zh 两组字符串。
- 可能触及 `content-integrity`（文案不含退役面）、`flagship-page`（若旗舰页文案称集群平台）——按需加 delta 或仅改文案不改其 requirement。
- 不触发布局组件、构建、部署；官网部署走既有 GitOps，另行发版。
- 风险：双语需同时改，漏一边会导致 EN/zh 不一致；`product-portal` 的 scenario 直接断言文案语义，delta 必须同步，否则测试语义与文案冲突。
