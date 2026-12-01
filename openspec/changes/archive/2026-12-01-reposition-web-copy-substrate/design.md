# Design — reposition-web-copy-substrate

## Context

见 proposal「Why」。约束：`src/i18n.ts` 是双语字符串单一源（EN 段与 zh 段各一套，键同名）；`content.config.ts` 的 `PRODUCT_LINES`/`LADDER_CHARS`/`LADDER_NUMERALS` 是公开契约，不得改；`product-portal` spec 的多条 scenario 直接断言 hero/线卡/壹座页的语义，文案与 spec 必须同改。

## Goals / Non-Goals

**Goals:**
- 官网 EN/zh 两套定位文案与 `fleet-platform-positioning` 新口径一致。
- 让 `product-portal` spec 的断言描述新定位，而非旧「集群平台 + 供给域」。
- 只改文案与 spec，不动路由、布局、构建、部署。

**Non-Goals:**
- 不改 slug、线标、阶梯数量与顺序、URL、组件结构。
- 不重做视觉/信息架构（那是 `impeccable`/DESIGN.md 的事）。
- 不在本变更里发版上线（另走 GitOps）。

## Decisions

### D1 — 双语同键同提交
EN 与 zh 段对每个键成对修改。理由：`t(locale,key)` 缺一边会静默回退或露空，双语是产品承诺。验证：对每个改动的键 grep `'key'` 在文件里出现两次（EN+zh）。

### D2 — 只改文案，不动结构
`PRODUCT_LINES` 顺序、`LADDER_CHARS`、路由、组件 props 保持不变。理由：它们是被 `product-portal`「五线契约」与 site-shell 守护的公开契约；本次是定位措辞，不是信息架构改版。替代方案「重排线卡/加层」被否——超范围。

### D3 — 五线角色用「形态/层/域」三词收敛
谦面=开源执行底座（层）；壹座=其单机富形态；萬星=其多机服务形态；识律/柏讯=领域能力线。中文线卡前缀由「供给域 ·」改为「能力域 ·」（识律/柏讯），谦面/萬星不再以「供给域」自称，改用「执行底座」「多机服务形态」。理由：与新 CONTEXT「执行底座」词条一致。

### D4 — 壹座落地页保留四动词，语义下移为「工作台」
四动词仍描述壹座的主人体，但框定为「底座在单机上的富形态/工作台」，并保留「萬星上线运行、多机」分工句。理由：`product-portal`「壹座落地页四动词与萬星分工」要求该分工句在场，只是把「集群平台旗舰」改为「单机富形态」。

### D5 — 诚实口径不变
新文案不出现「接管/替代所有工作」类绝对表述；沿用「职责变了/主人位」或不谈人机替代。

## Risks / Trade-offs

- **[spec scenario 断言文案语义]** → 同提交改 delta，使 README 与测试口径一致；apply 后跑 `openspec validate --strict`。
- **[i18n.ts 并行被改]** → 逐键精确串替换，不整份重写；提交前 `git diff` 仅含本次键。
- **[双语漏一边]** → D1 的双次出现检查作为验收。
- **[旗舰页/其他页也含旧词]** → 全仓 grep 旧词（execution base / supply domain / 供给域 · / agent cluster platform），逐处判「本变更改 / 转后续」。

## Migration Plan

1. 改 `src/i18n.ts` EN 段与 zh 段对应键（hero、五线 why/desc、ladder.body、base landing kicker/hero/value）。
2. `product-portal` 三条 requirement delta。
3. 全仓 grep 残余旧词，记录去向。
4. 验收：grep 双语成对、`openspec validate --strict`、不本地 build（按项目 8GB 规则交 CI）。
- 回滚：`git revert`，纯文案/spec，无运行时副作用。

## Open Questions

- 英文正式 tagline 定稿（「open substrate for AI work on any harness」是否作最终英文定名）——可延后，不影响 spec 与任务。
