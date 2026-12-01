# product-portal Specification

## Purpose
The homepage as the company front door: positioning hero, five-line card wall, and the research/services footnote — the surfaces above the per-line catalogs.

## Requirements

### Requirement: Homepage product-line card wall

The homepage SHALL present a card wall with one card per product line, each card
carrying the line's mark, the line's name, a one-line description, and a link to
that line's catalog tab. The wall SHALL render in both locales, and SHALL be
laid out so that the five cards read as a complete set at desktop and mobile
widths — no half-empty trailing row that reads as a broken grid.

#### Scenario: Card wall links each line to its tab

- **WHEN** a visitor clicks a line card on `/` or `/zh/`
- **THEN** they land on the products catalog showing that line's tab

#### Scenario: Card wall carries line marks

- **WHEN** a visitor views the homepage card wall in either locale
- **THEN** each card shows its line's mark and the line's name

#### Scenario: Wall reads as complete

- **WHEN** the five cards render at desktop and at mobile widths
- **THEN** no half-empty trailing row is left and the layout does not appear truncated

### Requirement: Research and services footnote
The homepage SHALL include a company-level research and services footnote in
both locales. Every claim, link, and number in the footnote SHALL be verified
against real artifacts; nothing unverifiable SHALL be published. A research
output (paper, dataset, benchmark) SHALL be listed only when an artifact exists
to point at: by domain and title, with a link when a public link exists, and
without a link when none does. A claimed output for which no artifact can be
located SHALL be omitted from the footnote rather than stated. The small-model
fine-tuning service SHALL be listed, as it is verifiable.

#### Scenario: Footnote lists both papers
- **WHEN** both a data-domain and a legal-domain research output have locatable artifacts
- **THEN** each is listed by domain, with a real link if one is public and without a link if none is

#### Scenario: Unverifiable output omitted
- **WHEN** no artifact can be located for a claimed research output
- **THEN** that claim does not appear in the footnote in either locale

#### Scenario: No fabricated evidence
- **WHEN** the footnote renders
- **THEN** it contains no testimonials, metrics, or references that cannot be verified against actual artifacts

### Requirement: Five-line product taxonomy

The site SHALL treat exactly five product lines as a shared vocabulary:
`base`, `lex`, `wire`, `facet`, `constellation`. The homepage card wall and the
products catalog SHALL use the same line set, the same user-facing labels
(EN / 中文), and the same display order as the five-line contract
(`official-web-product-lines` in the workspace store).

#### Scenario: Lines share one vocabulary

- **WHEN** a line appears on the homepage card wall and in the products catalog tabs
- **THEN** both surfaces use the same line label in the selected locale

#### Scenario: Line set matches the five-line contract

- **WHEN** the homepage card wall renders
- **THEN** it shows exactly the five lines in magnitude order, with no sixth line and none missing

### Requirement: Open-source organization on the homepage

The homepage SHALL surface the open-source organization: a compact section
carrying the GitHub organization address (github.com/FindDataTechnology),
the count of public repositories, and two entries — the repository catalog
(`/repos`) and the organization page on GitHub. The section SHALL follow the
committed visual world (console idiom, mono address readout) and SHALL NOT
require JavaScript.

#### Scenario: Homepage shows the organization

- **WHEN** a visitor views the homepage in either locale
- **THEN** a section presents the GitHub organization address, the public
  repository count, and entries to both the repository catalog and the
  organization page on GitHub

#### Scenario: Works without JavaScript

- **WHEN** a visitor browses the homepage with JavaScript disabled
- **THEN** the open-source section renders and its links work unchanged

### Requirement: Homepage hero carries fleet-platform positioning

首页（`/`、`/zh`）hero SHALL 双语呈现「开源、可移植的应用与能力底座」定位句，语义覆盖「在任意主流 AI harness 与自选机器上，用统一的技能/工具面/记忆/能力域与跨模型订阅路由完成业务目标；底座内核开源、托管与供给按需付费」；集群平台 SHALL 作为底座上的旗舰应用出现，不再作顶层定位。既有五线阶梯叙事与线卡网格 SHALL 保留在 hero 同屏或紧邻区块。首页线卡区副题与 `/products[|/zh]` 目录副题 SHALL 陈述五线按尺度承载（单机富形态／能力纵深／执行底座层／多机铺展），不再称五线为「集群的供给域」。

#### Scenario: 中文首页定位句

- **WHEN** 访客打开 `/zh`
- **THEN** hero 标题与副题表述「开源可移植的应用与能力底座」（harness 无关、状态在自选机器），线卡副题按尺度陈述五线，集群平台作为旗舰应用而非顶层定位

#### Scenario: 英文首页定位句

- **WHEN** 访客打开 `/`
- **THEN** hero 以英文表述同一定位，不出现未翻译的裸中文段落；阶梯叙事仍可见

### Requirement: 线卡与线页供给域框架

五条线的展示一句话（首页线卡与产品目录 tab 共用）SHALL 遵守新框架：谦面一句话呈现「开源执行底座（技能/工具面/可移植记忆/能力域收一层）」；壹座一句话呈现「底座的单机富形态（工作台，组建/管理/迭代/分享）」；萬星一句话呈现「底座的多机服务形态（上线运行、覆盖多台机器）」；识律、柏讯一句话以能力域/领域能力口吻描述。任何一线 SHALL NOT 自称「集群」本体，亦 SHALL NOT 以「集群的供给域」作顶层身份。

#### Scenario: 壹座卡呈现集群动词语义

- **WHEN** 访客看首页或 `/products` 的壹座线卡
- **THEN** 一句话把壹座呈现为底座的单机富形态，并含组建/管理/迭代/分享语意

#### Scenario: 供给域线不自称集群

- **WHEN** 访客看谦面、萬星或能力域任一线卡或线页
- **THEN** 一句话分别以「执行底座 / 多机服务形态 / 能力域」口吻出现，无「本线的集群/fleet」表述，也不以「集群的供给域」作身份

### Requirement: 壹座落地页四动词与萬星分工

`/products/base[|/zh]` 落地页 hero SHALL 呈现底座的单机富形态：四动词（组建/管理/迭代/分享）齐全的一句定位，并出现「萬星把集群放到线上运行（部署驻留、多台机器）」的分工表述。既有双轨（云端/本地）与下载带等板块 SHALL 保留。

#### Scenario: 中文壹座页

- **WHEN** 访客打开 `/zh/products/base`
- **THEN** hero 一句含四动词语意并被表述为底座的单机富形态，出现萬星上线运行分工句；云端/本地双轨板块在场

#### Scenario: 英文壹座页

- **WHEN** 访客打开 `/products/base`
- **THEN** hero 与分工句、双轨板块以英文等价呈现

### Requirement: 诚实口径

本 change 新增或改写的文案 SHALL NOT 出现「接管/替代/取代所有（人类）工作」「全面接管」「replac* all （human ）work」「tak* over all (human )work」类绝对化替代表述；人机分工以「职责变了/主人位」类口径表述。

#### Scenario: 绝对化表述零命中

- **WHEN** 审阅本 change 的全部新增文案
- **THEN** 上述模式无一命中
