# fd-official-web — 寻数科技（FindData）官网

**简体中文** | [English](README.md)

本仓库是 **[www.finddatatech.cloud](https://www.finddatatech.cloud/)** 的源码——寻数科技（FindData Technology）的中英双语官网。站点展示寻数科技 → 千面 FACET → 潮汐 Tide 的产品体系：壹座 Base、千面 FACET、万星 Constellation，以及跑在千面 FACET 之上的核心 Coding 旗舰 潮汐 Tide（Multi-Harness × BDD Coding 方案，不是 FACET 的全部）；同时呈现按业务问题组织的 AI-native 领域解决方案与星研（学院 / 内参 / 研究）内容。

> 本仓库是官网本身，不是它所展示的产品。开源项目（例如 `fd-open-data-mcp`、`fd-open-data-protocol`）各自在自己的仓库维护，见 [FindDataTechnology](https://github.com/FindDataTechnology)。

## 定位：为什么有这个仓库

- **整个产品体系的统一门面。** 首页介绍三层平台支柱（壹座 Base、千面 FACET、万星 Constellation）、潮汐 Tide 核心 Coding 旗舰与领域解决方案；`/domains` 按业务问题而不是按内部产品线组织领域方案。
- **内容与代码同仓。** 产品条目、文档、路线图三阶段（蝉蜕 → 卧龙 → 九天）、双语发布说明、星研内容与项目动态，都是 `src/content/` 下的 Markdown 内容集合或从 CMS 拉取的内容；每次修改都能在 Pull Request 里被审阅。
- **数字来自构建期，不手写。** 站点上的数字（指标概念数、开源仓数、看板取数、方案总量等）来自构建期导出或 `src/data/` 下的随仓快照；`content:check`、`data-modules:check` 等门禁会在数字与页面失真时让构建失败。
- **天然双语。** `astro:i18n` 以 `en` 为默认语言挂在 `/`，中文在 `/zh/…`；成对的内容集合在加载期做双语成对校验（`src/lib/xingyan.ts`、`src/lib/releases.ts`）。
- **静态优先，编辑内容 CMS 直出。** 除 CMS 驱动的路由（`/updates`、`/research/*`）外全部预渲染；CMS 路由通过 Node 适配器按需渲染——在 Strapi 发布后刷新即可见、无需整站重建，CMS 不可用时回退到构建期快照而不是空白页。
- **面向机器可读设计。** 内参 / 学院 / 研究 / 发布的 JSON feed、RSS、`sitemap.xml` 与 `llms.txt` 和页面渲染自同一批内容集合，`discoverable:check` 会核对声明里的每个站内地址都真实存在于构建产物中。

## 内容架构与站点能力

**技术栈**

- [Astro](https://astro.build) 7（`astro ^7.2.0`）+ `@astrojs/node`（`standalone` 模式）——大多数路由静态输出，`prerender = false` 的路由按需由 Node 渲染
- Node.js **>= 22.12.0**（`package.json` 的 `engines`），ESM（`"type": "module"`）
- `marked` 渲染 Markdown；`echarts` 只在构建期把看板面板预渲染成静态 SVG（浏览器不加载图表运行时）
- 国际化：`en`（默认，`/`）与 `zh`（`/zh/…`）；界面文案统一在 [`src/i18n.ts`](src/i18n.ts)

**构建流水线**（[`package.json`](package.json) 的 `npm run build`）

```text
strapi:fetch         从 Strapi CMS 拉取星研内容集合（未设置 STRAPI_URL 时跳过）
content:check        内容门禁（见「验证与门禁」）
repos:fetch          GitHub API → src/data/repos.json + src/content/repos/*.md
indicators:fetch     MCP 指标目录 → src/data/indicators.json
showcase:fetch       看板数据 → src/data/showcase.json + 预渲染 SVG 面板
calibers:fetch       指标口径聚合 → src/data/calibers.json
constellation:fetch  万星运行数据 → src/data/constellation-status.json
data-modules:build   精选数据板块映射 → src/data/data-modules.json
solution:numbers     派生方案页引用的全部数字 → src/data/solution-numbers.json
astro build          预渲染 + 按需路由 → dist/
discoverable:check   核对 robots / llms.txt / sitemap / JSON feed 都存在于产物
```

每个抓取脚本都做诚实降级：网络错误、缺少 token 或结果为空时只告警并保留随仓快照，不会打断构建。例外是 `strapi:fetch`——设置了 `STRAPI_URL` 时它 fail-closed，宁可构建失败也不静默使用过期的 CMS 快照。

```mermaid
flowchart LR
  A["src/content<br/>Markdown 内容集合"] --> B["npm run build"]
  C["src/data<br/>随仓快照"] --> B
  B --> D["astro build"]
  D --> E["dist/client<br/>预渲染 HTML + feed"]
  D --> F["dist/server<br/>按需渲染的 Node 应用"]
  G["Strapi CMS"] -->|实时读取| F
  F -->|CMS 不可用| A
```

**内容集合**（[`src/content.config.ts`](src/content.config.ts)）

| 集合 | 路径 | 产出 |
|---|---|---|
| `apps` | `src/content/apps/{en,zh}/*.md` | 产品线档案条目（frontmatter：`line`、`order`、`kind`、`availability`） |
| `docs` | `src/content/docs/{en,zh}/*.md` | `/docs`——快速开始、协议概览、接入数据源 |
| `roadmap` | `src/content/roadmap/*.md` | `/roadmap`——双语三阶段路线图 |
| `flagship` | `src/content/flagship/{en,zh}.md` | `/fd-open-data-mcp` 旗舰页 |
| `releases` | `src/content/releases/{en,zh}/*.md` | `/releases` 与 `/releases.json`（写作规范：[`docs/release-notes-authoring.md`](docs/release-notes-authoring.md)） |
| `briefings` · `academy` · `research` | `src/content/{briefings,academy,research}/{en,zh}/*.md` | 星研 `/research` 三栏 + `/briefings.json`、`/academy.json`、`/research.json`、`/research/feed.xml` |
| `updates` | `src/content/updates/*.md` | `/updates`——单条目双语字段的项目动态 |
| `repos` | `src/content/repos/*.md`（gitignored） | `/repos/{name}` 页面，由 `repos:fetch` 每次构建重新生成 |

**要改什么，去哪里改**

- 界面文案 → `src/i18n.ts`
- 静态页面 → `src/pages/`（英文）与 `src/pages/zh/`（中文）
- 路由重定向 → `astro.config.mjs`
- 内容条目 → `src/content/`
- 设计 token 与视觉规范 → [`DESIGN.md`](DESIGN.md) 与 `public/global.css`
- 构建期数据 → `src/data/*.json`（由 `scripts/` 重新生成，不要手改数字）

**目录结构**

```text
src/
  i18n.ts                 界面文案（en / zh）
  content.config.ts       内容集合 + zod 校验
  content/                apps · docs · roadmap · flagship · releases · briefings · academy · research · updates
  data/                   构建期快照（indicators、repos、domains、showcase、solution-catalog 等）
  lib/                    cms-live.ts · xingyan.ts · releases.ts · twins.ts · cacheBust.ts 等
  components/             Layout、DomainGrid、XingyanResearch、IndicatorsExplorer、ShowcaseBoard 等
  pages/                  路由——英文在根路径、中文在 zh/ 下；JSON feed + sitemap + RSS
scripts/                  构建期抓取脚本与确定性门禁
server/demo-proxy.mjs     同源 /demo-api 代理——在服务端注入 MCP bearer token
public/                   静态资源：llms.txt、robots.txt、global.css、领域封面、方案报告
deploy/                   nginx 参考配置 + 容器内 nginx 配置
docs/ · notes/ · collateral/   运维手册、工作笔记、方案包源文件
OPS.md                    运维真值文档：服务器布局、部署、token
```

## 站点面

| 路由（EN / zh） | 是什么 | 数据来源 |
|---|---|---|
| `/` | 首页：产品支柱、星研入口、路线图条 | `src/data/indicators.json`、`src/data/repos.json` |
| `/domains` | 领域解决方案，按业务问题分组 | `src/data/domains.json` |
| `/research` | 星研——学院 / 内参 / 研究 | CMS 实时，不可用时回退构建期快照 |
| `/updates` | 项目动态 | CMS 实时，不可用时回退构建期快照 |
| `/releases` | 双语发布说明 | `src/content/releases` |
| `/roadmap` | 三阶段路线图 | `src/content/roadmap` |
| `/docs` | 快速开始、协议概览、接入数据源 | `src/content/docs` |
| `/data` | 数据板块 + 口径带 | `src/data/data-modules.json` |
| `/indicators` | 从 MCP 导出的指标目录 | `src/data/indicators.json` |
| `/showcase` | 看板橱窗（面板为静态 SVG） | `src/data/showcase.json` + `showcase-details/` |
| `/repos`、`/repos/{name}` | 开源仓库网格与各仓 README 页 | `src/data/repos.json` + `src/content/repos/` |
| `/solution` | 解决方案总览 | `src/data/solution-catalog.json` |
| `/products` | 历史五线产品档案，保留兼容旧链接（`/apps` 重定向到这里） | `src/content/apps` |

`/demo` 已退役——301 重定向到 `/domains/`。机读入口：`/briefings.json`、`/academy.json`、`/research.json`、`/research/feed.xml`、`/releases.json`、`/solution-catalog.json`、`/sitemap.xml` 与 `llms.txt`（见 [`public/llms.txt`](public/llms.txt)）。

## 快速开始

前置条件：**Node.js >= 22.12.0** 与 npm。

```bash
npm ci               # 或 npm install
npm run dev          # Astro 开发服务器，http://localhost:4321
npm run build        # 完整抓取链 + astro build + discoverable:check → dist/
npm run preview      # 本地预览生产构建
```

本地运行不需要任何凭据：未设置 `STRAPI_URL` 时跳过 CMS 拉取，直接使用 `src/content/` 与 `src/data/` 下的随仓快照。可选的构建期环境变量（见 [`.env.example`](.env.example) 与 `scripts/` 各脚本头注释）：

| 变量 | 使用脚本 | 作用 |
|---|---|---|
| `GITHUB_TOKEN` | `repos:fetch` | 解除 GitHub API 匿名限额（60 次/小时） |
| `STRAPI_URL`、`STRAPI_READ_TOKEN` | `strapi:fetch` | 从 Strapi 拉取星研实时内容；不设置则保留随仓快照 |
| `FD_INDICATORS_MCP_TOKEN`、`FD_INDICATORS_MCP_URL` | `indicators:fetch` | 实时导出 MCP 指标目录 |
| `FD_CALIBERS_MCP_TOKEN`、`FD_CALIBERS_MCP_URL` | `calibers:fetch` | 指标口径聚合 |
| `FD_SHOWCASE_API_BASE` | `showcase:fetch` | 看板数据源（默认 `https://wire.finddatatech.cloud`） |
| `WANXING_STATUS_URL` | `constellation:fetch` | 万星状态数据端点 |

## 验证与门禁

所有门禁都是确定性的只读检查；提 PR 前请先跑：

| 命令 | 检查内容 |
|---|---|
| `npm run content:check` | 内容完整性（退役标识、面向普通读者的用语规则）· 五线文案唯一正本（`src/data/line-blurbs.json`）· 方案包与方案报告页对账（`collateral/solution/solution.md` ↔ `public/solution/report/index.html`）· 方案目录与领域 / 业务族数据一致 · 方案详情页八段模板 · 领域渲染单测（`node --test scripts/test-domains-render.mjs`） |
| `npm run data-modules:check` | 精选数据板块映射相对指标快照的覆盖率 |
| `npm run discoverable:check` | 构建后核对 robots / `llms.txt` / sitemap / JSON feed 都存在于构建产物 |
| `node scripts/tide-readme-verify.mjs --files README.md,README.zh-CN.md --repo-name fd-official-web` | 本 README 对：章节齐全、顶部互链、相对链接存在、无退役旧名 / 未完成标记 / 本机路径 |

`npm run build` 已经包含 `content:check`，并以 `discoverable:check` 收尾。push 到 `main`（或手动 dispatch）会触发 [`.github/workflows/image.yml`](.github/workflows/image.yml)，通过共享的 `FindDataTechnology/fd-ci` 工作流构建 `official-web` 镜像。

## 部署

- **容器镜像** — [`Dockerfile`](Dockerfile) 是多阶段构建：Node 22 构建站点，再由 `nginx:1.29-alpine` 以 [`deploy/docker/nginx-site.conf`](deploy/docker/nginx-site.conf) 托管产物。构建密钥（`fd_github_token`、`fd_indicators_token`、`fd_strapi_token`）以 BuildKit secret 挂载，不会进镜像层；缺少某个 secret 时回退到随仓快照。
- **静态发布线（`OPS.md` 中的在役路径）** — [`scripts/build-deploy.sh`](scripts/build-deploy.sh) 在 `node:22-alpine` 内构建，把 `dist/client/` rsync 到边缘节点（默认 `/opt/fd/web/dist`），旧目录留作 `dist.prev` 回滚，保留旧的哈希 `_astro/*` 资源以兼容缓存中的 HTML，并重启 `fd-web-ssr` 容器：它在 `127.0.0.1:8899` 上用 `dist/server/entry.mjs` 承载按需渲染的路由。构建前会自检必需环境变量：`GITHUB_TOKEN`、`FD_WEB_DEPLOY_PASS`、`STRAPI_URL`、`STRAPI_READ_TOKEN`；`FD_INDICATORS_MCP_TOKEN` 与 `FD_CALIBERS_MCP_TOKEN` 为可选。
- **已废弃** — `deploy.sh`（SSH + rsync 到旧机器）自 2026-08-29 起废弃，仅作应急兜底保留。
- **运维真值** — [`OPS.md`](OPS.md) 记录了服务器布局、nginx 路由、k3s 工作负载、token 轮换与带日期的历史记录。nginx 参考配置在 [`deploy/nginx/`](deploy/nginx/www.finddatatech.cloud)。

## 相关链接

- **线上站点**：<https://www.finddatatech.cloud/>（中文：<https://www.finddatatech.cloud/zh/>）
- **GitHub 组织**：<https://github.com/FindDataTechnology>
- **潮汐 Tide 旗舰仓**：<https://github.com/FindDataTechnology/facet-tide>
- **潮汐 Tide 独立页**：<https://www.finddatatech.cloud/zh/products/tide/>（English: <https://www.finddatatech.cloud/products/tide/>）
- **机读入口**：[`public/llms.txt`](public/llms.txt)
- **仓内指南**：[`CONTEXT.md`](CONTEXT.md)（领域术语）· [`DESIGN.md`](DESIGN.md)（设计 token）· [`AGENTS.md`](AGENTS.md)（开发说明）· [`docs/release-notes-authoring.md`](docs/release-notes-authoring.md)
- **许可证**：[MIT](LICENSE)