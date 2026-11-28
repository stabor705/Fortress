---
starter_id: 10x-astro-starter
package_manager: npm
project_name: Fortress
hints:
  language_family: js
  team_size: solo
  deployment_target: cloudflare-workers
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
---

## Why this stack

For the small, solo, three-week web MVP in the PRD, the recommended 10x Astro Starter provides a TypeScript-first full-stack foundation with Supabase authentication and PostgreSQL, reducing setup work for the required private holdings flow. Cloudflare Workers is the selected deployment target, with GitHub Actions and automatic deployment after approved merges. Bootstrapper confidence is first-class: the starter has a valid CLI but is not fully battle-tested, so occasional manual steps may be needed.
