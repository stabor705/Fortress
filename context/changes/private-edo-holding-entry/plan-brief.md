# Private EDO Holding Entry — Plan Brief

> Full plan: [plan.md](./plan.md)

## What & Why

S-01 lets the user record Polish EDO bond purchases privately and revisit them later. It establishes the record that later valuation work will read, without depending on issue lookup or financial rules.

## Starting Point

The app already has private email/password sign-in, a protected dashboard, and isolated preview and production Supabase projects. The dashboard has no holdings table, form, or list.

## Desired End State

The signed-in user adds an EDO holding with a purchase date and positive whole bond count. They can sign out, sign back in and revisit their own rows. For example, entering 10 and then 5 bonds on the same date shows two rows, not one row for 15.

## Key Decisions Made

| Decision | Choice | Why | Source |
| --- | --- | --- | --- |
| Access | Private email/password login; each account can read and create only its own rows. | Reuses existing login and protects holdings independently at the database. | PRD |
| Bond inputs | EDO is fixed; enter the purchase date and count. | S-01 captures inputs without resolving the exact issue. | Roadmap |
| Same-day purchases | Save a separate row per successful submission. | Preserves purchase-level history. | Plan |
| Date cutoff | Accept real dates through today in `Europe/Warsaw`, inclusive. | Records completed purchases using the Polish calendar day. | Plan |
| Corrections | No edit or delete in this slice. | Keeps the change focused on create and revisit; saved mistakes cannot yet be corrected in the app. | Plan |
| Hosted migration | Owner applies and verifies preview first, then production before merging. | Preserves the existing Worker release process without CI database credentials. | Plan |

## Scope

**In scope:** Owner-scoped persistence, protected dashboard entry and list, input feedback, and local and preview verification.

**Out of scope:** Editing, deletion, merging entries, registration, issue lookup or eligibility, financial results, other bond families, and deployment automation changes.

## Architecture / Approach

The existing Astro dashboard hosts a server-rendered form and list. The request's Supabase session identifies the owner, and PostgreSQL row-level policies enforce owner-only access. A successful submission redirects back to the list; rejected inputs do not write rows. Protected responses remain `private, no-store`.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Private persistence | Additive schema and two-account ownership tests. | Auth alone is not data isolation. |
| 2. Dashboard entry and revisit | Native form, validation, saved list, and local journey tests. | A saved row or date is displayed incorrectly. |
| 3. Release readiness | Required CI coverage and owner-run migration checklist. | The Worker deploys ahead of its schema. |

**Prerequisites:** Existing sign-in, a disposable local Supabase stack and Workers preview for verification, and owner access to both hosted projects for the release gates. F-01 is not a prerequisite.

**Estimated effort:** About three after-hours sessions, plus owner time for hosted checks and approval.

## Open Risks & Assumptions

- Until correction functionality is added, users cannot fix a saved mistake in the app.
- The prior Worker does not depend on the additive table. If the Worker is rolled back, keep the table and saved holdings.
- Hosted changes require separate owner approval and project verification; preview uses only disposable data.

## Success Criteria (Summary)

- The user can save and revisit purchases, including two separate purchases on one date.
- Invalid values are rejected, and neither an anonymous visitor nor another account can access the user's holdings.
- Existing login and logout checks still pass, and the production migration is verified before merge.

## References

- [Roadmap S-01](../../foundation/roadmap.md#s-01-record-a-private-edo-holding)
- [PRD access control](../../foundation/prd.md#access-control)
- [Deployment approval gates](../../deployment/deploy-plan.md)
