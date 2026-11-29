---
date: "2026-11-12"
title: "One Kernel, Three Production Surfaces: Machine-Enforced Discipline in the Ontology Publication Chain"
summary: "The ontology publication chain turns domain knowledge into version-published, auditable assets. This note lays out the shared kernel's four invariants, the conformance gate's verdict rules, the two payload shapes, and the verification that three production surfaces pass the same gate — with two boundaries stated plainly: a seed-state release and a judge that has not been switched."
kind: note
tags: [ontology, publication-chain, governance]
sources:
  - id: src-1
    label: "The ontology kernel contract: full port signatures and the four invariants, including the conformance gate's verdict semantics (SKIP never counts as PASS; undeclared means fully checked)"
  - id: src-2
    label: "The platform charter: four knowledge-asset classes (ontology / corpus / evaluation yardsticks / fine-tuning data) on one kernel; domain packs as template instances, with phasing and the change ledger"
  - id: src-3
    label: "The 2026-11-06 live record of the cross-namespace publish-pull: legal-domain ontology v1 published by content digest, pulled and landed idempotently by a consumer, projections queryable"
  - id: src-4
    label: "Production records of 2026-11-10/11: conformance-gate registration for the three production surfaces and the regression baseline (1,895 passing after the latest archived change)"
claims:
  - id: c0001
    section: "In short"
    type: number
    evidence: [src-1, src-4]
  - id: c0002
    section: "Four invariants, four failure modes"
    type: causal
    evidence: [src-1]
  - id: c0003
    section: "The conformance gate: a declared skip still has to be named"
    type: number
    evidence: [src-1]
  - id: c0004
    section: "Three production surfaces on the same gate"
    type: number
    evidence: [src-4]
  - id: c0005
    section: "The publish-pull contract: versioned releases and consumer registration"
    type: number
    evidence: [src-3]
  - id: c0006
    section: "Boundaries: a seed-state release and a judge that was not switched"
    type: promise
    evidence: [src-4]
---

## In short

The ontology publication chain compresses into one sentence: **one write path, one append-only ledger, one machine-checked gate, one publication line that only ever grows**.

- The kernel pins "write the ontology" and "record the event" into the same transaction; six ports cover storage, event journal, vocabulary, proposal box, publication store, and distribution registry.
- One kernel serves two payload shapes at once: an id-addressed machine-consumption surface and a semantic-key-addressed domain-authoring surface.
- Three production surfaces (open data, customer objects, legal domain authoring) are registered on the same conformance gate; a non-zero exit code fails the build.
- Releases are addressed as "domain / version / content digest"; consumers subscribe with a pull client and land data idempotently across namespaces.

What this means for readers: an ontology is not a document but a production line that yields evidence — every release reconciles, every failure is nameable.

## What the kernel is: six ports and one write path

The kernel is a standard-library-only implementation. It opens no database connection, reads no config file, and makes no network request. An adopter supplies exactly six ports:

| Port | Responsibility | Required |
| --- | --- | --- |
| Unit store | read, write, list live entries | yes |
| Event journal | append events, fold, count in order | yes |
| Vocabulary | load the closed vocabulary per scope | yes |
| Proposal box | nominations and proposal flow | optional (needed for nominations) |
| Publication store | version snapshots and counting | optional (needed for publishing) |
| Distribution registry | consumer registration | optional (needed for pulls) |

The single write path has two layers. First: the kernel calls the unit store to write, then the event journal to append one paired event — each exactly once. Second: both ports must receive the same already-open transaction; the kernel opens none and closes none.

If the write and the event could commit separately, a record could exist with no event — precisely the failure mode the pairing exists to eliminate (src-1).

## Four invariants, four failure modes

| Invariant | Failure it blocks | How the machine checks it |
| --- | --- | --- |
| One write path + paired event journal | events get "fixed" = the ledger lies; a write landing without its event = a broken audit chain | row counts conserved across ledger folds; event objects immutable |
| Closed vocabulary + additive-only releases | deleting a vocabulary entry = every instance that used it silently orphaned | assert additivity against the previous release before publishing |
| Content addressing | changing the serialization recipe = every published version invalidated at once | the canonical-JSON recipe is pinned by golden tests |
| Standard library only | the kernel's dependencies leak into every consumer's environment | the dependency list is empty |

All four share one design stance: delete the path that might one day go wrong rather than write a document telling people not to walk it. The event journal has no update or delete method, so "fixing history" is not a violation — it is a method that does not exist.

## The conformance gate: a declared skip still has to be named

The conformance gate turns the four invariants into executable assertions. Its verdict rules are three:

1. Every violation prints one line — system name, assertion, fact, and fix — so a build log never shows a bare "failed".
2. Exit codes come in exactly three grades: `0` all passed, `1` at least one violation, `2` the gate could not run.
3. A declared skip must be named: an absent capability must be declared explicitly (writable / read-only projection / absent); the gate reports `SKIP` with a reason, and SKIP never counts as PASS. Declaring nothing means being checked in full, and a misspelled declaration key is itself a violation.

One blind spot the suite cannot report: an implementation not registered in the manifest is invisible to the gate. The adoption rules therefore make registration mandatory, not optional.

## Two payload shapes, one kernel

Released payloads come in two addressing shapes. The shape version lives next to the payload, never inside it — inside would change every historical content digest.

| Shape | Addressing | Typical user |
| --- | --- | --- |
| Shape 1 | `entities[].id` and `from_entity_id / to_entity_id` | machine-consumption surface: id references for cross-system alignment |
| Shape 2 | `entities[].kind + external_key` and `from_key / to_key` | domain-authoring surface: semantic-key references, human-readable and editable |

The shape is part of the adoption declaration, not a code fork. Same kernel, same gate, same invariants, two shapes side by side.

## Three production surfaces on the same gate

The proof of "one kernel" is not in a document; it is in the registration manifest. The current manifest lists three production surfaces:

| Production surface | Payload shape | Sandbox |
| --- | --- | --- |
| Open-data protocol | shape 2 | in-process store over the shipped vocabulary |
| Customer-object surface | shape 1 | lightweight database sandbox over the real ORM |
| Legal domain-authoring surface | shape 2 | a database created per run and dropped on exit |

Each surface runs the full gate, and all three exit with `0`. The engineering consequence: adding a surface does not change the kernel — declare, provide the ports, register, pass the gate. Conversely, every kernel change is checked by all three surfaces at once.

## The publish-pull contract: versioned releases and consumer registration

Between the publishing side and the consuming side there is exactly one thin line: the pull.

- Releases are addressed as "domain / version / content digest". The content digest is a hash over canonicalized content with no timestamps; republishing identical content adds no new version.
- A consumer registers with machine credentials, selects a version, pulls it, and processes it locally — free to upgrade on its own schedule.
- The platform is the authority of record for published ontologies, never any consumer; there is no reverse real-time dependency between platform and consumers.

The live record from 2026-11-06: legal-domain ontology v1 (content digest `3586552a…`) was pulled across namespaces by a consumer and landed idempotently — repeated pulls create no duplicate rows — with projections queryable; failures return their actual cause (src-3).

## Verification: a live cross-namespace pull and the regression baseline

| Verification | Result | Basis |
| --- | --- | --- |
| Live publish-pull | passed | legal domain v1 truly pulled and landed across namespaces; idempotency and projection queries both exercised |
| Conformance gate, three surfaces | all three exit `0` | open data / customer objects / legal domain authoring |
| Full-repo regression | 1,895 passing | full run after the latest archived change; spec set at 79 with 0 failures |
| Content-digest stability | passed | canonical-JSON golden tests, byte-for-byte |

Sample and conditions: the regression is a single full run; the live record is one consumer and one pull, with idempotency under repeated pulls verified in the same round. The verdict basis is exit codes and per-assertion lines, not sampling.

## Boundaries: a seed-state release and a judge that was not switched

Two boundaries, stated plainly so the numbers above are read correctly:

| Boundary | What it is | How to read the numbers |
| --- | --- | --- |
| Seed-state release | The legal-domain ontology is currently a v1 seed (as of 2026-11-06). The chain is in production and the mechanism is verifiable, but "the scale of published ontology" is not a claim this note can support. | When the public overview endpoint cannot fetch numbers, it reports the cause instead of placeholder figures. |
| Judge not switched | The judge-selection round's full comparison did not complete and no candidate passed the calibration gate; the gap was adjudged link-level rather than prompt-level. | The contract-evaluation pass rate (39/43) reads as a consistency measure under the system's internal yardstick, not as human-verified accuracy. |

Until both are resolved, this note's boundary is: the mechanism is trustworthy while scale is still growing; the pipeline is verifiable while effectiveness still awaits human review.
