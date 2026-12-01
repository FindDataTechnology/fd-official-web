---
name: "谦面能力市场"
tagline: "AI 编辑器的能力包与工具分发市场——浏览、订阅、发布能力包，MCP 服务目录，一行 CLI 装进 Claude Code / Cursor。"
kind: "Agent 供给市场"
demoUrl: "https://facet.finddatatech.cloud"
line: facet
order: 5
---

谦面能力市场是开源谦面执行底座的发布与售卖面——把底座承载的技能、能力包与 MCP 服务，跨 AI harness 分发出去。把一套工作流沉淀成可复用的「能力包」：技能与工具被打包上架、被订阅使用，一行命令装进你常用的 AI 编辑器；另有一份 MCP 服务目录，让编辑器与智能体一次配置即可调用外部工具。匿名即可浏览，登录后可发布与订阅。

## 能力包：浏览、订阅、发布

每个能力包有完整详情、版本与标签；订阅即持续关注它的更新，发布是创作者交付新版本的入口。市场与壹座（Platform）内嵌的 Store 是同一个市场、同一套身份——在谦面市场的订阅，在壹座的 Store 里同样在册。

## MCP 服务目录

除技能包之外，市场还汇集 MCP 服务：外部数据与工具的标准化接入点。浏览、查看说明、拿到接入地址——编辑器和智能体在一次配置之后便具备调用能力。

## 一行装进编辑器

```
npx @finddatatechnology/facet install <包 id> --target claude-code|cursor
```

安装是版本快照：装进项目的内容有确定版本。CLI 已发布在 npm（`@finddatatechnology/facet`），支持 Claude Code 与 Cursor 两类目标。

## 在线体验

[打开谦面市场](https://facet.finddatatech.cloud)。

## 素材广场

市场里的能力以「素材」的全景呈现：智能体（功能集）、技能、MCP 服务（含每个服务的全部公开工具）三类一屏可见，为不同语言背景的人与 AI 提供机器可读目录（llms.txt / catalog.json / 每素材自足页）。

[打开壹座·智能体素材广场](https://facet.finddatatech.cloud)。