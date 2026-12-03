---
name: "知库 知识库"
tagline: "自己安装的知识库：Markdown 为真源，可重建的 SQLite 索引，全文检索、链接图谱，以及给 Agent 的只读 MCP 面。"
kind: "独立知识库核心（壹座线）"
demoUrl: "https://knowledge.finddatatech.cloud/zh-CN/"
line: base
order: 20
---

知库（Zhiku）是一个为「装进你自己的系统」而生的知识库，而不是租用的服务。概念以磁盘上的 Markdown 文件存在；SQLite 里只有一份随时可从这些文件重建的索引。没有中心服务可依赖——把它指向一个目录，它就在上面提供检索、链接图谱、信任分层与生命周期策略。

## Markdown 是真源

每个概念是一个带 YAML frontmatter 的 `.md` 文件，语料因此可 diff、可在 Git 里评审。删掉索引再跑 `knowledge rebuild`：什么都不会丢，因为真源一直是 Markdown。

## 两个存储端口，同一颗内核

内核通过注入的存储端口取数，随包提供两个实现：`better-sqlite3` 求快，Node 内置的 `node:sqlite` 求零原生依赖安装。有测试证明两者产出的列举、反链与词法命中完全一致。

## 两个面

REST 面在身份门后负责读写。MCP 面只读，Agent 可检索与读页，却没有改写的能力。两个面共用同一颗内核。

## 信任与生命周期

概念带信任档——未审核、机器确认、人工审核——Agent 改写人工审核过的页面会自动降回机器确认。生命周期状态（草稿、稳定、废弃）加上 `superseded_by` 替代链，让旧页面仍可找到而不是被删除。

## 试试

```
npm i -g @finddatatechnology/fd-knowledge && knowledge serve --port 3000
```

[打开站点](https://knowledge.finddatatech.cloud/zh-CN/) · [源码](https://github.com/FindDataTechnology/fd-knowledge)
