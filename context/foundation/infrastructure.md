---
project: Fortress
researched_at: 2026-11-28
recommended_platform: Cloudflare Workers
runner_up: Fly.io
context_type: mvp
tech_stack:
  language: TypeScript
  framework: Astro 7
  runtime: Cloudflare Workers
---

## Recommendation

**Deploy on Cloudflare Workers**, not Cloudflare Pages. The user accepted Workers after the cross-check. The installed Astro 7.4.4, `@astrojs/cloudflare` 14.4.3 and Wrangler 4.156.0 already target Workers; `tech-stack.md` is aligned with this decision. The free tier can cover a small MVP, subject to daily request and per-request CPU limits; Supabase is billed separately.

The interview favored minimum cost, a single region, and external services; there is no strong platform familiarity. Persistent server-side connections are **unknown**, not ruled out. The PRD specifies a small private app without committed background jobs or realtime features, but no traffic or latency targets.

**Deployment decision update:** The owner rejects Cloudflare billing activation and supplying payment details. Zero Trust/Access is excluded because its [documented onboarding](https://developers.cloudflare.com/cloudflare-one/setup/) requires payment details even for the Free plan. Previews will use a separate Supabase test project and app-level authentication; their home/signin pages and assets are publicly reachable. Use disposable data only and verify protected routes on both preview URLs. This supersedes the earlier Access requirement; the loss of the extra perimeter gate is accepted. Verify required Workers/observability features work without billing activation, and stop rather than upgrade if they do not.

**Correction to the earlier discussion:** the existing Supabase SSR client accesses Supabase APIs over HTTPS; it does **not** require Hyperdrive or a PostgreSQL connection pool. Pooling is a separate consideration only if a direct PostgreSQL driver is introduced. [Cloudflare's Supabase guide](https://developers.cloudflare.com/workers/databases/third-party-integrations/supabase/) documents both approaches.

## Platform Comparison

Research checked on 2026-11-22; Workers pricing, Astro adapter, previews and rollback were rechecked on 2026-11-28. All six can run TypeScript/Astro SSR with the appropriate adapter; the unknown persistence requirement does not exclude any platform. Non-Workers alternatives require replacing the current Cloudflare adapter.

Scores: Pass = 1, Partial = 0.5, Fail = 0; weights are CLI 2, managed 2, docs 1, deploy API 2, integration 1 (maximum 8). The explicit fit adjustment reflects this MVP's cost, switching effort and limitations; it is a judgment, not a quoted price.

| Platform           | CLI     | Managed | Docs | Deploy API | Integration | Base / 8 |                                  Fit adjustment | Rank score |
| ------------------ | ------- | ------- | ---- | ---------- | ----------- | -------: | ----------------------------------------------: | ---------: |
| Cloudflare Workers | Pass    | Pass    | Pass | Pass       | Pass        |        8 |            +1 existing adapter and low-cost fit |          9 |
| Fly.io             | Pass    | Partial | Pass | Pass       | Pass        |        7 |                 +0.5 low-cost persistent option |        7.5 |
| Railway            | Partial | Pass    | Pass | Pass       | Pass        |        7 |              +0.3 simple persistent alternative |        7.3 |
| Vercel             | Pass    | Pass    | Pass | Partial    | Pass        |        7 |                   -0.5 Hobby usage restrictions |        6.5 |
| Netlify            | Partial | Pass    | Pass | Partial    | Pass        |        6 |                                  +0.2 free tier |        6.2 |
| Render             | Partial | Pass    | Pass | Pass       | Pass        |        7 | -1 paid always-on baseline and switching effort |          6 |

The adjustment favors Fly/Railway as distinct always-on alternatives, but their cost depends on runtime usage; Vercel's Hobby restriction is not necessarily a blocker for this personal app. If persistence is definitely unnecessary and noncommercial terms are acceptable, Vercel deserves another look.

**Cloudflare.** Wrangler covers deploy, versions, rollback and live logs; Workers is managed, documentation is [Markdown/llms.txt](https://developers.cloudflare.com/workers/llms.txt), and Cloudflare provides [agent integrations](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/) (MCP release status not verified). At 10k–100k requests/month, Workers may cost $0 if daily and CPU limits hold: free includes 100k Worker requests/day and 10 ms CPU per invocation; paid starts at $5/month. Supabase and other products are separate. WebSockets are supported, but ordinary Workers are not always-on processes; Durable Objects can coordinate sockets. D1 is SQLite rather than PostgreSQL, alongside R2 and Queues. [Pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)

**Fly.io.** Runs Node SSR in a container on managed Machines; `fly deploy`, `fly logs`, and redeploying a previous image support operations. Docs are on [GitHub](https://github.com/superfly/docs/blob/main/js/frameworks/astro.mdx), and there is an [official agent integration](https://docs.fly.io/model-context-protocol/setup-agent). A 512 MB Machine is approximately $3.69 per 30 days in Ashburn before egress and Supabase; a personal-org bill under $5 may be waived. The 10k–100k request count alone does not determine cost. Always-on processes and WebSockets work, but autostop and restarts can interrupt sockets; managed PostgreSQL and storage are available separately. [Pricing](https://docs.fly.io/about/pricing) · [rollback](https://docs.fly.io/blueprints/rollback-guide) · [waiver](https://docs.fly.io/about/free-waiver)

**Railway.** Railpack runs Astro SSR with the Node adapter; `railway up` and `railway logs` cover deploy and logs, while documented rollback uses the dashboard. Railway provides [MCP](https://docs.railway.com/ai/mcp-server), accessible docs, PostgreSQL, Redis and object storage. Persistent processes and WebSockets are supported. Hobby is $5/month including $5 usage; at 10k–100k requests actual CPU, memory, uptime, build and egress determine cost, plus Supabase. [Astro guide](https://railway.com/guides/astro) · [pricing](https://railway.com/pricing) · [rollback](https://docs.railway.com/deployments/deployment-actions)

**Vercel.** Astro SSR runs via `@astrojs/vercel`; CLI deployment and logs are available, but Hobby rollback is limited to the previous production deployment. Docs provide Markdown and agent integration. Hobby can be $0 at 10k–100k requests within compute and bandwidth quotas, but is limited to personal, non-commercial use; Pro starts at $20/month. Functions can support WebSockets only within their lifetime; Daemons for persistent processes and Queues are **public beta** (checked 2026-11-22). Blob and external Supabase are available. [Astro adapter](https://docs.astro.build/en/guides/integrations-guide/vercel/) · [pricing](https://vercel.com/pricing) · [rollback](https://vercel.com/docs/cli/rollback) · [Daemons](https://vercel.com/docs/daemons) · [Queues](https://vercel.com/docs/queues)

**Netlify.** Astro SSR uses Node-based Functions via `@astrojs/netlify`; `netlify deploy` creates a draft and `netlify deploy --prod` publishes. Documented rollback is via dashboard; an exact CLI rollback was not verified. Netlify has agent-readable docs and [MCP](https://docs.netlify.com/build/build-with-ai/agent-setup-guides/agent-setup-overview/#mcp-server-support), managed Postgres and Blobs. The free plan has 300 credits/month; 10k–100k requests consume approximately 2–20 request credits, excluding builds, compute and bandwidth; credit exhaustion can pause sites. Functions do not provide persistent Astro WebSockets; Netlify Server is **early access**, and Astro support was not available when checked 2026-11-22. [Pricing](https://www.netlify.com/pricing/) · [Server](https://docs.netlify.com/build/server/) · [rollback](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/)

**Render.** Astro SSR runs on a Node web service with the standalone Node adapter. CLI deploy and logs are available; artifact rollback is via dashboard/API rather than a verified CLI rollback command. Render provides documentation and [MCP](https://render.com/docs/mcp-server), managed Postgres, Valkey and workers. A free service sleeps after inactivity; always-on Starter is $7/month before Supabase and additional usage. At 10k–100k requests, estimated cost depends on bandwidth and compute. Persistent processes and WebSockets work but must reconnect on deploys. [Pricing](https://render.com/pricing) · [free tier](https://render.com/docs/free) · [rollback](https://render.com/docs/rollbacks)

### Shortlisted Platforms

1. **Cloudflare Workers — selected.** Already configured in the project, strongly managed, and potentially free at MVP scale. Runtime compatibility and private previews need attention.
2. **Fly.io — runner-up.** A low-cost persistent-process option with strong CLI and rollback; greater VM/container responsibility and an adapter change.
3. **Railway.** Simple persistent Node deployment and managed services; resource-based costs and dashboard rollback are trade-offs.

## Anti-Bias Cross-Check: Cloudflare Workers

### Devil's Advocate — Weaknesses

1. Workers do not provide a permanently running application process; a future long-lived polling worker would need a different design or service.
2. Node compatibility is incomplete: a new scraping or calculation dependency might fail under `workerd` even if it runs on Node.
3. The free 10 ms CPU limit applies per invocation; slow upstream responses and request/CPU limits can impair holdings calculations despite low monthly request counts.
4. Preview URLs are public by default; incorrect isolation or caching could expose private holdings or connect a preview to production data.
5. Rollback restores Worker code, not Supabase schema or connected resources, and older assets may no longer be present.

### Pre-Mortem — How This Could Fail

Six months after launch, the owner finds that viewing bond holdings intermittently fails. The application was tested only with a few records, so an imported calculation library's unsupported Node API escaped detection until a larger holding triggered it. Meanwhile, an issue-terms website changed its responses and retry logic consumed more Worker CPU than the free limit allowed. A preview branch was then deployed with production Supabase credentials; although authentication remained enabled, test data and real holdings became mixed, and a public preview exposed more information than intended. The team attempted a quick Worker rollback, but the newer database migration had already changed the schema, and the previous application version could not read it correctly. During diagnosis, logs contained identifiers and financial values that should never have been retained. The root problem was not edge hosting alone: the team assumed runtime compatibility, treated a preview as isolated without verifying its bindings, and had no migration-compatible rollback plan. A production-like runtime test, separate preview data, redacted logs, and reversible schema changes would have caught or contained these failures.

### Unknown Unknowns

- The installed adapter is v14: v13+ removed Pages support and `astro dev`/`astro preview` run in `workerd`; old Pages and `Astro.locals.runtime` instructions are obsolete. [Astro adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)
- Wrangler 4.156.0 labels `wrangler preview` **open beta** (checked 2026-11-28); its behavior may change. Previews do not inherit production secrets, and service bindings can still point at production.
- Astro's own session feature can provision KV automatically for production, but the first cloud preview failed until its SESSION binding had an explicit namespace ID. `wrangler.jsonc` now binds a dedicated preview-only KV namespace; do not reuse it for production. KV is eventually consistent and separate from Supabase cookie-based authentication.
- A `workers.dev` preview is public by default, even with `noindex`. Under the owner's revised no-billing decision, use app-level authentication and a separate Supabase test project; never rely on an obscure URL or use production data.
- Cloudflare announced Workers Logs pricing changes effective 2026-12-01; recheck observability costs before relying on retention. [Pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Operational Story

- **Preview deploys:** For the first release, build locally with `npm run build` and publish an owner-approved candidate with `npx wrangler preview`, supplying only preview secrets as specified in the deployment plan. Preview is **open beta** in installed Wrangler (checked 2026-11-28). Use app-level authentication and a separate Supabase test project with disposable data; configure preview secrets/bindings explicitly. Cloudflare Access and billing activation are excluded. Verify anonymous dashboard rejection and signin/signout on both returned URLs. Do not expose credentials to untrusted fork code or enable a competing Workers Builds production path. [Previews](https://developers.cloudflare.com/workers/previews/) · [examples](https://developers.cloudflare.com/workers/previews/examples/)
- **Secrets:** Store `SUPABASE_URL` and `SUPABASE_KEY` as per-Worker encrypted secrets; use the Supabase publishable/anon key with RLS, not a service-role key. Local `.env` or `.dev.vars` remains uncommitted. Worker code can read its bindings; restrict deploy/edit permissions and keep the Cloudflare token in an environment variable or CI secret, not source control. A human rotates primary secrets and verifies the redeployed app.
- **Rollback:** After human approval, inspect `npx wrangler versions list --json`, then `npx wrangler rollback <VERSION_ID> --yes`. Propagation takes time; no fixed revert time is guaranteed. Connected resources and Supabase migrations do not roll back; retained versions/assets and binding changes can constrain recovery. [Rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
- **Approval:** A human approves production publication or rollback, secret rotation and destructive operations. An agent may inspect logs and prepare a preview with scoped credentials; dropping a database or deleting a project is human-only. Auto-deploy after an approved merge is acceptable if configured later.
- **Logs:** Use `npx wrangler tail` for read-only live runtime logs; Workers dashboard → Deployments → View build history for build logs. Do not log credentials, cookies, holdings or financial totals. The runtime logs stream is not historical storage. [Build history](https://developers.cloudflare.com/workers/ci-cd/builds/) · [live logs](https://developers.cloudflare.com/workers/observability/logs/real-time-logs/)

## Risk Register

| Risk                                                    | Source                        | Likelihood | Impact | Mitigation                                                                                                   |
| ------------------------------------------------------- | ----------------------------- | ---------- | ------ | ------------------------------------------------------------------------------------------------------------ |
| Unsupported Node dependency                             | Devil's advocate              | M          | H      | Exercise issue fetching and calculations with Astro's `workerd` preview before release.                      |
| CPU/request limits or upstream changes                  | Pre-mortem                    | M          | H      | Measure realistic holdings; monitor errors and usage; set alerts and review paid-tier limits.                |
| Preview exposes or changes live financial data          | Pre-mortem                    | M          | H      | Use app auth, separate Supabase/test data; verify protected routes, bindings and future RLS. No Access gate. |
| Rollback incompatible with database or assets           | Devil's advocate              | M          | H      | Use backward-compatible migrations; retain recovery procedures and verify schema before rollback.            |
| Future always-on workload unsupported                   | Devil's advocate              | L          | M      | Confirm persistence requirements before design; reassess Fly/Railway if needed.                              |
| Preview workflow changes or uses production bindings    | Unknown unknowns              | M          | H      | Treat open-beta previews as provisional; audit bindings and pin the lockfile.                                |
| Incorrect assumption that Supabase API needs Hyperdrive | Research finding              | M          | M      | Keep current HTTPS client; assess Hyperdrive only for a future direct PostgreSQL driver.                     |
| Sensitive values in logs or changed log pricing         | Pre-mortem / Unknown unknowns | M          | H      | Redact application logs and revisit retention and pricing after 2026-12-01.                                  |
| Pages instructions conflict with installed adapter      | Unknown unknowns              | H          | M      | Keep the stack contract aligned with Workers; never use Pages deploy commands.                               |

## Getting Started

1. Keep `context/foundation/tech-stack.md` aligned with the selected Workers target and preserve Astro `output: "server"`. The installed adapter and Wrangler need no reinstall.
2. Review `wrangler.jsonc`: the intended Worker name is `fortress`; check availability and ensure any connected dashboard project matches. Keep its adapter entrypoint and `nodejs_compat`.
3. Create or select Cloudflare and Supabase projects. Store `SUPABASE_URL` and `SUPABASE_KEY` securely for the approved deployment; avoid pasting values into chat or source control. `wrangler secret put` immediately creates and deploys a version, so do not use it as an ungated setup step. Verify the private signup policy and RLS for any future tables.
4. With local test credentials, use `npm run dev`, then `npm run build` and `npm run preview`. Astro 7's adapter uses `workerd` for dev and preview; these commands do not publish.
5. After a human approves production publication, use `npm run build && npx wrangler deploy`, then verify authenticated access, account isolation and logs. A separate approved deployment plan should establish preview and deployment gates first.

## Out of Scope

- Docker image configuration
- CI/CD pipeline setup
- Production-scale architecture (multi-region, HA, DR)
