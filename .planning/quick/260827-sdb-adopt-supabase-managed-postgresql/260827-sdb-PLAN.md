---
quick_id: 260827-sdb
status: planned
created: 2026-08-27
---

# Adopt Supabase-managed PostgreSQL

## Objective

Remove the self-owned database requirement, make Supabase-managed PostgreSQL the development and production database target, remove the local Docker database, and document which Supabase connection credential the existing Prisma application needs.

## Tasks

1. Update the canonical project contract, requirements, roadmap, and agent guidance so managed PostgreSQL is allowed and Supabase is the selected production database host.
2. Update the Compose file, README, environment example, and deployment guide so local development and production use Supabase instead of a local database service.
3. Verify that active project guidance no longer requires a self-owned database and that documentation changes do not overlap unrelated implementation work.

## Verification

- Active project and deployment documentation consistently names Supabase-managed PostgreSQL as the production database target.
- Documentation explains where to copy the connection string and states that Supabase API keys are not required by the current Prisma integration.
- `git diff --check` passes for the scoped documentation changes.
