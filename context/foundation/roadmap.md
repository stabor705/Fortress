---
project: Fortress
version: 1
status: draft
created: 2026-12-23
updated: 2026-12-23
prd_version: 1
main_goal: quality
top_blocker: decisions
milestone_id: private-edo-valuation
milestone_seq: 1
milestone_status: open
---

# Roadmap: Fortress

> Derived from `context/foundation/prd.md` v1, supplementary foundation contracts, the deployment record, and an auto-researched, user-confirmed codebase baseline.
> Edit-in-place; the next milestone continues this file. Archive only when an independent roadmap replaces it.
> Items below are listed in dependency order. The "At a glance" table is the index.

## Milestone

**M-1: Private EDO valuation and full-redemption proceeds** — Status: open

- **Intent:** The user can privately record an in-scope EDO holding and obtain current estimated value and full early-redemption proceeds using authoritative online issue terms and approved reference calculations. Prioritize financial correctness and private data access; keep frontend, backend orchestration, and infrastructure simple, with deeper investment in financial rules and data isolation.
- **Source materials:** `context/foundation/prd.md` (v1); supplementary `context/foundation/shape-notes.md`, `context/foundation/tech-stack.md`, `context/foundation/infrastructure.md`, and `context/deployment/deploy-plan.md`.
- **Done when:** every F-NN and S-NN below is `done`; both financial results meet the user-approved reference criteria, and private holdings remain inaccessible to anonymous users and other accounts.
- **Scope anchors:** FR-001–FR-005; US-01; Non-Functional Requirements and Access Control. FR-006 remains outside this milestone.

## Vision recap

The user checks their savings to know where they stand financially. Today they sum account values manually and mentally allow for a lower amount if they withdrew everything now. Calculating these figures in a spreadsheet requires reading and interpreting the emission letter for each exact bond purchased; automating that interpretation is the opportunity.

## North star

Here, **north star** means the smallest complete user flow that proves the product answers its central question, placed as early as its prerequisites allow.

**S-03: The user can view proceeds after redeeming an entire EDO holding now** — This answers the withdrawal question in the primary success criterion; quality-first sequencing establishes private holding entry and verified current value before relying on fee- and tax-adjusted proceeds.

## At a glance

| ID | Change ID | Outcome (user can …) | Prerequisites | PRD refs | Status |
| --- | --- | --- | --- | --- | --- |
| F-01 | approved-edo-calculation-evidence | (foundation) Authoritative issue coverage and user-approved calculation evidence establish acceptance criteria for both financial results | — | FR-003, FR-004, FR-005, US-01, Business Logic | blocked |
| S-01 | private-edo-holding-entry | The user can sign in and privately add and revisit an EDO holding with purchase date and bond count | — | FR-001, FR-002, US-01, Non-Functional Requirements, Access Control | in-progress |
| S-02 | current-edo-holding-value | The user can view an EDO holding's current estimated value using its exact issue terms retrieved from the internet | F-01, S-01 | FR-003, FR-004, US-01, Non-Functional Requirements | proposed |
| S-03 | full-edo-redemption-proceeds | The user can view proceeds after redeeming an entire EDO holding now, after applicable fees and Belka tax | F-01, S-02 | FR-003, FR-005, US-01, Non-Functional Requirements | proposed |

## Streams

Navigation aid — groups items sharing a prerequisite chain. The dependency order below remains canonical.

| Stream | Theme | Chain | Note |
| --- | --- | --- | --- |
| A | Verified financial results | `F-01` → `S-02` → `S-03` | Quality-first; joins Stream B at S-02 through its S-01 prerequisite. |
| B | Private holding entry | `S-01` | Can proceed independently while the user resolves calculation decisions. |

## Baseline

Auto-researched and user-confirmed as of `2026-12-23`. Existing capabilities are reused, not re-scaffolded. Hosting results below are recorded evidence, not a new live inspection.

- **Frontend:** present — per `context/foundation/tech-stack.md`; deployed starter pages exist, but no holdings interface is implemented.
- **Backend / API:** present — per `context/foundation/tech-stack.md`; authentication endpoints exist, but no holdings handlers are implemented.
- **Data:** partial — database/provider selected per `context/foundation/tech-stack.md`; `context/deployment/deploy-plan.md` confirms no holdings tables or migrations.
- **Auth:** present — private email/password login, protected dashboard, and no-store responses verified in `context/deployment/deploy-plan.md`.
- **Deploy / infra:** present — production, isolated preview, and gated CI recorded in `context/deployment/deploy-plan.md`; preserve their approval and no-billing boundaries.
- **Observability:** partial — runtime logging enabled in `wrangler.jsonc:12–14`; no dedicated application error tracking or metrics found. Existing logs are sufficient baseline infrastructure; future holdings work must not log private inputs or financial totals.

The PRD readiness heuristic scored 4/4: non-trivial vision, populated user story, essential functional requirements, and populated business logic. Six source questions remain open. No supplementary lessons document or forward-to-roadmap block was found.

## Foundations

### F-01: Approve minimal EDO calculation evidence

- **Outcome:** (foundation) Authoritative issue coverage and user-approved calculation evidence establish acceptance criteria for both financial results.
- **Change ID:** approved-edo-calculation-evidence
- **PRD refs:** FR-003, FR-004, FR-005, US-01, Business Logic
- **Unlocks:** S-02 and S-03; reference-based verification of current value and full-redemption proceeds.
- **Prerequisites:** —
- **Parallel with:** S-01
- **Blockers:** —
- **Unknowns:**
  - Which exact EDO issues define coverage, and which authoritative online source and identification rule resolve their terms? — Owner: user. Block: yes.
  - Which authoritative accrual, early-redemption fee, and Belka-tax rules does the user approve? — Owner: user. Block: yes.
  - Which reference results and numerical tolerances establish correctness for current value and full redemption? — Owner: user. Block: yes.
- **Risk:** Unapproved financial interpretation would make later numerical checks meaningless; establish only the evidence and acceptance contract here, leaving retrieval, calculation, persistence, and presentation to S-02 and S-03.
- **Status:** blocked

## Slices

### S-01: Record a private EDO holding

- **Outcome:** The user can sign in and privately add and revisit an EDO holding with purchase date and bond count.
- **Change ID:** private-edo-holding-entry
- **PRD refs:** FR-001, FR-002, US-01, Non-Functional Requirements, Access Control
- **Prerequisites:** —
- **Parallel with:** F-01
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Existing login does not prove holdings isolation; integrate and verify owner-only persistence and access end-to-end without presenting unverified financial results or reintroducing public registration.
- **Status:** in-progress

### S-02: View current estimated EDO value

- **Outcome:** The user can view an EDO holding's current estimated value using its exact issue terms retrieved from the internet.
- **Change ID:** current-edo-holding-value
- **PRD refs:** FR-003, FR-004, US-01, Non-Functional Requirements
- **Prerequisites:** F-01, S-01
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Can the selected online source supply the approved issue terms reliably under the existing deployment constraints? — Owner: team. Block: no.
- **Risk:** Resolving the wrong issue would produce plausible but incorrect values; integrate online retrieval and valuation against F-01 evidence, and expose unavailable or unsupported terms instead of fabricating a result.
- **Status:** proposed

### S-03: View full early-redemption proceeds

- **Outcome:** The user can view proceeds after redeeming an entire EDO holding now, after applicable fees and Belka tax.
- **Change ID:** full-edo-redemption-proceeds
- **PRD refs:** FR-003, FR-005, US-01, Non-Functional Requirements
- **Prerequisites:** F-01, S-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Fee or tax handling can invalidate the withdrawal answer even when current value is correct; extend verified valuation with the approved full-redemption rules, excluding partial redemption and projections.
- **Status:** proposed

## Backlog Handoff

| Roadmap ID | Change ID | Suggested issue title | Ready for `/10x-plan` | Notes |
| --- | --- | --- | --- | --- |
| F-01 | approved-edo-calculation-evidence | Approve EDO calculation evidence | no | Resolve the three blocking user decisions before planning. |
| S-01 | private-edo-holding-entry | Record and revisit a private EDO holding | yes | Run `/10x-plan private-edo-holding-entry`; reuse existing login and deployment. |
| S-02 | current-edo-holding-value | Show current EDO value from online issue terms | no | Requires F-01 and S-01 done. |
| S-03 | full-edo-redemption-proceeds | Show full early-redemption proceeds | no | Requires F-01 and S-02 done. |

## Open Roadmap Questions

The six numbered source questions below are copied verbatim. Routing annotations identify affected items; unresolved source ownership is not silently treated as settled.

1. Which exact EDO issues are represented by the user's actual holdings? MVP coverage is limited to those issues; other bond families are deferred. Owner and resolution date: not yet agreed.
   - **Routing:** Owner: user proposed, confirmation pending. Block: F-01; consequently S-02 and S-03.
2. How will purchase date and EDO type identify the exact issue terms? Inputs are purchase date, bond type, and number of bonds. The authoritative online source is not yet selected. Owner and resolution date: not yet agreed.
   - **Routing:** Owner: user proposed, confirmation pending; team supplies research. Block: F-01; consequently S-02 and S-03.
3. Tax treatment. Exact accrual, early-redemption fee, and Belka-tax rules require authoritative verification. Owner: user. By: before calculations are implemented.
   - **Routing:** Owner: user. Block: F-01; consequently S-02 and S-03.
4. Projection assumptions. User-supplied assumptions and a scenario label are agreed; specific inputs and projection rules remain undecided. Owner and resolution date: not yet agreed; feature is outside MVP.
   - **Routing:** Owner: TBD. Block: no current milestone item; parked FR-006 only.
5. What reference calculation and numerical tolerance establish correct current value and early-redemption proceeds? Owner and resolution date: not yet agreed.
   - **Routing:** Owner: user proposed, confirmation pending. Block: F-01; consequently S-02 and S-03.
6. Request throughput and data-volume ballparks have not been specified. Owner and resolution date: not yet agreed.
   - **Routing:** Owner: TBD. Block: no current planning item; validate representative workload in S-02 against existing deployment constraints.

## Parked

- **Other bond families or EDO issues outside the user's holdings** — Why parked: PRD Non-Goals; prove selected EDO coverage first.
- **ETF/Broker tracking and cross-account totals** — Why parked: PRD Non-Goals; possible later additions.
- **One-year scenarios (FR-006)** — Why parked: PRD Non-Goals and optional priority; assumptions remain unresolved and are not required for this milestone.
- **Partial redemption** — Why parked: PRD Non-Goals; the committed question is full withdrawal now.
- **Public registration, sharing, or differentiated roles** — Why parked: PRD Non-Goals and Access Control; initially only the user's private account.

## Milestone History

## Done
