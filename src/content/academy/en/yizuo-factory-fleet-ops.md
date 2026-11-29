---
title: "Yizuo Factory Fleet: Let a Fleet Watch Your Fleets and Infrastructure"
summary: "Install one capability pack and instantiate a three-post fleet: a sentinel post sweeps on a schedule and lands a per-item countable anomaly ledger, an optimizer post turns confirmed anomalies into evidence-backed configuration proposals, and a shift-lead post digests everything weekly for your decision. After this course you can install the pack, instantiate the fleet, read your first anomaly ledger, and walk one proposal through approval to effect."
order: 8
level: use
updated: "2026-10-31"
source_material: "Factory fleet capability pack release record and internal acceptance materials (listed 2026-10-31, first live-run acceptance included); infrastructure telemetry five-tool contract"
pack_url: "https://facet.finddatatech.cloud/#/packs/bKipx4urGfO5TE6GjJ9Ihg"
---

## What you will be able to do

- Find the "Factory Fleet" capability pack in the market, install it into your workspace, and use it to instantiate a three-post fleet.
- Read a per-item anomaly ledger in the fleet cockpit — every entry carries four fields: category, target, observed value, and threshold — instead of a paragraph of vague prose.
- Approve (or reject) a configuration proposal filed by the optimizer post in the decision queue, confirm the post runs under the new setting, and restore the previous state using the rollback method in this course.

## Prerequisites

| Item | Requirement | What you see if unmet |
|---|---|---|
| Platform account | A Yizuo account that can sign in to the workspace | Market page will not open |
| Pack install permission | Account belongs to a user group allowed to install packs (the free tier can install public packs) | Install button greyed out, or a group-requirement notice |
| At least one running fleet | Any fleet you have created (see the "Yizuo Fleet Orchestration" course) | The "missed turns" category of the anomaly ledger has nothing to compare against |
| Infrastructure telemetry | Hosted users are pre-connected by the platform; self-hosted users must deploy the telemetry service and register it in their market source first | All five signal categories in the ledger report "channel unavailable" |

## Terms

| Concept | Wording used in this course |
|---|---|
| The fleet that watches other fleets | Factory Fleet |
| The scheduled sweep post | Sentinel post |
| The proposal-writing post | Optimizer post |
| The weekly digest post | Shift-lead post |
| The per-item sweep output | Anomaly ledger |
| The owner's proposal queue | Decision queue |
| Each sweep round covers only part of the signal set | Windowed rotation |
| The market-installable unit | Capability pack |
| The fleet being watched | Fleet |
| The read-only data plane | Telemetry plane |

## Steps

### 1. Install the "Factory Fleet" capability pack

**Input**: a signed-in Yizuo workspace.

**Action**: open the "Market", search for "Factory Fleet", open its detail page, and click "Install". The install delivers three post disciplines (sentinel, optimizer, shift-lead) and five read-only tool faces — cluster drift, workload health, service liveness, crawl summary, and cost summary. These tools only read; nothing is restarted, deleted, or published. The posts' declared allowed tools contain no such actions.

**Output**: "Factory Fleet" appears in your workspace "Capability packs" list, and its detail page lists the three disciplines and five tools.

### 2. Instantiate the three-post fleet from the template

**Input**: the install from step 1 is complete.

**Action**: open the "Teams" page, choose "Instantiate from template", pick "Factory Fleet" in the template list, and confirm.

**Output**: a new fleet appears in your fleet list with state **paused**. This is intentional: instantiation does not mean running, so you can review the roster before anything consumes quota. Confirm the three posts exist — sentinel, optimizer, shift-lead — then click "Start".

### 3. Learn the post division of labor and windowed rotation

**Input**: the fleet is started.

**Action**: read each post card's cadence and duty. The three default cadences are staggered and never fire together:

| Post | Duty | Default cadence |
|---|---|---|
| Sentinel post | Sweep signals against countable thresholds, land the anomaly ledger | Twice an hour (at minutes 7 and 37) |
| Optimizer post | Attribute confirmed anomalies, file configuration proposals | Twice a day (at minute 17 of 9:00 and 21:00) |
| Shift-lead post | Weekly digest of the ledger, proposal states, and cost trend | Monday morning |

The sentinel post uses **windowed rotation**: the five signal categories (missed turns, cluster drift, stale boards, crawl health, cost overrun) are split into windows, and each round covers one or two of them on a rotating schedule. A single round stays small enough to finish, and the full signal set is still covered across one rotation cycle.

**Output**: you can say, from the post cards alone, what each post runs and how often.

### 4. Read your first anomaly ledger

**Input**: the fleet has completed at least one sentinel round.

**Action**: open the fleet "Cockpit" and look at the sentinel post card's latest output (the anomaly ledger lands as a board draft). Every entry has four fields: **category** (which of the five signals), **target** (which fleet, post, or source), **observed value** (the measured number), and **threshold** (what counts as abnormal). Purely qualitative statements never appear in the ledger — that is a written rule of the post, not a style preference.

**Output**: you can point at any ledger entry and state which threshold it crossed and by how much.

### 5. Approve a configuration proposal

**Input**: the ledger contains confirmed entries and the optimizer post has run at least one round.

**Action**: open the "Decision queue" (the approval area of the cockpit). Every proposal from the optimizer cites its evidence — the ledger entries it is based on. Read the options and approve one. Note the automation policy: routine reversible actions (restarting one service, rolling back one change, pausing one task) can execute automatically after approval; new deployments, database changes, permission or credential changes, cross-service batches, and deletions **always require a human**, and approval only unlocks "hand over for execution" — the fleet never performs them itself.

**Output**: the proposal's state becomes approved in the decision queue, and execution follows the level annotated on the proposal.

### 6. Verify and roll back

**Input**: at least one proposal has been approved and executed.

**Action**: wait for the next sentinel round and confirm the matching ledger entry disappears or its value falls back — that observable change is the evidence of effect. To undo a configuration change: restore the post's cadence and prompt text to the pre-change content in the post settings. This course recommends copying the post's current configuration before approving anything, as your rollback anchor.

**Output**: you can state what was approved, the evidence that it took effect, and how to revert it.

## If it did not work

| Symptom | Cause | Fix |
|---|---|---|
| Install button greyed out | Account is not in a pack-allowed user group | Ask the platform administrator to add the group; retrying with an admin account will not help — the gate checks the group, not the account |
| Fleet instantiated but never runs | Instantiation is born paused, by design | Open the fleet detail and click "Start"; post cards then show on-duty state |
| All five signal categories report "channel unavailable" | Telemetry plane not connected or not registered | Hosted users: contact the platform administrator; self-hosted users: deploy and register the telemetry service first. Ledger entries carry the failure reason instead of blanks — by design, channel failures must not masquerade as "all healthy" |
| Sweep rounds show timeouts but the board has output | Single-round workload exceeded the round budget | The pack ships with windowed rotation already narrowing the scope; if timeouts persist, a narrowing proposal will appear in the decision queue — approve the narrower scope |
| Decision queue stays empty for a long time | The optimizer runs twice a day | Wait for the next optimizer round, or trigger the post manually from the cockpit |
| Problem persists after a proposal was rejected | Rejection vetoed that proposal only; it does not clear ledger entries | The next sentinel round keeps reporting the entry until its observed value returns under threshold |

## Self-check

- The pack detail page lists the three post disciplines and the five read-only tools, and the tool names match your posts' declared allowed tools word for word.
- In the cockpit, all three posts show on-duty state, and their cadences match the table in step 3.
- Pick any anomaly ledger entry and state all four fields — category, target, observed value, threshold — on your own.

## Next steps

- To bring your own fleets and boards under watch: read "Yizuo Fleet Orchestration" and include new fleets in the sweep targets.
- To customize thresholds and window splits: approve a configuration proposal in the decision queue (the Factory Fleet files its own tuning suggestions there). Do not edit the pack's discipline text by hand — upgrading the pack overwrites manual edits.
- To mint your own vertical fleet: read "Yizuo Blueprint Studio Tour" — the Factory Fleet's optimizer post files blueprint drafts through that same pipeline.
