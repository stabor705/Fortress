# Private EDO Holding Entry Implementation Plan

## Overview

Deliver roadmap S-01: the user signs in, records an EDO purchase by date and bond count, and can revisit it on the dashboard. This slice is independent of F-01; it preserves inputs for later issue lookup and valuation without claiming to identify an issue or calculate results.

## Current State Analysis

Fortress has private email/password sign-in, a protected Astro dashboard, and a session-scoped Supabase client. The dashboard is still a placeholder; there is no holdings schema, data access, or entry UI. CI exercises auth on a local Supabase and Workers preview. Its gated production job deploys only the Worker.

## Desired End State

The signed-in user can use the dashboard to add and revisit EDO holdings. EDO is fixed and displayed, not an editable field. Each successful submission creates a separate row: enter 10 and then 5 bonds on the same date and see two rows, not one row for 15. A purchase date must be a real calendar date no later than today in `Europe/Warsaw`, inclusive; bond count must be a positive whole number. A new session sees saved rows and never another account's holdings. Invalid entries get actionable feedback and make no write; a failed list request is not presented as an empty portfolio. There is no edit or delete flow.

### Key Discoveries:

- [The dashboard](../../../src/pages/dashboard.astro#L1) already reads the authenticated user and includes sign-out; [middleware](../../../src/middleware.ts#L4) protects the route and marks its responses `private, no-store`.
- [The Supabase client](../../../src/lib/supabase.ts#L5) carries the user's cookie session; no application-level admin client is needed.
- [The production workflow](../../../.github/workflows/ci.yml#L70) has no schema step, so an owner-verified migration must precede the merge that triggers the dependent Worker.

## What We're NOT Doing

- Editing, deletion, merging same-day entries, importing holdings, or public registration.
- Non-EDO products, issue eligibility or lookup, current value, redemption proceeds, projections, or totals.
- New infrastructure, billing, CI database credentials, automated hosted migrations, or changes to the existing auth and production deployment gates.

## Implementation Approach

Build the owner-only table and verify its policies first. Build on the existing Astro dashboard with a native form posting back to `/dashboard` so the same page can show safe field errors without putting values in a URL or requiring JavaScript. Successful POSTs use a redirect back to GET; the database remains the source of truth. Use the existing local runtime smoke job, then follow the separately approved manual preview and production migration order in Phase 4.

## Critical Implementation Details

### Timing & lifecycle

Calculate the date cutoff using the Warsaw calendar, not UTC or the Worker host's timezone. For example, at `2026-12-23T23:30:00Z`, December 24 is accepted and December 25 is rejected. Compare calendar dates without shifting them to another day for display.

### State sequencing

Once an insert succeeds, redirect immediately; do not make reporting save success depend on a subsequent list request. A later GET failure must not imply that the insert failed or prompt the user to resubmit.

## Phase 1: Private persistence

### Overview

Add the first application migration and verify ownership at the database boundary before wiring the dashboard.

### Changes Required:

#### 1. Holdings table and policies

**File**: `supabase/migrations/<YYYYMMDDHHMMSS>_create_edo_holdings.sql`

**Intent**: Store each EDO purchase separately and use the authenticated user's identity to enforce ownership independently of Astro.

**Contract**: `public.edo_holdings` contains generated `id` (UUID), `user_id` (UUID referencing `auth.users.id`), `purchase_date` (`date`), `bond_count` (`integer`), and `created_at` (server-generated timestamp). All are required. No uniqueness on purchase date. The database enforces count `1..2147483647`, a finite date in years `0001..9999`, and no date later than today in Warsaw on insert. Provide authenticated SELECT and INSERT only, with per-operation RLS scoped to `auth.uid() = user_id`; no anonymous access or authenticated UPDATE/DELETE. Support newest saved first by `created_at DESC, id DESC` within an owner's list.

#### 2. Database regression tests

**File**: `supabase/tests/edo_holdings.test.sql`

**Intent**: Exercise ordinary authenticated and anonymous roles against the migration on disposable local data.

**Contract**: Verify independent ownership for two local identities, anonymous denial, denial of writes for a different owner, missing update/delete permissions, duplicate-date purchases kept as separate rows, and rejection of invalid counts and future dates. Assert denied operations leave persisted rows unchanged. Run using `npx --no-install supabase test db` against local Supabase only.

### Success Criteria:

#### Automated Verification:

- A fresh task-owned local Supabase starts with the holdings migration applied.
- `npx --no-install supabase test db` passes owner isolation, write permission, duplicate-date and database input checks.

#### Manual Verification:

- Reviewer confirms the migration is additive and grants authenticated users only owner-scoped read and create access.

**Implementation Note**: Pause for manual confirmation before Phase 2.

## Phase 2: Dashboard entry and revisit

### Overview

Connect the native EDO form and saved list to the existing signed-in dashboard.

### Changes Required:

#### 1. Input and data access

**Files**: `src/lib/edo-holdings.ts`, `src/lib/edo-holding-input.ts`, `package.json` and lockfile

**Intent**: Keep owner-scoped data access out of the page markup and make input validation independently testable without Astro runtime imports.

**Contract**: Validate form data with a directly declared Zod dependency, matching HTML calendar dates (`YYYY-MM-DD`; year `0001..9999`) without UTC date conversion, and decimal integer counts `1..2147483647`. Reject missing fields, impossible dates, tomorrow in Warsaw, non-integer counts and out-of-range values. Derive `user_id` from the authenticated server session, never from form input. Use the existing SSR client with user credentials and rely on RLS as the independent boundary. Return typed values and explicit errors; log only safe operation/category information, not holding details, account identifiers, raw provider errors, or credentials.

#### 2. Protected dashboard

**File**: `src/pages/dashboard.astro`

**Intent**: Give the signed-in user one place to enter and revisit their EDO purchases while retaining existing sign-in and sign-out.

**Contract**: GET `/dashboard` renders a labelled form and list with distinct empty and unavailable states. POST to the same route validates before writing; expected input errors return 400 with readable messages and retained submitted field values, service failures return an appropriate 5xx with a generic message, and a confirmed insert returns 303 to `/dashboard`. Preserve middleware authentication, Astro's built-in origin checking for form POSTs, and `Cache-Control: private, no-store` on protected responses, including redirects and errors. Keep the date and count out of URLs. List newest saved first with a deterministic tie-breaker; paginate with ordinary dashboard links so users can revisit older rows without silently hitting the Supabase row cap. No client hydration is needed.

#### 3. Focused validation and local journey checks

**Files**: `scripts/smoke.mjs`, `src/lib/edo-holding-input.test.ts`

**Intent**: Exercise the boundary that distinguishes Warsaw today from UTC today, and prove that the private flow works through the Worker.

**Contract**: Use the native Node test runner for fixed-clock date and count cases, without adding a test framework. Extend the loopback smoke to cover anonymous dashboard GET/POST as no-store sign-in redirects, signed-in valid and invalid submissions, same-date rows that survive sign-out and sign-in, and existing auth checks. Use disposable fixtures, assert absence of rejected rows, and do not print submitted holdings or credentials.

### Success Criteria:

#### Automated Verification:

- `npm run lint`, `npm run astro -- check`, and `npm run build` pass.
- `node --test src/lib/edo-holding-input.test.ts` proves Warsaw today is inclusive across a UTC day boundary and rejects impossible dates, future dates, fractional, zero and overflowing counts.
- `npm run smoke` on the local Workers preview passes existing auth checks and proves private create, validation, no-store, same-date separation and revisit after re-authentication.

#### Manual Verification:

- In local preview, the owner can use the labelled form by keyboard, see a clear empty state or readable input errors, and revisit separate rows after signing back in.

**Implementation Note**: Pause for manual confirmation before Phase 3.

## Phase 3: Release readiness

### Overview

Complete local release evidence and document the owner-run migration order for the hosted environments. Hosted operations and verification are deferred to Phase 4.

### Changes Required:

#### 1. Existing CI gates

**Files**: `.github.scaffold/workflows/ci.yml`, `.github/workflows/ci.yml`

**Intent**: Run the holdings verification under the existing required jobs and keep both workflow copies aligned.

**Contract**: The `ci` job includes the focused validation tests. The `smoke` job applies the migration by starting a fresh local stack, runs the database tests, and runs the expanded app smoke against the local production preview. Preserve local-only safeguards, the existing service-role use solely for local account provisioning, and the production job's triggers, conditions and secrets.

#### 2. Setup and release runbook

**Files**: `README.md`, `context/deployment/deploy-plan.md`

**Intent**: Document setup with the new schema and prevent release of an app that depends on a missing table.

**Contract**: Replace Auth-only setup statements where they describe the current app, update local testing instructions, and document the new release procedure without rewriting historical deployment evidence. Record the owner-run sequence: with separate approval, apply and verify the tracked migration in the isolated preview project before publishing the candidate with preview-only credentials; use disposable holdings. After preview acceptance, the owner confirms the production target, applies and verifies the same additive migration there before merging, and lets the existing job deploy the Worker. If a target is wrong, migration verification fails, or isolation is not confirmed, stop and do not merge. Phase 3 performs no hosted migration, upload, or merge.

### Success Criteria:

#### Automated Verification:

- Both CI workflow copies agree and the candidate passes the existing `ci` and `smoke` gates with the new checks.

**Implementation Note**: Phase 3 closes on its local automated checks and commit. Hosted migration, upload, and verification are deferred to Phase 4 and require the applicable owner approvals; no remote operation is authorized by this phase.

## Phase 4: Hosted release verification

### Overview

When network access and owner approvals are available, validate the candidate against the isolated preview and confirm production schema readiness before merge. These are owner-run release operations, not automated CI actions.

### Changes Required:

#### 1. Preview migration and candidate verification

**Files**: `supabase/migrations/20261223101239_create_edo_holdings.sql`, `context/deployment/deploy-plan.md`

**Intent**: Complete the deferred hosted preview validation using the approved isolated project and disposable holdings.

**Contract**: The owner confirms the recorded preview target, applies and verifies the tracked migration, and uploads the candidate using preview-only credentials. Verify the migrated schema, disposable create and revisit, and anonymous sign-in redirect. If connectivity fails or the target or isolation is uncertain, stop and leave this criterion pending.

#### 2. Production schema readiness

**Files**: `supabase/migrations/20261223101239_create_edo_holdings.sql`, `context/deployment/deploy-plan.md`

**Intent**: Confirm the production schema is ready for the existing Worker release process after preview acceptance.

**Contract**: After preview acceptance, the owner confirms the production target and that public signup remains disabled, then applies and verifies the same additive migration before merge. The existing protected workflow deploys the Worker after merge; this phase does not merge or deploy to production.

### Success Criteria:

#### Manual Verification:

- With owner approval and connectivity available, the owner verifies the isolated preview migration, candidate upload, disposable create and revisit, and anonymous sign-in redirect.
- Before merging, the owner confirms the migration is applied in the production Supabase project and public signup remains disabled.
- After the approved release, the owner verifies signed-in dashboard availability and `Cache-Control: private, no-store` without using disposable records in production.

**Implementation Note**: Do not start hosted operations until the required connectivity and owner approvals are available. If a target is wrong, isolation is not confirmed, or any verification fails, stop and leave the affected criterion pending. After an approved release, verify signed-in dashboard availability and no-store without using disposable records in production.

## Testing Strategy

### Unit Tests:

- Include a fixed Warsaw-midnight boundary, an impossible calendar date, and valid and invalid count boundaries.

### Integration Tests:

- SQL tests verify the database contract with two owners and an anonymous role; application smoke verifies the normal HTTP and no-store contract with a disposable login and signed-out requests.

### Manual Testing Steps:

1. In local preview, use the form by keyboard, validate a rejected entry, and save two separate purchases dated the same day. Sign out and back in to revisit them.
2. In Phase 4, with the required approval and connectivity, repeat the normal signed-in and anonymous journey on isolated preview, then confirm production schema readiness before merge.

## Performance Considerations

Use owner-scoped, bounded list pages with stable ordering. S-01 needs no background work, external fetches, or shared cache. The milestone does not define a throughput target for this slice.

## Migration Notes

The migration adds a new table and policies; existing accounts and the prior Worker do not depend on them, and no data backfill is required. Preview precedes production, and production schema verification precedes merge. If the deployed app needs rollback, keep the additive table and recorded holdings; Worker rollback does not revert Supabase. Use the existing approval process for a known-good Worker rollback or reviewed forward fix. Never reset a shared or hosted database for verification.

## References

- [Roadmap S-01](../../foundation/roadmap.md#s-01-record-a-private-edo-holding)
- [PRD: functional requirements](../../foundation/prd.md#functional-requirements) and [access control](../../foundation/prd.md#access-control)
- [Dashboard](../../../src/pages/dashboard.astro), [middleware](../../../src/middleware.ts), and [auth smoke](../../../scripts/smoke.mjs)
- [Deployment record and approval gates](../../deployment/deploy-plan.md)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Private persistence

#### Automated

- [x] 1.1 A fresh task-owned local Supabase starts with the holdings migration applied. — e809a97
- [x] 1.2 `npx --no-install supabase test db` passes owner isolation, write permission, duplicate-date and database input checks. — e809a97

#### Manual

- [x] 1.3 Reviewer confirms the migration is additive and grants authenticated users only owner-scoped read and create access. — e809a97

### Phase 2: Dashboard entry and revisit

#### Automated

- [x] 2.1 `npm run lint`, `npm run astro -- check`, and `npm run build` pass. — 189c6b5
- [x] 2.2 `node --test src/lib/edo-holding-input.test.ts` proves Warsaw today is inclusive across a UTC day boundary and rejects impossible dates, future dates, fractional, zero and overflowing counts. — 189c6b5
- [x] 2.3 `npm run smoke` on the local Workers preview passes existing auth checks and proves private create, validation, no-store, same-date separation and revisit after re-authentication. — 189c6b5

#### Manual

- [x] 2.4 In local preview, the owner can use the labelled form by keyboard, see a clear empty state or readable input errors, and revisit separate rows after signing back in. — 189c6b5

### Phase 3: Release readiness

#### Automated

- [x] 3.1 Both CI workflow copies agree and the candidate passes the existing `ci` and `smoke` gates with the new checks.

### Phase 4: Hosted release verification

#### Manual

- [ ] 4.1 With owner approval and connectivity available, the owner verifies the isolated preview migration, candidate upload, disposable create and revisit, and anonymous sign-in redirect.
- [ ] 4.2 Before merging, the owner confirms the migration is applied in the production Supabase project and public signup remains disabled.
- [ ] 4.3 After the approved release, the owner verifies signed-in dashboard availability and `Cache-Control: private, no-store` without using disposable records in production.
