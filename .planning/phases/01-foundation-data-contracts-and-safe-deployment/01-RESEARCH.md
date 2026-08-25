# Phase 1 Research: Account Foundation, Data Contracts, and Persistent Deployment

**Researched:** 2026-08-25
**Status:** Complete — ready for implementation

## Decision: Better Auth + Prisma Adapter

Use Better Auth with its Prisma adapter and its built-in Google provider. It gives the Next.js App Router a maintained OAuth and database-session boundary rather than requiring the application to implement OAuth state, callbacks, cookie signing, or revocation itself.

- Mount the Better Auth handler at `app/api/auth/[...all]/route.ts` using `toNextJsHandler`.
- Use `better-auth/react` for the browser client and `auth.api.getSession` for authoritative server-side checks.
- Configure only `socialProviders.google`; never enable credentials, email sign-in, or a second provider.
- Configure `session.expiresIn` as 30 days and set `disableSessionRefresh: true`, making the maximum session lifetime an actual upper bound rather than a rolling 30-day period.
- Enable database-backed rate limiting and use a strict rule for the Google sign-in endpoint. Configure the public production origin explicitly and trust proxy headers only in the Caddy deployment topology.

Better Auth documents its Next.js route integration, database-backed sessions and configurable expiry, Google OAuth provider, database rate limiting, trusted origins, and hard user deletion. Prisma documents the Prisma 7 PostgreSQL configuration, generated-client output, and migration workflow. Docker Compose documents that named volumes persist independently from an application-container replacement.

## Decisions Applied

| Topic | Chosen approach | Why |
|---|---|---|
| Identity | Google OAuth only through Better Auth | Meets AUTH-01 without local-password security work. |
| Account model | Better Auth `User`, `Account`, `Session`, and `Verification` models with `timezone` and `timezoneConfirmedAt` extensions on `User` | Stores the required Google identity and a single authoritative timezone in one owned relational database. |
| Ownership | A reusable `requireCurrentUser()` server helper; every future domain query accepts its account ID from that helper rather than from client input | Establishes the account-isolation boundary before habits/tasks exist. |
| Onboarding | A nullable timezone blocks all signed-in product routes until a server action validates and persists a confirmed IANA timezone | The Google callback can create the account automatically while the product remains gated until AUTH-04 completes. |
| Timezone updates | Validate IANA names with `Intl`, preview old/new local dates, and require a second confirmation submission | Honors the required confirmation and preserves historical date semantics for later phases. |
| Account deletion | Irreversible UI confirmation plus Better Auth's fresh-session requirement; prompt reauthentication if the session is stale | Provides strong confirmation without introducing password or email-recovery scope. |
| Persistence | `app`, `db`, and `caddy` Compose services; Postgres data lives in a named `postgres-data` volume and is not published to the host | Meets SYNC-04 while keeping PostgreSQL private to the Compose network. |

## Sources

- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next) — route handler, browser client, and server-side session validation.
- [Better Auth Google OAuth](https://better-auth.com/docs/authentication/google) and [OAuth concepts](https://better-auth.com/docs/concepts/oauth) — built-in Google provider configuration.
- [Better Auth session management](https://better-auth.com/docs/beta/concepts/session-management) — configurable session lifetime and refresh behavior.
- [Better Auth user deletion](https://better-auth.com/docs/concepts/users-accounts) — hard deletion and fresh-session protection.
- [Better Auth security/options](https://better-auth.com/docs/reference/security) and [options](https://better-auth.com/docs/reference/options) — trusted origins, proxy trust, and database rate limiting.
- [Prisma 7 getting started](https://www.prisma.io/docs/getting-started) and [PostgreSQL connector](https://www.prisma.io/docs/orm/v6/overview/databases/postgresql) — generated client and connection configuration.
- [Docker Compose named volumes](https://docs.docker.com/reference/compose-file/volumes/) — application-independent persistent volume lifecycle.

## Rejected Alternatives

- **Auth.js / hand-rolled OAuth:** not selected because the Phase 1 account and security contract needs a maintained, database-backed implementation now.
- **Managed database/auth provider:** not selected because the project requires an operator-controlled PostgreSQL system of record.
- **Rolling sessions:** not selected because an actively used rolling session can exceed the stated 30-day maximum.
- **Browser-only account gating:** not selected because the server must remain the source of truth for authorization and timezone onboarding.
