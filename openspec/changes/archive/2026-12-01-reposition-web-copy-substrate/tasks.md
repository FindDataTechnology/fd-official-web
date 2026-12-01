# Tasks

## 1. 首页 hero 与阶梯

- [x] 1.1 改写 `src/i18n.ts` 的 `hero.title`/`hero.sub`（EN 与 zh 两段）为「开源可移植的应用与能力底座」定位句，集群平台作旗舰应用；验证：两键在文件中各出现两次（EN+zh），`grep -n "hero.title" src/i18n.ts` 命中两处且均为新口径
- [x] 1.2 改写 `apps.ladder.body`（EN+zh）为按尺度读阶梯，去掉「从执行底座到万星互联」旧中心读法；验证：两段各一处、均含「尺度/容量」语意

## 2. 五线 why / desc

- [x] 2.1 改写 `line.base.why`/`line.base.desc`（EN+zh）为「底座的单机富形态（工作台，四动词）」；验证：两键各两次命中、不再是「execution base every project runs on / 所有项目共享的执行底座」
- [x] 2.2 改写 `line.facet.why`/`line.facet.desc`（EN+zh）为「开源执行底座（技能/工具面/可移植记忆/能力域收一层）」；验证：两键各两次命中、不再以「供给域 · 预设与技能分发」为主张
- [x] 2.3 改写 `line.constellation.why`/`line.constellation.desc`（EN+zh）为「底座的多机服务形态」；验证：两键各两次命中、保留部署驻留/A2A/计费/机群观测事实
- [x] 2.4 调整 `line.wire.why`/`line.lex.why` 的中文前缀「供给域 ·」→「能力域 ·」（识律保持领域口吻）；验证：`grep -c "供给域 ·" src/i18n.ts` 由旧值降到 0（或仅剩历史内容文件）

## 3. 壹座落地页

- [x] 3.1 改写 `line.base.landing.kicker`/`line.base.landing.hero.title`/`line.base.landing.hero.sub`（EN+zh）为「底座的单机富形态」，保留四动词与「萬星上线运行、多台机器」分工句；验证：两段各命中且含萬星分工语意
- [x] 3.2 调整 `line.base.landing.value.opensource.*` 等把「整个平台/execution base」口径改为「底座内核开源、单机富形态」；验证：不出现把壹座称作全公司「the execution base / 所有项目共享的执行底座」

## 4. spec 与校验

- [x] 4.1 写入 `product-portal` delta（三条 MODIFIED），`openspec validate "reposition-web-copy-substrate" --strict` 通过；验证：命令输出 valid
- [x] 4.2 全仓 grep 残留旧词（`execution base`/`supply domain`/`供给域 ·`/`agent cluster platform`/`集群的供给域`），逐处判「本变更已改 / 转后续」，记录去向；验证：清单每条有结论

## 5. 一致性验收

- [x] 5.1 双语成对校验：本次改动的每个 i18n 键在 `src/i18n.ts` 中出现两次（EN+zh）且语义一致；验证：脚本/`grep -c "'<key>'"` 逐键 = 2
- [x] 5.2 公开契约零改动：`PRODUCT_LINES`/`LADDER_CHARS`/`LADDER_NUMERALS` 路由与顺序未变；验证：`git diff src/content.config.ts` 为空

## Workflow follow-up

- 经评审后归档本 change（`openspec archive`）。
- 官网发版走既有 GitOps（不在本 change 内）。
- 不本地 build（项目 8GB 规则），构建验证交 CI。
