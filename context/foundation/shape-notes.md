---
project: Fortress
context_type: greenfield
created: 2026-11-01
updated: 2026-11-01
product_type: web-app
target_scale:
  users: small
timeline_budget:
  mvp_weeks: 3
  hard_deadline: 2027-01-10
  after_hours_only: true
checkpoint:
  current_phase: 8
  phases_completed: [1, 2, 3, 4, 5, 6, 7]
  gray_areas_resolved:
    - topic: context type
      decision: Greenfield - build the tracker from scratch.
    - topic: primary persona
      decision: The user, checking their own Polish treasury bond holdings.
    - topic: problem and insight
      decision: Checking savings currently requires manual totals and a mental allowance for withdrawal costs; interpreting each purchased bond's emission letter offers an automation opportunity.
    - topic: broader instrument coverage
      decision: Other instruments and cross-account aggregation are possible later additions, not committed MVP scope.
    - topic: access control
      decision: Email-and-password login; only the user's account initially, no public registration; flat permissions, each account accesses only its own holdings.
    - topic: MVP bond coverage
      decision: EDO only, limited to issues represented by the user's actual holdings; other families deferred after scope-cost discussion.
    - topic: holding input
      decision: Purchase date, bond type, and number of bonds; issue information fetched from the internet.
    - topic: MVP timeline and success
      decision: Three-week MVP; current estimated value and full early-redemption proceeds; one-year projection subsequently deferred to nice-to-have.
    - topic: privacy guardrail
      decision: Only the user can view their holdings and financial totals.
    - topic: functional requirement priorities
      decision: Login, adding EDO, internet-derived calculations, current value, and full early-redemption proceeds are must-have; one-year projection is nice-to-have.
    - topic: full versus partial redemption
      decision: Keep full redemption only; it answers the user's withdraw-everything-now question.
    - topic: projection uncertainty
      decision: Keep projection optional, using user-supplied assumptions and labeling the result as a scenario.
    - topic: business rule
      decision: Current value is purchase principal plus accrued interest; full early-redemption proceeds account for applicable costs and Belka tax.
    - topic: calculation rule verification
      decision: The user approves authoritative issue-term, fee, and tax rules before calculations are implemented.
    - topic: non-functional requirements
      decision: Privacy only; no further quality commitments requested.
    - topic: product framing
      decision: Fortress is a web app for the user or a handful of people; initially only the user's private account is available.
    - topic: schedule
      decision: Three-week after-hours MVP; preferred target 2026-12-06, hard deadline 2027-01-10.
    - topic: non-goals
      decision: Exclude other bond families/issues, ETF/Broker and cross-account totals, one-year scenarios, partial redemption, public registration, sharing, and differentiated roles from MVP.
    - topic: closing cross-check
      decision: All soft-gate elements present; user accepted finishing with implementation questions retained explicitly.
  frs_drafted: 6
  quality_check_status: accepted
---

## Seed idea

I want a personal net-worth tracker, initially focused on Polish treasury bonds. It should show current estimated value, proceeds after early redemption costs, and one-year projections. ETFs held at Broker are a possible addition, not committed scope. Open questions include supported bond types, data entry, tax treatment, and projection assumptions.

## Vision & Problem Statement

The user checks their savings to know where they stand financially. Today they sum account values manually and mentally allow for a lower amount if they withdrew everything now. The bond account estimates current value but lacks one-year projections and proceeds after early-redemption fees and Belka tax.

Calculating these figures in a spreadsheet requires reading and interpreting the emission letter for each exact bond purchased. Automating that interpretation is the opportunity. The domain calculation rule would not change at 100 times the initial user scale.

## User & Persona

The user is a saver holding Polish treasury bonds, checking the value of their own savings. Other financial instruments and cross-account net-worth aggregation remain possible later additions, not committed MVP scope.

## Success Criteria

### Primary

- For EDO issues represented by the user's actual holdings, the user logs in and enters purchase date, bond type, and number of bonds. Issue information is fetched from the internet, and the tracker correctly shows current estimated value and proceeds if the entire holding were redeemed now.

### Secondary

- No separate secondary MVP outcome. One-year projections were subsequently classified as nice-to-have, outside committed MVP scope.

### Guardrails

- Only the user can view their holdings and financial totals.

## User Stories

### US-01: View an EDO holding's current value and early-redemption proceeds

- **Given** the user is logged in and holds an EDO issue within the agreed coverage
- **When** they add its purchase date and number of bonds
- **Then** they see its current estimated value and proceeds after redeeming the entire holding, calculated using issue parameters retrieved from the internet

#### Acceptance Criteria

- Calculations use terms for the purchased EDO issue.
- A reference calculation and numerical tolerance remain undecided.

## Functional Requirements

- FR-001: User can log in with email and password. Priority: must-have
  > Socratic: No counter-argument; it stands as written. Resolution: kept.
- FR-002: User can add an EDO holding with purchase date and number of bonds. Priority: must-have
  > Socratic: No counter-argument; it stands as written. Resolution: kept.
- FR-003: User can obtain holding calculations using issue parameters retrieved from the internet. Priority: must-have
  > Socratic: No counter-argument; it stands as written. Resolution: kept.
- FR-004: User can view the current estimated value of an EDO holding. Priority: must-have
  > Socratic: No counter-argument; it stands as written. Resolution: kept.
- FR-005: User can view proceeds after early redemption of the entire holding. Priority: must-have
  > Socratic: Counter-argument considered: "Showing redemption of everything may not help someone considering only a partial withdrawal." Resolution: kept; full redemption answers the user's withdraw-everything-now question.
- FR-006: User can view a one-year value projection using user-supplied assumptions, labeled as a scenario. Priority: nice-to-have
  > Socratic: Counter-argument considered: "Unknown future inflation or interest rates could make a single projection misleading." Resolution: kept optional; use user-supplied assumptions and label the result as a scenario.

## Non-Functional Requirements

- Only the user can view their holdings and financial totals.

## Business Logic

For the exact EDO issues and bond counts held, the tracker uses their issue terms to estimate current value as purchase principal plus accrued interest, and proceeds from full redemption now after applicable early-redemption costs and Belka tax.

Inputs are the exact treasury bonds bought, typically identified by purchase date and type, and their quantities. Online issue information supplies interest rates and early-redemption costs. After adding a holding, the user sees its current estimated value and full early-redemption proceeds. Exact accrual, fee, and tax formulas require authoritative verification and user approval before implementation.

The optional one-year projection uses user-supplied assumptions and is labeled as a scenario; precise assumptions remain unresolved.

## Access Control

Email-and-password login. Only the user's account initially; no public registration. Flat permissions: each account can access only its own holdings. Holdings require authentication.

## Non-Goals

- Other bond families or EDO issues outside the user's holdings: prove the selected EDO slice first.
- ETF/Broker tracking and cross-account totals: possible later additions.
- One-year scenarios: optional follow-up, not required for MVP.
- Partial redemption: MVP answers what withdrawing the entire holding yields.
- Public registration, sharing, or differentiated roles: initially only the user's private account.

## Open Questions

1. Which exact EDO issues are represented by the user's actual holdings? MVP coverage is limited to those issues; other bond families are deferred. Owner and resolution date: not yet agreed.
2. How will purchase date and EDO type identify the exact issue terms? Inputs are purchase date, bond type, and number of bonds. The authoritative online source is not yet selected. Owner and resolution date: not yet agreed.
3. Tax treatment. Exact accrual, early-redemption fee, and Belka-tax rules require authoritative verification. Owner: user. By: before calculations are implemented.
4. Projection assumptions. User-supplied assumptions and a scenario label are agreed; specific inputs and projection rules remain undecided. Owner and resolution date: not yet agreed; feature is outside MVP.
5. What reference calculation and numerical tolerance establish correct current value and early-redemption proceeds? Owner and resolution date: not yet agreed.
6. Request throughput and data-volume ballparks have not been specified. Owner and resolution date: not yet agreed.

## Planning notes

The preferred delivery target is 2026-12-06; the hard deadline is 2027-01-10. Work is mostly after-hours, and the user confirmed planning this as an after-hours project.

## Quality cross-check

- Access Control: present.
- Business Logic: present; one-sentence rule captured.
- Project artifacts: present; valid checkpoint and notes.
- Timeline-cost acknowledgment: satisfied by the three-week estimate.
- Non-Goals: present.
- Preserved behavior: not applicable to greenfield.

No soft-gate gaps remain. The user accepted finishing with the Open Questions retained. Formula verification and reference calculations remain necessary before financial correctness can be established.
