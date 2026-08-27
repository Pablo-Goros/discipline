---
quick_id: 260827-sdb
status: complete
completed: 2026-08-27
implementation_commit: null
---

# Supabase-managed PostgreSQL adoption summary

## Outcome

Supabase-managed PostgreSQL is now the development and production database target. The local Docker database service was removed, and the deployment guide explains the database connection credential required by the existing Prisma integration.

## Changes

- Removed the self-owned/operator-controlled database requirement from the canonical project contract, requirements, roadmap, state, stack guidance, and agent instructions.
- Removed the local PostgreSQL service and its Compose wiring; the app now receives `DATABASE_URL` from the environment.
- Updated the README and environment example to use Supabase for both local development and production.
- Replaced the self-hosted database deployment runbook with Supabase connection, migration, application-secret, and recovery guidance.
- Documented that the current application needs `DATABASE_URL`, not Supabase browser API keys.
- Preserved unrelated in-progress code and Compose changes.

## Verification

- Prettier checks passed for all changed Markdown files.
- `git diff --check` passed with only existing line-ending notices.
- Active guidance contains no remaining requirement for an operator-controlled or self-owned production database.
- No implementation commit was created because the worktree already contained unrelated uncommitted changes.
