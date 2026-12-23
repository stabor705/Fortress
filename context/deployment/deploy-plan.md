# First deployment plan

**Status:** The owner-approved `first-preview` is deployed and reachable on both its stable and unique deployment URLs. Anonymous dashboard protection, public home/signin, removed signup routes and invalid-password rejection are verified on both URLs. The owner confirmed successful preview login, dashboard access, logout and subsequent dashboard rejection, preview Supabase URL configuration, and production Supabase credentials in GitHub's production environment. Remaining isolation/caching checks are pending before production. The owner authorized creating a branch, committing/pushing these deployment changes and opening a release PR; merging and production enablement remain owner-only. Required `ci`/`smoke` checks and the master-only production environment policy remain configured; no production deployment or billing activation was performed.

With owner approval, Node 26.13.0 was downloaded from nodejs.org, checksum-verified, and extracted into the session-local toolchain without sudo or changing system Node. Astro sync, lint, Astro check (zero errors/warnings), production build, Wrangler dry-run, and all nine auth smoke steps passed using task-owned rootless Podman and local Supabase. The local preview, containers, API helper and temporary credential files were cleaned up afterward. The preview upload required a preview-only KV binding in `wrangler.jsonc`; its formatting, rebuilt generated configuration and dry-run were checked. No application code or dependencies were changed.

## Published preview

| Resource                       | Verified value                                                     |
| ------------------------------ | ------------------------------------------------------------------ |
| Worker / preview               | `fortress` / `first-preview`                                       |
| Stable preview URL             | https://first-preview-fortress.stabor7.workers.dev                 |
| Unique deployment URL          | https://0113ddc9-fortress.stabor7.workers.dev                      |
| Preview ID                     | `554c62e0acb341e192f36173fc385bcd`                                 |
| Preview deployment ID          | `0113ddc9-40dc-4217-af1c-8414b3683993` (deployment 1)              |
| Supabase project               | `bdmuzkvnhxszkhxgvwab.supabase.co` (preview only)                  |
| Encrypted preview secret names | `SUPABASE_URL`, `SUPABASE_KEY`                                     |
| Preview SESSION KV             | `fortress-preview-sessions`, ID `ceed623e7cd64061a8762da75c7e6551` |
| Other runtime bindings         | `IMAGES`, `ASSETS`                                                 |

The initial upload stored static assets but failed validation with Cloudflare error 10021 because the adapter-generated preview `SESSION` binding lacked a namespace ID. A dedicated Workers Free-compatible KV namespace was created, then bound only under `previews.kv_namespaces` in the source Wrangler configuration. The generated production bindings were checked not to reference this preview namespace. Retrying `wrangler preview` succeeded; no production deploy command was run.

On both URLs, verified HTTP 200 for `/` and `/auth/signin`, anonymous `/dashboard` redirect to `/auth/signin`, HTTP 404 for the removed signup page/endpoint, and invalid-login rejection by the configured Auth service. No real user password was requested or used. The temporary mode-0600 upload secrets file was deleted after successful upload.

The owner reported successful preview login, dashboard access, logout and dashboard rejection after logout. No user password was shared with the agent; these are owner-reported results.

The owner confirmed the preview project's Supabase Authentication URL Configuration uses the stable preview origin with only necessary redirect URLs, and GitHub's production environment contains production, not preview, Supabase credentials. Secret values were not shared or read back. Before enabling the release gate, complete the remaining isolation/caching checks, including the preview-only account's rejection by production.

## Latest verified readiness

- Repository: public `stabor705/Fortress`, default branch `master`.
- Actions baseline: [run 51039563891](https://github.com/stabor705/Fortress/actions/runs/51039563891), commit `80dc14b2e426a8d9e2f78b74d7cb6be0cfc7a855`; `ci` and `smoke` succeeded, `deploy` skipped.
- `master`: PR required, zero approvals, admin enforcement enabled, force pushes/deletion disabled. `ci` and `smoke` from GitHub Actions (app ID 15368) are now required; strict/up-to-date mode is enabled.
- `production`: custom deployment branch policy enabled, with exactly one branch rule: `master`.
- Environment secret names present: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `SUPABASE_KEY`, `SUPABASE_URL`. Values are not readable through GitHub; the owner confirmed the Supabase secrets belong to production, but deployed production authentication has not yet been verified.
- No repository variables were returned; `PRODUCTION_DEPLOY_ENABLED` is therefore unset and the deploy gate remains off.
- The owner replaced the local `.env` Supabase URL/key with preview credentials. Preview project `bdmuzkvnhxszkhxgvwab.supabase.co` has signup disabled and email login enabled; it is distinct from the earlier configured hosted project `ctdiaexdviynfkpocxcr.supabase.co`, whose private-signup settings were also verified. The owner confirmed GitHub's production Supabase secrets remain production-specific; the agent cannot read their values.
- The temporary mode-0600 preview-only JSON upload file was outside the repository and contained only `SUPABASE_URL`/`SUPABASE_KEY`, never the Cloudflare token. It was removed after publication.
- The preview build and deployment dry-run succeeded with local dotenv loading disabled. A scan found neither the configured Supabase key nor Cloudflare token in `dist`. The owner subsequently approved and completed preview publication.
- Cloudflare token verified active; the selected account initially had no Workers and now contains the new `fortress` preview. Its `workers.dev` subdomain is `stabor7`. Wrangler JSON identity confirms the configured account is accessible.
- On this host, the verified Wrangler command uses Node 26.13.0 and `NODE_OPTIONS="--use-system-ca --dns-result-order=ipv4first"`. No extra certificate file or disabled TLS verification is needed. Supply local credentials through a secure environment-loading method.
- Reading Cloudflare subscriptions returned permission error 10000 (HTTP 403), so no billing permissions were requested. The owner confirmed the account remains free/no-billing. Preview publication and its KV/Images bindings succeeded without any billing-activation step. Stay within the documented free limits.

The local Worker build and dry-run use the `fortress` name. Public signup routes were removed, while local Supabase disables global signup but keeps the email provider enabled for existing users. The deployment workflow defaults to disabled until the human explicitly sets `PRODUCTION_DEPLOY_ENABLED=true` after protecting `master` and configuring production secrets.

## Outcome and boundaries

Deploy the existing **Fortress** Astro starter to **Cloudflare Workers** as `fortress` on `workers.dev`, with private Supabase email/password authentication, an isolated preview using app-level authentication, and GitHub Actions deploying automatically after an owner-approved merge. Naming preparation is already complete. This is infrastructure and starter-auth preparation, not implementation of holdings, calculations or bond retrieval.

The user confirmed separate production and preview Supabase projects and the gated GitHub Actions rollout. They subsequently removed Access because documented Zero Trust onboarding requires payment details, even for the Free plan. Preview home/signin pages and assets will be publicly reachable; the dashboard still requires Supabase login. This accepts the loss of an extra perimeter gate, not exposure of protected content or production data. Use disposable preview data only; an obscure URL or `noindex` is not access control.

Do not activate Cloudflare billing, enter payment details, enable Zero Trust/Access, or subscribe to paid services. Verify required Workers preview and observability features work under this constraint; stop and ask for another approach if they do not. The solo approval model requires a PR and passing checks, but not another person's approving review: the owner manually merges. Plan approval permits preparation, not automatic uploads, merges, secret configuration, or enabling production. Record actual non-secret resource names, URLs, configured secret names, and deployment results here as execution proceeds.

## Current state

- `astro.config.mjs` uses SSR and `@astrojs/cloudflare`; the manifests specify Astro 7.4.4, adapter 14.4.3 and Wrangler 4.156.0 baselines. Local Wrangler reports 4.156.0. `wrangler.jsonc` uses `fortress`, the adapter entrypoint, `nodejs_compat`, static assets, observability and an explicit preview-only SESSION KV namespace. Both foundation contracts select Workers.
- Only the starter home and example protected dashboard exist. The Supabase client uses server-only `SUPABASE_URL` and `SUPABASE_KEY` over HTTPS. No application-table migrations, holdings features, direct PostgreSQL driver or Hyperdrive are needed.
- Public signup UI and endpoints are removed. Local Supabase disables global signup while keeping the email provider enabled. Hosted signup must still be verified separately.
- `scripts/smoke.mjs` uses a pre-provisioned disposable account and accepts only loopback HTTP. `scripts/seed-smoke-user.mjs` refuses hosted Supabase, verifies disabled signup, and provisions through the local admin API. Preserve both safeguards.
- Active `.github/workflows/ci.yml` and its scaffold template already contain lint/check/build, local Supabase auth smoke, and gated production deployment. Production secrets are supplied atomically with code through a temporary JSON file.
- The release candidate is based on initial commit `80dc14b`, with the deployment/infrastructure documents and preview KV configuration prepared on `chore/first-deployment` for a PR into `master`. Origin is `https://github.com/stabor705/Fortress.git`. GitHub remote readiness is recorded above.
- `.nvmrc` pins Node 26.13.0, now available in the session-local toolchain. Process-local `PATH` must select it; the default system Node remains unchanged. Do not install dependencies or upgrade packages unnecessarily.
- Fortress branding and project identifiers are already updated. Keep truthful upstream attribution and `starter_id: 10x-astro-starter`; do not repeat renaming or rewrite historical/archived records.

## Todos

1. **Reconcile the deployment contract and inspect readiness.**
   - This record now reflects the approved scope and observed local state. Naming, Workers alignment, private signup routes, smoke adaptation and CI preparation already exist; do not repeat those changes.
   - GitHub and Cloudflare authentication are verified. Preserve secure local credential loading and the working CA/runtime configuration; never paste credentials into chat.
   - Inspect repository identity, visibility, default branch, recent Actions runs, branch rules, production environment, variable state and secret names. Inspect the intended Cloudflare account, existing Worker and any deployment history before changing resources.
   - Verify separate hosted Supabase project identities and any existing data. Stop on ownership/name conflicts or unexpected live deployments; do not assume resources are absent.
   - Keep `.env*`, `.dev.vars*` and temporary credential files uncommitted. The current `.gitignore` already protects local environment files while preserving `.env.example`.

2. **Validate the local release baseline.**
   - Completed with the approved session-local Node 26.13.0 toolchain and task-owned Podman/Supabase stack. Keep the system runtime unchanged.
   - Use `npm ci` only if dependency restoration is necessary. Run `npx --no-install astro sync`, `npm run lint`, `npx --no-install astro check`, `npm run build`, and `npx --no-install wrangler deploy --dry-run`.
   - The active CI's local Supabase provisioning sequence and `npm run preview -- --port 4321` were exercised with disposable local credentials; all nine smoke steps passed. Repeat only if code/configuration changes require it.
   - Verify removed signup routes, bad/good login, protected-page redirects and sign-out. Keep local-only guards intact; use manual browser checks for cloud deployments.
   - Inspect existing services/ports before starting anything; stop only this task's own processes and stack. Do not disrupt other users' services.
   - Fix only demonstrated deployment blockers. If workflow edits become necessary, keep the active workflow and scaffold consistent.

3. **Human setup: Cloudflare, Supabase and GitHub.**
   - User selects or creates the Cloudflare account and chooses its `workers.dev` subdomain, without activating billing or entering payment details. Do not enable Zero Trust/Access. Check the existing repository's owner, visibility and default branch; do not initialize, commit, push, or change history without explicit approval.
   - User creates separate production and preview Supabase projects, noting free-tier/project-count limits and costs before provisioning. Disable public signup at the hosted auth service in both; leave email/password sign-in enabled. Create one confirmed owner account in production and a separate disposable preview account by an admin-only dashboard method; never put service-role keys or user passwords in the app, GitHub logs, or chat. Configure the production and preview site URLs/redirect allowlists once their exact Workers URLs are known. No schema migration is required now.
   - Before uploading, verify hosted preview signup is disabled, confirmed test accounts exist, and only preview credentials/data are supplied. App-level authentication is the preview access control; public home/signin pages are expected.
   - Review current Workers, logs and Supabase quotas/costs, including enabled observability retention/sampling. Verify required features work without Cloudflare billing activation; stop if they require payment details or a paid subscription. Other providers' paid tiers also require approval. Verify the narrowest token scope Cloudflare actually supports; exclude unrelated DNS, billing and Access administration from CI permissions.

4. **Create and verify an isolated preview with app-level authentication.**
   - Owner-approved upload is complete; URLs, binding IDs and HTTP checks are recorded above. The owner confirmed successful login, dashboard access, logout, post-logout dashboard rejection, preview URL settings and production-specific GitHub credentials. Remaining authenticated caching/isolation checks are pending before production.
   - After explicit owner approval for the cloud upload, build with `npm run build`; publish the trusted candidate with `npx --no-install wrangler preview --name first-preview --secrets-file "$PREVIEW_SECRETS_FILE" --json`. The path refers to a restrictive temporary JSON file outside the repository containing only preview `SUPABASE_URL` and `SUPABASE_KEY`; clean it up without logging values.
   - Workers Previews are open beta in installed Wrangler. Preview settings do not inherit production settings. Do not place production credentials in the preview bindings or build environment. A first preview can be created before production exists; no production bootstrap deploy is needed.
   - On both returned preview and deployment URLs, verify home/signin pages are public, anonymous `/dashboard` access redirects to signin, and the preview account can sign in/view the dashboard/sign out. Verify dashboard access is denied after signout and that no authenticated response leaks through shared caching. There is no Cloudflare Access login.
   - Check Supabase signup is disabled, including direct API access; use disposable preview test data only. Do not test untrusted PR code with deployment tokens. Preview setup is manual for this first release; no automatic fork-PR previews or CI secret exposure. Authentication failures, protected-content exposure, production bindings or billing prerequisites block release.
   - Record both actual returned URLs and configure the preview Supabase Site URL/minimal redirect allowlist. Verify distinct project bindings and that a preview-only account cannot authenticate against production. Do not use loopback-only test scripts against either cloud deployment.

5. **Configure checked, gated automatic production deployment.**
   - Reuse the already-active `.github/workflows/ci.yml`: `ci` and `smoke` must pass before `deploy`, using Node 26.13.0 and the lockfile. Verify the pinned action references and Node support through an actual successful run. Do not introduce a second deployment path.
   - Configure protected `master` to require a PR and both checks, without normal direct pushes or agent/admin bypasses. The owner manually merges; no second-person approval is required for this solo project. If the repository plan cannot enforce these rules, stop and request an alternative rather than silently weakening protection.
   - Restrict the `production` environment to `master`. If an additional environment approval is configured, ensure the solo owner can supply it. Merely declaring `environment: production` does not create review protection.
   - User stores `CLOUDFLARE_ACCOUNT_ID`, scoped `CLOUDFLARE_API_TOKEN`, `SUPABASE_URL`, and `SUPABASE_KEY` as separate GitHub Actions secrets. Use the Supabase publishable/anon key, never the service-role key. CI may create a restrictive temporary JSON secrets file without printing its contents, then execute `npx wrangler deploy --secrets-file <temporary-file>` after `npm run build` and remove that file in an always-run cleanup step. This makes the initial application and both runtime secrets part of one approved deployment. Verify the chosen token can deploy the Worker and required bindings without unrelated DNS/billing permissions.
   - Avoid duplicate deployment paths: do not connect Cloudflare Workers Builds for production while GitHub Actions handles deploys. Review workflow permissions, pin third-party actions appropriately, serialize production deploys, and keep untrusted PRs away from secrets. Provision the GitHub secrets and branch rules **before** the merge that first triggers deployment.
   - As an additional fail-closed gate, the deploy job runs only when the repository variable `PRODUCTION_DEPLOY_ENABLED` is `true`. A human sets it only after confirming protected-branch approval, required CI checks, secrets, preview isolation and readiness; the variable is not a substitute for branch protection.
   - Enabling that variable does not trigger a workflow. Owner enables it when ready, then manually merges the reviewed release PR; do not rerun an old push or deploy locally instead. If no code fix is needed, the reconciled deployment record can be the release PR change.
   - `wrangler secret put` immediately creates and deploys a new Worker version, so do not use it as an assumed harmless pre-deploy setup step. First production deploy occurs only after the user approves the merge and all checks pass.

6. **Verify production and document operations.**
   - Determine the final `https://fortress.<account-subdomain>.workers.dev` URL from Cloudflare; configure Supabase site/redirect URLs and verify HTTPS home response, Fortress title/branding, anonymous dashboard redirect, owner's sign-in, dashboard access, sign-out and subsequent redirect. Verify production signup is disabled at the Supabase service and UI/API are removed. A negative signup attempt, if needed, uses a disposable identity; if a user is unexpectedly created, report the failure and have the owner remove it manually.
   - Verify HTTPS session cookies and that authenticated pages are not exposed through shared caching. A home-page 200 alone is insufficient: the starter can render with missing Supabase configuration.
   - Inspect the Actions run, deployment/version, and `npx wrangler tail` without exposing cookies, tokens, emails or financial data. The starter has no holdings or RLS tables; do not claim holdings isolation is tested. For future tables require per-user RLS and negative cross-user tests.
   - Document completed resource names/URLs, configured secret **names**, CI trigger and approval mechanism, preview isolation, and checks in `context/deployment/deploy-plan.md`. Do not claim a deploy happened until it actually does. Record rollback: inspect `npx wrangler versions list --json`; after human approval `npx wrangler rollback <VERSION_ID> --yes`. The first deployment has no previous application version; external Supabase data/schema and bindings do not roll back.
   - For a failed first release, owner sets `PRODUCTION_DEPLOY_ENABLED=false` to prevent further Actions publishing; this does not repair or remove the live version. Prepare a reviewed forward fix, or have the owner manually restrict/disable access. Do not delete resources or rotate primary secrets automatically.

## Execution considerations

- Supabase setup, actual cloud changes, GitHub secrets, repository publication, production deploy and rollback are separate human gates. Human account setup and merge are not implied by plan approval. Cloudflare billing activation and Zero Trust/Access are excluded.
- Verify app authentication on both `workers.dev` preview and deploy-specific URLs. Public home/signin pages are accepted; protected content and production credentials/data must never be exposed in a preview.
- The remote repository and local branch already exist. Inspect remote settings and history when authentication is available; obtain approval before commits, pushes, merges or remote configuration changes.
- If CI cannot enforce checks/branch protection, or if authentication or preview isolation cannot be verified, do not proceed to production. Escalate the specific blocker.
- Sources: [Astro Workers adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/), [Cloudflare GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/), [Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [Workers previews](https://developers.cloudflare.com/workers/previews/configuration/), [Zero Trust onboarding payment requirement: reason Access was excluded](https://developers.cloudflare.com/cloudflare-one/setup/), [rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
