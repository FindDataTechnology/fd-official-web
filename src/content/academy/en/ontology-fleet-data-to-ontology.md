---
title: "Ontology Fleet: Let Five Posts Read Your Tables into a Business Ontology"
summary: "Instantiate a five-post fleet from a blueprint template — an inventory clerk profiles your tables with evidence, a modeler drafts entity and relationship declarations, a validation gate applies deterministic checks, a proposer submits passed drafts to your approval queue, and a chief auditor reconciles weekly. After this course you can install the pack, run the fleet, read your first profiling report, and walk one proposal through confirmation into a queryable ontology."
order: 13
level: use
updated: "2026-11-07"
source_material: "Wire ontology-build fleet blueprint (blueprint studio template); 2026-11-07 production fleet live-run reports and troubleshooting record (inventory profiling report, modeler turn-budget tuning, proposer discipline confirmation)"
pack_url: "https://facet.finddatatech.cloud/#/packs/YT87-2Axuu49I123zVYyhA"
---

## What you will be able to do

- Find the "Wire Ontology Build Fleet" blueprint pack in the market, instantiate it into a five-post fleet, and let scheduled rounds run automatically.
- Read the inventory clerk's profiling report: how many rows each dataset has, which columns exist, which primary-key candidates were found — every candidate backed by measured evidence.
- Read the modeler's drafts and the validation gate's rejection reasons, and understand why only "passed" drafts deserve your attention.
- Confirm (or reject) an entity-declaration proposal in the wire action approval queue; after confirmation the entity becomes part of the queryable business ontology.
- Judge fleet health from four observable signals without babysitting the fleet.

## Prerequisites

| Item | Requirement | Symptom when unmet |
|---|---|---|
| Platform account | A platform account that can sign in to the workspace | The market page will not open |
| Wire data plane | Your account has a wire workspace with at least one dataset (an uploaded table is enough) | The clerk's report shows an empty dataset list |
| Ontology data-plane grant | The "ontology data read" credential for the fleet's workspace is within its validity window | Post reports say the data plane is not enabled and no datasets can be listed |
| Blueprint pack permission | Your account can install blueprint-class packs | The instantiate button is greyed out |

## Terms

| Concept | Wording used in this course |
|---|---|
| The five-post automated crew | the fleet |
| The read-only profiling post | inventory clerk |
| The post drafting entity and relationship declarations | modeler |
| The post applying deterministic checks | validation gate |
| The post submitting drafts for approval | proposer |
| The post reconciling the ledger | chief auditor |
| One queryable table | dataset |
| Entity and relationship declarations, collectively | draft |
| A post-submitted action waiting for your decision | proposal |
| The queue where you decide proposals | action approval queue |
| The execution time limit of one post's round | turn budget |

## Five posts and how data flows

The five posts relay in a "profile → model → validate → propose → audit" pipeline; each post's output is the next post's input:

| Post | Responsibility | Allowed surface |
|---|---|---|
| Inventory clerk | Profile every dataset: row/column scale, primary-key candidates (unique non-null columns), suspected foreign-key columns | Wire dataset read surface |
| Modeler | Draft entity and relationship declarations from candidates; every field cites a real column name | Wire dataset read surface |
| Validation gate | Deterministic checks: the primary-key column really exists, the relationship target is really registered, duplicate drafts are rejected | Wire dataset read surface |
| Proposer | Submit passed drafts to the action approval queue; propose only, never write | The propose and status actions only |
| Chief auditor | Sample-verify landed entities; consolidate the four posts' reports into a ledger | Read-only verification surface |

Three disciplines run through all five posts: **evidence-takers do not name** (the clerk reports column names and measurements only; business semantics belong to the modeler), **validation is deterministic only** (no semantic improvisation), and **the proposer proposes but never writes** (landing in the ontology always passes through your confirmation).

## Steps

### 1. Install the blueprint pack and instantiate the fleet

**Input**: A signed-in platform workspace.

**Action**: Open the market, enter the blueprint studio, find the "Wire Ontology Build Fleet" template, and instantiate it. Instantiation produces five posts — inventory clerk, modeler, validation gate, proposer, chief auditor — born paused by design: the crew shows itself to you first, and consumption waits for your nod.

**Output**: The fleet appears in the fleet list with state "paused" and all five post cards present.

### 2. Start it and confirm the schedule

**Input**: Instantiation done.

**Action**: Press "Start". The default cadence staggers the five posts: the inventory clerk runs in the first overnight batch (its rounds are the heaviest, so they get the freshest budget window), then the modeler, validation gate, and proposer relay in order, and the chief auditor closes the cycle. You can adjust each post's cron expression and time zone on its card, or trigger an immediate round from the card.

**Output**: Post cards show "on duty" and the next scheduled round.

### 3. Read your first profiling report

**Input**: The clerk has completed at least one round.

**Action**: Open the fleet cockpit and read the clerk's report. A well-formed profiling report has three blocks: the **dataset list** (how many sets, how many rows each), the **primary-key candidates** (each with uniqueness and null measurements, e.g. "this column is non-null on 6 of 6 rows with 6 distinct values"), and **suspected foreign keys** (the measured overlap conclusion between column value ranges). Every candidate carries evidence; a column without evidence never enters the list — that is the observable form of the "evidence-takers do not name" discipline.

**Output**: You can point at any candidate and say which column it is based on and what measurement backs it.

### 4. Read modeler drafts and gate rejections

**Input**: The modeler and validation gate have each completed at least one round.

**Action**: The modeler's report lists entity drafts (business name, dataset, key column, display column) and relationship drafts (source column, target, relationship kind). The gate's report splits into **passed** and **rejected** — each rejected item gets a column-level reason (for example, "the relationship target column is not in the target dataset's column snapshot"). You only need to read the passed items closely; the modeler handles rejections automatically next round.

**Output**: You can say which drafts will be proposed, which were rejected, and why.

### 5. Confirm proposals

**Input**: The proposer has submitted passed drafts.

**Action**: Open the wire action approval queue. Each proposal carries the post's identity line, the action type, and an impact statement. Confirming lands the draft: the entity enters the business ontology and becomes searchable, relatable, and consumable downstream. Rejecting returns the draft, and the proposer does not retry-spam: when a same-name proposal is already pending, it skips automatically.

**Output**: The proposal's state becomes confirmed in the queue, and the new entity is queryable in the ontology.

### 6. Verify and reconcile

**Input**: At least one proposal confirmed.

**Action**: Wait for the chief auditor's round (or trigger one), then read the ledger: landed entities are sampled through a three-point live check — search, fetch details, walk one relationship hop — and the pass rate is reported item by item. When a post has no report that day, the ledger marks it "not received" instead of inventing a number. Your reconciliation passes when the ledger matches the approval queue's records.

**Output**: You can say how many entities landed, the sampled pass rate, and which post missed its report.

## Self-check

- Pick any primary-key candidate from the clerk's report and state its measured evidence (distinct count and null count).
- Pick any rejected item from the gate's report and state its column-level reason.
- Find a proposal in the approval queue and state its three elements: proposing post, action type, impact statement.
- The ledger's sampled pass rate matches what you actually observe in the wire console.

## If it did not work

| Symptom | Cause | Fix |
|---|---|---|
| The clerk's report says the dataset list is empty | The data-plane credential expired or was never granted; or the account truly has no datasets | First confirm you can list datasets in the wire console yourself; then check the post card's data-plane grant. Reports state "not obtained: reason" — follow the stated reason |
| A round shows "timed out" with few steps | One round's workload exceeds the turn budget | Narrow that post's scope: handle only part of the datasets per round (round-robin across rounds) and leave the rest for the next round |
| The modeler's report says "upstream handover empty" | The clerk's previous round timed out or failed, so no drafts exist | Fix the clerk's timeout first (raise the clerk's turn budget or narrow its profiling scope), then trigger the modeler manually |
| The approval queue stays empty for a long time | The gate rejected everything, or the proposer found a same-name proposal already pending | Read the gate's rejection reasons; same-name skip is dedupe by design, not a fault |
| You rejected a proposal and want it again | Rejection returns the draft; there is no automatic retry | Fix the data (for example add a column); the next profiling round regenerates the candidate and the full pipeline proposes again |
| The ledger shows "not received" for a post | That post's round failed that day | Read that post's failure reason; the chain never invents missing numbers — that is discipline, not a defect |

## Next steps

- To consume the ontology: read the wire console tour course and browse landed entities and relationships in the entity view.
- To widen the profiling scope: just load new datasets into the workspace — the next round profiles them automatically; no fleet edits needed.
- To understand why entity declarations always need human confirmation: read the wire supply-domain permission note — the confirmation right over write actions always stays with the customer.
