# Phase 1 Implementation Summary

**Status:** Implementation complete; live Google OAuth acceptance pending deployment credentials
**Completed:** 2026-08-25

## Delivered

- Next.js 16 / React 19 responsive application with strict TypeScript, Tailwind,
  Vitest, Playwright, linting, formatting, and CI.
- Prisma 7 PostgreSQL data model and checked-in initial migration for Better Auth
  user, account, session, verification, and persistent rate-limit records.
- Google-only Better Auth configuration with a non-rolling 30-day session,
  database-backed rate limiting, explicit trusted origin, no implicit account
  linking, and fresh-session hard account deletion.
- Server-owned authorization helpers that future user-owned data must use;
  browser input is never accepted as a user ID.
- Required browser-timezone onboarding, validated server-side IANA timezone
  persistence, date-previewed timezone changes, and a minimal responsive account
  home/settings experience.
- Docker Compose application, private PostgreSQL service, Caddy proxy config,
  named database volume, and deployment instructions.

## Verification Evidence

- `pnpm lint` — pass
- `pnpm format:check` — pass
- `pnpm typecheck` — pass
- `pnpm test` — 3 tests pass
- `pnpm build` — pass; all public/protected routes compile
- `pnpm test:e2e` — desktop and mobile Chromium smoke tests pass
- `prisma migrate deploy` — initial migration `20260825121727_init` applied to
  the Compose PostgreSQL database
- Compose app startup — migration check completes and `/api/health` returns
  `200 {"status":"ok"}`
- Persistence proof — a disposable database record remained after recreating
  only the app container; the test record was removed afterward

## Remaining Acceptance Check

Google OAuth cannot be exercised without an actual Google OAuth Web client and
the production public origin. Before phase closure, configure the values listed
in `.env.example`, register
`https://<domain>/api/auth/callback/google`, and verify this one manual flow:

1. Sign in with a previously unseen Google account.
2. Confirm the detected timezone and enter the signed-in home.
3. Confirm sign-out, a returning sign-in, a timezone change, and permanent
   account deletion using a fresh session.

No external credentials or personal test account data were added to the
repository.
