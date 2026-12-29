# fd-official-web — FindData Technology official website

**English** | [简体中文](README.zh-CN.md)

This repository is the source of **[www.finddatatech.cloud](https://www.finddatatech.cloud/)** — the official bilingual (EN / 简体中文) website of FindData Technology (寻数科技). It presents the FindData → FACET → Tide product system — 壹座 Base, 千面 FACET, 万星 Constellation, and 潮汐 Tide (the Multi-Harness × BDD Coding flagship on FACET) — together with AI-native domain solutions and the 星研 (Xingyan) research line: 学院 (academy), 内参 (briefings) and 研究 (research).

> This repo is the website, not the products it presents. The open-source projects themselves (for example `fd-open-data-mcp` and `fd-open-data-protocol`) live in their own repositories under [FindDataTechnology](https://github.com/FindDataTechnology).

## Why this repository exists

- **One public face for the whole product system.** The homepage introduces the three platform pillars (Base, FACET, Constellation), the Tide Coding flagship and domain solutions; `/domains` organizes solutions by business problem instead of by internal product line.
- **Content lives with the code.** Product entries, docs, roadmap phases (蝉蜕 → 卧龙 → 九天), bilingual release notes, research entries and project updates are Markdown content collections in `src/content/` or pulled from the CMS. Every edit is reviewable in a pull request.
- **Figures are build-sourced, never hand-written.** Numbers on the site (indicator concepts, repos, dashboard captures, solution totals) come from build-time exports or committed snapshots under `src/data/`; gates such as `content:check` and `data-modules:check` fail when copies drift apart.
- **Bilingual by construction.** `astro:i18n` with `en` as the default locale at `/` and `zh` under `/zh/…`; paired content collections are checked for locale twins at load time (`src/lib/xingyan.ts`, `src/lib/releases.ts`).
- **Static-first with CMS-live editorial pages.** Pages are prerendered except the CMS-driven routes (`/updates`, `/research/*`), which render on demand through the Node adapter: publishing in Strapi is live on refresh without a full rebuild, and a CMS outage falls back to the build snapshot instead of a blank page.
- **Machine-readable by design.** JSON feeds for briefings, academy, research and releases, an RSS feed, `sitemap.xml` and `llms.txt` are generated from the same collections the pages render from, and `discoverable:check` verifies every declared URL exists in the build output.

## Architecture and content model

**Stack**

- [Astro](https://astro.build) 7 (`astro ^7.2.0`) with `@astrojs/node` in `standalone` mode — static output for most routes, on-demand Node rendering for `prerender = false` routes
- Node.js **>= 22.12.0** (`engines` in `package.json`), ESM (`"type": "module"`)
- `marked` for Markdown rendering; `echarts` used at build time to pre-render dashboard panels as static SVG (no chart runtime ships to the browser)
- i18n: `en` (default, `/`) and `zh` (`/zh/…`); UI strings in [`src/i18n.ts`](src/i18n.ts)

**Build pipeline** (`npm run build` in [`package.json`](package.json))

```text
strapi:fetch         pull 星研 editorial collections from the Strapi CMS (skipped when STRAPI_URL is unset)
content:check        content gates (see "Verification and gates")
repos:fetch          GitHub API → src/data/repos.json + src/content/repos/*.md
indicators:fetch     MCP indicator catalog → src/data/indicators.json
showcase:fetch       dashboards → src/data/showcase.json + pre-rendered SVG panels
calibers:fetch       indicator caliber aggregates → src/data/calibers.json
constellation:fetch  Constellation status figures → src/data/constellation-status.json
data-modules:build   curated data-module mapping → src/data/data-modules.json
solution:numbers     derive every number the solution pages quote → src/data/solution-numbers.json
astro build          prerender + on-demand routes → dist/
discoverable:check   robots / llms.txt / sitemap / JSON feeds must exist in the output
```

Each fetch degrades honestly: on network error, missing token or empty result the script logs and keeps the committed snapshot instead of breaking the build. The exception is `strapi:fetch` — with `STRAPI_URL` set it fails closed rather than shipping a stale CMS snapshot.

```mermaid
flowchart LR
  A["src/content<br/>Markdown collections"] --> B["npm run build"]
  C["src/data<br/>committed snapshots"] --> B
  B --> D["astro build"]
  D --> E["dist/client<br/>prerendered HTML + feeds"]
  D --> F["dist/server<br/>on-demand Node app"]
  G["Strapi CMS"] -->|live read| F
  F -->|CMS outage| A
```

**Content collections** ([`src/content.config.ts`](src/content.config.ts))

| Collection | Path | Feeds |
|---|---|---|
| `apps` | `src/content/apps/{en,zh}/*.md` | product-line archive entries (`line`, `order`, `kind`, `availability`) |
| `docs` | `src/content/docs/{en,zh}/*.md` | `/docs` — quickstart, protocol overview, add-a-datasource |
| `roadmap` | `src/content/roadmap/*.md` | `/roadmap` — bilingual codename phases |
| `flagship` | `src/content/flagship/{en,zh}.md` | `/fd-open-data-mcp` flagship page |
| `releases` | `src/content/releases/{en,zh}/*.md` | `/releases` + `/releases.json` (runbook: [`docs/release-notes-authoring.md`](docs/release-notes-authoring.md)) |
| `briefings` · `academy` · `research` | `src/content/{briefings,academy,research}/{en,zh}/*.md` | 星研 `/research` three columns + `/briefings.json`, `/academy.json`, `/research.json`, `/research/feed.xml` |
| `updates` | `src/content/updates/*.md` | `/updates` — field-paired bilingual project updates |
| `repos` | `src/content/repos/*.md` (gitignored) | `/repos/{name}` pages regenerated by `repos:fetch` |

**Where to change what**

- Interface copy → `src/i18n.ts`
- Static pages → `src/pages/` (English) and `src/pages/zh/` (Chinese)
- Route redirects → `astro.config.mjs`
- Content entries → `src/content/`
- Design tokens & visual language → [`DESIGN.md`](DESIGN.md) and `public/global.css`
- Build-time data → `src/data/*.json` (regenerated by `scripts/`, do not hand-edit numbers)

**Directory layout**

```text
src/
  i18n.ts                 UI strings (en / zh)
  content.config.ts       collections + zod schemas
  content/                apps · docs · roadmap · flagship · releases · briefings · academy · research · updates
  data/                   build-time snapshots (indicators, repos, domains, showcase, solution catalog …)
  lib/                    cms-live.ts · xingyan.ts · releases.ts · twins.ts · cacheBust.ts …
  components/             Layout, DomainGrid, XingyanResearch, IndicatorsExplorer, ShowcaseBoard, …
  pages/                  routes — English at root, Chinese under zh/; JSON feeds + sitemap + RSS
scripts/                  build-time fetchers and deterministic gates
server/demo-proxy.mjs     same-origin /demo-api proxy — injects the MCP bearer token server-side
public/                   static assets: llms.txt, robots.txt, global.css, domain covers, solution report
deploy/                   nginx reference configs + the container nginx site config
docs/ · notes/ · collateral/   runbooks, working notes, solution package source
OPS.md                    operations source of truth: server layout, deploy, tokens
```

## Site surfaces

| Route (EN / zh) | What it is | Data source |
|---|---|---|
| `/` | Home: product pillars, 星研 link, roadmap strip | `src/data/indicators.json`, `src/data/repos.json` |
| `/domains` | Domain solutions, grouped by business problem | `src/data/domains.json` |
| `/research` | 星研 — Academy / Briefings / Research | CMS-live, build snapshot fallback |
| `/updates` | Project updates | CMS-live, build snapshot fallback |
| `/releases` | Bilingual release notes | `src/content/releases` |
| `/roadmap` | Three codename phases | `src/content/roadmap` |
| `/docs` | Quickstart, protocol overview, add-a-datasource | `src/content/docs` |
| `/data` | Curated data modules + caliber band | `src/data/data-modules.json` |
| `/indicators` | Indicator catalog exported from the MCP | `src/data/indicators.json` |
| `/showcase` | Dashboard showcase (panels as static SVG) | `src/data/showcase.json` + `showcase-details/` |
| `/repos`, `/repos/{name}` | Open-source repo grid and README pages | `src/data/repos.json` + `src/content/repos/` |
| `/solution` | Solution portfolio overview | `src/data/solution-catalog.json` |
| `/products` | Legacy five-line product archive kept for old links (`/apps` redirects here) | `src/content/apps` |

`/demo` is retired — it 301-redirects to `/domains/`. Machine-readable entry points: `/briefings.json`, `/academy.json`, `/research.json`, `/research/feed.xml`, `/releases.json`, `/solution-catalog.json`, `/sitemap.xml` and `llms.txt` (see [`public/llms.txt`](public/llms.txt)).

## Quick start

Requirements: **Node.js >= 22.12.0** and npm.

```bash
npm ci               # or: npm install
npm run dev          # Astro dev server at http://localhost:4321
npm run build        # full fetch chain + astro build + discoverable:check → dist/
npm run preview      # serve the production build locally
```

No credentials are required to run locally: without `STRAPI_URL` the CMS pull is skipped, and the committed snapshots under `src/content/` and `src/data/` are used as-is. Optional build-time env vars (see [`.env.example`](.env.example) and the header comments in `scripts/`):

| Variable | Used by | Effect |
|---|---|---|
| `GITHUB_TOKEN` | `repos:fetch` | lifts the anonymous GitHub API rate limit (60 req/h) |
| `STRAPI_URL`, `STRAPI_READ_TOKEN` | `strapi:fetch` | pulls live 星研 content from Strapi; unset = keep the committed snapshot |
| `FD_INDICATORS_MCP_TOKEN`, `FD_INDICATORS_MCP_URL` | `indicators:fetch` | live MCP indicator catalog export |
| `FD_CALIBERS_MCP_TOKEN`, `FD_CALIBERS_MCP_URL` | `calibers:fetch` | indicator caliber aggregates |
| `FD_SHOWCASE_API_BASE` | `showcase:fetch` | dashboard source (default `https://wire.finddatatech.cloud`) |
| `WANXING_STATUS_URL` | `constellation:fetch` | Constellation status figures endpoint |

## Verification and gates

All gates are deterministic and read-only; run them before opening a PR.

| Command | Checks |
|---|---|
| `npm run content:check` | content integrity (retired identifiers, reader-facing language rules) · canonical blurbs (`src/data/line-blurbs.json`) · solution package parity (`collateral/solution/solution.md` ↔ `public/solution/report/index.html`) · solution catalog against domains/families · eight-section template on solution detail pages · domain render tests (`node --test scripts/test-domains-render.mjs`) |
| `npm run data-modules:check` | coverage of the curated data-module mapping against the indicator snapshot |
| `npm run discoverable:check` | after a build: robots / `llms.txt` / sitemap / JSON feeds all exist in the build output |
| `node scripts/tide-readme-verify.mjs --files README.md,README.zh-CN.md --repo-name fd-official-web` | this README pair: required sections, top cross-links, relative links exist, no retired names / placeholders / local paths |

`npm run build` already runs `content:check` and ends with `discoverable:check`. Pushing to `main` (or dispatching it manually) runs [`.github/workflows/image.yml`](.github/workflows/image.yml), which builds the `official-web` image through the shared `FindDataTechnology/fd-ci` workflow.

## Deployment

- **Container image** — [`Dockerfile`](Dockerfile) is a multi-stage build: Node 22 builds the site, then `nginx:1.29-alpine` serves the output with [`deploy/docker/nginx-site.conf`](deploy/docker/nginx-site.conf). Build secrets (`fd_github_token`, `fd_indicators_token`, `fd_strapi_token`) are mounted as BuildKit secrets, never baked into a layer; a missing secret falls back to the committed snapshot.
- **Static path (active line in `OPS.md`)** — [`scripts/build-deploy.sh`](scripts/build-deploy.sh) builds inside `node:22-alpine`, rsyncs `dist/client/` to the edge box (default `/opt/fd/web/dist`), keeps the previous tree as `dist.prev` for rollback, preserves old hashed `_astro/*` assets for cached HTML, and restarts the `fd-web-ssr` container that serves the on-demand routes from `dist/server/entry.mjs` on `127.0.0.1:8899`. Required env keys are asserted before building: `GITHUB_TOKEN`, `FD_WEB_DEPLOY_PASS`, `STRAPI_URL`, `STRAPI_READ_TOKEN`; `FD_INDICATORS_MCP_TOKEN` and `FD_CALIBERS_MCP_TOKEN` are optional.
- **Deprecated** — `deploy.sh` (SSH + rsync to the old box) has been deprecated since 2026-08-29 and is kept only as an emergency fallback.
- **Ops source of truth** — [`OPS.md`](OPS.md) documents the server layout, nginx routes, k3s workloads, token rotation and dated history. Reference nginx configs live in [`deploy/nginx/`](deploy/nginx/www.finddatatech.cloud).

## Related links

- **Live site**: <https://www.finddatatech.cloud/> (中文: <https://www.finddatatech.cloud/zh/>)
- **GitHub org**: <https://github.com/FindDataTechnology>
- **潮汐 Tide flagship repo**: <https://github.com/FindDataTechnology/facet-tide>
- **潮汐 Tide landing page**: <https://www.finddatatech.cloud/products/tide/> (中文: <https://www.finddatatech.cloud/zh/products/tide/>)
- **Machine-readable entry**: [`public/llms.txt`](public/llms.txt)
- **Repo guides**: [`CONTEXT.md`](CONTEXT.md) (domain glossary) · [`DESIGN.md`](DESIGN.md) (design tokens) · [`AGENTS.md`](AGENTS.md) (development notes) · [`docs/release-notes-authoring.md`](docs/release-notes-authoring.md)
- **License**: [MIT](LICENSE)