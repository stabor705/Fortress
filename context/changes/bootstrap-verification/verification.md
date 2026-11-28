---
bootstrapped_at: 2026-11-17T20:37:17Z
starter_id: 10x-astro-starter
starter_name: "10x Astro Starter (Astro + Supabase + Cloudflare)"
project_name: horseshoe
language_family: js
package_manager: npm
cwd_strategy: git-clone
bootstrapper_confidence: first-class
phase_3_status: ok
audit_command: "npm audit --json"
---

## Hand-off

```yaml
starter_id: 10x-astro-starter
package_manager: npm
project_name: horseshoe
hints:
  language_family: js
  team_size: solo
  deployment_target: cloudflare-pages
  ci_provider: github-actions
  ci_default_flow: auto-deploy-on-merge
  bootstrapper_confidence: first-class
  path_taken: standard
  quality_override: false
  self_check_answers: null
  has_auth: true
  has_payments: false
  has_realtime: false
  has_ai: false
  has_background_jobs: false
```

## Why this stack

For the small, solo, three-week web MVP in the PRD, the recommended 10x Astro Starter provides a TypeScript-first full-stack foundation with Supabase authentication and PostgreSQL, reducing setup work for the required private holdings flow. Cloudflare Pages is the selected deployment target, with GitHub Actions and automatic deployment after merges. Bootstrapper confidence is first-class: the starter has a valid CLI but is not fully battle-tested, so occasional manual steps may be needed.

## Pre-scaffold verification

| Signal      | Value                                  | Severity  | Notes |
| ----------- | -------------------------------------- | --------- | ----- |
| npm package | not run                                | n/a       | Template clones a Git repository; no npm CLI package to check |
| GitHub repo | `https://github.com/przeprogramowani/10x-astro-starter`; timestamp unavailable | unavailable | `gh` CLI is not installed |

## Scaffold log

**Resolved invocation**: `git clone https://github.com/przeprogramowani/10x-astro-starter .bootstrap-scaffold && cd .bootstrap-scaffold && npm install`  
**Strategy**: git-clone  
**Exit code**: 0  
**Files moved**: 31,186 (includes installed `node_modules`)  
**Conflicts (.scaffold siblings)**: `.github.scaffold`  
**.gitignore handling**: moved silently  
**.bootstrap-scaffold cleanup**: deleted  
**Git history**: cloned `.git/` removed; existing repository history retained  
**Environment note**: npm warned that several dependencies require Node `>=22.23.4`; this environment has Node `22.19.0`.

## Post-scaffold audit

**Tool**: `npm audit --json`  
**Exit code**: 1 (npm reports non-zero when vulnerabilities are found)  
**Summary**: 0 CRITICAL, 18 HIGH, 8 MODERATE, 0 LOW / INFO  
**Direct vs transitive**: 0/0 CRITICAL, 6/18 HIGH, 2/8 MODERATE, 0/0 LOW / INFO direct of total; remaining findings are transitive.

### HIGH findings

- `@astrojs/check` 0.9.12 (direct): affected via `@astrojs/language-server`; npm suggests `@astrojs/check@0.9.7` (major update).
- `@astrojs/cloudflare` 14.4.3 (direct): affected via `@astrojs/internal-helpers` and `vite`; npm suggests `@astrojs/cloudflare@12.6.13` (major update).
- `@astrojs/internal-helpers` 0.13.0 (transitive): affected via `picomatch`; npm suggests updating `@astrojs/cloudflare` to 12.6.13 (major update).
- `@astrojs/language-server` 2.17.3 (transitive): affected via `tinyglobby`; npm suggests updating `@astrojs/check` to 0.9.7 (major update).
- `@astrojs/markdown-satteri` 0.4.6 (transitive): affected via `@astrojs/internal-helpers`; npm reports a fix available.
- `@astrojs/react` 7.1.2 (direct): affected via `@astrojs/internal-helpers`, `@vitejs/plugin-react`, and `vite`; npm suggests `@astrojs/react@4.4.2` (major update).
- `@typescript-eslint/typescript-estree` 8.72.1 (transitive): affected via `minimatch` and `tinyglobby`; npm reports a fix available.
- `@vitejs/plugin-react` 6.1.2 (transitive): affected via `vite`; npm suggests updating `@astrojs/react` to 4.4.2 (major update).
- `anymatch` 3.1.3 (transitive): affected via `picomatch`; npm reports a fix available.
- `astro` 7.4.4 (direct): GHSA-mh32-jxcr-mh9f, XSS via attribute injection in dynamic tag names (range `<=7.4.4`); GHSA-r3h5-4585-7x3w, image endpoint may read files from a case-variant sibling of the output directory on case-sensitive filesystems (range `>=5.14.3 <=7.4.6`). Also affected via `@astrojs/internal-helpers`, `@astrojs/markdown-satteri`, `picomatch`, `tinyglobby`, `unstorage`, and `vite`; npm reports a fix available.
- `astro-eslint-parser` 3.1.0 (transitive): affected via `tinyglobby`; npm suggests updating `eslint-plugin-astro` to 1.7.0 (major update).
- `eslint-plugin-astro` 3.2.1 (direct): affected via `astro-eslint-parser`; npm suggests `eslint-plugin-astro@1.7.0` (major update).
- `fdir` 6.5.0 (transitive): affected via `picomatch`; npm reports a fix available.
- `lint-staged` 17.6.0 (direct): affected via `picomatch`; npm suggests `lint-staged@16.3.4` (major update).
- `picomatch` 4.0.7 (transitive): GHSA-fc5q-39xc-vjpf, ReDoS through single-branch repeated extglobs; npm suggests updating `lint-staged` to 16.3.4 (major update).
- `tinyglobby` 0.2.17 (transitive): affected via `fdir` and `picomatch`; npm suggests updating `@astrojs/check` to 0.9.7 (major update).
- `unstorage` 1.17.6 (transitive): affected via `anymatch`; npm reports a fix available.
- `vite` 8.3.5 (transitive): affected via `picomatch` and `tinyglobby`; npm suggests updating `@astrojs/cloudflare` to 12.6.13 (major update).

### MODERATE findings

- `@eslint/config-array` 0.23.5 (transitive): affected via `minimatch`; npm reports a fix available.
- `@typescript-eslint/eslint-plugin` 8.72.1 (transitive): affected via `@typescript-eslint/type-utils` and `@typescript-eslint/utils`; npm reports a fix available.
- `@typescript-eslint/parser` 8.72.1 (transitive): affected via `@typescript-eslint/typescript-estree`; npm reports a fix available.
- `@typescript-eslint/type-utils` 8.72.1 (transitive): affected via `@typescript-eslint/typescript-estree` and `@typescript-eslint/utils`; npm reports a fix available.
- `@typescript-eslint/utils` 8.72.1 (transitive): affected via `@typescript-eslint/typescript-estree`; npm reports a fix available.
- `eslint` 10.13.0 (direct): affected via `minimatch`; npm reports a fix available.
- `minimatch` 10.2.6 (transitive): GHSA-g3hv-75wg-m249, potential denial of service via globparts amplification; npm reports a fix available.
- `typescript-eslint` 8.72.1 (direct): affected via `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/typescript-estree`, and `@typescript-eslint/utils`; npm reports a fix available.

## Hints recorded but not acted on

| Hint | Value |
| ---- | ----- |
| bootstrapper_confidence | first-class |
| quality_override | false |
| path_taken | standard |
| self_check_answers | null |
| team_size | solo |
| deployment_target | cloudflare-pages |
| ci_provider | github-actions |
| ci_default_flow | auto-deploy-on-merge |
| has_auth | true |
| has_payments | false |
| has_realtime | false |
| has_ai | false |
| has_background_jobs | false |

## Next steps

Next: a future skill will set up agent context (`AGENTS.md`). For now, your project is scaffolded and verified — happy hacking.

Useful manual steps in the meantime:
- Review `.github.scaffold` alongside the existing `.github` and decide whether to merge any starter configuration.
- Address the HIGH and MODERATE audit findings per your project's risk tolerance.
- Use a Node version meeting the starter's declared `>=22.23.4` requirement.
