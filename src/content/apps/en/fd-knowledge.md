---
name: "Zhiku Knowledge Base"
tagline: "A knowledge base you install yourself: Markdown as the source of truth, a rebuildable SQLite index, full-text search, a link graph, and a read-only MCP face for agents."
kind: "Standalone knowledge core (Base line)"
demoUrl: "https://knowledge.finddatatech.cloud"
line: base
order: 20
---

Zhiku (知库) is a knowledge base built to be embedded, not rented. Concepts live as Markdown files on disk; SQLite holds only an index that can be rebuilt from those files at any time. There is no central service to depend on — point it at a directory and it serves search, a link graph, trust tiers and a lifecycle policy on top.

## Markdown is the source

Every concept is a `.md` file with YAML frontmatter, so the corpus is diffable and reviewable in Git. Delete the index and run `knowledge rebuild`: nothing is lost, because the Markdown was always the truth.

## Two storage ports, one core

The core talks to an injected storage port, and two implementations ship: `better-sqlite3` for speed and Node's built-in `node:sqlite` for a zero-native-dependency install. A test proves the two produce identical listings, backlinks and lexical hits.

## Two faces

A REST face handles reads and writes behind an identity gate. An MCP face is read-only, so an agent can search and read pages without the ability to rewrite them. Both ride the same core.

## Trust and lifecycle

Concepts carry a trust tier — unverified, machine-confirmed, human-reviewed — and an agent rewrite automatically drops a human-reviewed page back to machine-confirmed. Lifecycle states (draft, stable, deprecated) plus a `superseded_by` chain keep old pages findable rather than deleted.

## Try it

```
npm i -g @finddatatechnology/fd-knowledge && knowledge serve --port 3000
```

[Open the site](https://knowledge.finddatatech.cloud) · [Source](https://github.com/FindDataTechnology/fd-knowledge)
