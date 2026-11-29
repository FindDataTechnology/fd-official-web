---
date: "2026-11-12"
title: "The Knowledge Compounding Engine: Four Asset Classes on One Auditable Production Line"
summary: "Competition is not about models; it is about compounding knowledge. This note lays out four knowledge-asset classes (ontology / corpus / evaluation yardsticks / fine-tuning data) on one kernel, the evaluation loop and its production numbers, five-role proposal-based governance, the publish-pull contract, and three production surfaces passing the same conformance gate — with two boundaries stated plainly, a seed-state release and a judge that has not been switched."
kind: note
tags: [ontology, knowledge-assets, evaluation]
sources:
  - id: src-1
    label: "The platform charter — four knowledge-asset classes (ontology / corpus / evaluation yardsticks / fine-tuning data) on one kernel; domain packs as template instances, with phasing and the change ledger"
  - id: src-2
    label: The 2026-08-12 V4 self-healing record — 43 Chinese contract types, three judges per criterion, all-pass binary aggregation, 39 types fully passing at the end
  - id: src-3
    label: "Statute-catalog snapshot and structured-ingest record — 32,296 laws (max_id 85,137, imported 2026-09-26, incl. 20 laws and the Nine Civil Minutes addendum); Civil Code 1,208 / Criminal Law 452 / Civil Procedure 306 / Contract Law 428 articles; corpus catalog 468 documents"
  - id: src-4
    label: "2026-11-10/11 production records — five-role fleet verified in production, quality ratios (grounding / evidence / referential consistency / review lag), full-repo regression at 1,895 passing"
  - id: src-5
    label: The ontology kernel contract and conformance-gate registry — four invariants, the gate's verdict semantics, and registration of the open-data / customer-object / legal domain-authoring production surfaces
claims:
  - id: c0001
    section: "In short"
    type: number
    evidence: [src-1, src-4]
  - id: c0002
    section: "Four asset classes, one kernel"
    type: causal
    evidence: [src-1]
  - id: c0003
    section: "The compounding loop: knowledge is honed by evaluation"
    type: number
    evidence: [src-2]
  - id: c0004
    section: "The corpus base: statute-anchored stock"
    type: number
    evidence: [src-3]
  - id: c0005
    section: "Governance: a five-role fleet and proposals"
    type: number
    evidence: [src-4]
  - id: c0006
    section: "Publish and consume: one thin line"
    type: number
    evidence: [src-1]
  - id: c0007
    section: "Three production surfaces, one gate"
    type: number
    evidence: [src-5]
  - id: c0008
    section: "Verification: numbers you can recompute"
    type: number
    evidence: [src-4]
  - id: c0009
    section: "Boundaries: a seed-state release and a judge that was not switched"
    type: promise
    evidence: [src-3, src-4]
  - id: c0010
    section: "Boundaries: a seed-state release and a judge that was not switched"
    type: number
    evidence: [src-4]
---

## In short

The value of knowledge assets such as an ontology and a corpus is not how much is stored, but whether they **can be evaluated, delivered by version, and audited**. The Bench turns those three into a production line:

- Four asset classes — ontology, corpus, evaluation yardsticks, fine-tuning data — share one kernel, one identity scheme and one publication mechanism;
- Evaluation is a production step, not a post-hoc check: the contract-drafting loop honed 39 of 43 contract types to pass every criterion;
- Every write goes through a proposal and a human confirmation; three production surfaces run the same machine gate.

What this means for readers: knowledge assets can carry versions, regressions and audits like software — instead of being a pile of documents and prompts nobody can reconcile.

## Four asset classes, one kernel

Most teams run the ontology, the corpus and the evaluation set as three separate projects with three formats and three flows; they end up unable to cross-check each other. The Bench makes the four classes share one substrate:

| Asset | What it carries | Quality tiers |
| --- | --- | --- |
| Ontology | entity-type vocabularies, entities and metrics, relations and crosswalks | gold / silver / bronze / raw |
| Corpus | documents and chunks, retrieval surface, provenance-bearing stores | same |
| Evaluation yardsticks | gold sets, rubrics, calibration records | same |
| Fine-tuning data | training pairs distilled from evaluation and corpus | gold / silver |

What is shared is the mechanism, not a format: one identity scheme, one event stream, one publication contract. The direct consequence is that **the four classes can reference each other** — a rubric can point at the corpus version it evaluated, and a fine-tuning set can point at the evaluation round that produced it.

Extending to a new domain requires no kernel change: a domain is one template instance (ontology template + corpus template + review rubrics) plus one isolated workspace, with members, content and publication flows fully separated (src-1).

## The compounding loop: knowledge is honed by evaluation

Knowledge assets do not grow by "collecting more documents"; they grow by **evaluation-driven convergence**. The contract evaluation loop (src-2):

1. **Draft** — assemble clauses by legal-topic tags and fill the slots;
2. **Judge** — each rubric criterion is judged independently by three judges, with pass/fail and a reason per criterion;
3. **Aggregate** — a contract counts as passing only when **every criterion passes**; all-pass binary aggregation exists so an average score cannot let strengths hide a gap;
4. **Self-heal** — a failed criterion triggers a targeted fix, applied with **merge-not-replace** so what already passed is preserved, then another round.

Across 43 Chinese contract types (19 typical contracts in the Civil Code plus 24 common innominate ones), the final state was **39 types passing every criterion**; named contracts 18/19 (95%), unnamed 21/24 (88%), with no type needing more than five rounds.

The key engineering decision: the trigger for a fix moved from "all three judges fail" to "a majority (0.67) fails" — otherwise a loop stalls while two judges already see the problem. Guardrails: rate-limit noise can never register as a failure (429/503 retried), and concurrency is pinned to the channel's clean ceiling (src-2).

The yardstick is itself an asset: rubrics are versioned and published with the corpus, so a consumer receives not only the conclusion but **the instrument that produced it**.

## The corpus base: statute-anchored stock

The evaluation loop can only converge because the corpus is anchored. The legal corpus base (src-3):

- **32,296 laws** (catalog snapshot 2026-09-26, max_id 85,137, including an addendum of 20 laws plus the Nine Civil Minutes), with alias curation, article-level citation resolution and corpus audit;
- **43 categories of contract seed clauses**, statute-anchored, with article-level citations resolvable;
- **Structured ingest exercised**: 1,208 articles of the Civil Code, 452 of the Criminal Law, 306 of the Civil Procedure Law, 428 of the Contract Law; corpus catalog at 468 documents;
- Intake uses deterministic splitting, verbatim text and batched transactions; the "concept → statute citation" loop is verified in both directions with zero bad endpoints.

The point of this base is to make "which article does this sentence come from" a computable question rather than a manual lookup. Without that anchor, evaluation can only judge style, not correctness.

## Governance: a five-role fleet and proposals

The write-side risk for knowledge assets is "anyone can change anything and nobody can tell what changed". Governance (src-4) is a five-role split, **all read-only and proposal-based**:

| Role | Duty | Daily cadence |
| --- | --- | --- |
| Ledger scout | profile each dataset: scale, candidate primary keys, suspected foreign keys | 03:10 |
| Modeler | draft entity and relation declarations, citing real columns only | 03:40 |
| Discipline gate | deterministic criteria only; blocked items returned with per-item reasons | 04:10 |
| Proposal clerk | submit through the domain proposal box; wait for human confirmation | — |
| Ledger editor | ledger summary and editing | — |

The gate's criteria are machine-computable: primary-key columns are verified against **freshly fetched column snapshots** (not the declaration), relation targets must belong to the target entity's primary-key set, the same quadruple is unique, 1:n and n:1 never coexist, and both columns of an m:n middle dataset belong to the two endpoint snapshots. Any failure blocks, citing the column name.

Measured in production (src-4): grounding rose from 0.293 to **0.610**, evidence rate 0.9945, referential consistency 1.0, review lag 23.19 hours; the intake pump advanced 88 documents and 5,142 clause units with zero duplicates. Credentials are injected at mint time; roles hold no plaintext.

## Publish and consume: one thin line

Between platform and consumer there is exactly one relationship: the **pull**. Releases are addressed as "domain / version / content digest", where the digest is a hash over canonicalized content with no timestamps — republishing identical content adds no new version. Consumers register with machine credentials, pull a version, land it locally and upgrade on their own schedule (src-1).

The live record from 2026-11-06: legal-domain ontology v1 (content digest 3586552a…) was pulled across namespaces, landed idempotently with queryable projections, and returned its actual cause on failure. The platform is the authority of record for published ontologies, never a consumer; there is no reverse real-time dependency between them.

Wire is the first consumer but not the only one: any holder of machine credentials pulls under the same contract.

## Three production surfaces, one gate

"One kernel" cannot be proven by documents; it is proven by how many surfaces actually run on the same rules. The registry currently lists three production surfaces: the open-data protocol (semantic-key addressed authoring surface), the customer-object surface (id-addressed machine surface), and the legal domain-authoring surface. Each runs the full conformance gate, and all three exit zero (src-5).

Three verdict semantics are worth calling out: every violation prints one line and names its own fix, so a build log never shows a bare "failed"; a declared skip must be named and **a skip never counts as a pass**, while declaring nothing means being fully checked; and an unregistered implementation is invisible to the gate — which is why registration is mandatory, not optional (src-5).

## Verification: numbers you can recompute

| Verification | Result | Basis |
| --- | --- | --- |
| Contract-evaluation final state | 39/43 types fully passing | 2026-08-12, single run |
| Structured statute ingest | Civil Code 1,208 / Criminal Law 452 / Civil Procedure 306 / Contract Law 428 articles | 2026-11-10, catalog 468 documents |
| Fleet quality ratios | grounding 0.610 · evidence 0.9945 · referential 1.0 | production, 2026-11-11 |
| Full-repo regression | 1,895 passing, spec set 79 with zero failures | full run after the latest archived change |
| Conformance gate | all three production surfaces exit 0 | registry and gate output |

Discipline about figures: every number above carries a date and a source; the platform also exposes an anonymous overview endpoint so external readers can read the current publication state themselves — when it cannot fetch numbers it reports the cause, never a placeholder.

## Boundaries: a seed-state release and a judge that was not switched

Three boundaries, stated plainly so the numbers above are read correctly (src-3, src-4):

| Boundary | What it is | How to read the numbers |
| --- | --- | --- |
| Seed-state release | The legal-domain ontology is currently a v1 seed. The chain is live and the mechanism is verifiable, but "how large a published ontology is" is not a claim this note can support. | What it can support is the mechanism and the corpus stock, not a published scale. |
| Judge not switched | The judge-selection round's full comparison did not complete and no candidate passed the calibration gate; the gap was adjudged link-level rather than prompt-level. | The production judge stays as it was; scores are not comparable across judge versions. |
| Internal yardstick | A blind-annotation pilot measured 36.5% human-judge agreement; the judge is systematically stricter than blind human review. | 39/43 is a consistency measure, not human-verified accuracy; samples are template-filled drafts and single-round scores are never conclusions. |

Until those are resolved, this note's boundary is: **the mechanism is verifiable while scale is still growing; the pipeline is auditable while effectiveness still awaits human review.**
