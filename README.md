# Fortress

![](./public/template.png)

A private savings tracker based on the [10x Astro Starter](https://github.com/przeprogramowani/10x-astro-starter). Signed-in users can record and revisit separate EDO bond purchases. Issue lookup, valuation and calculations are not implemented.

## Tech Stack

- [Astro](https://astro.build/) v7 - Modern web framework with server-first rendering
- [React](https://react.dev/) v19 - UI library for interactive components
- [TypeScript](https://www.typescriptlang.org/) v6 - Type-safe JavaScript
- [Tailwind CSS](https://tailwindcss.com/) v4 - Utility-first CSS framework
- [Supabase](https://supabase.com/) - Authentication and backend-as-a-service
- [Cloudflare Workers](https://workers.cloudflare.com/) - Edge deployment runtime

## Prerequisites

- Node.js v26.13.0 (as specified in `.nvmrc`)
- npm (comes with Node.js)

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Set up Supabase and configure environment variables — see [Supabase Configuration](#supabase-configuration) below.

3. Create a `.dev.vars` file for local Cloudflare dev secrets:

```bash
cp .env.example .dev.vars
```

4. Run the development server:

```bash
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server (Cloudflare workerd runtime)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint with type-checked rules
- `npm run lint:fix` - Auto-fix ESLint issues
- `npm run format` - Run Prettier
- `npm run smoke` - Smoke test authentication and the private holdings flow against a local server (`BASE_URL`, defaults to `http://localhost:4321`)

## Project Structure

```md
.
├── src/
│ ├── layouts/ # Astro layouts
│ ├── pages/ # Astro pages
│ │ └── api/ # API endpoints
│ ├── components/ # UI components (Astro & React)
│ └── assets/ # Static assets
├── public/ # Public assets
├── wrangler.jsonc # Cloudflare Workers config
```

## Supabase Configuration

This project uses [Supabase](https://supabase.com/) for authentication and owner-scoped EDO holdings. Environment variables are declared via Astro's `astro:env` schema and are treated as **server-only secrets** — they are never exposed to the client.

### First-time setup (local, no cloud project needed)

Requires a Docker-compatible container runtime (such as Docker or Podman) and ~7 GB RAM.

1. Create your `.env` file:

```bash
cp .env.example .env
```

2. Start the local stack (downloads Docker images on first run):

```bash
npx --no-install supabase start
```

3. Apply the tracked migrations to the local database and run the database contract tests:

```bash
npx --no-install supabase db reset
npx --no-install supabase test db
```

`db reset` replaces the local database contents. Use it only with the local Supabase stack; never use it against a hosted project.

4. Copy the local API URL and `anon` key printed by the CLI into your `.env` and `.dev.vars`:

```
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_KEY=<anon key from CLI output>
```

5. To stop the stack when done:

```bash
npx --no-install supabase stop
```

The local Studio UI is available at `http://localhost:54323`.

The local stack applies the tracked `supabase/migrations/` schema, including `public.edo_holdings`. Public signup is disabled, so create a confirmed disposable local account through Supabase Studio for interactive dashboard testing. Never put the service-role key in `.env` or `.dev.vars`; the local CI provisioning script uses it only for creating its disposable account.

### Using a cloud Supabase project instead

If you prefer to use a hosted Supabase project, add these variables to your `.env` and `.dev.vars` files:

| Variable       | Description                                                |
| -------------- | ---------------------------------------------------------- |
| `SUPABASE_URL` | Project URL from Supabase dashboard → Settings → API       |
| `SUPABASE_KEY` | `anon` public key from Supabase dashboard → Settings → API |

```
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_KEY=<anon-key>
```

### Private accounts

Public registration is disabled in local Supabase configuration and must also be disabled in each hosted Supabase project. An administrator creates the owner's confirmed email/password account in the Supabase dashboard; do not put service-role keys or user passwords in the app.

### Auth routes

| Route          | Description                                                             |
| -------------- | ----------------------------------------------------------------------- |
| `/auth/signin` | Email/password sign-in form                                             |
| `/dashboard`   | Example protected page (redirects to `/auth/signin` if unauthenticated) |

Route protection is handled in `src/middleware.ts`. Add paths to the `PROTECTED_ROUTES` array there to require authentication.

## Deployment

This project deploys to [Cloudflare Workers](https://workers.cloudflare.com/). The application requires the tracked holdings migration to exist in its Supabase target before deploying code that reads or writes holdings. Follow the preview-then-production approval sequence in the [deployment plan](context/deployment/deploy-plan.md); do not bypass it with an ad hoc production upload.

The existing production workflow deploys the Worker after the protected-branch checks pass and the owner merges the approved candidate. No hosted migration or deployment is authorized by this documentation change.

## Smoke test

`scripts/smoke.mjs` verifies removed signup routes, no-store sign-in redirects, input validation, separate same-date holdings, revisit after signing in again, and sign-out. It only accepts a local server; never use production credentials or real holdings.

```bash
node --test src/lib/edo-holding-input.test.ts
npx --no-install supabase test db
npm run dev            # or: npm run build && npm run preview
SMOKE_EMAIL='local-test@example.com' SMOKE_PASSWORD='local-test-password' npm run smoke
```

The local Supabase project needs the tracked migrations applied and a confirmed disposable test account. CI starts a fresh local stack, resets it to apply migrations, runs the database tests, and provisions its account with local-only admin credentials before running the smoke test against the production preview.

## CI

GitHub Actions runs two checks on every push and PR to `master`:

- **ci** — lint, focused holdings input tests, `astro check` and build.
- **smoke** — starts a fresh local Supabase stack, applies migrations and runs database tests, provisions a disposable test account, then runs the expanded smoke test against the Cloudflare runtime.

The production deploy job is disabled until the repository variable `PRODUCTION_DEPLOY_ENABLED` is set to `true`. Enable it only after the required branch protection, production environment and secrets in the deployment plan are in place.

## License

MIT
